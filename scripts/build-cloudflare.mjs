// Static export for Cloudflare Workers assets. Vercel keeps using `pnpm build`.
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { copyFileSync, existsSync, globSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import nextConfig from '../next.config.mjs'

const run = (args, env = {}) =>
  spawnSync('pnpm', ['exec', ...args], { stdio: 'inherit', env: { ...process.env, ...env }, shell: process.platform === 'win32' }).status ?? 1

// 1. What the MCP endpoint reads at request time (the same list as outputFileTracingIncludes), for cloudflare/files.ts.
const sources = globSync([
  'programs/imaginal-30/days/*.md',
  'plugins/reality-architect/skills/reality-library/library.json',
  'plugins/reality-architect/skills/*/SKILL.md',
])
if (!sources.length) throw new Error('The files the MCP endpoint reads are missing')
const contents = Object.fromEntries(sources.sort().map((file) => [file.replaceAll('\\', '/'), readFileSync(file, 'utf8')]))
// The Worker also needs headers() from the Next.js config, which it cannot load: the config brings the MDX compiler.
const [{ headers }] = await nextConfig.headers()
writeFileSync('cloudflare/files.generated.mjs', `export default ${JSON.stringify(contents)}\nexport const headers = ${JSON.stringify(headers)}\n`)

const typecheck = run(['tsc', '--noEmit'])
if (typecheck !== 0) process.exit(typecheck)

const fingerprints = Object.fromEntries(
  globSync('public/**/*.{avif,gif,jpeg,jpg,png,webp}').map((file) => [
    file.replaceAll('\\', '/').slice('public'.length),
    createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, 10),
  ]),
)

// 2. The export refuses route handlers that answer POST; cloudflare/worker.ts serves those. Next ignores folders that
// start with an underscore, so app/api is renamed for the export only and always put back.
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => {})
let build
renameSync('app/api', 'app/_api')
try {
  build = run(['next', 'build'], { STATIC_EXPORT: '1', NEXT_PUBLIC_PICTURE_FINGERPRINTS: JSON.stringify(fingerprints) })
} finally {
  renameSync('app/_api', 'app/api')
}
if (build !== 0) process.exit(build)

// 3. The resized pictures the pages ask for (cloudflare/image-loader.ts), as next/image makes them: WebP, quality 75.
const sharp = createRequire(createRequire(import.meta.url).resolve('next/package.json'))('sharp')
const wanted = new Map()
for (const page of globSync('out/**/*.html')) {
  for (const [url, width, name] of readFileSync(page, 'utf8').matchAll(/\/_next\/static\/resized\/(\d+)(?:-[0-9a-f]+)?(\/[^"\s,&]+)\.webp/g)) wanted.set(url, { width: Number(width), name })
}
for (const [url, { width, name }] of wanted) {
  const source = [`out/_next/static${name}`, `out${name}`].find((file) => existsSync(file))
  if (!source) throw new Error(`No picture for ${url}`)
  const target = path.join('out', url)
  mkdirSync(path.dirname(target), { recursive: true })
  await sharp(source).rotate().resize({ width, withoutEnlargement: true }).webp({ quality: 75 }).toFile(target)
}
console.log(`Resized ${wanted.size} pictures`)

copyFileSync('cloudflare/_headers', 'out/_headers')
copyFileSync('cloudflare/_redirects', 'out/_redirects')
