import { type ReactNode, Suspense } from 'react'

import { Back } from '@/app/blog/back'
import { Icons } from '@/components/icons'
import { BlurFade } from '@/components/magicui/blur-fade'
import { BLUR_FADE_DELAY } from '@/data/config'

type Props = {
  id: string
  title: string
  description: string
  /** Rows of the page's own under the title, inside the same tile. Each draws its top border. */
  children?: ReactNode
}

// The first tile of every main page: the way back, the title and one line about the page. Pages must not draw their own,
// or the heads drift apart again.
export function PageHead ({ id, title, description, children }: Props) {
  return (
    <section id={id} className='tile relative font-ibm'>
      <div className='flex h-11 items-center justify-between border-b px-4'>
        <Suspense>
          <Back />
        </Suspense>
        <span aria-hidden='true' className='size-6'><Icons.Logo /></span>
      </div>
      <BlurFade delay={BLUR_FADE_DELAY} className='px-4 py-6'>
        <h1 className='font-doto text-4xl font-extrabold leading-tight'>{title}</h1>
        <p className='mt-2 max-w-2xl text-pretty text-sm text-muted-foreground'>{description}</p>
      </BlurFade>
      {children}
    </section>
  )
}
