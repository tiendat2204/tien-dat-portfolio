// Public counters shown on the site. Every reader returns null on failure: a stats outage must not break a page.

export type StatsCounts = {
  view: Record<string, number>
  install: Record<string, number>
}

type RequestWithRevalidate = RequestInit & { next?: { revalidate: number } }

const HOUR = 3600

// Views and registry installs, from the stats Worker (STATS_URL). Read once per hour per page.
export async function getStatsCounts (fetchImpl: typeof fetch = fetch): Promise<StatsCounts | null> {
  const base = process.env.STATS_URL
  if (!base) return null
  try {
    const res = await fetchImpl(new URL('/counts', base).toString(), {
      next: { revalidate: HOUR },
      signal: AbortSignal.timeout(5000),
    } as RequestWithRevalidate)
    if (!res.ok) return null
    const data = (await res.json()) as Partial<StatsCounts>
    return { view: data.view ?? {}, install: data.install ?? {} }
  } catch {
    return null
  }
}

type ReleaseJson = { assets?: { download_count?: unknown }[] }

export function sumReleaseDownloads (releases: ReleaseJson[]): number {
  if (!Array.isArray(releases)) return 0
  let total = 0
  for (const release of releases) {
    for (const asset of release?.assets ?? []) {
      if (typeof asset?.download_count === 'number') total += asset.download_count
    }
  }
  return total
}

// Every download of every release on GitHub, including the ones not started from this site.
export async function getReleaseDownloads (repoUrl: string, fetchImpl: typeof fetch = fetch): Promise<number | null> {
  const repo = /^https:\/\/github\.com\/([\w.-]+\/[\w.-]+?)\/?$/.exec(repoUrl)?.[1]
  if (!repo) return null
  try {
    const res = await fetchImpl(`https://api.github.com/repos/${repo}/releases?per_page=100`, {
      headers: { Accept: 'application/vnd.github+json' },
      next: { revalidate: HOUR },
      signal: AbortSignal.timeout(8000),
    } as RequestWithRevalidate)
    if (!res.ok) return null
    return sumReleaseDownloads((await res.json()) as ReleaseJson[])
  } catch {
    return null
  }
}

// "1,284"; null for zero or unknown so callers can hide the label.
export function formatCount (n: number | null | undefined): string | null {
  return typeof n === 'number' && n > 0 ? n.toLocaleString('en-US') : null
}

function plural (n: number, word: string): string {
  return `${n.toLocaleString('en-US')} ${word}${n === 1 ? '' : 's'}`
}

// "1 view", "1,284 views"; null for zero or unknown so callers can hide the label.
export function countLabel (n: number | null | undefined, word: string): string | null {
  return typeof n === 'number' && n > 0 ? plural(n, word) : null
}

// "1,284 views · 34 installs" for a component row; null when neither is known.
export function componentStatsLine (counts: StatsCounts | null, slug: string, registry: string | undefined): string | null {
  const views = counts?.view[`/components/${slug}/`]
  const installs = registry ? counts?.install[registry] : undefined
  const parts = [
    views ? plural(views, 'view') : null,
    installs ? plural(installs, 'install') : null,
  ].filter(Boolean)
  return parts.length ? parts.join(' · ') : null
}
