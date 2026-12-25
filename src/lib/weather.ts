import type { Sky, Weather } from '../../netlify/weather-edge'

export type { Sky, Weather }

const SKIES: Sky[] = ['clear', 'partly', 'cloudy', 'fog', 'rain', 'storm', 'snow']

// The edge function only exists on Netlify. In development the weather is made up; `?weather=snow` picks another one
// and `?hour=21` another time of day.
function madeUp (): Weather {
  const query = new URLSearchParams(window.location.search)
  const asked = query.get('weather') as Sky
  const now = new Date()
  const hour = query.get('hour')
  const offset = hour === null ? -now.getTimezoneOffset() : Number(hour) * 60 - now.getUTCHours() * 60 - now.getUTCMinutes()
  return { city: 'Hanoi', sky: SKIES.includes(asked) ? asked : 'rain', temp: 19, offset, sunrise: 6.5, sunset: 17.4 }
}

export async function getWeather (): Promise<Weather | null> {
  if (process.env.NODE_ENV === 'development') return madeUp()
  try {
    const res = await fetch('/api/weather', { signal: AbortSignal.timeout(6000) })
    return res.status === 200 ? await res.json() as Weather : null
  } catch {
    return null
  }
}

const NAMES: Record<Sky, string> = { clear: 'clear', partly: 'some clouds', cloudy: 'cloudy', fog: 'fog', rain: 'rain', storm: 'storm', snow: 'snow' }

/** `Hanoi · 19° rain` */
export function weatherLine (weather: Weather) {
  return [weather.city, `${weather.temp}° ${NAMES[weather.sky]}`].filter(Boolean).join(' · ')
}

/** The hour of the day at that place, 13.5 = 13:30; without a place, on the visitor's own clock. */
export function hourThere (weather: Weather | null, now = new Date()) {
  const minutes = now.getUTCHours() * 60 + now.getUTCMinutes() + (weather?.offset ?? -now.getTimezoneOffset())
  return ((minutes % 1440) + 1440) % 1440 / 60
}
