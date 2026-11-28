import assert from 'node:assert/strict'
import fs from 'node:fs'
import test from 'node:test'

const siteSource = fs.readFileSync(new URL('../lib/site.ts', import.meta.url), 'utf8')

test('lib/site.ts replaces the triad cliché tagline without duplicating OG subtitle text', () => {
  assert.doesNotMatch(siteSource, /Imagine it\.\s*Build it\.\s*Witness it\./i)
  assert.doesNotMatch(siteSource, /create.*imagine.*architect/i)
  const taglineMatch = siteSource.match(/tagline:\s*'([^']+)'/)
  assert.ok(taglineMatch, 'expected site.tagline string literal')
  assert.equal(taglineMatch[1], 'Author the life you are building toward.')
  assert.doesNotMatch(taglineMatch[1], /local-first|Markdown/i)
})
