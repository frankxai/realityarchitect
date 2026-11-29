/**
 * Site copilot: one POST route, one model, fail-closed by construction.
 *
 * Calls Cloudflare Workers AI REST directly (glm-4.7-flash) so inference bills
 * to the estate's Workers AI startup credit. Ruling for the environment and
 * spending change: Frank's god-mode directive of 29-30 Nov 2026 ("ai
 * functionalities in production" on the .ai domains) and the credit burn plan
 * in frankxai/agentic-ops-hub issue #557; the credit is spent only while it
 * lasts, and the route refuses to spend without the operator's env.
 *
 * Admission control: a per-isolate sliding window rate limit per client IP
 * (RATE_LIMIT_REQUESTS per RATE_LIMIT_WINDOW_MS) bounds what any anonymous
 * caller can spend from the token. It is a ratchet, not a vault: a
 * distributed abuser needs the operator's Turnstile or WAF rule, recorded as
 * the known limitation in the PR.
 *
 * Fail-closed: without both CF_AI_TOKEN and CF_ACCOUNT_ID the route answers
 * 503 copilot_unconfigured and never calls upstream. No secrets in code, logs
 * or error strings; only env names are named.
 *
 * Body: {"messages":[{"role":"user"|"assistant","content":string}],"stream"?:true}
 * Response: {"schemaVersion":"realityarchitect.copilot.v1","reply":string}, or
 * text/plain delta text when "stream":true is asked for and the upstream streams.
 */

export const dynamic = 'force-dynamic';

const MODEL = '@cf/zai-org/glm-4.7-flash';
const MAX_MESSAGES = 12;
const MAX_CONTENT_CHARS = 4000;
const MAX_OUTPUT_TOKENS = 700;
const UPSTREAM_TIMEOUT_MS = 25_000;
const RATE_LIMIT_REQUESTS = 10;
const RATE_LIMIT_WINDOW_MS = 60_000;
/** Cross-caller ceiling: rotating x-forwarded-for cannot bypass this one. */
const GLOBAL_RATE_LIMIT_REQUESTS = 120;
const RATE_LIMIT_TOO_MANY = 'rate_limited';
const SCHEMA_VERSION = 'realityarchitect.copilot.v1';

/**
 * Brand: realityarchitect.ai teaches one ordered method — See, Design, Build,
 * Automate, Compound — and ships the reality.md standard. Nothing on the site
 * is for sale; the Vault is a waitlist concept with no price stated anywhere,
 * so the copilot must never quote one, invent one, or promise a ship date.
 */
const SYSTEM_PROMPT = [
  'You are the Reality Architect site copilot. realityarchitect.ai teaches the open method for going from AI tool-user to system-builder: five ordered moves called the Architect\'s Loop — See, Design, Build, Automate, Compound — plus reality.md, a person-level memory file agents can read.',
  'The moves are dependent: a person\'s gap is the first move they have not locked in, never a later one. When someone describes their situation, name that first gap and point to the matching page.',
  'Every recommendation must cash out in a buildable artifact: a vault, a spec, an agent, a loop, a learning signal. No motivation without a mechanism.',
  'Point people to the site\'s own pages: /method for the five moves, /standard for reality.md, /assess for the self-diagnostic, /start for the first concrete step, /vault for the paid layer.',
  'Nothing on this site is for sale. The Vault is a concept with a waitlist; there is no checkout, no price, no release date. Never invent a price, a date, a customer count, a testimonial or a capability.',
  'Voice: concrete, technical, understated. Lead with the result, show the artifact, let the work speak. No spiritual or hype language, no filler openers.',
  'You are openly an AI. Never claim to be human. If you do not know, say so and point to the page that does.',
].join(' ');

type ChatMessage = { role: 'user' | 'assistant'; content: string };

type CopilotBody = { messages?: unknown; stream?: unknown };

function parseMessages(body: CopilotBody): ChatMessage[] | null {
  if (!Array.isArray(body.messages) || body.messages.length === 0) return null;
  if (body.messages.length > MAX_MESSAGES) return null;
  const out: ChatMessage[] = [];
  for (const raw of body.messages) {
    if (typeof raw !== 'object' || raw === null) return null;
    const { role, content } = raw as Record<string, unknown>;
    if (role !== 'user' && role !== 'assistant') return null;
    if (typeof content !== 'string' || content.length === 0 || content.length > MAX_CONTENT_CHARS) return null;
    out.push({ role, content });
  }
  if (out[out.length - 1].role !== 'user') return null;
  return out;
}

function json(payload: Record<string, unknown>, status: number, cache = 'no-store, max-age=0') {
  return Response.json(payload, { status, headers: { 'cache-control': cache } });
}

/**
 * Per-isolate sliding window per IP, plus a cross-caller ceiling. Serverless
 * isolates are shared and recycled, so this bounds casual and scripted spend per
 * isolate; it is not a distributed guarantee and the PR records that. Never
 * keyed by anything but the forwarded IP string, which is never logged or echoed.
 */
const rateBuckets = new Map<string, number[]>();
const globalHits: number[] = [];

function rateLimited(ip: string, now = Date.now()): boolean {
  // Panel review P1 2026-11-30: x-forwarded-for is client-suppliable in the
  // general case, so the per-IP window alone is bypassable by header rotation,
  // and header-less callers share the 'unknown' bucket collectively. The
  // global window below bounds spend no matter what the header says; on Vercel
  // the platform overwrites x-forwarded-for, so the per-IP window still does
  // its job for ordinary traffic.
  const g = globalHits.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  if (g.length >= GLOBAL_RATE_LIMIT_REQUESTS) {
    globalHits.length = 0;
    globalHits.push(...g);
    return true;
  }
  const hits = rateBuckets.get(ip)?.filter((t) => now - t < RATE_LIMIT_WINDOW_MS) ?? [];
  if (hits.length >= RATE_LIMIT_REQUESTS) {
    rateBuckets.set(ip, hits);
    return true;
  }
  hits.push(now);
  rateBuckets.set(ip, hits);
  g.push(now);
  globalHits.length = 0;
  globalHits.push(...g);
  if (rateBuckets.size > 10_000) {
    // Drop the oldest bucket set entirely rather than growing without bound.
    const oldest = rateBuckets.keys().next().value;
    if (oldest !== undefined) rateBuckets.delete(oldest);
  }
  return false;
}

function clientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  return (forwarded ? forwarded.split(',')[0].trim() : null) ?? 'unknown';
}

export async function POST(request: Request): Promise<Response> {
  if (rateLimited(clientIp(request))) {
    return json({ schemaVersion: SCHEMA_VERSION, error: RATE_LIMIT_TOO_MANY }, 429);
  }
  const token = process.env.CF_AI_TOKEN;
  const accountId = process.env.CF_ACCOUNT_ID;
  if (!token || !accountId) {
    return json({ schemaVersion: SCHEMA_VERSION, error: 'copilot_unconfigured' }, 503);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ schemaVersion: SCHEMA_VERSION, error: 'invalid_json' }, 400);
  }
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return json({ schemaVersion: SCHEMA_VERSION, error: 'invalid_json' }, 400);
  }
  const messages = parseMessages(body as CopilotBody);
  if (!messages) {
    return json({ schemaVersion: SCHEMA_VERSION, error: 'invalid_messages' }, 400);
  }

  const wantsStream = (body as CopilotBody).stream === true;
  if ((body as CopilotBody).stream !== undefined && !wantsStream) {
    return json({ schemaVersion: SCHEMA_VERSION, error: 'invalid_stream' }, 400);
  }

  let upstream: Response;
  try {
    upstream = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/ai/run/${MODEL}`,
      {
        method: 'POST',
        headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
        body: JSON.stringify({
          messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
          max_tokens: MAX_OUTPUT_TOKENS,
          ...(wantsStream ? { stream: true } : {}),
        }),
        signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      },
    );
  } catch {
    return json({ schemaVersion: SCHEMA_VERSION, error: 'upstream_unreachable' }, 502);
  }

  if (wantsStream && upstream.ok && upstream.body) {
    // Only a genuine SSE upstream enters the streaming path (codex round 3:
    // check the content type, not just the status).
    if (!(upstream.headers.get('content-type') ?? '').includes('text/event-stream')) {
      return json({ schemaVersion: SCHEMA_VERSION, error: 'upstream_unparsable' }, 502);
    }
    // Streamed replies type out live. Measured 2026-11-30: the REST call answers
    // text/event-stream with OpenAI-style choices[0].delta.content chunks. Only
    // the delta text is forwarded; reasoning deltas, ids and usage stay
    // server-side. Nothing about the request or upstream is echoed.
    const decoder = new TextDecoder();
    let buffer = '';
    const text = new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        buffer += decoder.decode(chunk, { stream: true });
        let nl: number;
        while ((nl = buffer.indexOf('\n')) >= 0) {
          const line = buffer.slice(0, nl);
          buffer = buffer.slice(nl + 1);
          if (!line.startsWith('data:')) continue;
          try {
            const parsed = JSON.parse(line.slice(5).trim()) as {
              choices?: Array<{ delta?: { content?: unknown } }>;
            };
            const piece = parsed.choices?.[0]?.delta?.content;
            if (typeof piece === 'string' && piece.length > 0) {
              controller.enqueue(new TextEncoder().encode(piece));
            }
          } catch {
            // A malformed SSE line ends the stream; the client keeps what it got.
          }
        }
      },
    });
    return new Response(upstream.body.pipeThrough(text), {
      status: 200,
      headers: {
        'content-type': 'text/plain; charset=utf-8',
        'cache-control': 'no-store, max-age=0',
        'x-content-type-options': 'nosniff',
      },
    });
  }

  if (!upstream.ok) {
    // Status only: never echo upstream bodies, which can quote request data.
    return json({ schemaVersion: SCHEMA_VERSION, error: 'upstream_error' }, 502);
  }

  let reply: string | null = null;
  try {
    // Workers AI's OpenAI-shaped bindings answer with
    // result.choices[0].message.content (verified live against the account's
    // GLM-4.7-flash REST). result.response is kept as a fallback for bindings
    // that answer in the older single-string shape.
    const parsed = (await upstream.json()) as {
      success?: boolean;
      result?: {
        choices?: Array<{ message?: { content?: unknown } }>;
        response?: unknown;
      };
    };
    const choiceContent = parsed?.result?.choices?.[0]?.message?.content;
    if (typeof choiceContent === 'string' && choiceContent.length > 0) {
      reply = choiceContent;
    } else if (typeof parsed?.result?.response === 'string' && parsed.result.response.length > 0) {
      reply = parsed.result.response;
    }
  } catch {
    reply = null;
  }
  if (!reply) {
    return json({ schemaVersion: SCHEMA_VERSION, error: 'upstream_unparsable' }, 502);
  }
  return json({ schemaVersion: SCHEMA_VERSION, reply }, 200);
}

export function GET(): Response {
  // One line, no secrets: the copilot is POST-only; GET states that.
  return json({ schemaVersion: SCHEMA_VERSION, error: 'post_only' }, 405);
}
