import type { ImageLoaderProps } from 'next/image'

/** Points at pictures scripts/build-cloudflare.mjs has already resized: Workers static files cannot resize on request. */
export default function imageLoader({ src, width }: ImageLoaderProps): string {
  return `/_next/static/resized/${width}${src.replace(/^\/_next\/static/, '')}.webp`
}
