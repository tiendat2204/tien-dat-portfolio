import assert from 'node:assert/strict'
import test from 'node:test'
import { dayOf, dedupeParts, isBot, parseHit, seenHash, toCounts } from '../../workers/stats/src/logic'

test('parseHit accepts blog and component views with a trailing slash', () => {
  assert.deepEqual(parseHit({ kind: 'view', key: '/blog/my-post/' }), { kind: 'view', key: '/blog/my-post/' })
  assert.deepEqual(parseHit({ kind: 'view', key: '/components/agent-dot/' }), { kind: 'view', key: '/components/agent-dot/' })
})

test('parseHit rejects other paths and malformed view keys', () => {
  for (const key of ['/', '/blog/', '/projects/', '/blog/a', '/blog/A/', '/blog/../x/', '/blog/a/b/', `/blog/${'x'.repeat(121)}/`, 42]) {
    assert.equal(parseHit({ kind: 'view', key }), null, String(key))
  }
})

test('parseHit accepts registry install names only', () => {
  assert.deepEqual(parseHit({ kind: 'install', key: 'agent-dot' }), { kind: 'install', key: 'agent-dot' })
  for (const key of ['', 'Agent', 'a/b', 'a.json', 'x'.repeat(81)]) {
    assert.equal(parseHit({ kind: 'install', key }), null, key)
  }
})

test('parseHit rejects unknown kinds and non-objects', () => {
  assert.equal(parseHit({ kind: 'download', key: 'x' }), null)
  assert.equal(parseHit(null), null)
  assert.equal(parseHit('view'), null)
})

test('isBot flags crawlers, scripts and empty agents but not browsers or the shadcn CLI', () => {
  for (const ua of ['', null, 'Googlebot/2.1', 'Mozilla/5.0 (compatible; bingbot/2.0)', 'curl/8.4.0', 'python-requests/2.31', 'HeadlessChrome/120', 'Chrome-Lighthouse']) {
    assert.equal(isBot(ua), true, String(ua))
  }
  for (const ua of ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131.0 Safari/537.36', 'node', 'undici']) {
    assert.equal(isBot(ua), false, ua)
  }
})

test('dayOf is the UTC calendar day', () => {
  assert.equal(dayOf(new Date('2026-12-11T23:59:59Z')), '2026-12-11')
  assert.equal(dayOf(new Date('2026-12-12T00:00:00Z')), '2026-12-12')
})

test('seenHash is stable, salted and never contains the IP', async () => {
  const a = await seenHash(['1.2.3.4', 'ua', 'view', '/blog/x/', '2026-12-11'], 'salt')
  assert.equal(a, await seenHash(['1.2.3.4', 'ua', 'view', '/blog/x/', '2026-12-11'], 'salt'))
  assert.notEqual(a, await seenHash(['1.2.3.4', 'ua', 'view', '/blog/x/', '2026-12-11'], 'other'))
  assert.notEqual(a, await seenHash(['1.2.3.4', 'ua', 'view', '/blog/x/', '2026-12-12'], 'salt'))
  assert.match(a, /^[0-9a-f]{64}$/)
  assert.ok(!a.includes('1.2.3.4'))
})

test('toCounts groups totals by kind', () => {
  assert.deepEqual(
    toCounts([{ kind: 'view', key: '/blog/x/', n: 3 }, { kind: 'install', key: 'agent-dot', n: 2 }, { kind: 'view', key: '/components/y/', n: 1 }]),
    { view: { '/blog/x/': 3, '/components/y/': 1 }, install: { 'agent-dot': 2 } }
  )
  assert.deepEqual(toCounts([]), { view: {}, install: {} })
})

test('dedupeParts identifies a visitor by IP only, so rotating the user agent does not add views', () => {
  const hit = { kind: 'view' as const, key: '/blog/x/' }
  assert.deepEqual(dedupeParts('203.0.113.9', hit, '2026-12-11'), ['203.0.113.9', 'view', '/blog/x/', '2026-12-11'])
})
