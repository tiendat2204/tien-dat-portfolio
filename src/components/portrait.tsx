'use client'

import Image from 'next/image'
import { usePathname } from 'next/navigation'
import type { PointerEvent } from 'react'

import { BASICS } from '@/data/basics'
import { cn } from '@/lib/utils'

const DRAWINGS = [
  { src: BASICS.avatarLineArtUrl, className: 'dark:hidden', first: false },
  { src: BASICS.avatarLineArtDarkUrl, className: 'hidden dark:block', first: true },
]

// The photo opens from where the pointer came in and closes towards where it left. Turned round halfway it keeps its
// centre: moving that would make the open part jump.
function aim (e: PointerEvent<HTMLDivElement>) {
  const photo = e.currentTarget.querySelector<HTMLElement>('.portrait-photo')
  if (!photo) return
  const open = parseFloat(getComputedStyle(photo).getPropertyValue('--open'))
  // Fully open is 1.45 times the stage and 110px (globals.css).
  const stage = photo.closest<HTMLElement>('.portrait-stage')?.offsetWidth ?? 0
  if (open > 1 && open < stage * 1.45 + 109) return
  const box = photo.getBoundingClientRect()
  // In a wide frame the pointer can be beside the photo.
  const x = Math.min(Math.max(e.clientX - box.left, 0), box.width)
  photo.style.setProperty('--x', `${x}px`)
  photo.style.setProperty('--y', `${e.clientY - box.top}px`)
}

// The line drawing arrives as dots that run together into ink, a glint passes over the lines now and then, and hovering
// opens the photo it was drawn from through the same dots. The motion is in globals.css.
export function Portrait ({ className }: { className?: string }) {
  // The largest thing on a phone's first screen, so the home page preloads the drawing of the default theme. The other
  // one is lazy: hidden, it is not downloaded at all.
  const home = usePathname() === '/'
  return (
    <div onPointerEnter={aim} onPointerLeave={aim} className={cn('portrait relative overflow-hidden', className)}>
      <div className='portrait-stage'>
        {DRAWINGS.map(({ src, className, first }) => (
          <div key={src} className={cn('absolute inset-0', className)}>
            <Image src={src} alt={`Line drawing of ${BASICS.name}`} width={640} height={640} unoptimized priority={home && first} crossOrigin='anonymous' className='portrait-ink size-full' />
            {/* Masks are fetched with CORS. The image asks the same way, or the browser would download the file twice. */}
            <span aria-hidden='true' className='portrait-glint' style={{ maskImage: `url(${src})` }}><span /></span>
          </div>
        ))}
        {/* The drawing is a crop of this photo: at this size and place its lines lie on the photo's. */}
        <div className='portrait-sides absolute top-[-1%] left-[-2.5%] w-[103.3%]'>
          <Image src={BASICS.avatarUrl} alt='' aria-hidden='true' width={313} height={480} unoptimized fetchPriority='low' className='portrait-photo h-auto w-full max-w-none' />
        </div>
      </div>
    </div>
  )
}
