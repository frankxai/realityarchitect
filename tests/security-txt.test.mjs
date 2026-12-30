import assert from 'node:assert/strict'
import fs from 'node:fs'
import test from 'node:test'

const read = (path) => fs.readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')

test('public/.well-known/security.txt carries the RFC 9116 required fields', () => {
  const body = read('public/.well-known/security.txt')
  const lines = body.split(/\r?\n/).filter((line) => line.trim() && !line.trim().startsWith('#'))
  const fields = lines.map((line) => {
    const at = line.indexOf(':')
    assert.ok(at > 0, `not a "Field: value" line: ${line}`)
    return [line.slice(0, at).trim().toLowerCase(), line.slice(at + 1).trim()]
  })
  const contacts = fields.filter(([key]) => key === 'contact').map(([, value]) => value)
  const expires = fields.find(([key]) => key === 'expires')?.[1]
  const canonical = fields.find(([key]) => key === 'canonical')?.[1]

  assert.ok(contacts.length >= 1, 'RFC 9116 requires at least one Contact')
  assert.match(contacts[0], /^mailto:[^@\s]+@[^@\s]+$/)
  assert.ok(expires, 'RFC 9116 requires Expires')
  const when = Date.parse(expires)
  assert.ok(Number.isFinite(when), `Expires is not a parseable date: ${expires}`)
  assert.ok(when > Date.now(), 'Expires must be in the future')
  assert.equal(canonical, 'https://www.realityarchitect.ai/.well-known/security.txt')
})

test('public/llms.txt keeps an H1 and markdown link sections per llmstxt.org', () => {
  const body = read('public/llms.txt')
  assert.match(body.trimStart(), /^# \S/)
  const links = body.match(/\[[^\]\n]+\]\([^)\s]+\)/g) ?? []
  assert.ok(links.length >= 5, `expected markdown links, found ${links.length}`)
  assert.match(body, /## Key pages/)
  for (const route of ['/method', '/standard', '/assess', '/library', '/llms-full.txt']) {
    assert.ok(body.includes(`https://www.realityarchitect.ai${route}`), `llms.txt lost ${route}`)
  }
})
