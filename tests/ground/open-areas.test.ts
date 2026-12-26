import assert from 'node:assert/strict'
import test from 'node:test'

import { openAreas, type Box } from '../../src/lib/ground/open-areas'

const size = (areas: Box[]) => areas.reduce((sum, a) => sum + (a.right - a.left) * (a.bottom - a.top), 0)

test('with no tiles the whole window is open', () => {
  assert.deepEqual(openAreas(100, 80, [], 5), [{ left: 0, top: 0, right: 100, bottom: 80 }])
})

test('only the space around and between tiles stays open', () => {
  const tiles = [{ left: 20, top: 10, right: 80, bottom: 40 }, { left: 20, top: 50, right: 80, bottom: 200 }]
  const areas = openAreas(100, 100, tiles, 0)
  assert.equal(size(areas), 100 * 100 - 60 * 30 - 60 * 50)
  assert.ok(areas.some((a) => a.left === 20 && a.top === 40 && a.bottom === 50))
})

test('overlapping tiles are not counted twice', () => {
  const tiles = [{ left: 0, top: 0, right: 60, bottom: 60 }, { left: 40, top: 20, right: 100, bottom: 100 }]
  assert.equal(size(openAreas(100, 100, tiles, 0)), 10000 - (3600 + 4800 - 20 * 40))
})

test('the inset leaves the round corners open, and tiny or off-screen tiles cover nothing', () => {
  assert.equal(size(openAreas(100, 100, [{ left: 0, top: 0, right: 100, bottom: 100 }], 10)), 10000 - 80 * 80)
  assert.equal(size(openAreas(100, 100, [{ left: 0, top: 0, right: 15, bottom: 15 }, { left: 0, top: 120, right: 100, bottom: 300 }], 10)), 10000)
})
