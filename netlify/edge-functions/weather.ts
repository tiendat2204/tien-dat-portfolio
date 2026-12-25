// GET /api/weather: the weather where the visitor is, for the garden in the dot display. The place is Netlify's guess
// from the IP address, so the browser never asks for permission. Nothing is stored.
import { fetchWeather, type Geo } from '../weather-edge.ts'

type Context = { geo?: Geo }

export default async function weather (request: Request, context: Context) {
  // Only our own pages: this spends the site's share of Open-Meteo's free calls.
  const site = request.headers.get('sec-fetch-site')
  const ours = request.method === 'GET' && (!site || site === 'same-origin')
  const found = ours ? await fetchWeather(context.geo) : null
  // private: the answer belongs to this visitor and must not sit in a shared cache.
  if (found) return Response.json(found, { headers: { 'Cache-Control': 'private, max-age=1800' } })
  return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } })
}

export const config = { path: '/api/weather' }
