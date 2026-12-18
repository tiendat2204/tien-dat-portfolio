// Project starters shown on /starters. Versions mirror each repo's package.json at the time of writing.

export type StarterTool = { name: string; version: string; icon?: string; iconDark?: string }
export type StarterScript = { name: string; note: string }
export type StarterEnv = { key: string; note: string }

export type Starter = {
  repo: string
  title: string
  tagline: string
  /** Where .env.example is copied to. */
  envFile: string
  /** Dev server port, for the "open" hint. */
  port: number
  /** Offer a Vercel deploy button (Netlify is offered for all). */
  vercel?: boolean
  /** Script StackBlitz starts. WebContainers cannot load Turbopack's native binding, so Next uses its webpack script. */
  stackblitzScript?: string
  scripts: StarterScript[]
  env: StarterEnv[]
  stack: StarterTool[]
  /** Indented outline, two spaces per level: folders end in /, an optional note follows ' — '. */
  files: string
}

export type FileNode = { id: string; name: string; note?: string; folder: boolean; children: FileNode[] }

/** Turns a files outline into a tree. Ids are full paths, so they are unique and stable. */
export function parseFileOutline (outline: string): FileNode[] {
  const root: FileNode[] = []
  const stack: { depth: number; node: FileNode }[] = []
  for (const raw of outline.split('\n')) {
    if (!raw.trim()) continue
    const depth = Math.floor((raw.length - raw.trimStart().length) / 2)
    const [label, note] = raw.trim().split(' — ')
    const folder = label.endsWith('/')
    const name = folder ? label.slice(0, -1) : label
    while (stack.length && stack[stack.length - 1].depth >= depth) stack.pop()
    const parent = stack[stack.length - 1]?.node
    const node: FileNode = { id: parent ? `${parent.id}/${name}` : name, name, note, folder, children: [] }
    ;(parent ? parent.children : root).push(node)
    if (folder) stack.push({ depth, node })
  }
  return root
}

export const GITHUB_USER = 'tiendat2204'

export type PackageManager = 'pnpm' | 'npm' | 'bun'
export type SetupMethod = 'degit' | 'template' | 'clone'

// No yarn: the repos pin pnpm in packageManager, and Corepack refuses to run yarn there.
export const PACKAGE_MANAGERS: PackageManager[] = ['pnpm', 'npm', 'bun']
export const SETUP_METHODS: { id: SetupMethod; label: string; note: string }[] = [
  { id: 'degit', label: 'degit', note: 'Copies the files only, without git history.' },
  { id: 'template', label: 'gh template', note: 'Creates your own private GitHub repo from the template and clones it. Needs the gh CLI.' },
  { id: 'clone', label: 'git clone', note: 'Shallow clone, then starts a fresh git history.' },
]

/** A folder name both npm and the shell accept. Empty input stays empty so the caller can fall back. */
export function sanitizeProjectName (value: string): string {
  return value.trim().toLowerCase().replace(/[^a-z0-9._-]+/g, '-').replace(/-{2,}/g, '-').replace(/^[-.]+/, '').slice(0, 64)
}

const DLX: Record<PackageManager, string> = { pnpm: 'pnpm dlx', npm: 'npx', bun: 'bunx' }
const INSTALL: Record<PackageManager, string> = { pnpm: 'pnpm install', npm: 'npm install', bun: 'bun install' }

export function runScript (pm: PackageManager, script: string): string {
  return pm === 'pnpm' ? `pnpm ${script}` : `${pm} run ${script}`
}

/** Every step from nothing to a running dev server, in order. Join with && for a one-liner. */
export function setupSteps (
  starter: Pick<Starter, 'repo' | 'envFile'>,
  opts: { name: string; pm: PackageManager; method: SetupMethod }
): string[] {
  const name = sanitizeProjectName(opts.name) || 'my-app'
  const slug = `${GITHUB_USER}/${starter.repo}`
  // ./ keeps cd from following CDPATH into another folder, which matters before rm -rf .git.
  const get = {
    degit: [`${DLX[opts.pm]} degit ${slug} ${name}`, `cd ./${name}`],
    template: [`gh repo create ${name} --template ${slug} --private --clone`, `cd ./${name}`],
    // One line: if the clone fails (say the folder is an existing repo), nothing after it may run.
    clone: [`git clone --depth 1 https://github.com/${slug}.git ${name} && cd ./${name} && rm -rf .git && git init`],
  }[opts.method]
  // The repos commit a pnpm lockfile; another package manager should resolve its own.
  const lock = opts.pm === 'pnpm' ? [] : ['rm pnpm-lock.yaml']
  return [...get, ...lock, INSTALL[opts.pm], `cp .env.example ${starter.envFile}`, runScript(opts.pm, 'dev')]
}

export function starterLinks (starter: Pick<Starter, 'repo' | 'vercel' | 'stackblitzScript'>) {
  const url = `https://github.com/${GITHUB_USER}/${starter.repo}`
  return {
    github: url,
    template: `${url}/generate`,
    zip: `${url}/archive/refs/heads/main.zip`,
    stackblitz: `https://stackblitz.com/github/${GITHUB_USER}/${starter.repo}?startScript=${starter.stackblitzScript ?? 'dev'}`,
    netlify: `https://app.netlify.com/start/deploy?repository=${url}`,
    vercel: starter.vercel ? `https://vercel.com/new/clone?repository-url=${encodeURIComponent(url)}` : undefined,
  }
}

const NEXT_STARTER: Starter = {
  repo: 'next-structure-project',
  title: 'Next.js starter',
  tagline: 'Next.js 16 App Router with React 19, Tailwind 4 and shadcn/ui. An axios client with token refresh, TanStack Query, URL state with nuqs, and an /examples feature with a table, a validated form and a mock API.',
  envFile: '.env.local',
  port: 3000,
  vercel: true,
  stackblitzScript: 'dev:webpack',
  scripts: [
    { name: 'dev', note: 'Next dev server with Turbopack' },
    { name: 'build', note: 'Lint, then production build' },
    { name: 'typecheck', note: 'tsc --noEmit' },
    { name: 'lint', note: 'ESLint with neostandard' },
    { name: 'test', note: 'Unit tests (node:test + tsx)' },
    { name: 'test:e2e', note: 'Playwright' },
    { name: 'storybook', note: 'Storybook on :6006' },
  ],
  env: [
    { key: 'NEXT_PUBLIC_API_BASE_URL', note: 'Your REST API. Empty uses only the mock example.' },
    { key: 'NEXT_PUBLIC_SITE_URL', note: 'Public URL for metadata' },
    { key: 'NEXT_PUBLIC_ACCESS_TOKEN_COOKIE', note: 'Cookie names the API client reads and writes' },
    { key: 'NEXT_PUBLIC_ENABLE_REACT_QUERY_DEVTOOLS', note: 'true shows the Query devtools' },
  ],
  stack: [
    { name: 'Next.js', version: '16.4.6', icon: 'skills/nextjs.svg', iconDark: 'skills/nextjs-dark.svg' },
    { name: 'React', version: '19.2.7', icon: 'skills/react.svg', iconDark: 'skills/react-dark.svg' },
    { name: 'TypeScript', version: '6.0.3', icon: 'skills/typescript.svg' },
    { name: 'Tailwind CSS', version: '4.3.5', icon: 'skills/tailwindcss.svg' },
    { name: 'shadcn/ui · Radix', version: '4.24.1', icon: 'skills/shadcn.svg', iconDark: 'skills/shadcn-dark.svg' },
    { name: 'TanStack Query · Table', version: '5.108 · 8.21', icon: 'skills/tanstack.svg', iconDark: 'skills/tanstack-dark.svg' },
    { name: 'axios', version: '1.22.0', icon: 'skills/axios.svg' },
    { name: 'React Hook Form · Zod', version: '7.93 · 4.6', icon: 'skills/zod.svg' },
    { name: 'Zustand', version: '5.1.0', icon: 'skills/zustand.svg' },
    { name: 'nuqs', version: '2.10.3' },
    { name: 'Motion', version: '12.43.0', icon: 'skills/motion.svg', iconDark: 'skills/motion-dark.svg' },
    { name: 'ESLint · neostandard', version: '10.14 · 0.14', icon: 'skills/eslint.svg' },
    { name: 'Playwright', version: '1.66.1', icon: 'skills/playwright.svg' },
    { name: 'Storybook', version: '10.6.11', icon: 'skills/storybook.svg' },
    { name: 'Docker', version: 'node 24-alpine', icon: 'skills/docker.svg' },
  ],
  files: `src/
  app/ — App Router
    api/
      examples/route.ts — in-memory mock API
      health/route.ts
    examples/page.tsx — the example feature
    layout.tsx
    providers.tsx — Query, theme, nuqs
    error.tsx
    not-found.tsx
  components/
    ui/ — shadcn primitives
    data-table/data-table.tsx
    layouts/site-header.tsx
    theme/theme-switcher.tsx
  config/site.ts
  constants/index.ts — cookie names, page size, API routes
  features/
    examples/
      api/examples.api.ts — service calls
      query/use-examples.ts — query and mutation hooks
      components/
        example-list.tsx
        example-form.tsx
      server/mock-store.ts
      schemas.ts — zod
  hooks/
    use-debounced-value.ts
    use-media-query.ts
    use-mounted.ts
  lib/
    api/
      client.ts — axios, Bearer token, refresh on 401
      errors.ts — ApiError
      tokens.ts
    query-client.ts
    query-keys.ts
    utils.ts
  stores/preferences.store.ts — zustand + persist
  types/index.ts
tests/
  e2e/examples.spec.ts
  unit/query-keys.test.ts
.storybook/
  main.ts
  preview.tsx
.env.example
Dockerfile
docker-compose.yml
next.config.ts
eslint.config.mjs
components.json
playwright.config.ts
package.json`,
}

const REACT_STARTER: Starter = {
  repo: 'react-structure-project',
  title: 'React + Vite starter',
  tagline: 'React 19 SPA on Vite 8 with TanStack Router file routes, an auth guard in beforeLoad, an axios client with token refresh, and an /examples feature with a server-paginated table and a validated form. Runs on mocks until a backend exists.',
  envFile: '.env',
  port: 5173,
  scripts: [
    { name: 'dev', note: 'Vite dev server' },
    { name: 'build', note: 'Type-check, then production build' },
    { name: 'check', note: 'Lint, format check, typecheck and tests in one go' },
    { name: 'test', note: 'Vitest + Testing Library' },
    { name: 'test:e2e', note: 'Playwright + axe' },
    { name: 'format', note: 'Prettier' },
  ],
  env: [
    { key: 'VITE_USE_MOCKS', note: 'true: no backend needed; any email and a 6+ character password sign in' },
    { key: 'VITE_API_BASE_URL', note: 'Your backend, no trailing slash' },
    { key: 'VITE_APP_TITLE', note: 'App title' },
  ],
  stack: [
    { name: 'React', version: '19.2.9', icon: 'skills/react.svg', iconDark: 'skills/react-dark.svg' },
    { name: 'Vite', version: '8.4.4', icon: 'skills/vite.svg' },
    { name: 'TypeScript', version: '6.0.3', icon: 'skills/typescript.svg' },
    { name: 'TanStack Router', version: '1.171.0', icon: 'skills/tanstack.svg', iconDark: 'skills/tanstack-dark.svg' },
    { name: 'TanStack Query · Table', version: '5.108 · 8.21', icon: 'skills/tanstack.svg', iconDark: 'skills/tanstack-dark.svg' },
    { name: 'Tailwind CSS', version: '4.3.5', icon: 'skills/tailwindcss.svg' },
    { name: 'shadcn/ui · Radix', version: '4.24.1', icon: 'skills/shadcn.svg', iconDark: 'skills/shadcn-dark.svg' },
    { name: 'axios', version: '1.22.0', icon: 'skills/axios.svg' },
    { name: 'React Hook Form · Zod', version: '7.93 · 4.6', icon: 'skills/zod.svg' },
    { name: 'Zustand', version: '5.1.0', icon: 'skills/zustand.svg' },
    { name: 'Motion', version: '12.43.0', icon: 'skills/motion.svg', iconDark: 'skills/motion-dark.svg' },
    { name: 'Vitest · Testing Library', version: '4.1 · 16.3', icon: 'skills/vitest.svg' },
    { name: 'Playwright · axe-core', version: '1.66 · 4.14', icon: 'skills/playwright.svg' },
    { name: 'ESLint · Prettier', version: '9.39 · 3.10', icon: 'skills/prettier.svg' },
    { name: 'Husky · commitlint', version: '9.1 · 21.3' },
    { name: 'Docker · nginx', version: 'SPA image', icon: 'skills/docker.svg' },
  ],
  files: `src/
  routes/ — TanStack file routes
    __root.tsx
    index.tsx
    login.tsx
    _authenticated.tsx — beforeLoad auth guard
    _authenticated/
      examples.tsx
  features/
    auth/
      api/auth.service.ts
      components/login-form.tsx
      schemas/login.schema.ts
      types/auth.types.ts
    examples/
      api/examples.service.ts — mock or real HTTP
      hooks/use-examples.ts
      components/
        examples-table.tsx
        example-form.tsx
      schemas/example.schema.ts
      types/example.types.ts
  components/
    ui/ — shadcn primitives
    layout/
      app-header.tsx
      theme-toggle.tsx
    not-found.tsx
    route-error.tsx
  lib/
    api-client.ts — axios, Bearer token, refresh on 401
    query-client.ts
    token-storage.ts
  providers/
    AppProviders.tsx
    router.ts
  stores/auth.store.ts — zustand
  hooks/
    use-debounced-value.ts
    use-media-query.ts
  config/env.ts
  constants/index.ts
  styles/globals.css
  utils/cn.ts
  __tests__/setup.ts
  app/App.tsx
  main.tsx
tests/
  e2e/smoke.spec.ts — Playwright + axe
.github/
  workflows/ci.yml
.husky/
.env.example
Dockerfile
nginx.conf
docker-compose.yml
vite.config.ts
vitest.config.ts
eslint.config.mjs
commitlint.config.ts
components.json
package.json`,
}

export const STARTERS: Starter[] = [NEXT_STARTER, REACT_STARTER]
