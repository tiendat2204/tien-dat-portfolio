import assert from 'node:assert/strict'
import test from 'node:test'

import { RELEASE_22ND_DYNAMIC as release } from '../../src/data/22nd-dynamic-release'

test('22nd Dynamic assets point at their GitHub release tag', () => {
  assert.equal(release.assets[0].id, 'macos')
  assert.equal(release.assets[0].primary, true)
  for (const asset of release.assets) {
    assert.equal(asset.url, `${release.releasesUrl}/download/v${release.version}/${asset.name}`)
  }
})

test('22nd Dynamic sizes and hashes are real values or the TBD placeholder CI fills', () => {
  for (const asset of release.assets) {
    assert.ok(asset.sha256 === 'TBD' || /^[0-9a-f]{64}$/.test(asset.sha256), `${asset.id} sha256 '${asset.sha256}'`)
    assert.ok(asset.size === 'TBD' || /^\d+(\.\d+)? MB$/.test(asset.size), `${asset.id} size '${asset.size}'`)
  }
})
