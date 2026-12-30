import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import test from 'node:test'

const read = (rel) => readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8')
const hrefs = (source) => [...source.matchAll(/href="([^"]+)"/g)].map((match) => match[1])

test('terms and refund pages name the publisher and link the business imprint', () => {
  for (const [file, source] of [
    ['app/terms/page.tsx', read('app/terms/page.tsx')],
    ['app/refund/page.tsx', read('app/refund/page.tsx')],
  ]) {
    assert.ok(source.includes('Frank Riemer'), `${file}: publisher missing`)
    assert.ok(source.includes('Starlight Intelligence'), `${file}: business missing`)
    assert.ok(source.includes('Dutch eenmanszaak'), `${file}: legal form missing`)
    assert.ok(source.includes('KVK 42186809'), `${file}: KvK missing`)
    assert.ok(hrefs(source).some((href) => href === 'https://www.frankx.ai/legal/imprint'), `${file}: imprint link missing`)
    assert.ok(source.includes('frank@frankx.ai'), `${file}: contact missing`)
    assert.equal(source.includes('\u2014'), false, `${file}: em-dash not allowed`)
  }
})

test('refund policy records the no-charge status and 30-day standard', () => {
  const refund = read('app/refund/page.tsx')
  assert.ok(refund.includes("alternates: { canonical: '/refund' }"), 'refund canonical missing')
  assert.ok(refund.includes('Nothing is charged today'), 'refund page must state nothing is charged today')
  assert.ok(refund.includes('30-day no-questions refund'), 'refund page must state the 30-day policy')
  const terms = read('app/terms/page.tsx')
  assert.ok(terms.includes("alternates: { canonical: '/terms' }"), 'terms canonical missing')
  assert.ok(terms.includes('No paid digital product or guided service is on sale today'), 'terms must state no paid product is on sale')
})

test('terms and refund routes are discoverable in footer and sitemap', () => {
  assert.ok(existsSync(new URL('../app/terms/page.tsx', import.meta.url)))
  assert.ok(existsSync(new URL('../app/refund/page.tsx', import.meta.url)))
  const footer = read('components/Footer.tsx')
  assert.ok(footer.includes('href="/terms"'), 'footer must link terms')
  assert.ok(footer.includes('href="/refund"'), 'footer must link refund')
  const sitemap = read('app/sitemap.ts')
  assert.ok(sitemap.includes("'/terms'"), 'sitemap must include /terms')
  assert.ok(sitemap.includes("'/refund'"), 'sitemap must include /refund')
})
