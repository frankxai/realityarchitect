'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { buildRealitySprintPack } from '@/lib/reality-sprint-pack'

function triggerDownload(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1500)
}

export function ThresholdSprintPack() {
  const [scene, setScene] = useState(
    'I close the laptop at noon with one finished chapter exported cleanly to Markdown.',
  )
  const [constraint, setConstraint] = useState(
    'Morning hours scatter across inbox threads before the work begins.',
  )
  const [boldMove, setBoldMove] = useState(
    'Share one complete draft excerpt with three peers before Friday.',
  )
  const [cadencePerWeek, setCadencePerWeek] = useState(4)

  useEffect(() => {
    const clearOnHide = () => {
      setScene('')
      setConstraint('')
      setBoldMove('')
      setCadencePerWeek(4)
    }
    window.addEventListener('pagehide', clearOnHide)
    return () => window.removeEventListener('pagehide', clearOnHide)
  }, [])

  const pack = useMemo(
    () => buildRealitySprintPack({ scene, constraint, boldMove, cadencePerWeek }),
    [scene, constraint, boldMove, cadencePerWeek],
  )

  return (
    <section
      aria-labelledby="sprint-pack-title"
      style={{
        maxWidth: '72rem',
        margin: '0 auto',
        padding: '3rem 1.5rem',
        borderTop: '1px solid rgba(255,255,255,0.12)',
      }}
    >
      <p style={{ fontSize: '0.75rem', letterSpacing: '0.12em', opacity: 0.72 }}>
        04 / Browser-local 30-day sprint pack
      </p>
      <h2 id="sprint-pack-title" style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', margin: '0.5rem 0 0.75rem' }}>
        Turn the scene into a portable 30-day folder.
      </h2>
      <p style={{ maxWidth: '42rem', opacity: 0.8, lineHeight: 1.6 }}>
        Pairs your authored scene with a present obstacle, weekly rep cadence, and one bold move
        using mental-contrasting structure. Nothing here leaves your browser unless you export it.
      </p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
          gap: '2rem',
          marginTop: '1.75rem',
        }}
      >
        <div style={{ display: 'grid', gap: '1rem', minWidth: 0 }}>
          <label style={{ display: 'grid', gap: '0.35rem', fontSize: '0.9rem' }}>
            Desired scene
            <textarea
              rows={2}
              maxLength={260}
              value={scene}
              onChange={(e) => setScene(e.target.value)}
              style={{
                padding: '0.65rem 0.75rem',
                borderRadius: '0.5rem',
                border: '1px solid rgba(255,255,255,0.2)',
                background: 'rgba(0,0,0,0.25)',
                color: 'inherit',
              }}
            />
          </label>
          <label style={{ display: 'grid', gap: '0.35rem', fontSize: '0.9rem' }}>
            Present obstacle
            <textarea
              rows={2}
              maxLength={260}
              value={constraint}
              onChange={(e) => setConstraint(e.target.value)}
              style={{
                padding: '0.65rem 0.75rem',
                borderRadius: '0.5rem',
                border: '1px solid rgba(255,255,255,0.2)',
                background: 'rgba(0,0,0,0.25)',
                color: 'inherit',
              }}
            />
          </label>
          <label style={{ display: 'grid', gap: '0.35rem', fontSize: '0.9rem' }}>
            Concrete bold move
            <input
              type="text"
              maxLength={260}
              value={boldMove}
              onChange={(e) => setBoldMove(e.target.value)}
              style={{
                padding: '0.65rem 0.75rem',
                borderRadius: '0.5rem',
                border: '1px solid rgba(255,255,255,0.2)',
                background: 'rgba(0,0,0,0.25)',
                color: 'inherit',
              }}
            />
          </label>
          <label style={{ display: 'grid', gap: '0.35rem', fontSize: '0.9rem' }}>
            Weekly reps target (1–7)
            <input
              type="number"
              min={1}
              max={7}
              value={cadencePerWeek}
              onChange={(e) =>
                setCadencePerWeek(Math.min(7, Math.max(1, Number.parseInt(e.target.value || '3', 10))))
              }
              style={{
                width: '7rem',
                padding: '0.55rem 0.75rem',
                borderRadius: '0.5rem',
                border: '1px solid rgba(255,255,255,0.2)',
                background: 'rgba(0,0,0,0.25)',
                color: 'inherit',
              }}
            />
          </label>
        </div>

        <div
          aria-live="polite"
          style={{
            minWidth: 0,
            border: '1px solid rgba(255,255,255,0.16)',
            borderRadius: '0.75rem',
            padding: '1.25rem',
            background: 'rgba(255,255,255,0.03)',
            display: 'grid',
            gap: '0.85rem',
          }}
        >
          <p style={{ margin: 0, fontSize: '0.78rem', opacity: 0.75 }}>
            Includes reality.md + soul.md + 4-week bridge ({pack.cadencePerWeek} reps/wk)
          </p>
          <ol style={{ margin: 0, paddingLeft: '1.25rem', display: 'grid', gap: '0.5rem', fontSize: '0.9rem' }}>
            {pack.weeklyMilestones.map((m) => (
              <li key={m.week}>
                <strong>Week {m.week} ({m.focus}):</strong> {m.boldAction}
              </li>
            ))}
          </ol>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', paddingTop: '0.5rem' }}>
            <button
              type="button"
              onClick={() => triggerDownload('reality-sprint-30d.md', pack.sprintMd, 'text/markdown;charset=utf-8')}
              style={{
                padding: '0.6rem 1rem',
                borderRadius: '0.45rem',
                background: 'currentColor',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              <span style={{ filter: 'invert(1)', fontWeight: 600 }}>Download reality-sprint-30d.md</span>
            </button>
            <button
              type="button"
              onClick={() => triggerDownload('reality-sprint-30d.json', pack.json, 'application/json;charset=utf-8')}
              style={{
                padding: '0.6rem 1rem',
                borderRadius: '0.45rem',
                border: '1px solid rgba(255,255,255,0.25)',
                background: 'transparent',
                color: 'inherit',
                cursor: 'pointer',
              }}
            >
              Export JSON pack
            </button>
            <Link
              href="/apply"
              style={{
                padding: '0.6rem 0.25rem',
                textDecoration: 'underline',
                color: 'inherit',
                fontSize: '0.9rem',
              }}
            >
              Join Vault waitlist →
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
