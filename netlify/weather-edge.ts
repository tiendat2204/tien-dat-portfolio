// Shared by the weather edge function (Deno on Netlify), the dot display and the node tests: standard Web APIs only.

export type Sky = 'clear' | 'partly' | 'cloudy' | 'fog' | 'rain' | 'storm' | 'snow'
export type Weather = {
  city: string | null
  sky: Sky
  /** °C, rounded */
  temp: number
  /** Minutes the place is ahead of UTC */
  offset: number
  /** Hours of the day there, 6.5 = 06:30. Null where the sun does not rise or set today. */
  sunrise: number | null
  sunset: number | null
}
export type Geo = { city?: string, latitude?: number | string, longitude?: number | string }

// WMO weather codes, as Open-Meteo reports them.
export function skyOf (code: number): Sky {
  if (code >= 95) return 'storm'
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow'
  if (code >= 51) return 'rain'
  if (code === 45 || code === 48) return 'fog'
  if (code === 3) return 'cloudy'
  return code === 2 ? 'partly' : 'clear'
}

// One decimal is about 10 km: enough for the weather, and no closer to the visitor than that.
export function placeOf (geo: Geo | undefined) {
  if (geo?.latitude == null || geo.longitude == null || geo.latitude === '' || geo.longitude === '') return null
  const latitude = Number(geo.latitude)
  const longitude = Number(geo.longitude)
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null
  return { city: geo.city || null, latitude: latitude.toFixed(1), longitude: longitude.toFixed(1) }
}

const hourOf = (time: unknown) => {
  const [, hours, minutes] = /T(\d\d):(\d\d)/.exec(String(time)) ?? []
  return hours ? Number(hours) + Number(minutes) / 60 : null
}

// The visitor's IP stays here: Open-Meteo only sees the rounded place. Any failure is null, and the display shows a
// clear sky.
export async function fetchWeather (geo: Geo | undefined, fetchImpl: typeof fetch = fetch): Promise<Weather | null> {
  const place = placeOf(geo)
  if (!place) return null
  const query = new URLSearchParams({
    latitude: place.latitude,
    longitude: place.longitude,
    current: 'temperature_2m,weather_code',
    daily: 'sunrise,sunset',
    forecast_days: '1',
    timezone: 'auto',
  })
  try {
    const res = await fetchImpl(`https://api.open-meteo.com/v1/forecast?${query}`, { signal: AbortSignal.timeout(4000) })
    if (!res.ok) return null
    const data = await res.json()
    const temp = data.current?.temperature_2m
    const code = data.current?.weather_code
    if (typeof temp !== 'number' || typeof code !== 'number') return null
    const sunrise = hourOf(data.daily?.sunrise?.[0])
    const sunset = hourOf(data.daily?.sunset?.[0])
    const rises = sunrise !== null && sunset !== null && sunset > sunrise
    return {
      city: place.city,
      sky: skyOf(code),
      temp: Math.round(temp),
      offset: Math.round((data.utc_offset_seconds ?? 0) / 60),
      sunrise: rises ? sunrise : null,
      sunset: rises ? sunset : null,
    }
  } catch {
    return null
  }
}
