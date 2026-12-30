/**
 * A2A Agent Card (A5): /.well-known/agent-card.json per the A2A Protocol v1.0.0
 * AgentCard schema (a2a-protocol.org/latest/specification/ §4.4.1, §8.2).
 *
 * The card describes what an agent can actually do here, and nothing more.
 * This site has no A2A JSON-RPC endpoint, so supportedInterfaces names the one
 * real machine interface — the public, read-only MCP endpoint at /api/mcp —
 * using the spec's open custom-binding form (§4.4.6: protocolBinding is an
 * open string; §5.8 covers custom bindings) with that endpoint's contract
 * version. It does not claim streaming or push notifications: the MCP endpoint
 * is stateless request/response. Skills are the four public MCP tools, derived
 * from the same `agent.actions` lines the MCP server card renders, so the two
 * discovery documents cannot disagree about what exists.
 */

export const AGENT_CARD_PATH = '/.well-known/agent-card.json'

/** The A2A protocol version this card is written against. */
export const A2A_PROTOCOL_VERSION = '1.0'

/** The MCP contract version declared by the endpoint's server card. */
export const MCP_PROTOCOL_VERSION = '2025-06-18'

/** Card contract version: the same 1.0.0 the MCP server card's serverInfo carries. */
export const AGENT_CARD_VERSION = '1.0.0'

export function renderAgentCard(m) {
  const a = m.agent || {}
  if (!a.mcp || !a.actions?.length) return null
  // actions are "<tool_name> — <description>" (ax/site.json), the same lines
  // the MCP server card parses, so the skill ids are the real tool names.
  const skills = a.actions.map((action) => {
    const [rawName, ...rest] = String(action).split('—')
    const toolName = rawName.trim()
    const description = rest.join('—').trim() || `${toolName} on ${m.name}`
    const id = toolName.replace(/[^a-z0-9_]+/gi, '_').toLowerCase()
    const tags = [...new Set([m.id, ...id.split('_').filter((t) => t.length > 1)])]
    return { id, name: toolName, description, tags }
  })
  return {
    name: m.name,
    description: m.oneLiner,
    version: AGENT_CARD_VERSION,
    provider: {
      organization: m.entity?.legalName || m.brand || m.name,
      url: m.canonical,
    },
    documentationUrl: `${m.canonical}/agents.md`,
    capabilities: {
      streaming: false,
      pushNotifications: false,
      extendedAgentCard: false,
    },
    supportedInterfaces: [
      {
        url: a.mcp,
        protocolBinding: 'MCP',
        protocolVersion: MCP_PROTOCOL_VERSION,
      },
    ],
    defaultInputModes: ['application/json', 'text/plain'],
    defaultOutputModes: ['application/json', 'text/plain'],
    skills,
  }
}
