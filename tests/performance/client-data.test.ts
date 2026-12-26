import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import test from 'node:test'

const root = path.join(process.cwd(), 'src')
const read = (file: string) => readFileSync(file, 'utf8')

// The source files a file imports. Type imports leave no code behind.
function imports (file: string) {
  return [...read(file).matchAll(/^(?:import(?! type)|export) [^'"]*from ['"]([^'"]+)['"]/gm)].flatMap(([, name]) => {
    const base = name.startsWith('@/') ? path.join(root, name.slice(2)) : name.startsWith('.') ? path.resolve(path.dirname(file), name) : null
    const found = base && ['.ts', '.tsx', '/index.ts', '/index.tsx'].map((end) => base + end).find((option) => existsSync(option))
    return found ? [found] : []
  })
}

test('no client component brings the whole resume to the browser, not even through another file', () => {
  const resume = path.join(root, 'data/resume.tsx')
  const clients = readdirSync(root, { recursive: true, encoding: 'utf8' })
    .filter((file) => /\.tsx?$/.test(file))
    .map((file) => path.join(root, file))
    .filter((file) => /^\s*['"]use client['"]/.test(read(file)))
  assert.ok(clients.length > 10)
  const seen = new Map<string, string>(clients.map((file) => [file, file]))
  for (const [file, from] of seen) {
    for (const next of imports(file)) {
      assert.notEqual(next, resume, `${path.relative(root, from)} reaches data/resume through ${path.relative(root, file)}`)
      // A server action is only called from the browser; its code stays on the server.
      if (!seen.has(next) && !/^\s*['"]use server['"]/.test(read(next))) seen.set(next, from)
    }
  }
})
