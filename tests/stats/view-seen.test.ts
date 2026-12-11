import assert from 'node:assert/strict'
import test from 'node:test'
import { markViewed } from '../../src/lib/view-seen'

test('markViewed sends the first view of a path on a day', () => {
  const r = markViewed(null, '/blog/x/', '2026-12-11')
  assert.equal(r.send, true)
  assert.deepEqual(JSON.parse(r.next), { '/blog/x/': '2026-12-11' })
})

test('markViewed skips a second view the same day and sends again the next day', () => {
  const first = markViewed(null, '/blog/x/', '2026-12-11').next
  assert.equal(markViewed(first, '/blog/x/', '2026-12-11').send, false)
  assert.equal(markViewed(first, '/blog/x/', '2026-12-12').send, true)
  assert.equal(markViewed(first, '/components/y/', '2026-12-11').send, true)
})

test('markViewed survives corrupt storage and drops entries older than today', () => {
  assert.equal(markViewed('not json', '/blog/x/', '2026-12-11').send, true)
  assert.equal(markViewed('[1,2]', '/blog/x/', '2026-12-11').send, true)
  const next = markViewed(JSON.stringify({ '/blog/old/': '2026-12-01' }), '/blog/x/', '2026-12-11').next
  assert.deepEqual(JSON.parse(next), { '/blog/x/': '2026-12-11' })
})
