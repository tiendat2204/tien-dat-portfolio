import Image from 'next/image'
import Link from 'next/link'
import { ArrowRightIcon } from '@radix-ui/react-icons'
import { Icon } from '@/components/Icon'
import { BlurFade } from '@/components/magicui/blur-fade'
import { ComponentList } from '@/app/components/_components/component-list'
import { getAllComponents } from '@/data/blog'
import { BLUR_FADE_DELAY } from '@/data/config'
import { SectionHead } from '@/components/section-head'
import { getStatsCounts } from '@/lib/stats'
import { CopyButton } from '@/components/copy-button'
import { STARTERS, setupSteps } from '@/data/starters'

export default async function ComponentsSection () {
  const components = getAllComponents()
  const counts = await getStatsCounts()

  if (components.length === 0) return null

  return (
    <section id='components' className='relative screen-line-after border-x font-ibm'>
      <Icon className='absolute z-20 h-6 w-6 -top-3 -left-3 dark:text-white text-black' />
      <Icon className='absolute z-20 h-6 w-6 -bottom-3 -left-3 dark:text-white text-black' />
      <Icon className='absolute z-20 h-6 w-6 -top-3 -right-3 dark:text-white text-black' />
      <Icon className='absolute z-20 h-6 w-6 -bottom-3 -right-3 dark:text-white text-black' />
      <div className='border-b'>
        <div className='flex items-center justify-between'>
          <BlurFade delay={BLUR_FADE_DELAY * 13} offset={0}>
            <SectionHead index={8} total={10} title='Components' />
          </BlurFade>
          <Link
            href='/components'
            className='flex items-center px-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors'
          >
            View all
            <ArrowRightIcon className='ml-1 h-4 w-4' />
          </Link>
        </div>
      </div>

      <ComponentList components={components} delay={BLUR_FADE_DELAY * 14} counts={counts} />

      {/* Whole-project templates sit next to the components: both are things a visitor can take and use. */}
      <div className='border-t'>
        <div className='flex items-center justify-between border-b border-dashed px-4 py-2 text-xs'>
          <span className='text-muted-foreground'><span className='text-emerald-600 dark:text-emerald-400'>#</span> starters<span className='hidden sm:inline'> · clone a whole project</span></span>
          <Link href='/starters' className='whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground'>[all starters →]</Link>
        </div>
        <ul className='divide-y divide-dashed'>
          {STARTERS.map((st) => {
            const logo = st.stack[0]
            const steps = setupSteps(st, { name: 'my-app', pm: 'pnpm', method: 'degit' })
            return (
              <li key={st.repo} className='flex items-center gap-3 px-4 py-2.5'>
                <span className='flex size-7 shrink-0 items-center justify-center border bg-muted/50'>
                  {logo.icon && <Image src={`/icons/${logo.icon}`} alt='' width={16} height={16} className={`size-4 ${logo.iconDark ? 'dark:hidden' : ''}`} />}
                  {logo.iconDark && <Image src={`/icons/${logo.iconDark}`} alt='' width={16} height={16} className='hidden size-4 dark:block' />}
                </span>
                <Link href={`/starters#${st.repo}`} className='min-w-0 flex-1 hover:underline underline-offset-4'>
                  <span className='block text-sm font-medium'>{st.title}</span>
                  <span className='block truncate text-xs text-muted-foreground'>{st.stack.slice(0, 5).map((t) => t.name).join(' · ')}</span>
                </Link>
                <code className='hidden max-w-64 truncate text-xs text-muted-foreground md:block'>{steps[0]}</code>
                <CopyButton value={steps.join(' && ')} className='shrink-0' />
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
