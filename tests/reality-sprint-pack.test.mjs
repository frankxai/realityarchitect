import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'
import { buildRealitySprintPack } from '../lib/reality-sprint-pack.ts'

test('buildRealitySprintPack builds 4-week bridge with Obsidian frontmatter and deterministic fingerprint', () => {
  const input = {
    scene: 'Two songs mixed cleanly in the studio archive.',
    constraint: 'Sessions drift without a fixed start cue.',
    boldMove: 'Book 60 minutes of mastering review before Thursday.',
    cadencePerWeek: 5,
  }
  const pack = buildRealitySprintPack(input)
  const again = buildRealitySprintPack(input)

  assert.equal(pack.schema, 'realityarchitect.sprint_pack.v1')
  assert.equal(pack.cadencePerWeek, 5)
  assert.equal(pack.weeklyMilestones.length, 4)
  assert.match(pack.fingerprint, /^fnv1a64:[a-f0-9]{16}$/)
  assert.equal(pack.fingerprint, again.fingerprint)
  assert.match(pack.realityMd, /created_by: user-local/)
  assert.match(pack.realityMd, /portable: true/)
  assert.match(pack.realityMd, /standard: reality\.md/)
  assert.match(pack.realityMd, /version: "0\.2"/)
  assert.match(pack.realityMd, /## Guardrails/)
  assert.match(pack.realityMd, /## Agent protocol/)
  assert.match(pack.realityMd, /# reality\.md/)
  assert.match(pack.soulMd, /standard: soul\.md/)
  assert.match(pack.soulMd, /version: "0\.1"/)
  assert.match(pack.soulMd, /# soul\.md/)
  assert.match(pack.sprintMd, /Book 60 minutes of mastering review/)

  const parsed = JSON.parse(pack.json)
  assert.equal(parsed.weeklyMilestones.length, 4)
  assert.equal(parsed.fingerprint, pack.fingerprint)
})

test('buildRealitySprintPack strips control chars, enforces bounds, and clamps extreme cadences', () => {
  const dirty = buildRealitySprintPack({
    scene: 'First\n\t\x00line   clean ' + 'a'.repeat(400),
    cadencePerWeek: 99,
  })
  assert.equal(dirty.cadencePerWeek, 7)
  assert.ok(dirty.scene.length <= 260)
  assert.equal(/[\x00-\x1F\x7F]/.test(dirty.scene), false)

  const low = buildRealitySprintPack({ cadencePerWeek: -3 })
  assert.equal(low.cadencePerWeek, 1)
})

test('ThresholdSprintPack enforces strict browser-local privacy and zero claim violations', () => {
  const ui = readFileSync(
    join(process.cwd(), 'components', 'ThresholdSprintPack.tsx'),
    'utf8',
  )
  assert.equal(/\b(fetch|XMLHttpRequest|WebSocket)\s*\(/.test(ui), false)
  assert.equal(/\b(localStorage|sessionStorage|indexedDB)\b/.test(ui), false)
  assert.equal(/URL\.createObjectURL/.test(ui), true)
  assert.equal(/addEventListener\(['"]pagehide['"]/.test(ui), true)
  assert.equal(/minmax\(min\(100%,\s*260px\),\s*1fr\)/.test(ui), true)
})
