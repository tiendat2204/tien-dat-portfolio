import assert from 'node:assert/strict'
import test from 'node:test'
import { componentStatsLine, countLabel, formatCount, getReleaseDownloads, getStatsCounts, sumReleaseDownloads } from '../../src/lib/stats'

test('sumReleaseDownloads adds every asset of every release', () => {
  assert.equal(sumReleaseDownloads([
    { assets: [{ download_count: 3 }] },
    { assets: [{ download_count: 2 }, { download_count: 1 }] },
    { assets: [] },
  ]), 6)
})

test('sumReleaseDownloads ignores malformed entries', () => {
  assert.equal(sumReleaseDownloads([{ assets: [{ download_count: 'x' }] }, {}, null] as never), 0)
  assert.equal(sumReleaseDownloads({} as never), 0)
})

test('formatCount groups thousands and hides zero or unknown', () => {
  assert.equal(formatCount(1284), '1,284')
  assert.equal(formatCount(7), '7')
  assert.equal(formatCount(0), null)
  assert.equal(formatCount(undefined), null)
  assert.equal(formatCount(null), null)
})

test('getReleaseDownloads reads the releases of the repo from a github URL', async () => {
  let called = ''
  const fake = (async (u: string | URL | Request) => {
    called = String(u)
    return Response.json([{ assets: [{ download_count: 4 }] }, { assets: [{ download_count: 1 }] }])
  }) as typeof fetch
  assert.equal(await getReleaseDownloads('https://github.com/tiendat2204/22nd', fake), 5)
  assert.equal(called, 'https://api.github.com/repos/tiendat2204/22nd/releases?per_page=100')
})

test('getReleaseDownloads returns null on errors and non-github URLs', async () => {
  const notFound = (async () => new Response('', { status: 404 })) as typeof fetch
  const boom = (async () => { throw new Error('down') }) as typeof fetch
  assert.equal(await getReleaseDownloads('https://github.com/tiendat2204/22nd', notFound), null)
  assert.equal(await getReleaseDownloads('https://github.com/tiendat2204/22nd', boom), null)
  assert.equal(await getReleaseDownloads('https://gitlab.com/a/b', notFound), null)
})

test('getStatsCounts is null without STATS_URL and reads /counts with it', async () => {
  const saved = process.env.STATS_URL
  let called = ''
  const fake = (async (u: string | URL | Request) => {
    called = String(u)
    return Response.json({ view: { '/blog/x/': 3 } })
  }) as typeof fetch
  try {
    delete process.env.STATS_URL
    assert.equal(await getStatsCounts(fake), null)
    process.env.STATS_URL = 'https://stats.tiendat.work'
    assert.deepEqual(await getStatsCounts(fake), { view: { '/blog/x/': 3 }, install: {} })
    assert.equal(called, 'https://stats.tiendat.work/counts')
    assert.equal(await getStatsCounts((async () => { throw new Error('down') }) as typeof fetch), null)
  } finally {
    if (saved === undefined) delete process.env.STATS_URL
    else process.env.STATS_URL = saved
  }
})

test('componentStatsLine joins views and installs and hides what is missing', () => {
  const counts = { view: { '/components/agent-dot/': 1284 }, install: { 'agent-dot': 34 } }
  assert.equal(componentStatsLine(counts, 'agent-dot', 'agent-dot'), '1,284 views · 34 installs')
  assert.equal(componentStatsLine(counts, 'agent-dot', undefined), '1,284 views')
  assert.equal(componentStatsLine({ view: {}, install: { x: 1 } }, 'y', 'x'), '1 install')
  assert.equal(componentStatsLine({ view: { '/components/y/': 1 }, install: {} }, 'y', 'x'), '1 view')
  assert.equal(componentStatsLine(counts, 'other', 'other'), null)
  assert.equal(componentStatsLine(null, 'agent-dot', 'agent-dot'), null)
})

test('countLabel pluralises and hides zero or unknown', () => {
  assert.equal(countLabel(1, 'view'), '1 view')
  assert.equal(countLabel(1284, 'view'), '1,284 views')
  assert.equal(countLabel(0, 'view'), null)
  assert.equal(countLabel(undefined, 'download'), null)
})
