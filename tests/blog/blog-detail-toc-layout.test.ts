import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { articleSections } from '../../src/lib/article-sections'

test('blog detail page lists the article sections in the header row and has no other TOC', () => {
  const testDir = dirname(fileURLToPath(import.meta.url))
  const pagePath = resolve(testDir, '../../src/app/blog/[slug]/page.tsx')
  const source = readFileSync(pagePath, 'utf8')
  const maxW3xlMatches = [...source.matchAll(/max-w-3xl/g)].length

  assert.match(source, /<SectionBar items=\{articleSections\(post\.content\)\} \/>[\s\S]*<article>/)
  assert.ok(maxW3xlMatches >= 2)
  assert.doesNotMatch(source, /InlineTOC/)
  assert.doesNotMatch(source, /DynamicIslandTOC/)
  assert.doesNotMatch(source, /BlogTOC/)
})

test('article sections are the h2 headings outside code, with the ids rehype-slug gives them', () => {
  const source = '# Title\n## Hoi An - Where Time Stands\n### Sub\n```md\n## not a heading\n```\n## Energy & Fun 🎬\n## Usage\n## Usage\n'
  assert.deepEqual(articleSections(source).map((s) => s.id), ['hoi-an---where-time-stands', 'energy--fun-', 'usage', 'usage-1'])
})

test('the section list of /uses matches the sections on the page', () => {
  const read = (path: string) => readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '../..', path), 'utf8')
  const groups = [...read('src/app/uses/page.tsx').matchAll(/^ {4}id: '([^']+)'/gm)].map((m) => m[1])
  const listed = read('src/data/page-sections.ts').match(/USES_SECTIONS[^=]*= \[([^\]]+)\]/)?.[1].match(/[a-z-]+/g)
  assert.deepEqual(listed, ['workflow', ...groups])
})
