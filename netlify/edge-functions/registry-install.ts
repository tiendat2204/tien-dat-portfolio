// Counts `npx shadcn add https://tiendat.work/r/<name>.json`, then serves the static file untouched.
import { forwardHit, registryInstallName } from '../stats-edge.ts'

declare const Netlify: { env: { get (name: string): string | undefined } }
type Context = { ip: string; waitUntil (promise: Promise<unknown>): void }

export default function registryInstall (request: Request, context: Context) {
  const name = request.method === 'GET' ? registryInstallName(new URL(request.url).pathname) : null
  const url = Netlify.env.get('STATS_URL')
  const key = Netlify.env.get('STATS_INGEST_KEY')
  if (name && url && key) {
    context.waitUntil(forwardHit({ url, key }, { kind: 'install', key: name }, { ip: context.ip, ua: request.headers.get('user-agent') ?? '' }))
  }
  // Returning nothing passes the request on to the static file.
}

export const config = { path: '/r/*' }
