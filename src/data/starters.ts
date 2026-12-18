// Project starters shown on /starters. Versions mirror each repo's package.json at the time of writing.

export type StarterTool = { name: string; version: string; icon?: string; iconDark?: string }

export type Starter = {
  repo: string
  title: string
  tagline: string
  stack: StarterTool[]
  tree: string
}

const GITHUB_USER = 'tiendat2204'

// Three ways in: a clean copy without git history, a new GitHub repo from the template, or a plain clone.
export function starterCommands (repo: string): { label: string; command: string }[] {
  return [
    { label: 'degit', command: `npx degit ${GITHUB_USER}/${repo} my-app` },
    { label: 'template', command: `gh repo create my-app --template ${GITHUB_USER}/${repo} --private --clone` },
    { label: 'clone', command: `git clone https://github.com/${GITHUB_USER}/${repo}.git my-app` },
  ]
}

const NEXT_STARTER: Starter = {
  repo: 'next-structure-project',
  title: 'Next.js starter',
  tagline: 'Next.js 16 App Router with React 19, Tailwind 4 and shadcn/ui. An axios client with token refresh, TanStack Query, URL state with nuqs, and an /examples feature with a table, a validated form and a mock API.',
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
    { name: 'ESLint · neostandard', version: '10.14 · 0.14' },
    { name: 'Playwright', version: '1.66.1', icon: 'skills/playwright.svg' },
    { name: 'Storybook', version: '10.6.11' },
    { name: 'Docker', version: 'node 24-alpine', icon: 'skills/docker.svg' },
  ],
  tree: `src/
├─ app/          layout, providers, error, not-found, api/, examples/
├─ components/   ui/ (shadcn), data-table/, layouts/, theme/
├─ config/       site config
├─ constants/    cookie names, page size, API routes
├─ features/     examples/ { api, query, components, server, schemas }
├─ hooks/        use-debounced-value, use-mounted, use-media-query
├─ lib/          api/ (client, errors, tokens), query-client, query-keys, utils
├─ stores/       zustand stores
└─ types/        shared types
tests/           e2e/ (Playwright), unit/
.storybook/  Dockerfile  docker-compose.yml  .env.example`,
}

const REACT_STARTER: Starter = {
  repo: 'react-structure-project',
  title: 'React + Vite starter',
  tagline: 'React 19 SPA on Vite 8 with TanStack Router file routes, an auth guard in beforeLoad, an axios client with token refresh, and an /examples feature with a server-paginated table and a validated form. Runs on mocks until a backend exists.',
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
    { name: 'ESLint · Prettier', version: '9.39 · 3.10' },
    { name: 'Husky · commitlint', version: '9.1 · 21.3' },
    { name: 'Docker · nginx', version: 'SPA image', icon: 'skills/docker.svg' },
  ],
  tree: `src/
├─ routes/       __root, index, login, _authenticated/ (guarded), examples
├─ features/     auth/, examples/ { api, query, components, schemas }
├─ components/   ui/ (shadcn), layout/
├─ lib/          api client (token refresh, ApiError), query client
├─ providers/    query, router, theme
├─ stores/       zustand auth store
├─ hooks/        shared hooks
├─ config/       env and app config
├─ constants/    routes, keys
├─ styles/       tailwind entry
├─ types/        shared types
├─ utils/        cn and helpers
└─ __tests__/    vitest unit tests
tests/e2e/       Playwright + axe
.github/workflows/ci.yml  .husky/  Dockerfile  nginx.conf  .env.example`,
}

export const STARTERS: Starter[] = [NEXT_STARTER, REACT_STARTER]
