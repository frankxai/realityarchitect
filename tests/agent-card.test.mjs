import assert from 'node:assert/strict'
import fs from 'node:fs'
import test from 'node:test'

import { renderAgentCard, AGENT_CARD_PATH, MCP_PROTOCOL_VERSION } from '../ax/render/agent-card.mjs'

const read = (path) => fs.readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const site = JSON.parse(read('ax/site.json'))
const card = JSON.parse(read('public/.well-known/agent-card.json'))

test('/.well-known/agent-card.json is in sync with ax/site.json', () => {
  assert.equal(AGENT_CARD_PATH, '/.well-known/agent-card.json')
  assert.deepEqual(card, renderAgentCard(site))
})

test('the card carries every required A2A 1.0 AgentCard field with non-empty values', () => {
  assert.equal(typeof card.name, 'string')
  assert.ok(card.name.trim())
  assert.equal(typeof card.description, 'string')
  assert.ok(card.description.trim())
  assert.equal(typeof card.version, 'string')
  assert.ok(card.version.trim())

  assert.ok(Array.isArray(card.supportedInterfaces) && card.supportedInterfaces.length > 0)
  for (const iface of card.supportedInterfaces) {
    assert.ok(iface && typeof iface === 'object' && !Array.isArray(iface))
    assert.match(iface.url, /^https:\/\/[^/\s]+/)
    assert.equal(typeof iface.protocolBinding, 'string')
    assert.ok(iface.protocolBinding.trim())
    assert.equal(typeof iface.protocolVersion, 'string')
    assert.ok(iface.protocolVersion.trim())
  }

  assert.ok(card.capabilities && typeof card.capabilities === 'object' && !Array.isArray(card.capabilities))
  for (const mode of [...card.defaultInputModes, ...card.defaultOutputModes]) {
    assert.equal(typeof mode, 'string')
    assert.ok(mode.includes('/'), `media type expected, got "${mode}"`)
  }

  assert.ok(Array.isArray(card.skills) && card.skills.length > 0)
  for (const skill of card.skills) {
    for (const field of ['id', 'name', 'description']) {
      assert.equal(typeof skill[field], 'string', `skill.${field}`)
      assert.ok(skill[field].trim(), `skill.${field} is empty`)
    }
    assert.ok(Array.isArray(skill.tags) && skill.tags.every((tag) => typeof tag === 'string'))
  }
})

test('the card only claims the interface that exists: the public MCP endpoint, no invented A2A transport', () => {
  assert.equal(card.supportedInterfaces.length, 1)
  const iface = card.supportedInterfaces[0]
  // The one real machine interface declared in ax/site.json and served by app/api/mcp/route.ts.
  assert.equal(iface.url, site.agent.mcp)
  assert.equal(iface.url, `${site.canonical}/api/mcp`)
  // Custom-binding form (A2A §4.4.6): the site has no A2A JSON-RPC endpoint to point at.
  assert.equal(iface.protocolBinding, 'MCP')
  assert.equal(iface.protocolVersion, MCP_PROTOCOL_VERSION)
  // No streaming, push notifications or extended card: the MCP endpoint is stateless request/response.
  assert.equal(card.capabilities.streaming, false)
  assert.equal(card.capabilities.pushNotifications, false)
  assert.equal(card.capabilities.extendedAgentCard, false)
})

test('skills are exactly the four public MCP tools, never more', () => {
  const toolsSource = read('lib/mcp/tools.ts')
  const block = toolsSource.slice(
    toolsSource.indexOf('export const PUBLIC_TOOLS'),
    toolsSource.indexOf('const RUN'),
  )
  const fromSource = [...block.matchAll(/tool\(\s*'([a-z0-9_]+)'/g)].map((m) => m[1])
  const serverCard = JSON.parse(read('public/.well-known/mcp/server-card.json'))
  const fromServerCard = serverCard.tools.map((t) => t.name)

  assert.deepEqual(card.skills.map((s) => s.id), fromSource)
  assert.deepEqual(card.skills.map((s) => s.id), fromServerCard)
  assert.equal(card.provider.organization, site.entity.legalName)
  assert.equal(card.description, site.oneLiner)
})

test('the agent card is discoverable from the catalog, the routes and agents.md', () => {
  const catalog = JSON.parse(read('public/.well-known/ai-catalog.json'))
  const entry = catalog.resources.find((r) => r.rel === 'agent-card')
  assert.ok(entry, 'ai-catalog lists no agent-card resource')
  assert.equal(entry.href, `${site.canonical}/.well-known/agent-card.json`)

  assert.match(read('app/.well-known/agent.json/route.ts'), /\/\.well-known\/agent-card\.json/)
  assert.match(read('app/agents.md/route.ts'), /\/\.well-known\/agent-card\.json/)
})
