import assert from 'node:assert/strict'
import test from 'node:test'
import { buildRealitySprintPack } from '../lib/reality-sprint-pack.ts'

test('buildRealitySprintPack builds 4-week bridge and exports Markdown + JSON locally', () => {
  const pack = buildRealitySprintPack({
    scene: 'Two songs mixed cleanly in the studio archive.',
    constraint: 'Sessions drift without a fixed start cue.',
    boldMove: 'Book 60 minutes of mastering review before Thursday.',
    cadencePerWeek: 5,
  })

  assert.equal(pack.schema, 'realityarchitect.sprint_pack.v1')
  assert.equal(pack.cadencePerWeek, 5)
  assert.equal(pack.weeklyMilestones.length, 4)
  assert.match(pack.realityMd, /# reality\.md/)
  assert.match(pack.soulMd, /# soul\.md/)
  assert.match(pack.sprintMd, /Book 60 minutes of mastering review/)

  const parsed = JSON.parse(pack.json)
  assert.equal(parsed.weeklyMilestones.length, 4)
  assert.equal(parsed.cadencePerWeek, 5)
})

test('buildRealitySprintPack clamps extreme cadences and empty fields safely', () => {
  const clamped = buildRealitySprintPack({ cadencePerWeek: 99 })
  assert.equal(clamped.cadencePerWeek, 7)
  assert.ok(clamped.scene.length > 0)

  const low = buildRealitySprintPack({ cadencePerWeek: -3 })
  assert.equal(low.cadencePerWeek, 1)
})
