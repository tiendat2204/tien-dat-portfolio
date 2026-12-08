import assert from 'node:assert/strict'
import test from 'node:test'

import { twentySecondConfig as config } from '../../src/components/iso/figures/22nd/config'
import { readoutAt, terminalAt } from '../../src/components/iso/stack/engine'
import { assertSafeConfig } from './stack-config-guard'

test('22nd passes the content guard', () => {
  assertSafeConfig(config)
})

test('22nd identity', () => {
  assert.equal(config.id, '22nd')
  assert.equal(config.fig, 1)
  assert.equal(config.skin, 'editor')
  assert.equal(config.title, '22nd stack')
})

test('22nd follows the real Rust workspace', () => {
  assert.deepEqual(config.layers.map(layer => layer.label), ['ui', 'term', 'pty', 'daemon', 'git'])
  assert.deepEqual(config.side.map(tier => tier.label), ['windows'])
  const tech = [...config.layers, ...config.side].flatMap(tier => tier.tech)
  for (const name of ['gpui', 'egui', 'eframe', 'libghostty-vt', 'Zig', 'alacritty_terminal', 'portable-pty', '22nd-daemon', 'unix socket', 'git CLI', 'ConPTY', 'Job Objects']) {
    assert.ok(tech.includes(name), `missing ${name}`)
  }
  assert.equal(config.steps.length, 5)
  assert.deepEqual(config.steps.map(step => step.layer), [0, 1, 2, 3, 4])
})

test('22nd claims no webview and names no other workspace app', () => {
  const banned = /electron|chromium|webview|tauri|orca/i
  const texts = [config.title, config.hint, ...[...config.layers, ...config.side].flatMap(tier => [tier.label, ...tier.tech]), ...config.steps.flatMap(step => [step.prompt, ...step.lines, step.result])]
  for (const text of texts) assert.ok(!banned.test(text), text)
})

test('readout and settled terminal', () => {
  assert.match(readoutAt(config, 0.5), /^STEP \d+\/\d+ · \S/)
  const settled = terminalAt(config, 1)
  assert.ok(settled.blocks.length > 0)
  assert.ok(settled.blocks.every(block => block.done))
})
