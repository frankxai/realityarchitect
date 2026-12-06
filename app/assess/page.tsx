import type { Metadata } from 'next'
import { Assessment } from '@/components/Assessment'
import { AssessDependencyDiagram } from '@/components/AssessDependencyDiagram'
import { ogImage } from '@/lib/site'

export const metadata: Metadata = {
  title: 'The Architect Assessment',
  description: 'Five questions to find your first AI-system gap, followed by an exportable Markdown architecture brief.',
  alternates: { canonical: '/assess' },
  openGraph: {
    title: 'The Architect Assessment',
    description: 'Five local questions produce an exportable Markdown architecture brief.',
    url: '/assess',
    type: 'website',
    images: [ogImage],
  },
}

export default function Assess() {
  return (
    <div className="py-14 sm:py-20 lg:py-24">
      <div className="max-w-4xl mx-auto">
        <p className="font-mono text-xs font-semibold tracking-[0.04em] text-accent">The Architect Assessment</p>
        <h1 className="mt-4 max-w-3xl text-4xl font-extrabold leading-[1.05] tracking-[-0.03em] text-ink sm:text-5xl lg:text-6xl">
          Find the first gap. Export the architecture brief.
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-muted sm:text-xl leading-relaxed">
          Five questions, one per move of the Loop. Your gap is the first dependency that is not locked in. The assessment runs locally and produces a Markdown artifact with one next build, acceptance test, guardrail, and seven-day plan.
        </p>
        <div className="mt-10 lg:mt-14">
          <AssessDependencyDiagram />
          <Assessment />
        </div>
      </div>
    </div>
  )
}
