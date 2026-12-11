// Pure helpers for the stats Worker. No Cloudflare types here, so the site's node tests can import them.

export type HitKind = 'view' | 'install'
export type Hit = { kind: HitKind; key: string }
export type Counts = Record<HitKind, Record<string, number>>

// Only real doc pages count as views; anything else is junk someone posted by hand.
const VIEW_KEY = /^\/(blog|components)\/[a-z0-9-]{1,120}\/$/
const INSTALL_KEY = /^[a-z0-9-]{1,80}$/

export function parseHit (body: unknown): Hit | null {
  if (!body || typeof body !== 'object') return null
  const { kind, key } = body as { kind?: unknown; key?: unknown }
  if (typeof key !== 'string') return null
  if (kind === 'view' && VIEW_KEY.test(key)) return { kind, key }
  if (kind === 'install' && INSTALL_KEY.test(key)) return { kind, key }
  return null
}

// Crawlers, headless browsers and scripts. The shadcn CLI runs on Node (UA "node"/"undici") and must still count.
const BOT_UA = /bot|crawl|spider|slurp|preview|headless|lighthouse|curl|wget|python|java\/|go-http|scrapy|httpclient/i

export function isBot (ua: string | null | undefined): boolean {
  return !ua || BOT_UA.test(ua)
}

export function dayOf (date: Date): string {
  return date.toISOString().slice(0, 10)
}

// One visitor, one thing, one day. Salted so the stored hash cannot be reversed by trying IPs.
export async function seenHash (parts: string[], salt: string): Promise<string> {
  const data = new TextEncoder().encode([salt, ...parts].join('\u0000'))
  const digest = await crypto.subtle.digest('SHA-256', data)
  return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join('')
}

// Who counts as "one visitor" for dedupe. IP only: the user agent is caller-controlled, so
// rotating it must not mint new views. People behind one shared IP count once per day.
export function dedupeParts (ip: string, hit: Hit, day: string): string[] {
  return [ip, hit.kind, hit.key, day]
}

export function toCounts (rows: { kind: string; key: string; n: number }[]): Counts {
  const counts: Counts = { view: {}, install: {} }
  for (const { kind, key, n } of rows) {
    if (kind === 'view' || kind === 'install') counts[kind][key] = n
  }
  return counts
}
