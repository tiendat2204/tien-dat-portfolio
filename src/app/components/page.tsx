import Link from 'next/link'
import { PageHead } from '@/components/page-head'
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
      <PageHead id='components-header' title='Components' description='Open-source React components. Each one installs with a single shadcn CLI command.'>
        <p className='border-t px-4 py-2 font-ibm text-xs text-muted-foreground'>
          Need a whole project instead?{' '}
          <Link href='/starters' className='text-foreground underline underline-offset-4 hover:decoration-2'>Starters →</Link>{' '}
          Next.js and React + Vite templates with the stack already wired.
        </p>
      </PageHead>

      <section id='component-list' className='tile relative'>
        {components.length > 0
          ? <ComponentList components={components} delay={BLUR_FADE_DELAY * 2} counts={counts} headingLevel='h2' />
          : <p className='py-8 text-center text-muted-foreground'>No components yet.</p>}
      </section>
    </main>
  )
}
