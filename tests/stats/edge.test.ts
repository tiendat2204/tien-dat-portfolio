import assert from 'node:assert/strict'
import test from 'node:test'
import { forwardHit, isSameOriginPost, registryInstallName } from '../../netlify/stats-edge'

test('registryInstallName reads the item from /r/<name>.json', () => {
  assert.equal(registryInstallName('/r/agent-dot.json'), 'agent-dot')
  assert.equal(registryInstallName('/r/utils.json'), 'utils')
})

test('registryInstallName ignores the registry index and anything else', () => {
  for (const p of ['/r/registry.json', '/r/', '/r/agent-dot', '/r/a/b.json', '/r/Agent.json', '/blog/x/', '/r/../x.json']) {
    assert.equal(registryInstallName(p), null, p)
  }
})

const post = (headers: Record<string, string>) => new Request('https://tiendat.work/api/hit', { method: 'POST', headers })

test('isSameOriginPost accepts a POST from the same origin', () => {
  assert.equal(isSameOriginPost(post({ origin: 'https://tiendat.work' })), true)
  assert.equal(isSameOriginPost(post({ 'sec-fetch-site': 'same-origin' })), true)
})

test('isSameOriginPost rejects other origins, missing origin and GET', () => {
  assert.equal(isSameOriginPost(post({ origin: 'https://evil.example' })), false)
  assert.equal(isSameOriginPost(post({})), false)
  assert.equal(isSameOriginPost(post({ origin: 'https://tiendat.work', 'sec-fetch-site': 'cross-site' })), false)
  assert.equal(isSameOriginPost(new Request('https://tiendat.work/api/hit', { headers: { origin: 'https://tiendat.work' } })), false)
})

test('forwardHit posts the hit with key, ip and user agent to /hit', async () => {
  let url = ''
  let init: RequestInit | undefined
  const fake = (async (u: string | URL | Request, i?: RequestInit) => { url = String(u); init = i; return new Response(null, { status: 204 }) }) as typeof fetch
  await forwardHit({ url: 'https://stats.tiendat.work/', key: 'k' }, { kind: 'install', key: 'agent-dot' }, { ip: '1.2.3.4', ua: 'node' }, fake)
  assert.equal(url, 'https://stats.tiendat.work/hit')
  const h = new Headers(init?.headers)
  assert.equal(init?.method, 'POST')
  assert.equal(h.get('x-stats-key'), 'k')
  assert.equal(h.get('x-stats-ip'), '1.2.3.4')
  assert.equal(h.get('x-stats-ua'), 'node')
  assert.equal(init?.body, '{"kind":"install","key":"agent-dot"}')
})

test('forwardHit never throws when the stats service fails', async () => {
  const boom = (async () => { throw new Error('down') }) as typeof fetch
  await forwardHit({ url: 'https://stats.tiendat.work', key: 'k' }, { kind: 'view', key: '/blog/x/' }, { ip: '', ua: '' }, boom)
})
