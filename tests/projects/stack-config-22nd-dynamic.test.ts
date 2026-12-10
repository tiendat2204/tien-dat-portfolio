import assert from 'node:assert/strict'
import test from 'node:test'

import { twentySecondDynamicConfig as config } from '../../src/components/iso/figures/22nd-dynamic/config'
import { readoutAt, terminalAt } from '../../src/components/iso/stack/engine'
import { assertSafeConfig } from './stack-config-guard'

test('22nd Dynamic passes the content guard', () => {
  assertSafeConfig(config)
})

test('22nd Dynamic identity', () => {
  assert.equal(config.id, '22nd-dynamic')
  assert.equal(config.fig, 2)
  assert.equal(config.skin, 'editor')
  assert.equal(config.title, '22nd Dynamic stack')
})

test('22nd Dynamic follows the real Rust workspace', () => {
  assert.deepEqual(config.layers.map(layer => layer.label), ['island', 'core', 'media', 'agents'])
  assert.deepEqual(config.side.map(tier => tier.label), ['windows'])
  const tech = [...config.layers, ...config.side].flatMap(tier => tier.tech)
  for (const name of ['objc2', 'Core Animation', 'dyn-core', 'dyn-lyrics', 'dyn-quota', 'dyn-rex', 'windows-rs', 'Composition']) {
    assert.ok(tech.includes(name), `missing ${name}`)
  }
  assert.deepEqual(config.steps.map(step => step.layer), [0, 1, 2, 3])
})

test('readout and settled terminal', () => {
  assert.match(readoutAt(config, 0.5), /^STEP \d+\/\d+ · \S/)
  const settled = terminalAt(config, 1)
  assert.ok(settled.blocks.length > 0)
  assert.ok(settled.blocks.every(block => block.done))
})
