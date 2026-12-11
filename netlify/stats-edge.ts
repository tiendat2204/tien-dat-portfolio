// Shared by the stats edge functions (Deno on Netlify) and the site's node tests: standard Web APIs only.

export type StatsHit = { kind: 'view' | 'install'; key: string }
export type StatsTarget = { url: string; key: string }

const REGISTRY_ITEM = /^\/r\/([a-z0-9-]{1,80})\.json$/

// `npx shadcn add https://tiendat.work/r/<name>.json` fetches exactly this file. registry.json is the index.
export function registryInstallName (pathname: string): string | null {
  const name = REGISTRY_ITEM.exec(pathname)?.[1]
  return name && name !== 'registry' ? name : null
}

// Views come only from our own pages; a browser always sends Origin or Sec-Fetch-Site on a POST.
export function isSameOriginPost (request: Request): boolean {
  if (request.method !== 'POST') return false
  const site = request.headers.get('sec-fetch-site')
  if (site && site !== 'same-origin') return false
  const origin = request.headers.get('origin')
  if (origin) return origin === new URL(request.url).origin
  return site === 'same-origin'
}

// A stats outage must never surface: errors are swallowed, with a short timeout.
export async function forwardHit (
  target: StatsTarget,
  hit: StatsHit,
  visitor: { ip: string; ua: string },
  fetchImpl: typeof fetch = fetch
): Promise<void> {
  try {
    await fetchImpl(new URL('/hit', target.url).toString(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-stats-key': target.key,
        'x-stats-ip': visitor.ip,
        'x-stats-ua': visitor.ua,
      },
      body: JSON.stringify({ kind: hit.kind, key: hit.key }),
      signal: AbortSignal.timeout(3000),
    })
  } catch {
    // Counting is best effort.
  }
}
