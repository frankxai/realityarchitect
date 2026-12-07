'use client'

import { useState } from 'react'
import styles from './RealityContractDiagram.module.css'

const VERBS = [
  {
    id: 'READ',
    step: '01',
    direction: 'Contract -> Agent',
    source: '~/reality.md + ~/soul.md',
    target: 'Session context',
    summary: 'Load Identity, Aims, State, and Guardrails before acting on any task.',
    activeSections: ['Identity', 'Aims', 'State', 'Guardrails'],
    activeFiles: ['decisions/', 'loops/'],
  },
  {
    id: 'SURFACE',
    step: '02',
    direction: 'Signal -> Human',
    source: 'Attention + Aims',
    target: '~/.reality/loops/',
    summary: 'Filter incoming inputs against Aims and Attention so signal rises and noise stays muted.',
    activeSections: ['Aims', 'Attention'],
    activeFiles: ['loops/'],
  },
  {
    id: 'PROPOSE',
    step: '03',
    direction: 'Agent -> Human',
    source: 'Identity + Systems',
    target: 'Next reversible act',
    summary: 'Recommend the smallest verifiable next move that votes for the declared Identity.',
    activeSections: ['Identity', 'Systems', 'Environment'],
    activeFiles: ['decisions/'],
  },
  {
    id: 'LOG',
    step: '04',
    direction: 'Agent -> ~/.reality/',
    source: 'Feedback',
    target: 'witness-ledger.jsonl + snapshots/',
    summary: 'Append outcomes as reported fact, meaning, and action — never silently or without review.',
    activeSections: ['Feedback'],
    activeFiles: ['witness-ledger.jsonl', 'snapshots/'],
  },
  {
    id: 'GUARD',
    step: '05',
    direction: 'Guardrails -> Execution',
    source: 'Guardrails + Agent Charter',
    target: 'Fail-closed boundary',
    summary: 'Refuse any action that crosses Guardrails, consent boundaries, or external spend/send limits.',
    activeSections: ['Guardrails', 'State'],
    activeFiles: ['decisions/', 'snapshots/'],
  },
] as const

const CONTRACT_SECTIONS = [
  'Identity',
  'Aims',
  'Attention',
  'State',
  'Systems',
  'Environment',
  'Feedback',
  'Guardrails',
] as const

const STATE_FILES = [
  { name: 'witness-ledger.jsonl', note: 'Fact, meaning & action' },
  { name: 'snapshots/', note: 'User-approved seals' },
  { name: 'decisions/', note: 'Choices & review dates' },
  { name: 'loops/', note: 'Active supervised runs' },
] as const

const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg'

export function RealityContractDiagram() {
  const [selectedVerbIndex, setSelectedVerbIndex] = useState(0)
  const active = VERBS[selectedVerbIndex]

  return (
    <section
      aria-labelledby="contract-topology-title"
      className="relative overflow-hidden rounded-2xl border border-border bg-bg/90 p-4 sm:p-6"
    >
      <div className="pointer-events-none absolute inset-0 blueprint opacity-65" />
      <div className="relative">
        <div className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-[0.68rem] font-semibold tracking-[0.04em] text-accent">
              Contract topology · semantic specification
            </p>
            <h2 id="contract-topology-title" className="mt-1 text-lg font-bold text-ink sm:text-2xl">
              How ~/reality.md, ~/soul.md, and ~/.reality/ wire together
            </h2>
          </div>
          <span className="inline-flex w-fit rounded-full border border-accent/35 bg-accent/10 px-3 py-1 font-mono text-[0.68rem] text-accent">
            {active.step} · {active.id} ({active.direction})
          </span>
        </div>

        {/* Interactive protocol verb selector */}
        <div
          className="mt-4 flex flex-wrap gap-2"
          role="tablist"
          aria-label="Inspect agent protocol verb flow"
        >
          {VERBS.map((verb, index) => {
            const selected = index === selectedVerbIndex
            return (
              <button
                key={verb.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setSelectedVerbIndex(index)}
                className={`rounded-md border px-3 py-2 font-mono text-xs transition-colors motion-reduce:transition-none ${focusRing} ${
                  selected
                    ? 'border-accent bg-accent/15 text-ink'
                    : 'border-border bg-surface/80 text-muted hover:border-accent/50 hover:text-ink'
                }`}
              >
                <span className="text-accent">{verb.step}</span> {verb.id}
              </button>
            )
          })}
        </div>

        <p className="mt-3 text-sm leading-relaxed text-muted">{active.summary}</p>

        {/* Three-zone semantic HTML + authored SVG schematic */}
        <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_7.5rem_1fr] lg:items-stretch">
          {/* Left: Human-authored contract */}
          <div className="rounded-xl border border-border bg-surface/85 p-4">
            <div className="flex items-center justify-between border-b border-border pb-2.5">
              <span className="font-mono text-xs font-bold text-ink">~/reality.md</span>
              <span className="font-mono text-[0.65rem] text-accent">Contract · 8 sections</span>
            </div>
            <ul className="mt-3 grid grid-cols-2 gap-1.5">
              {CONTRACT_SECTIONS.map((section) => {
                const highlighted = (active.activeSections as readonly string[]).includes(section)
                return (
                  <li
                    key={section}
                    className={`rounded border px-2.5 py-1.5 font-mono text-[0.72rem] transition-colors motion-reduce:transition-none ${
                      highlighted
                        ? 'border-accent/60 bg-accent/12 text-ink'
                        : 'border-border/80 bg-bg/50 text-muted'
                    }`}
                  >
                    ## {section}
                  </li>
                )
              })}
            </ul>
            <div className="mt-3 rounded-lg border border-dawn/30 bg-dawn/5 px-3 py-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-dawn">~/soul.md</span>
                <span className="font-mono text-[0.62rem] text-dawn/80">Inner register</span>
              </div>
              <p className="mt-1 text-xs text-muted">
                Values, vows, scene, and voice — meaning kept separate from mechanism.
              </p>
            </div>
          </div>

          {/* Center: Authored SVG signal connector */}
          <div className="hidden lg:flex flex-col items-center justify-center" aria-hidden="true">
            <svg viewBox="0 0 120 220" className="h-52 w-full">
              <path
                d="M 4 56 C 48 56, 72 110, 116 110"
                fill="none"
                stroke="#5b8cff"
                strokeWidth="1.6"
                className={styles.busPath}
              />
              <path
                d="M 4 110 L 116 110"
                fill="none"
                stroke="rgba(91, 140, 255, 0.55)"
                strokeWidth="1.5"
                className={styles.busPath}
              />
              <path
                d="M 4 166 C 48 166, 72 110, 116 110"
                fill="none"
                stroke="#e8d5ad"
                strokeWidth="1.25"
                strokeDasharray="4 4"
                className={styles.busPath}
              />
              <circle cx="60" cy="110" r="18" fill="#06070c" stroke="#5b8cff" strokeWidth="1.5" />
              <text
                x="60"
                y="114"
                textAnchor="middle"
                fill="#e8eaf2"
                fontSize="10"
                fontWeight="700"
                fontFamily="var(--font-mono)"
              >
                {active.step}
              </text>
            </svg>
            <span className="font-mono text-[0.65rem] text-accent">{active.id}</span>
          </div>

          {/* Right: ~/.reality/ state vault */}
          <div className="rounded-xl border border-border bg-surface/85 p-4">
            <div className="flex items-center justify-between border-b border-border pb-2.5">
              <span className="font-mono text-xs font-bold text-ink">~/.reality/</span>
              <span className="font-mono text-[0.65rem] text-muted">Local state</span>
            </div>
            <ul className="mt-3 space-y-2">
              {STATE_FILES.map((file) => {
                const highlighted = (active.activeFiles as readonly string[]).includes(file.name)
                return (
                  <li
                    key={file.name}
                    className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 transition-colors motion-reduce:transition-none ${
                      highlighted
                        ? 'border-accent/60 bg-accent/12'
                        : 'border-border/80 bg-bg/50'
                    }`}
                  >
                    <span className={`font-mono text-xs ${highlighted ? 'font-semibold text-ink' : 'text-muted'}`}>
                      {file.name}
                    </span>
                    <span className="text-xs text-muted">{file.note}</span>
                  </li>
                )
              })}
            </ul>
            <p className="mt-3 font-mono text-[0.68rem] text-muted">
              Route: <span className="text-ink">{active.source}</span> → <span className="text-accent">{active.target}</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
