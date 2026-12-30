import type { Metadata } from 'next'
import Link from 'next/link'
import { ogImage } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Refund policy',
  description:
    'Reality Architect currently sells nothing, so nothing can be charged. This page records the 30-day refund standard for paid products when they open.',
  alternates: { canonical: '/refund' },
  openGraph: {
    title: 'Refund policy',
    description: 'No paid product is on sale today. When paid products open, digital packs carry a 30-day no-questions refund.',
    url: '/refund',
    type: 'website',
    images: [ogImage],
  },
}

export default function Refund() {
  return (
    <div className="py-14">
      <p className="font-mono text-sm font-semibold tracking-normal text-accent">Refund policy</p>
      <h1 className="mt-3 max-w-3xl text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
        Nothing is charged today.
      </h1>
      <p className="mt-5 max-w-2xl text-lg text-muted">
        No paid product or guided service is on sale on this site, so there is no checkout and no card is charged. This
        page records the refund standard that will apply when a paid product opens.
      </p>

      <div className="prose-ai mt-10">
        <h2>Current status</h2>
        <p>
          The assessment, the method, the standard, the library and the starter templates are free. Requesting access,
          joining a list or using any free tool never creates a charge and never requires a payment method.
        </p>

        <h2>Digital products when they open</h2>
        <p>
          Paid digital packs will carry a 30-day no-questions refund from the purchase date. You will not need to give a
          reason. Reply to your receipt or email{' '}
          <a href="mailto:frank@frankx.ai?subject=Reality%20Architect%20refund%20request">frank@frankx.ai</a> with your
          order reference within 30 days. The merchant of record named on the offer page processes the refund to your
          original payment method, and access to the paid files ends once the refund is approved.
        </p>

        <h2>Guided services when they open</h2>
        <p>
          Any guided review or service will state its scope, milestones, acceptance checks and cancellation terms in
          writing before payment. Nothing is charged until those terms are agreed.
        </p>

        <h2>Free resources and closed offers</h2>
        <p>
          Free resources and offers that are not yet open have nothing to refund. When an offer page says checkout is not
          open, no order can be placed and no payment is taken.
        </p>

        <h2>Who sells to you</h2>
        <p>
          Reality Architect is published by Frank Riemer, proprietor of Starlight Intelligence, a Dutch eenmanszaak in
          Amsterdam (KVK 42186809). See the{' '}
          <a href="https://www.frankx.ai/legal/imprint">business imprint</a> for contact details, the{' '}
          <Link href="/terms" className="underline hover:text-ink">terms</Link> for the wider agreement, and the{' '}
          <Link href="/privacy" className="underline hover:text-ink">privacy and data boundary</Link> for how data is
          handled.
        </p>

        <h2>Statutory rights</h2>
        <p>
          This policy applies alongside any rights you have under mandatory consumer law. Nothing here limits those
          rights.
        </p>
      </div>
    </div>
  )
}
