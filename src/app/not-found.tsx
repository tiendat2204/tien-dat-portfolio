import type { Metadata } from 'next'

import { BackgroundHero } from '@/components/landing/background-hero'
import { NotFoundTerminal } from '@/components/not-found-terminal'

export const metadata: Metadata = {
  title: 'Not found',
}

export default function NotFound () {
  return (
    <main className='mx-auto flex w-full max-w-3xl flex-col gap-4 py-4'>
      <section className='tile relative'>
        <BackgroundHero />
      </section>

      <section className='tile relative font-ibm'>
        <div className='flex items-baseline justify-between border-b pr-4'>
          <h1 className='px-4 font-doto text-2xl font-extrabold'>404</h1>
          <span className='text-xs text-muted-foreground'>fig.404 — page.not_found</span>
        </div>
        <NotFoundTerminal />
      </section>
    </main>
  )
}
