// POST /api/hit from our pages -> stats Worker, with the secret and the visitor's IP attached here.
import { forwardHit, isSameOriginPost, type StatsHit } from '../stats-edge.ts'

declare const Netlify: { env: { get (name: string): string | undefined } }
type Context = { ip: string; waitUntil (promise: Promise<unknown>): void }

export default async function statsHit (request: Request, context: Context) {
  const done = new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } })
  const url = Netlify.env.get('STATS_URL')
  const key = Netlify.env.get('STATS_INGEST_KEY')
  if (!url || !key || !isSameOriginPost(request)) return done

  let hit: StatsHit
  try {
    const body = (await request.json()) as Partial<StatsHit>
    if (body.kind !== 'view' || typeof body.key !== 'string' || body.key.length > 200) return done
    hit = { kind: 'view', key: body.key }
  } catch {
    return done
  }

  context.waitUntil(forwardHit({ url, key }, hit, { ip: context.ip, ua: request.headers.get('user-agent') ?? '' }))
  return done
}

export const config = { path: '/api/hit' }
