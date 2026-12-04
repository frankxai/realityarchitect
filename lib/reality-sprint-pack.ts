export interface RealitySprintInput {
  scene?: string
  constraint?: string
  boldMove?: string
  cadencePerWeek?: number
}

export interface SprintWeekMilestone {
  week: number
  focus: string
  repsTarget: number
  boldAction: string
}

export interface RealitySprintPack {
  schema: 'realityarchitect.sprint_pack.v1'
  fingerprint: string
  scene: string
  constraint: string
  boldMove: string
  cadencePerWeek: number
  weeklyMilestones: SprintWeekMilestone[]
  realityMd: string
  soulMd: string
  sprintMd: string
  json: string
}

function cleanText(raw: string | undefined, fallback: string, max = 260): string {
  const clean = (raw ?? '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max)
  return clean || fallback
}

function clampCadence(raw: number | undefined): number {
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return 3
  return Math.min(7, Math.max(1, Math.round(raw)))
}

/**
 * Deterministic browser-safe FNV-1a 64-bit hex fingerprint for verifying exported pack integrity.
 */
function computeFingerprint(text: string): string {
  let high = 0xcbf29ce4n
  let low = 0x84222325n
  const prime = 0x100000001b3n
  let hash = (high << 32n) | low
  const mask = 0xffffffffffffffffn
  for (let i = 0; i < text.length; i += 1) {
    hash ^= BigInt(text.charCodeAt(i))
    hash = (hash * prime) & mask
  }
  return `fnv1a64:${hash.toString(16).padStart(16, '0')}`
}

export function buildRealitySprintPack(
  input: RealitySprintInput,
): RealitySprintPack {
  const scene = cleanText(
    input.scene,
    'Morning light on a desk where one finished body of work is ready to share.',
  )
  const constraint = cleanText(
    input.constraint,
    'Unstructured mornings slip into reactive scrolling before creative work begins.',
  )
  const boldMove = cleanText(
    input.boldMove,
    'Send one honest preview to two trusted readers and ask for concrete notes by Friday.',
  )
  const cadencePerWeek = clampCadence(input.cadencePerWeek)

  const weeklyMilestones: SprintWeekMilestone[] = [
    {
      week: 1,
      focus: 'Baseline rep rhythm & boundary lock',
      repsTarget: cadencePerWeek,
      boldAction: `Establish the cue that removes "${constraint}" before session one.`,
    },
    {
      week: 2,
      focus: 'Artifact assembly under time cap',
      repsTarget: cadencePerWeek,
      boldAction: boldMove,
    },
    {
      week: 3,
      focus: 'External contact & observational log',
      repsTarget: cadencePerWeek,
      boldAction: 'Record what actually happened without inflating signs or promises.',
    },
    {
      week: 4,
      focus: 'Review cycle & next 30-day decision',
      repsTarget: cadencePerWeek,
      boldAction: 'Export updated reality.md and decide whether to keep, narrow, or close this bridge.',
    },
  ]

  const fingerprint = computeFingerprint(
    JSON.stringify({ scene, constraint, boldMove, cadencePerWeek, weeklyMilestones }),
  )

  const realityMd = [
    '---',
    'created_by: user-local',
    'portable: true',
    `fingerprint: "${fingerprint}"`,
    '---',
    '',
    '# reality.md',
    '',
    '## Desired scene',
    scene,
    '',
    '## Present constraint (honest inventory)',
    constraint,
    '',
    '## Weekly reps & bold move',
    `- Planned reps per week: ${cadencePerWeek}`,
    `- Bold move: ${boldMove}`,
    '',
  ].join('\n')

  const soulMd = [
    '---',
    'created_by: user-local',
    'portable: true',
    `fingerprint: "${fingerprint}"`,
    '---',
    '',
    '# soul.md',
    '',
    '## Commitments',
    '- Observe what happened separately from what it might mean.',
    '- Keep all notes editable and portable on disk.',
    `- Target scene: ${scene}`,
    '',
  ].join('\n')

  const sprintMd = [
    '---',
    'schema: realityarchitect.sprint_pack.v1',
    'created_by: user-local',
    'portable: true',
    `fingerprint: "${fingerprint}"`,
    '---',
    '',
    '# 30-Day Reality Sprint Pack',
    '',
    `- **Schema:** \`realityarchitect.sprint_pack.v1\``,
    `- **Integrity Fingerprint:** \`${fingerprint}\``,
    `- **Planned cadence:** ${cadencePerWeek} reps / week`,
    `- **Scene:** ${scene}`,
    `- **Constraint:** ${constraint}`,
    `- **Bold move:** ${boldMove}`,
    '',
    '## Four-Week Bridge',
    ...weeklyMilestones.map(
      (m) => `### Week ${m.week} — ${m.focus}\n- Target reps: ${m.repsTarget}\n- Bold move: ${m.boldAction}\n`,
    ),
    '---',
    '',
    realityMd,
    soulMd,
  ].join('\n')

  const payload = {
    schema: 'realityarchitect.sprint_pack.v1' as const,
    fingerprint,
    scene,
    constraint,
    boldMove,
    cadencePerWeek,
    weeklyMilestones,
    realityMd,
    soulMd,
  }

  return {
    ...payload,
    sprintMd,
    json: JSON.stringify(payload, null, 2),
  }
}
