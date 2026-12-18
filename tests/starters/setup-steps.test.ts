import assert from 'node:assert/strict'
import test from 'node:test'
import { sanitizeProjectName, setupSteps, starterLinks } from '../../src/data/starters'

const next = { repo: 'next-structure-project', envFile: '.env.local' }

test('setupSteps with pnpm + degit goes from nothing to the dev server', () => {
  assert.deepEqual(setupSteps(next, { name: 'shop', pm: 'pnpm', method: 'degit' }), [
    'pnpm dlx degit tiendat2204/next-structure-project shop',
    'cd ./shop',
    'pnpm install',
    'cp .env.example .env.local',
    'pnpm dev',
  ])
})

test('setupSteps drops the pnpm lockfile for other package managers', () => {
  const steps = setupSteps(next, { name: 'shop', pm: 'npm', method: 'clone' })
  assert.deepEqual(steps, [
    'git clone --depth 1 https://github.com/tiendat2204/next-structure-project.git shop',
    'cd ./shop',
    'rm -rf .git && git init',
    'rm pnpm-lock.yaml',
    'npm install',
    'cp .env.example .env.local',
    'npm run dev',
  ])
})

test('setupSteps falls back to my-app and sanitizes unsafe names', () => {
  assert.equal(setupSteps(next, { name: '  ', pm: 'bun', method: 'template' })[0], 'gh repo create my-app --template tiendat2204/next-structure-project --private --clone')
  assert.equal(sanitizeProjectName('My App; rm -rf /'), 'my-app-rm-rf-')
  assert.equal(sanitizeProjectName('../evil'), 'evil')
})

test('starterLinks only offers Vercel when asked', () => {
  assert.equal(starterLinks({ repo: 'r' }).vercel, undefined)
  assert.match(starterLinks({ repo: 'r', vercel: true }).vercel ?? '', /repository-url=https%3A%2F%2Fgithub.com%2Ftiendat2204%2Fr$/)
})
