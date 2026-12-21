import assert from 'node:assert/strict'
import { test } from 'node:test'

import { thumb } from '../../src/lib/thumb'

test('local raster images go through the optimizer', () => {
  assert.equal(thumb('/projects/coi-shop.png'), '/_next/image?url=%2Fprojects%2Fcoi-shop.png&w=64&q=75')
  assert.equal(thumb('/LogoTA.webp', 128), '/_next/image?url=%2FLogoTA.webp&w=128&q=75')
})

test('svg, remote and empty sources pass through', () => {
  assert.equal(thumb('/logo.svg'), '/logo.svg')
  assert.equal(thumb('https://example.com/a.png'), 'https://example.com/a.png')
  assert.equal(thumb(undefined), undefined)
  assert.equal(thumb(''), '')
})

test('protocol-relative and query-string sources pass through', () => {
  assert.equal(thumb('//cdn.example.com/a.png'), '//cdn.example.com/a.png')
  assert.equal(thumb('/a.png?v=2'), '/a.png?v=2')
})
