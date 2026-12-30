import createMDX from '@next/mdx'

// scripts/build-cloudflare.mjs sets STATIC_EXPORT=1; Vercel never does. The script type-checks the repository itself,
// because app/api is out of place while the export runs.
const staticExport = process.env.STATIC_EXPORT === '1'

/** @type {import('next').NextConfig} */
const nextConfig = {
  ...(staticExport
    ? { output: 'export', typescript: { ignoreBuildErrors: true }, images: { loader: 'custom', loaderFile: './cloudflare/image-loader.ts' } }
    : {}),
  pageExtensions: ['ts', 'tsx', 'mdx'],
  experimental: { mdxRs: true },
  poweredByHeader: false,
  // The public MCP endpoint reads the program days, the Library data and the published SKILL.md files at request time
  // (lib/mcp/tools.ts), so they ship with that one function and nothing else does.
  outputFileTracingIncludes: {
    '/api/mcp': [
      './programs/imaginal-30/days/*.md',
      './plugins/reality-architect/skills/reality-library/library.json',
      './plugins/reality-architect/skills/*/SKILL.md',
    ],
  },
  async redirects() {
    return [
      {
        source: '/waitlist',
        destination: '/apply',
        permanent: true,
      },
    ]
  },
  async headers() {
    return [{
      source: '/(.*)',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'Content-Security-Policy', value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'" },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
      ],
    }]
  },
}

const withMDX = createMDX({})

export default withMDX(nextConfig)
