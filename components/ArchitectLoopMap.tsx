'use client'

import Link from 'next/link'
import { useState } from 'react'
import styles from './ArchitectLoopMap.module.css'

const MOVES = [
  {
    n: '01',
    move: 'See',
    build: 'reality.md',
    buys: 'agents stop guessing',
    detail: 'A memory layer your agents can read before they act.',
    acceptance: 'An agent finds the latest decision and cites its source.',
    guardrail: 'Exclude secrets and private material the workflow does not need.',
    x: 80,
  },
  {
    n: '02',
    move: 'Design',
    build: 'one spec',
    buys: 'decisions stop leaking',
    detail: 'A written contract for the repeating job you want handled.',
    acceptance: 'Another person can explain input, output, owner, and stop condition.',
    guardrail: 'Do not automate an ambiguous job.',
    x: 245,
  },
  {
    n: '03',
    move: 'Build',
    build: 'one agent',
    buys: 'first hour returns',
    detail: 'A small named worker with one job and visible boundaries.',
    acceptance: 'Completes one representative fixture and fails safely on invalid input.',
    guardrail: 'Limit permissions and tools to the named job.',
    x: 410,
  },
  {
    n: '04',
    move: 'Automate',
    build: 'one loop',
    buys: 'repetition becomes supervised',
    detail: 'A trigger, an agent, a review gate, a handoff, and a clear done state.',
    acceptance: 'One run produces an output, review state, failure path, and receipt.',
    guardrail: 'Keep consequential actions human-approved.',
    x: 575,
  },
  {
    n: '05',
    move: 'Compound',
    build: 'one signal',
    buys: 'the system learns',
    detail: 'A scoring layer that biases the next run toward what worked.',
    acceptance: 'Two runs can be compared using the same evidence-backed score.',
    guardrail: 'Never let proxy metrics silently replace the real outcome.',
    x: 740,
  },
] as const

const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg'

export function ArchitectLoopMap({ variant = 'home' }: { variant?: 'home' | 'method' }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const selected = MOVES[activeIndex]

  return (
    <div className="relative overflow-hidden rounded-[1.35rem] border border-border bg-bg/90 p-3 shadow-[0_24px_90px_rgba(0,0,0,0.3)] sm:p-5">
      <div className="pointer-events-none absolute inset-0 blueprint opacity-70" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(91,140,255,0.16),transparent_42%),linear-gradient(180deg,rgba(255,255,255,0.03),transparent_45%)]" />

      <div className="relative flex flex-col gap-4">
        <div className="flex flex-col gap-2 border-b border-border pb-3 sm:flex-row sm:items-start sm:justify-between sm:gap-3 sm:pb-4">
          <div>
            <p className="font-mono text-[0.65rem] font-semibold tracking-[0.04em] text-accent">
              Five-Move Method Map
            </p>
            <h2 className="mt-1 text-lg font-bold tracking-tight text-ink sm:text-2xl">
              The Architect&apos;s Loop, as a build order
            </h2>
          </div>
          <div className="max-w-[19rem] rounded-lg border border-accent/30 bg-accent/10 px-3 py-2 max-sm:hidden">
            <p className="font-mono text-[0.62rem] font-semibold tracking-[0.04em] text-accent">
              Inspecting move {selected.n}
            </p>
            <p className="mt-1 text-sm font-semibold text-ink">
              {selected.move} → {selected.build}
            </p>
          </div>
        </div>

        {/* Interactive authored SVG instrument schematic */}
        <div className="rounded-xl border border-border bg-surface/75 p-3 sm:p-4">
          <div className="hidden sm:block">
            <svg
              viewBox="0 0 820 148"
              className="h-auto w-full"
              role="img"
              aria-label="Five-Move Method Map dependency diagram from See through Design, Build, Automate, and Compound, with a feedback return loop to See."
            >
              {/* Coordinate calibration ticks */}
              <g stroke="rgba(150, 156, 178, 0.2)" strokeWidth="1">
                <line x1="24" y1="20" x2="796" y2="20" />
                {MOVES.map((m) => (
                  <line key={m.n} x1={m.x} y1="16" x2={m.x} y2="24" />
                ))}
              </g>

              {/* Base dependency spine */}
              <line
                x1="80"
                y1="70"
                x2="740"
                y2="70"
                stroke="rgba(91, 140, 255, 0.22)"
                strokeWidth="1.5"
              />

              {/* Active progress trace with CSS stroke-dashoffset reveal */}
              <path
                d={`M 80 70 L ${selected.x} 70`}
                fill="none"
                stroke="#5b8cff"
                strokeWidth="2"
                className={styles.trace}
              />

              {/* Compound -> See feedback return arc */}
              <path
                d="M 740 94 C 660 138, 160 138, 80 94"
                fill="none"
                stroke="rgba(232, 213, 173, 0.45)"
                strokeWidth="1.25"
                strokeDasharray="4 4"
                className={styles.feedbackArc}
              />
              <text
                x="410"
                y="138"
                textAnchor="middle"
                fill="#e8d5ad"
                fontSize="10"
                fontFamily="var(--font-mono)"
                letterSpacing="0.06em"
              >
                EVIDENCE FEEDBACK · COMPOUND → SEE
              </text>

              {/* Interactive SVG move nodes */}
              {MOVES.map((move, index) => {
                const isSelected = index === activeIndex
                const isLocked = index <= activeIndex
                return (
                  <g
                    key={move.n}
                    onClick={() => setActiveIndex(index)}
                    style={{ cursor: 'pointer' }}
                  >
                    {isSelected && (
                      <circle
                        cx={move.x}
                        cy={70}
                        r="25"
                        fill="rgba(91, 140, 255, 0.14)"
                        stroke="rgba(91, 140, 255, 0.45)"
                        strokeWidth="1"
                      />
                    )}
                    <circle
                      cx={move.x}
                      cy={70}
                      r="17"
                      fill={isSelected ? '#5b8cff' : '#06070c'}
                      stroke={isLocked ? '#5b8cff' : '#2a314d'}
                      strokeWidth="1.5"
                    />
                    <text
                      x={move.x}
                      y={74}
                      textAnchor="middle"
                      fill={isSelected ? '#06070c' : '#e8eaf2'}
                      fontSize="11"
                      fontWeight="700"
                      fontFamily="var(--font-mono)"
                    >
                      {move.n}
                    </text>
                    <text
                      x={move.x}
                      y={40}
                      textAnchor="middle"
                      fill={isSelected ? '#e8eaf2' : '#969cb2'}
                      fontSize="12"
                      fontWeight="600"
                      fontFamily="var(--font-display)"
                    >
                      {move.move}
                    </text>
                    <text
                      x={move.x}
                      y={104}
                      textAnchor="middle"
                      fill={isSelected ? '#7ba1ff' : '#969cb2'}
                      fontSize="10"
                      fontFamily="var(--font-mono)"
                    >
                      {move.build}
                    </text>
                  </g>
                )
              })}
            </svg>
          </div>

          {/* Mobile & keyboard-first interactive selector pills */}
          <div className="flex flex-wrap gap-1.5 sm:mt-2 sm:justify-between" role="tablist" aria-label="Select a move in the Architect's Loop">
            {MOVES.map((move, index) => {
              const isSelected = index === activeIndex
              return (
                <button
                  key={move.n}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveIndex(index)}
                  className={`flex-1 min-w-[5.2rem] rounded-md border px-2.5 py-2 text-left font-mono text-xs transition-colors motion-reduce:transition-none ${focusRing} ${
                    isSelected
                      ? 'border-accent bg-accent/15 text-ink'
                      : 'border-border bg-bg/70 text-muted hover:border-accent/50 hover:text-ink'
                  }`}
                >
                  <span className="text-accent">{move.n}</span> {move.move}
                </button>
              )
            })}
          </div>

          {/* Active node inspection readout */}
          <div className="mt-3 grid gap-3 rounded-lg border border-border bg-bg/75 p-3 sm:grid-cols-3">
            <div>
              <p className="font-mono text-[0.62rem] tracking-[0.04em] text-accent">Artifact</p>
              <p className="mt-1 text-sm font-semibold text-ink">{selected.build}</p>
            </div>
            <div>
              <p className="font-mono text-[0.62rem] tracking-[0.04em] text-accent">Accept when</p>
              <p className="mt-1 text-xs leading-relaxed text-muted">{selected.acceptance}</p>
            </div>
            <div>
              <p className="font-mono text-[0.62rem] tracking-[0.04em] text-dawn">Guardrail</p>
              <p className="mt-1 text-xs leading-relaxed text-muted">{selected.guardrail}</p>
            </div>
          </div>
        </div>

        {/* All 5 ordered moves remain SSR-visible in full */}
        <div className="relative grid gap-2 sm:gap-2.5">
          <div className="pointer-events-none absolute bottom-4 left-4 top-4 w-px bg-gradient-to-b from-accent/70 via-accent/35 to-transparent" />
          {MOVES.map((move, index) => {
            const isSelected = index === activeIndex
            return (
              <article
                key={move.n}
                className={`loop-map-card blueprint-resolve relative grid gap-2 rounded-lg border p-2.5 backdrop-blur transition-colors motion-reduce:transition-none sm:grid-cols-[auto_1fr_auto] sm:items-center sm:gap-3 sm:p-3 ${
                  isSelected
                    ? 'border-accent/65 bg-surface/95'
                    : 'border-border bg-surface/86'
                }`}
                style={{ animationDelay: `${index * 90}ms` }}
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-md border font-mono text-xs font-bold ${
                      isSelected
                        ? 'border-accent bg-accent text-bg'
                        : 'border-accent/35 bg-bg text-accent'
                    }`}
                  >
                    {move.n}
                  </span>
                  <div className="min-w-0">
                    <h3 className="truncate text-base font-bold text-ink">{move.move}</h3>
                    <p className="truncate font-mono text-[0.66rem] text-muted">{move.build}</p>
                  </div>
                </div>
                <p className="text-xs leading-relaxed text-muted sm:text-sm">{move.detail}</p>
                <div className="rounded-md border border-border bg-bg/55 px-2.5 py-1.5 sm:min-w-[9.5rem] sm:py-2">
                  <p className="font-mono text-[0.62rem] tracking-normal text-muted">It buys you</p>
                  <p className="mt-0.5 text-xs font-semibold text-ink sm:mt-1 sm:text-sm">{move.buys}</p>
                </div>
              </article>
            )
          })}
        </div>

        <div className="grid gap-3 border-t border-border pt-3 sm:grid-cols-[1fr_auto] sm:items-center sm:pt-4">
          <p className="text-xs leading-relaxed text-muted sm:text-sm">
            The moves are dependent. Do not automate before you can see. Do not build before the spec is clear.
            The assessment exists to find the first gap.
          </p>
          {variant === 'method' ? (
            <a
              href={`#move-${selected.n}`}
              className={`inline-flex justify-center rounded-md bg-accent px-4 py-2.5 text-sm font-semibold text-bg hover:opacity-90 ${focusRing}`}
            >
              Jump to {selected.n} · {selected.move}
            </a>
          ) : (
            <Link
              href="/assess"
              className={`inline-flex justify-center rounded-md bg-accent px-4 py-2.5 text-sm font-semibold text-bg hover:opacity-90 ${focusRing}`}
            >
              Run the assessment
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}
