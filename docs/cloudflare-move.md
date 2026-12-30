# Moving realityarchitect.ai to Cloudflare Workers

Written 26 December 2026. Nothing here is live: no deploy, domain, secret or paid setting was touched. `pnpm build` and Vercel work as before.

## Shape and why

Shape A, static files plus a small Worker. Every page is already rendered at build time. Only `/api/mcp` and `/api/waitlist` need code. Vinext was not tried because this simpler shape passed.

## Commands

- Build: `pnpm run build:cloudflare`
- Deploy: `npx wrangler@4.177.0 deploy`

## How it works

| File | Job |
|---|---|
| `scripts/build-cloudflare.mjs` | Exports the pages to `out/`, with `app/api` set aside for the export only. Collects the files the MCP endpoint reads. Resizes the pictures. |
| `cloudflare/worker.ts` | Answers the two API routes with their own code, and trailing slashes with a 308 that keeps a sign-up's body. |
| `cloudflare/image-loader.ts` | Points at the resized pictures: WebP, quality 75, as `next/image` makes them. No paid image service. The address carries a fingerprint of the picture. |
| `cloudflare/files.ts` | Gives the MCP endpoint its files; Workers has no project folder. |
| `cloudflare/_headers`, `cloudflare/_redirects` | The headers and the redirect from `next.config.mjs`. `tests/cloudflare.test.mjs` fails if they drift. |

`manifest`, `robots`, `sitemap`, `apple-icon` and `opengraph-image` now say `force-static`, which the export demands. They already were static.

## Proof, run in a container on 26 December 2026

- 196 requests, `wrangler dev` against `next start`: every page, public file, redirect and 404, the methods of both API routes, refused sign-ups, and MCP calls for all 30 days and all 9 skills. 174 gave the same answer: status, redirect target, headers, visible text, head tags, links and JSON-LD.
- The 22 others are explained:
  - `/index`: 307 to the homepage instead of 404.
  - `//method`: 307 instead of 308, same target.
  - 3 non-GET requests to `/nope`: 405 instead of 404.
  - 2 requests to `/robots.txt`: `charset=utf-8` added.
  - 15 non-GET requests to pages and files: 405 on both, without the `allow` header.
- A complete sign-up, with a stand-in for the FrankX subscriber address behind both servers: same answer (200) and the same body sent on. No real sign-up was made.
- Layout: 19 computed styles of every element on 18 pages at 375 and 1440 px. No difference.
- Weight, uncompressed: homepage and Library within 1%. Pictures weigh the same on `/`, `/threshold` and `/library` at both widths.
- `wrangler deploy --dry-run`: 92 KiB compressed. Limit 10 MB.
- `pnpm gate` passes with 413 tests. `estate-guard`: no high finding. Both builds pass.
- Not run: a comparison with the live site. This container may not reach realityarchitect.ai.

## Names to set

No secrets and no Worker variables. The waitlist posts to `https://www.frankx.ai/api/subscribe` without a key.

Optional build variables, because they end up in browser code: `NEXT_PUBLIC_DD_RUM_APPLICATION_ID`, `NEXT_PUBLIC_DD_RUM_CLIENT_TOKEN`, `NEXT_PUBLIC_DD_RUM_SAMPLE_RATE`, `NEXT_PUBLIC_DD_RUM_ENV` (`components/DatadogRum.tsx`).

`VERCEL_GIT_COMMIT_SHA` (`app/sw.js/route.ts`) is not needed. Without it each build gets a new version from the time.

Crons: none.

## Only on Vercel today

The code calls `https://www.realityarchitect.ai` the main address, so the redirect from `realityarchitect.ai` is probably a Vercel domain setting. Check it in the Vercel dashboard; it could not be read from here.

## Switch-over, each step after Frank's yes

1. Connect Workers Builds to this branch with the two commands above.
2. Compare the `workers.dev` address with the live site.
3. Merge, and point the build trigger to `main`.
4. Add a Worker route for `www.realityarchitect.ai/*` on the proxied record. Recreate the apex redirect at Cloudflare before Vercel is ever removed.
5. After a week without trouble, decide about the Vercel project.

Way back: remove the route.

Opening the Complete Edition later works as today: its price and checkout link are in `lib/programs/complete-edition.ts` and need a new build.

## Noticed, not fixed

- `/api/waitlist` has no limit on requests and no check of where a request comes from (`app/api/waitlist/route.ts`), so anyone can send sign-ups through it. The same on Vercel.
- If the FrankX address cannot be reached at all, that route answers 500 without a message instead of its own 502.
- The privacy page says no analytics provider is active. That stops being true if the Datadog build variables are set.
- `loop-blueprint.png` and `reality-spec.png` in `public/images` weigh 608 and 447 KB.

## Review findings

26 December 2026.

- **Fixed: a replaced public picture stayed old.** Resized files are cached for a year, and a picture in `public` kept one address. The address now carries a fingerprint of its content, for example `/_next/static/resized/1080-c5f449e373/images/imaginal-threshold.webp.webp`. Imported pictures already had one in their name.
- **Not reproduced: `/waitlist` without the configured headers.** Under `wrangler dev` 4.177.0 the 308 from `_redirects` carries every header from the `/*` rule in `_headers`, so the code is unchanged. Cloudflare's documentation could not be reached from this container; check the answer again on the `workers.dev` address.
