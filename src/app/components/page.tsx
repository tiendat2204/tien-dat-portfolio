import Link from 'next/link'
import { Suspense } from 'react'
import { Icons } from '@/components/icons'
import { BlurFade } from '@/components/magicui/blur-fade'
import { BackgroundHero } from '@/components/landing/background-hero'
import { Back } from '@/app/blog/back'
import { getAllComponents } from '@/data/blog'
import { BLUR_FADE_DELAY, SITE_INFO } from '@/data/config'
import { SEO_PROFILE } from '@/data/seo'
import { buildPageMetadata } from '@/lib/seo/metadata'
import { getStatsCounts } from '@/lib/stats'
import { ComponentList } from './_components/component-list'

export const metadata = buildPageMetadata({
  siteUrl: SITE_INFO.url,
  siteName: SEO_PROFILE.name,
  path: '/components',
  title: 'Components',
  description: 'Open-source React components by Tien Dat, installable with the shadcn CLI.',
})

export default async function ComponentsPage () {
  const counts = await getStatsCounts()
  const components = getAllComponents()

  return (
    <main className='flex w-full flex-col gap-4'>
      <section id='components-header' className='tile relative'>
        <div className='flex items-center justify-between border-b'>
          <Suspense>
            <div className='px-4'>
              <Back href='/' label='Home' />
            </div>
          </Suspense>
          <div className='size-6 mr-4'>
            <Icons.Logo />
          </div>
        </div>
        <div className='relative border-b'>
          <BackgroundHero />
        </div>
        <BlurFade delay={BLUR_FADE_DELAY}>
          <h1 className='px-4 pt-4 text-3xl font-extrabold font-doto'>Components</h1>
          <p className='px-4 pt-2 pb-4 font-ibm text-sm text-muted-foreground'>
            Open-source React components. Each one installs with a single shadcn CLI command.
          </p>
          <p className='border-t border-dashed px-6 py-2 font-ibm text-xs text-muted-foreground'>
            Need a whole project instead?{' '}
            <Link href='/starters' className='text-foreground underline underline-offset-4 hover:decoration-2'>Starters →</Link>{' '}
            Next.js and React + Vite templates with the stack already wired.
          </p>
        </BlurFade>
      </section>

      <section id='component-list' className='tile relative'>
        {components.length > 0
          ? <ComponentList components={components} delay={BLUR_FADE_DELAY * 2} counts={counts} headingLevel='h2' />
          : <p className='py-8 text-center text-muted-foreground'>No components yet.</p>}
      </section>
    </main>
  )
}
