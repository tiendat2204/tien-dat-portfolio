import { dayOf, isBot, parseHit, seenHash, toCounts } from './logic'

export interface Env {
  DB: D1Database
  // Shared with the Netlify edge functions; the only callers allowed to record hits.
  INGEST_KEY: string
}

const JSON_HEADERS = { 'Content-Type': 'application/json; charset=utf-8' }

async function recordHit (request: Request, env: Env): Promise<Response> {
  if (!env.INGEST_KEY || request.headers.get('x-stats-key') !== env.INGEST_KEY) {
    return new Response(null, { status: 401 })
  }

  const ua = request.headers.get('x-stats-ua')
  if (isBot(ua)) return new Response(null, { status: 204 })

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return new Response(null, { status: 400 })
  }
  const hit = parseHit(body)
  if (!hit) return new Response(null, { status: 400 })

  const day = dayOf(new Date())
  const ip = request.headers.get('x-stats-ip') ?? ''
  const h = await seenHash([ip, ua ?? '', hit.kind, hit.key, day], env.INGEST_KEY)

  const seen = await env.DB.prepare('INSERT OR IGNORE INTO seen (h, day) VALUES (?1, ?2)').bind(h, day).run()
  if (seen.meta.changes !== 1) return new Response(null, { status: 204 })

  await env.DB.batch([
    env.DB.prepare('INSERT INTO totals (kind, key, n) VALUES (?1, ?2, 1) ON CONFLICT (kind, key) DO UPDATE SET n = n + 1')
      .bind(hit.kind, hit.key),
    env.DB.prepare('INSERT INTO daily (kind, key, day, n) VALUES (?1, ?2, ?3, 1) ON CONFLICT (kind, key, day) DO UPDATE SET n = n + 1')
      .bind(hit.kind, hit.key, day),
  ])
  return new Response(null, { status: 204 })
}

async function readCounts (env: Env): Promise<Response> {
  const { results } = await env.DB.prepare('SELECT kind, key, n FROM totals').all<{ kind: string; key: string; n: number }>()
  return new Response(JSON.stringify(toCounts(results)), {
    headers: { ...JSON_HEADERS, 'Cache-Control': 'public, max-age=300' },
  })
}

export default {
  async fetch (request, env): Promise<Response> {
    const { pathname } = new URL(request.url)
    try {
      if (pathname === '/hit' && request.method === 'POST') return await recordHit(request, env)
      if (pathname === '/counts' && request.method === 'GET') return await readCounts(env)
    } catch (error) {
      console.error('[stats]', error)
      return new Response(null, { status: 500 })
    }
    return new Response('Not found', { status: 404 })
  },

  // Dedupe rows only matter for today; keep two days for clock edges.
  async scheduled (_controller, env): Promise<void> {
    await env.DB.prepare("DELETE FROM seen WHERE day < date('now', '-2 days')").run()
  },
} satisfies ExportedHandler<Env>
