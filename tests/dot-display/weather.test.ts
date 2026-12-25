import assert from 'node:assert/strict'
import test from 'node:test'
import { fetchWeather, placeOf, skyOf } from '../../netlify/weather-edge'
import { CAPTION_ROWS, flowerAt, flowerHeights, gardenPicture, skyClock } from '../../src/lib/dot-garden'
import { hourThere, type Weather, weatherLine } from '../../src/lib/weather'

const hanoi: Weather = { city: 'Hanoi', sky: 'rain', temp: 19, offset: 420, sunrise: 6.5, sunset: 17.5 }

test('skyOf groups the WMO codes', () => {
  const codes = { 0: 'clear', 1: 'clear', 2: 'partly', 3: 'cloudy', 45: 'fog', 61: 'rain', 80: 'rain', 71: 'snow', 86: 'snow', 95: 'storm', 99: 'storm' }
  for (const [code, sky] of Object.entries(codes)) assert.equal(skyOf(Number(code)), sky, code)
})

test('placeOf rounds the place to about 10 km and needs both coordinates', () => {
  assert.deepEqual(placeOf({ city: 'Hanoi', latitude: 21.0285, longitude: '105.8542' }), { city: 'Hanoi', latitude: '21.0', longitude: '105.9' })
  assert.deepEqual(placeOf({ latitude: 0, longitude: 0 }), { city: null, latitude: '0.0', longitude: '0.0' })
  for (const geo of [undefined, {}, { city: 'Hanoi' }, { latitude: '', longitude: '' }, { latitude: 'x', longitude: 1 }]) assert.equal(placeOf(geo), null)
})

const answer = (body: unknown, status = 200) => (async () => new Response(JSON.stringify(body), { status })) as unknown as typeof fetch
const geo = { city: 'Hanoi', latitude: 21.0285, longitude: 105.8542 }

test('fetchWeather sends only the rounded place and reads the answer', async () => {
  let asked = ''
  const found = await fetchWeather(geo, (async (url: string) => {
    asked = url
    return new Response(JSON.stringify({ utc_offset_seconds: 25200, current: { temperature_2m: 18.6, weather_code: 61 }, daily: { sunrise: ['2026-12-25T06:30'], sunset: ['2026-12-25T17:30'] } }))
  }) as unknown as typeof fetch)
  assert.deepEqual(found, hanoi)
  assert.match(asked, /latitude=21\.0&longitude=105\.9&/)
  assert.doesNotMatch(asked, /Hanoi|21\.02/)
})

test('fetchWeather is null on any failure', async () => {
  assert.equal(await fetchWeather(undefined, answer({})), null)
  assert.equal(await fetchWeather(geo, answer({}, 429)), null)
  assert.equal(await fetchWeather(geo, answer({})), null)
  assert.equal(await fetchWeather(geo, (async () => { throw new Error('down') }) as unknown as typeof fetch), null)
})

test('the hour and the line are those of the place', () => {
  assert.equal(hourThere(hanoi, new Date('2026-12-25T20:30:00Z')), 3.5)
  assert.equal(weatherLine(hanoi), 'Hanoi · 19° rain')
  assert.equal(weatherLine({ ...hanoi, city: null, sky: 'clear' }), '19° clear')
})

test('skyClock follows the sun of the place, or 6 to 18 without one', () => {
  assert.deepEqual(skyClock(12, hanoi), { day: true, across: 0.5 })
  assert.equal(skyClock(6.2, hanoi).day, false)
  assert.deepEqual(skyClock(0, null), { day: false, across: 0.5 })
})

test('flowers grow with the contributions and stay within their room', () => {
  const heights = flowerHeights([0, 1, 9, 100], 18)
  assert.equal(heights[0], 4)
  assert.ok(heights[1] < heights[2] && heights[2] < heights[3])
  assert.equal(heights[3], 18)
})

test('the garden draws at every size, sky and hour, and leaves the caption rows empty', () => {
  for (const [cols, rows] of [[42, 22], [42, 44], [1, 6]]) {
    for (const sky of ['clear', 'partly', 'cloudy', 'fog', 'rain', 'storm', 'snow'] as const) {
      for (const hour of [0, 12]) {
        const picture = gardenPicture({ cols, rows, time: 100, since: 5000, hour, days: [3, 0, 7], weather: { ...hanoi, sky }, pointer: { x: 4, y: 4, grip: 1 }, over: 0 })
        for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) assert.ok(Math.abs(picture(x, y)) <= 1, `${sky} ${x},${y}: ${picture(x, y)}`)
        assert.equal(picture(0, rows - CAPTION_ROWS), 0)
        assert.ok(picture(0, rows - 1 - CAPTION_ROWS) > 0)
      }
    }
  }
})

test('flowerAt finds the flower under the pointer, not the sky above it', () => {
  const days = [3, 0, 7]
  assert.equal(flowerAt({ x: 4, y: 28 }, 32, 33, days), 0)
  assert.equal(flowerAt({ x: 27, y: 28 }, 32, 33, days), 2)
  assert.equal(flowerAt({ x: 15, y: 2 }, 32, 33, days), -1)
  assert.equal(flowerAt({ x: 4, y: 28 }, 32, 33, []), -1)
})
