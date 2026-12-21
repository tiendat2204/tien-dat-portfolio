// Small avatars (24-48px) were downloading the full-size logo. Route local
// raster images through the Next image optimizer at a width that covers 2x DPR.
// SVGs, remote URLs and empty values pass through unchanged.
const RASTER = /\.(png|jpe?g|webp)$/i

export function thumb (src: string | undefined, width: 64 | 128 | 256 = 64) {
  // Protocol-relative (//host) URLs are remote; a query string may already carry optimizer params.
  if (!src || !src.startsWith('/') || src.startsWith('//') || src.includes('?') || !RASTER.test(src)) return src
  return `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=75`
}
