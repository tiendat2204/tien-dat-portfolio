import Image from 'next/image'
import Link from 'next/link'
import { Suspense } from 'react'
import { ArrowUpRightIcon } from 'lucide-react'

import { Back } from '@/app/blog/back'
import { CopyButton } from '@/components/copy-button'
import { Icon } from '@/components/Icon'
import { BlurFade } from '@/components/magicui/blur-fade'
import { BLUR_FADE_DELAY, SITE_INFO } from '@/data/config'
import { SEO_PROFILE } from '@/data/seo'
import { STARTERS, starterCommands, type StarterTool } from '@/data/starters'
import { buildPageMetadata } from '@/lib/seo/metadata'

export const metadata = buildPageMetadata({
  siteUrl: SITE_INFO.url,
  siteName: SEO_PROFILE.name,
  path: '/starters',
  title: 'Starters',
  description: 'Project starters I clone instead of running init: a Next.js 16 app and a React 19 + Vite SPA, with the stack and tooling I use at work already wired.',
})

function ToolIcon ({ tool }: { tool: StarterTool }) {
  if (!tool.icon) return <span className='size-1.5 bg-muted-foreground/60' />
  const img = (src: string, className = '') => (
    <Image src={`/icons/${src}`} alt='' width={16} height={16} className={`size-4 ${className}`} />
  )
  return tool.iconDark
    ? <>{img(tool.icon, 'dark:hidden')}{img(tool.iconDark, 'hidden dark:block')}</>
    : img(tool.icon)
}

export default function StartersPage () {
  return (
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
      </section>

      {STARTERS.map((starter, si) => {
        const commands = starterCommands(starter.repo)
        return (
          <section key={starter.repo} id={starter.repo} className='relative scroll-mt-16 screen-line-after border-x'>
            <Icon className='absolute z-20 h-6 w-6 -bottom-3 -left-3 dark:text-white text-black' />
            <Icon className='absolute z-20 h-6 w-6 -bottom-3 -right-3 dark:text-white text-black' />

            <div className='flex items-center justify-between gap-2 border-b px-4 py-2 text-xs text-muted-foreground'>
              <span><span className='text-emerald-600 dark:text-emerald-400'>#</span> {starter.repo}</span>
              <Link
                href={`https://github.com/tiendat2204/${starter.repo}`}
                target='_blank'
                rel='noopener noreferrer'
                className='inline-flex items-center gap-1 underline-offset-4 hover:text-foreground hover:underline'
              >
                GitHub <ArrowUpRightIcon className='size-3' />
              </Link>
            </div>

            <BlurFade delay={BLUR_FADE_DELAY * (si * 3 + 2)}>
              <div className='border-b px-4 py-4'>
                <h2 className='font-doto text-2xl font-extrabold'>{starter.title}</h2>
                <p className='mt-1 text-sm text-muted-foreground'>{starter.tagline}</p>
              </div>

              {/* Get it: each line is a whole command, copyable. */}
              <div className='border-b'>
                <div className='border-b border-dashed px-4 py-1.5 text-[11px] text-muted-foreground'>get it</div>
                <ul className='divide-y divide-dashed'>
                  {commands.map((c) => (
                    <li key={c.label} className='flex items-center gap-3 px-4 py-2'>
                      <span className='w-16 shrink-0 text-[11px] text-muted-foreground'>{c.label}</span>
                      <code className='min-w-0 flex-1 overflow-x-auto whitespace-nowrap text-xs [scrollbar-width:none]'>
                        <span aria-hidden='true' className='select-none text-muted-foreground'>$ </span>{c.command}
                      </code>
                      <CopyButton value={c.command} className='shrink-0' />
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
            </BlurFade>
          </section>
        )
      })}
    </main>
  )
}
