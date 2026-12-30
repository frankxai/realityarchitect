import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { registerHooks } from 'node:module'
import test from 'node:test'
import nextConfig from '../next.config.mjs'

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8')
const [{ headers }] = await nextConfig.headers()

test('cloudflare/_headers and _redirects carry what next.config.mjs sets', async () => {
  assert.equal((await nextConfig.headers()).length, 1, 'the Cloudflare build reads only the first headers() rule')
  const lines = new Set((await read('cloudflare/_headers')).split('\n').map((line) => line.trim()))
  for (const { key, value } of headers) assert.ok(lines.has(`${key}: ${value}`), `missing in cloudflare/_headers: ${key}`)
  const rules = (await read('cloudflare/_redirects')).split('\n').filter((line) => line && !line.startsWith('#'))
  assert.deepEqual(rules, (await nextConfig.redirects()).map(({ source, destination, permanent }) => `${source} ${destination} ${permanent ? 308 : 307}`))
})

test('the Worker answers its two routes like Next and leaves the rest to the static files', async () => {
  const route = (body) => `data:text/javascript,${encodeURIComponent(body)}`
  const stubs = {
    '../app/api/mcp/route': route('export const GET = () => new Response("no", { status: 405 }); export const POST = async (r) => new Response(await r.text())'),
    '../app/api/waitlist/route': route('export const POST = () => { throw new Error("upstream") }'),
    './files.generated.mjs': route(`export const headers = ${JSON.stringify(headers)}`),
  }
  registerHooks({ resolve: (specifier, context, next) => (stubs[specifier] ? { url: stubs[specifier], shortCircuit: true } : next(specifier, context)) })
  const { default: worker } = await import('../cloudflare/worker.ts')
  const ASSETS = { fetch: async () => new Response('file', { status: 203 }) }
  const send = (path, init) => worker.fetch(new Request(`https://example.com${path}`, init), { ASSETS })

  assert.equal((await send('/method')).status, 203)
  assert.equal((await send('/api/constructor')).status, 203)

  const slash = await send('/api/waitlist/?a=1', { method: 'POST', body: '{}' })
  assert.equal(slash.status, 308)
  assert.equal(slash.headers.get('location'), '/api/waitlist?a=1')
  assert.equal((await send('//evil.example/')).headers.get('location'), '/evil.example')

  const waitlist = await send('/waitlist?src=home')
  assert.equal(waitlist.status, 308)
  assert.equal(waitlist.headers.get('location'), '/apply?src=home')
  for (const { key, value } of headers) assert.equal(waitlist.headers.get(key), value)

  const echoed = await send('/api/mcp', { method: 'POST', body: 'hello' })
  assert.equal(await echoed.text(), 'hello')
  for (const { key, value } of headers) assert.equal(echoed.headers.get(key), value)

  const options = await send('/api/mcp', { method: 'OPTIONS' })
  assert.equal(options.status, 204)
  assert.equal(options.headers.get('allow'), 'GET, HEAD, OPTIONS, POST')
  assert.equal((await send('/api/waitlist')).status, 405)
  assert.equal((await send('/api/waitlist', { method: 'POST', body: '{}' })).status, 500)
})

test('a resized public picture gets a new address when its content changes', async () => {
  const address = async (fingerprint) => {
    process.env.NEXT_PUBLIC_PICTURE_FINGERPRINTS = JSON.stringify({ '/images/a.png': fingerprint })
    const { default: loader } = await import(`../cloudflare/image-loader.ts?${fingerprint}`)
    delete process.env.NEXT_PUBLIC_PICTURE_FINGERPRINTS
    return loader({ src: '/images/a.png', width: 640 })
  }
  assert.equal(await address('aaaa'), '/_next/static/resized/640-aaaa/images/a.png.webp')
  assert.notEqual(await address('bbbb'), await address('aaaa'))
  assert.match(await read('scripts/build-cloudflare.mjs'), /NEXT_PUBLIC_PICTURE_FINGERPRINTS/)
})
