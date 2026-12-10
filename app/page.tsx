import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import apertureDawn from '@/media/observatory/aperture-dawn-v1.webp'
import { ArchitectLoopMap } from '@/components/ArchitectLoopMap'
import { EmailCapture } from '@/components/EmailCapture'
import { ScrollStory } from '@/components/ScrollStory'
import { site } from '@/lib/site'
import { HomeAtmosphere } from '@/components/HomeAtmosphere'
import { PathRail, ProofGlyph } from '@/components/RowGlyphs'
import { AxAnswerBlock } from '@/components/ax/AxAnswerBlock'

/** Agent-readable facts (AX-R1/AX-R2). Styling lives here so ax/answer.html stays plain HTML. */
const ANSWER_STYLE = [
  'text-sm leading-relaxed text-muted',
  '[&_h2]:font-display [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-ink',
  '[&_h3]:mt-6 [&_h3]:font-mono [&_h3]:text-[0.7rem] [&_h3]:uppercase [&_h3]:tracking-[0.04em] [&_h3]:text-accent',
  '[&_p]:mt-3 [&_p]:max-w-2xl [&_strong]:font-semibold [&_strong]:text-ink',
  '[&_ul]:mt-2 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5',
  '[&_ol]:mt-2 [&_ol]:list-decimal [&_ol]:space-y-1 [&_ol]:pl-5',
  '[&_table]:mt-5 [&_table]:w-full [&_table]:max-w-2xl [&_table]:border-collapse [&_table]:text-left',
  '[&_caption]:pb-2 [&_caption]:text-left [&_caption]:font-mono [&_caption]:text-[0.7rem] [&_caption]:uppercase [&_caption]:tracking-[0.04em] [&_caption]:text-muted',
  '[&_thead]:border-b [&_thead]:border-border [&_th]:py-2 [&_th]:pr-4 [&_th]:font-mono [&_th]:text-[0.7rem] [&_th]:font-medium [&_th]:uppercase [&_th]:tracking-[0.04em] [&_th]:text-ink',
  '[&_tbody_tr]:border-b [&_tbody_tr]:border-border [&_td]:py-3 [&_td]:pr-4 [&_td]:align-top',
].join(' ')

export const metadata: Metadata = {
  alternates: { canonical: '/' },
  openGraph: { title: site.name, description: site.description, url: '/', siteName: site.name, type: 'website' },
}

/** One excerpt of a Studio export, in both registers: the person's words in dawn, the system's record in blueprint. */
const EXPORT: { text: string; register: 'head' | 'label' | 'system' | 'dawn' }[] = [
  { text: '# reality.md · excerpt', register: 'head' },
  { text: '## The scene (desired)', register: 'label' },
  { text: 'I play back the final mix in a quiet studio, and it sounds like I meant it.', register: 'dawn' },
  { text: '## Bridge · Finish the album (planned)', register: 'label' },
  { text: 'Rep: 90-minute finishing session, 3 per week', register: 'system' },
  { text: 'Bold move: book the mastering engineer, due Friday', register: 'system' },
  { text: 'Is it enough? 6 of 6 planned reps, no overdue moves: on pace', register: 'system' },
  { text: '## Witnessed · sign · primed', register: 'label' },
  { text: 'Happened: a stranger asked about the album artwork.', register: 'system' },
  { text: 'Meant: the work is ready to be seen.', register: 'dawn' },
  { text: 'Did: sent her the listening link the same morning.', register: 'system' },
]

const LINE: Record<(typeof EXPORT)[number]['register'], string> = {
  head: 'text-ink',
  label: 'mt-3 text-accent',
  system: 'text-ink/80',
  dawn: 'font-serif text-[0.95rem] italic text-dawn-2',
}

const DOORS = [
  { verb: 'Imagine', title: 'The Imaginal Act', body: 'Author one ordinary scene of a life you would love, face one fact, and choose one act you can verify.', href: '/threshold', cta: 'Enter the scene' },
  { verb: 'Build · Witness', title: 'Reality Studio', body: 'Atlas, bridges, reps, bold moves, signs and snapshots, kept on your device and exported as reality.md and soul.md.', href: '/studio', cta: 'Open the Studio' },
  { verb: 'Learn', title: 'The Library', body: 'The manifestation canon, with each idea sorted into what to keep, the mechanism it rides on, and its limits.', href: '/library', cta: 'Read the Library' },
]

const PROOF: Array<{ label: string; value: string; glyph: 'local' | 'export' | 'open' }> = [
  { label: 'Local-first', value: 'Your words stay in this browser. No account, nothing sent.', glyph: 'local' },
  { label: 'Markdown export', value: 'reality.md, soul.md, and an Obsidian-ready folder you own.', glyph: 'export' },
  { label: 'Open standard', value: 'MIT licensed, and readable by the agents you already use.', glyph: 'open' },
]

const HERO_SUB = 'Author the scene you are building toward, plan the reps and bold moves that reach it, and keep an honest record. It stays in your browser and exports to reality.md and soul.md.'

const focusRing = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-bg'

export default function Home() {
  return (
    <>
      <section className="observatory-hero relative -mx-5 isolate overflow-hidden px-5 pb-20 sm:pb-24">
        <HomeAtmosphere />
        <div className="grid gap-10 lg:grid-cols-[0.92fr_1.08fr] lg:gap-x-12 lg:gap-y-9">
          <div className="entry-stage lg:col-span-2">
            <div className="entry-aperture" aria-hidden="true">
              <Image
                src={apertureDawn}
                alt=""
                fill
                sizes="(min-width: 1024px) 720px, (min-width: 768px) 72vw, 100vw"
                loading="eager"
                fetchPriority="high"
                placeholder="blur"
                className="object-cover"
              />
            </div>
            <div className="entry-copy">
              <p className="font-mono text-xs font-semibold tracking-[0.04em] text-accent">A practice for the life you are building</p>
              <h1 className="mt-3 max-w-[16ch] text-[clamp(2.4rem,10.4vw,3rem)] font-medium leading-[1.04] tracking-[-0.055em] text-ink sm:text-6xl lg:text-[4.4rem]">
                {site.headline}
              </h1>
              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Link href="/threshold" className={`hero-primary rounded-full bg-dawn px-6 py-3.5 text-center font-semibold text-bg focus-visible:ring-accent ${focusRing}`}>Write your first scene</Link>
                {/* Phones already carry a Studio shortcut in the header, so the hero keeps one action there. */}
                <Link href="/studio" className={`hero-secondary rounded-full border border-border bg-bg/40 px-6 py-3.5 text-center font-medium text-ink hover:border-dawn/60 focus-visible:ring-dawn max-sm:hidden ${focusRing}`}>Open the Studio</Link>
              </div>
              <p className="mt-4 text-sm text-muted">No account. Opens the Imaginal Act.</p>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">{HERO_SUB}</p>
              <p className="mt-2 text-sm text-muted">
                Building AI systems for that life? <Link href="/assess" className="text-accent underline-offset-4 hover:underline">Find your first system gap</Link>.
              </p>
            </div>
          </div>

          <dl className="divide-y divide-border border-y border-border max-lg:order-2 lg:col-start-1 lg:row-start-2 lg:self-start">
            {PROOF.map(({ label, value, glyph }) => (
              <div key={label} className="grid gap-1 py-3 sm:grid-cols-[9rem_1fr] sm:items-baseline sm:gap-3">
                <dt className="flex items-center gap-2 font-mono text-xs tracking-[0.04em] text-accent">
                  <ProofGlyph kind={glyph} />
                  {label}
                </dt>
                <dd className="text-sm text-muted">{value}</dd>
              </div>
            ))}
          </dl>

          <div className="artifact-glass relative rounded-[1.75rem] border border-border p-5 sm:p-7 max-lg:order-1 lg:col-start-2 lg:row-start-2 lg:self-start">
            <div className="flex items-center justify-between gap-4 border-b border-border pb-4">
              <div>
                <p className="font-mono text-[0.66rem] tracking-[0.04em] text-accent">Export preview</p>
                <h2 className="mt-1 text-lg font-bold text-ink">A scene. A bridge. A record.</h2>
              </div>
              <span className="rounded-full border border-accent/35 px-3 py-1 text-xs font-semibold text-accent">Markdown</span>
            </div>
            <pre className="mt-5 whitespace-pre-wrap rounded-xl border border-border bg-bg/80 p-4 font-mono text-[0.8125rem] leading-relaxed">
              {EXPORT.map((line) => <span key={line.text} className={`block ${LINE[line.register]}`}>{line.text}</span>)}
            </pre>
            <p className="mt-4 text-sm leading-relaxed text-muted">The full export adds soul.md, your Atlas of twelve life domains, every bridge, the witness ledger, approved snapshots, decisions, and a Reality Map that opens in Obsidian.</p>
          </div>
        </div>
      </section>

      <section className="border-b border-border py-10 sm:py-12" aria-label="The facts, for a person or an agent">
        <AxAnswerBlock className={ANSWER_STYLE} jsonLd={false} />
      </section>

      <ScrollStory />

      <section className="border-t border-border py-16 sm:py-24" aria-labelledby="inner-title">
        <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr] lg:items-end">
          <div>
            <p className="font-mono text-xs tracking-[0.04em] text-dawn">The inner architecture</p>
            <h2 id="inner-title" className="mt-3 text-3xl font-bold text-ink sm:text-5xl">Three doors, one practice.</h2>
          </div>
          <p className="text-muted">
            The systems serve a life. The practice holds both: the scene you are building toward, in your own words, and the
            bridge of skills, systems, reps and bold moves that reaches it, with a record of what happens. Meaning and
            mechanism, always labeled.
          </p>
        </div>
        <ul className="mt-10 grid gap-4 md:grid-cols-3">
          {DOORS.map((door) => (
            <li key={door.href}>
              <Link href={door.href} className={`practice-door group flex h-full flex-col rounded-2xl border border-border bg-surface/80 p-6 hover:border-dawn/50 focus-visible:ring-dawn ${focusRing}`}>
                <span className="font-mono text-[0.68rem] tracking-[0.04em] text-dawn">{door.verb}</span>
                <span className="mt-2 text-xl font-semibold text-ink">{door.title}</span>
                <span className="mt-2 flex-1 text-sm leading-relaxed text-muted">{door.body}</span>
                <span className="mt-4 text-sm font-medium text-accent group-hover:underline">{door.cta} →</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-t border-border py-16 sm:py-24" aria-labelledby="loop-title">
        <div className="mb-8 max-w-2xl">
          <p className="font-mono text-xs tracking-[0.04em] text-accent">The systems side · dependency map</p>
          <h2 id="loop-title" className="mt-3 text-3xl font-bold text-ink sm:text-5xl">Build the first missing layer.</h2>
          <p className="mt-3 text-muted">When a bridge needs an AI system, build it in order: See, Design, Build, Automate, and Compound. The assessment stops at the first gap so the recommendation remains buildable.</p>
        </div>
        <ArchitectLoopMap />
      </section>

      <section className="border-t border-border py-16 sm:py-24" aria-labelledby="path-title">
        <div className="grid gap-10 lg:grid-cols-[0.75fr_1.25fr]">
          <div>
            <p className="font-mono text-xs tracking-[0.04em] text-accent">Product path</p>
            <h2 id="path-title" className="mt-3 text-3xl font-bold text-ink sm:text-5xl">Open method first. Paid help only where delivery is real.</h2>
          </div>
          <div className="divide-y divide-border border-y border-border">
            {[
              { label: 'Free now', description: 'Assessment, architecture brief, method, standard, and starter templates.', live: true },
              { label: 'Digital product', description: 'Planned assessment pack; no checkout until the files, license, support, price, and refund terms are complete.', live: false },
              { label: 'Guided service', description: 'A scoped architecture review with availability and deliverables confirmed before payment.', live: false },
            ].map(({ label, description, live }, index) => (
              <div key={label} className="grid gap-3 py-6 sm:grid-cols-[3rem_10rem_1fr_4.5rem] sm:items-center">
                <span className="font-mono text-xs text-accent">0{index + 1}</span>
                <h3 className="font-semibold text-ink">{label}</h3>
                <p className="text-sm leading-relaxed text-muted">{description}</p>
                <span className="sm:justify-self-end sm:pr-1.5">
                  <PathRail step={(index + 1) as 1 | 2 | 3} live={live} />
                </span>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href="/vault" className="rounded-lg border border-border px-5 py-2.5 text-center font-semibold text-ink hover:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg">See implementation options</Link>
          <a href={site.github} className="rounded-lg border border-border px-5 py-2.5 text-center font-semibold text-ink hover:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg">Fork the open repo</a>
        </div>
      </section>

      <EmailCapture />
    </>
  )
}
