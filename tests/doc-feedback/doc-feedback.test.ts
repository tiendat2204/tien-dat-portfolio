import assert from 'node:assert/strict'
import test from 'node:test'
import { buildDiscordPayload, parseDocFeedback, postToDiscord } from '../../src/lib/doc-feedback'

const ok = { category: 'blog', slug: 'my-post', vote: 'yes', message: null }

type Embed = Record<string, unknown>

test('parseDocFeedback accepts a vote without note', () => {
  assert.deepEqual(parseDocFeedback(ok), { ok: true, data: { category: 'blog', slug: 'my-post', vote: 'yes' } })
})

test('parseDocFeedback trims note and drops whitespace-only note', () => {
  const a = parseDocFeedback({ ...ok, message: '  hi  ' })
  assert.equal(a.ok && a.data.message, 'hi')
  const b = parseDocFeedback({ ...ok, message: '   ' })
  assert.equal(b.ok && b.data.message, undefined)
})

test('parseDocFeedback rejects note over 500 chars', () => {
  assert.equal(parseDocFeedback({ ...ok, message: 'x'.repeat(501) }).ok, false)
  assert.equal(parseDocFeedback({ ...ok, message: 'x'.repeat(500) }).ok, true)
})

test('parseDocFeedback counts CRLF line breaks as one character', () => {
  // Multipart form encoding turns each textarea \n into \r\n; the client counter counts \n as 1.
  const note = `${'x'.repeat(496)}\r\n\r\n\r\nx` // 500 chars as typed (LF), 503 as sent (CRLF)
  assert.equal(note.replace(/\r\n/g, '\n').length, 500)
  const r = parseDocFeedback({ ...ok, message: note })
  assert.equal(r.ok, true)
  assert.equal(r.ok && r.data.message?.includes('\r'), false)
})

test('parseDocFeedback rejects bad category, vote, slug', () => {
  assert.equal(parseDocFeedback({ ...ok, category: 'admin' }).ok, false)
  assert.equal(parseDocFeedback({ ...ok, vote: 'maybe' }).ok, false)
  for (const slug of ['', '../x', 'A B', 'x'.repeat(121), 42]) {
    assert.equal(parseDocFeedback({ ...ok, slug }).ok, false, `slug ${String(slug)}`)
  }
})

test('buildDiscordPayload links the page and never pings', () => {
  const p = buildDiscordPayload(
    { category: 'components', slug: 'x', vote: 'no', message: '@everyone <@1>' },
    'https://tiendat.work/',
    new Date('2026-12-08T00:00:00Z')
  )
  assert.deepEqual(p.allowed_mentions, { parse: [] })
  const e = p.embeds[0] as Embed
  assert.equal(e.url, 'https://tiendat.work/components/x/')
  assert.equal(e.description, '@everyone <@1>')
  assert.equal(e.timestamp, '2026-12-08T00:00:00.000Z')
  assert.match(String(e.title), /No/)
})

test('buildDiscordPayload omits description when no note', () => {
  const p = buildDiscordPayload({ category: 'blog', slug: 'x', vote: 'yes' }, 'https://tiendat.work', new Date())
  const e = p.embeds[0] as Embed
  assert.equal(e.description, undefined)
  assert.equal(e.url, 'https://tiendat.work/blog/x/')
})

test('postToDiscord throws on non-ok response', async () => {
  const fake = (async () => new Response('', { status: 429, statusText: 'Too Many Requests' })) as typeof fetch
  await assert.rejects(postToDiscord('https://discord.test/hook', {}, fake), /429/)
})

test('postToDiscord sends JSON POST', async () => {
  let seen: RequestInit | undefined
  const fake = (async (_u: unknown, init?: RequestInit) => {
    seen = init
    return new Response(null, { status: 204 })
  }) as typeof fetch
  await postToDiscord('https://discord.test/hook', { a: 1 }, fake)
  assert.equal(seen?.method, 'POST')
  assert.equal(seen?.body, '{"a":1}')
})
