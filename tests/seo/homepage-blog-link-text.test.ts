import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

// The whole card is one link, so its text is the link text: the title must be in it, and the arrow must not be read out.
test('BlogCard is a single link named by the post title', () => {
  const testDir = dirname(fileURLToPath(import.meta.url))
  const source = readFileSync(resolve(testDir, '../../src/app/section/blog/BlogCard.tsx'), 'utf8')

  assert.equal([...source.matchAll(/<Link\b/g)].length, 1)
  assert.match(source, /<Link\b[\s\S]*<h3[\s\S]*\{metadata\.title\}[\s\S]*<\/h3>[\s\S]*<\/Link>/)
  assert.match(source, /<span aria-hidden='true'[^>]*>\s*<ArrowUpRightIcon/)
})
