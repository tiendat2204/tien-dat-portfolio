'use client'

import { useLenis } from 'lenis/react'
import { HouseIcon } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { CSSProperties } from 'react'

import { BASICS } from '@/data/basics'

const TABS = [{ href: '/', icon: HouseIcon, label: 'Home' }, ...BASICS.navbar]

// Phones only (below md): the site's pages in a glass bar at the bottom, within reach of the thumb. The sections of the
// page itself stay in the header (section-bar.tsx). A page outside these tabs, like /components, lights none of them.
export function TabBar () {
  const pathname = usePathname()
  const lenis = useLenis()
  const current = TABS.findIndex(({ href }) => href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`))

  return (
    <nav aria-label='Pages' className='tab-bar fixed inset-x-4 z-30 mx-auto max-w-md p-1 font-ibm md:hidden'>
      <ul className='relative flex h-13' style={{ '--tabs': TABS.length, '--tab': Math.max(0, current) } as CSSProperties}>
        <li aria-hidden='true' className='tab-bar-pill' data-on={current >= 0} />
        {TABS.map(({ href, icon: Icon, label }, i) => (
          <li key={href} className='relative min-w-0 flex-1'>
            <Link
              href={href}
              // On the page itself the tab goes back to the top, as on iOS.
              onClick={() => { if (pathname.replace(/\/$/, '') === href.replace(/\/$/, '')) lenis?.scrollTo(0, { immediate: window.matchMedia('(prefers-reduced-motion: reduce)').matches }) }}
              aria-current={i === current ? 'page' : undefined}
              className='flex h-full flex-col items-center justify-center gap-0.5 rounded-[26px] text-foreground/60 outline-offset-[-2px] transition-colors focus-visible:outline-2 focus-visible:outline-ring aria-[current=page]:text-foreground'
            >
              <Icon aria-hidden='true' className='size-5' />
              <span className='max-w-full truncate text-[11px]'>{label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
