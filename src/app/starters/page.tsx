import Image from 'next/image'
import Link from 'next/link'
import { Suspense } from 'react'
import { ArrowUpRightIcon } from 'lucide-react'

import { Back } from '@/app/blog/back'
import { Icon } from '@/components/Icon'
import { BlurFade } from '@/components/magicui/blur-fade'
import { BLUR_FADE_DELAY, SITE_INFO } from '@/data/config'
import { SEO_PROFILE } from '@/data/seo'
import { GITHUB_USER, STARTERS, starterLinks, type Starter, type StarterTool } from '@/data/starters'
import { buildPageMetadata } from '@/lib/seo/metadata'
import { SetupControls, SetupProvider, StarterGetIt } from './starter-setup'

export const metadata = buildPageMetadata({
  siteUrl: SITE_INFO.url,
  siteName: SEO_PROFILE.name,
  path: '/starters',
  title: 'Starters',
  description: 'Project starters I clone instead of running init: a Next.js 16 app and a React 19 + Vite SPA, with the stack and tooling I use at work already wired.',
})

type RepoMeta = { pushedAt: string; stars: number }

// Last push and stars from the GitHub API, refreshed hourly. Any failure just hides the line.
async function getRepoMeta (repo: string): Promise<RepoMeta | null> {
  try {
    const res = await fetch(`https://api.github.com/repos/${GITHUB_USER}/${repo}`, {
      headers: { Accept: 'application/vnd.github+json' },
      next: { revalidate: 3600 },
    })
    if (!res.ok) return null
    const data = await res.json() as { pushed_at?: string; stargazers_count?: number }
    if (!data.pushed_at) return null
    return { pushedAt: data.pushed_at.slice(0, 10), stars: data.stargazers_count ?? 0 }
  } catch {
    return null
  }
}

function ToolIcon ({ tool }: { tool: StarterTool }) {
  if (!tool.icon) return <span className='size-1.5 bg-muted-foreground/60' />
  const img = (src: string, className = '') => (
    <Image src={`/icons/${src}`} alt='' width={16} height={16} className={`size-4 ${className}`} />
  )
  return tool.iconDark
    ? <>{img(tool.icon, 'dark:hidden')}{img(tool.iconDark, 'hidden dark:block')}</>
    : img(tool.icon)
}

function ActionLinks ({ starter }: { starter: Starter }) {
  const links = starterLinks(starter)
  const items = [
    { label: 'Use template', href: links.template },
    { label: 'StackBlitz', href: links.stackblitz },
    { label: 'Deploy Netlify', href: links.netlify },
    ...(links.vercel ? [{ label: 'Deploy Vercel', href: links.vercel }] : []),
    { label: 'ZIP', href: links.zip },
  ]
  return (
    // Two per row on phones, one even row on wider screens; -mb-px lets the last row share the list's bottom rule.
    <ul className='grid grid-cols-2 overflow-hidden border-b sm:flex'>
      {items.map((item) => (
        <li key={item.label} className='-mb-px border-b border-r border-dashed even:border-r-0 sm:flex-1 sm:even:border-r sm:last:border-r-0'>
          <Link
            href={item.href}
            target='_blank'
            rel='noopener noreferrer'
            className='flex h-full items-center justify-center gap-1 whitespace-nowrap px-2 py-2 text-xs transition-colors hover:bg-muted'
          >
            {item.label} <ArrowUpRightIcon className='size-3 text-muted-foreground' />
          </Link>
        </li>
      ))}
    </ul>
  )
}

export default async function StartersPage () {
  const metas = await Promise.all(STARTERS.map((s) => getRepoMeta(s.repo)))

  return (
    <SetupProvider>
      <main className='flex flex-col mx-auto w-full max-w-3xl font-ibm'>
        <section className='relative screen-line-before screen-line-after border-x'>
          <Icon className='absolute z-20 h-6 w-6 -top-3 -left-3 dark:text-white text-black' />
          <Icon className='absolute z-20 h-6 w-6 -top-3 -right-3 dark:text-white text-black' />
          <Icon className='absolute z-20 h-6 w-6 -bottom-3 -left-3 dark:text-white text-black' />
          <Icon className='absolute z-20 h-6 w-6 -bottom-3 -right-3 dark:text-white text-black' />
          <div className='border-b px-4 py-2'>
            <Suspense>
              <Back />
            </Suspense>
          </div>
          <BlurFade delay={BLUR_FADE_DELAY}>
            <h1 className='px-4 pt-6 font-doto text-4xl font-extrabold'>Starters</h1>
            <p className='px-4 pt-2 pb-6 text-sm text-muted-foreground'>
              The projects I clone instead of running init. Each one has the stack, lint rules, tests and Docker setup I use at work already wired, plus one small example feature to copy from.
            </p>
          </BlurFade>
          {/* Set once: every command below uses this folder name and package manager. */}
          <div className='border-t'>
            <SetupControls />
          </div>
          <nav aria-label='Starters' className='flex border-t text-xs'>
            {STARTERS.map((s) => (
              <a key={s.repo} href={`#${s.repo}`} className='flex-1 border-r px-4 py-2 text-muted-foreground last:border-r-0 hover:bg-muted hover:text-foreground'>
                {s.title}
              </a>
            ))}
          </nav>
        </section>

        {STARTERS.map((starter, si) => {
          const meta = metas[si]
          const links = starterLinks(starter)
          return (
            <section key={starter.repo} id={starter.repo} className='relative scroll-mt-16 screen-line-after border-x'>
              <Icon className='absolute z-20 h-6 w-6 -bottom-3 -left-3 dark:text-white text-black' />
              <Icon className='absolute z-20 h-6 w-6 -bottom-3 -right-3 dark:text-white text-black' />

              <div className='flex items-center justify-between gap-2 border-b px-4 py-2 text-xs text-muted-foreground'>
                <span className='min-w-0 truncate'><span className='text-emerald-600 dark:text-emerald-400'>#</span> {starter.repo}</span>
                <span className='flex shrink-0 items-center gap-3'>
                  {meta && <span className='hidden tabular-nums sm:inline'>updated {meta.pushedAt} · ★ {meta.stars}</span>}
                  <Link href={links.github} target='_blank' rel='noopener noreferrer' className='inline-flex items-center gap-1 underline-offset-4 hover:text-foreground hover:underline'>
                    GitHub <ArrowUpRightIcon className='size-3' />
                  </Link>
                </span>
              </div>

              <BlurFade delay={BLUR_FADE_DELAY * (si * 3 + 2)}>
                <div className='border-b px-4 py-4'>
                  <h2 className='font-doto text-2xl font-extrabold'>{starter.title}</h2>
                  <p className='mt-1 text-sm text-muted-foreground'>{starter.tagline}</p>
                </div>
              </BlurFade>

              <ActionLinks starter={starter} />
              <StarterGetIt starter={starter} />

              <div className='border-b'>
                <div className='border-b border-dashed px-4 py-1.5 text-[11px] text-muted-foreground'>env · {starter.envFile}</div>
                <ul className='divide-y divide-dashed'>
                  {starter.env.map((e) => (
                    <li key={e.key} className='flex flex-col gap-0.5 px-4 py-1.5 sm:flex-row sm:items-center sm:gap-3'>
                      <code className='shrink-0 text-xs sm:w-80'>{e.key}</code>
                      <span className='min-w-0 text-xs text-muted-foreground'>{e.note}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className='border-b'>
                <div className='border-b border-dashed px-4 py-1.5 text-[11px] text-muted-foreground'>stack</div>
                <ul className='grid grid-cols-1 divide-y divide-dashed sm:grid-cols-2 sm:divide-y-0'>
                  {starter.stack.map((tool) => (
                    <li key={tool.name} className='flex items-center gap-2.5 px-4 py-1.5 text-sm sm:border-b sm:border-dashed sm:odd:border-r'>
                      <span className='flex size-4 shrink-0 items-center justify-center'><ToolIcon tool={tool} /></span>
                      <span className='min-w-0 flex-1 truncate'>{tool.name}</span>
                      <span className='shrink-0 text-xs tabular-nums text-muted-foreground'>{tool.version}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <div className='border-b border-dashed px-4 py-1.5 text-[11px] text-muted-foreground'>structure</div>
                <pre className='overflow-x-auto px-4 py-3 text-xs leading-5 text-muted-foreground'>{starter.tree}</pre>
              </div>
            </section>
          )
        })}
      </main>
    </SetupProvider>
  )
}
