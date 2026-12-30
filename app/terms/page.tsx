import type { Metadata } from 'next'
import Link from 'next/link'
import { ogImage } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Terms',
  description:
    'Terms for using Reality Architect: publisher identity, what the site offers today, open-source licence, acceptable use, and consumer rights.',
  alternates: { canonical: '/terms' },
  openGraph: {
    title: 'Terms',
    description: 'Who operates Reality Architect, what is offered today, and how paid products will be described before checkout opens.',
    url: '/terms',
    type: 'website',
    images: [ogImage],
  },
}

export default function Terms() {
  return (
    <div className="py-14">
      <p className="font-mono text-sm font-semibold tracking-normal text-accent">Terms</p>
      <h1 className="mt-3 max-w-3xl text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
        Clear terms before you build.
      </h1>
      <p className="mt-5 max-w-2xl text-lg text-muted">
        These terms apply when you use Reality Architect or download its open method. They state who operates the site,
        what is offered today, and how paid products will be described before any checkout opens.
      </p>

      <div className="prose-ai mt-10">
        <h2>Who operates this site</h2>
        <p>
          Reality Architect is published by Frank Riemer, proprietor of Starlight Intelligence, a Dutch eenmanszaak in
          Amsterdam (KVK 42186809). For questions about these terms, use the contact details in the{' '}
          <a href="https://www.frankx.ai/legal/imprint">business imprint</a> or email{' '}
          <a href="mailto:frank@frankx.ai?subject=Reality%20Architect%20terms">frank@frankx.ai</a>.
        </p>

        <h2>What this site offers</h2>
        <p>
          The method, local assessment, architecture brief, standard, templates and open-source starter files are free
          to use. No paid digital product or guided service is on sale today and no payment is taken on this site. When a
          paid pack or guided service opens, its page will state the price, deliverables, licence, support boundary and
          refund terms before checkout. Nothing on this site is medical, legal, financial or mental-health advice, and no
          outcome is promised.
        </p>

        <h2>Open source and licence</h2>
        <p>
          The site code and starter files in the public repository are licensed under the MIT licence. Brand names,
          editorial copy and brand assets remain the property of the publisher. Your own assessment answers, briefs and
          Studio exports stay yours.
        </p>

        <h2>Acceptable use</h2>
        <p>
          Use the site lawfully. Do not attempt to disrupt it, bypass access controls, or present the method as another
          author&apos;s work. Links to other sites and tools are provided for reference and operate under their own terms.
        </p>

        <h2>Privacy and refunds</h2>
        <p>
          How the assessment and Studio handle your data is described in the{' '}
          <Link href="/privacy" className="underline hover:text-ink">privacy and data boundary</Link>. The{' '}
          <Link href="/refund" className="underline hover:text-ink">refund policy</Link> explains the position today and the
          standard that will apply when paid products open.
        </p>

        <h2>Consumer rights and changes</h2>
        <p>
          Nothing in these terms limits rights you have under mandatory consumer law. These terms may be updated; the
          version published on this page applies when you use the site. Questions can be sent to frank@frankx.ai.
        </p>
      </div>
    </div>
  )
}
