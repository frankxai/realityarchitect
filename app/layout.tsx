import type { Metadata, Viewport } from 'next'
import { Inter, Space_Grotesk, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import { Nav } from '@/components/Nav'
import { Footer } from '@/components/Footer'
import { DatadogRum } from '@/components/DatadogRum'
import { site } from '@/lib/site'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' })
const grotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-grotesk', display: 'swap' })
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jb', display: 'swap' })

export const viewport: Viewport = {
  themeColor: '#06070c',
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
}

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  applicationName: site.name,
  title: { default: `${site.name} — ${site.tagline}`, template: `%s · ${site.name}` },
  description: site.description,
  openGraph: { title: site.name, description: site.description, siteName: site.name, type: 'website' },
  twitter: { card: 'summary_large_image', title: site.name, description: site.description },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 } },
}

// Who publishes the site, for search and answer engines; every value comes from the brand config.
const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Person',
      '@id': 'https://www.frankx.ai/#frank-riemer',
      name: 'Frank Riemer',
      url: 'https://www.frankx.ai',
      sameAs: ['https://github.com/frankxai'],
    },
    {
      '@type': 'Organization',
      '@id': `${site.url}/#organization`,
      name: site.name,
      url: site.url,
      founder: { '@id': 'https://www.frankx.ai/#frank-riemer' },
      sameAs: [site.github],
    },
    {
      '@type': 'WebSite',
      '@id': `${site.url}/#website`,
      name: site.name,
      url: site.url,
      description: site.description,
      publisher: { '@id': `${site.url}/#organization` },
    },
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${grotesk.variable} ${mono.variable}`}>
      <head>
        <link rel="alternate" type="text/plain" href="https://www.realityarchitect.ai/llms.txt" title="llms.txt" />
        <link rel="ai-catalog" href="https://www.realityarchitect.ai/.well-known/ai-catalog.json" />
      </head>
      <body>
        <a href="#content" className="skip-link">Skip to content</a>
        <Nav />
        <main id="content" className="mx-auto max-w-5xl px-5">{children}</main>
        <Footer />
        <DatadogRum />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }} />
      </body>
    </html>
  )
}
