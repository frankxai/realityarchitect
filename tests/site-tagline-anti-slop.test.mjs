import assert from 'node:assert/strict'
import fs from 'node:fs'
import test from 'node:test'

const siteSource = fs.readFileSync(new URL('../lib/site.ts', import.meta.url), 'utf8')

test('lib/site.ts replaces the triad cliché tagline cleanly', () => {
  assert.doesNotMatch(siteSource, /Imagine it\.\s*Build it\.\s*Witness it\./i)
  assert.doesNotMatch(siteSource, /create.*imagine.*architect/i)
  assert.match(siteSource, /tagline:\s*'A local-first life practice, exported as Markdown\.'/)
})
