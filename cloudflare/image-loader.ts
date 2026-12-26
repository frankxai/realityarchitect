import type { ImageLoaderProps } from 'next/image'

/** A content fingerprint per public picture, from scripts/build-cloudflare.mjs. Imported pictures carry one in their name. */
const fingerprints: Record<string, string> = JSON.parse(process.env.NEXT_PUBLIC_PICTURE_FINGERPRINTS || '{}')

/** Points at pictures scripts/build-cloudflare.mjs has already resized: Workers static files cannot resize on request. */
export default function imageLoader({ src, width }: ImageLoaderProps): string {
  // Resized files are cached for a year, so a replaced picture needs a new address.
  const version = fingerprints[src] ? `-${fingerprints[src]}` : ''
  return `/_next/static/resized/${width}${version}${src.replace(/^\/_next\/static/, '')}.webp`
}
