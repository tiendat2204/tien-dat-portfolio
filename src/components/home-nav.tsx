'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

// The name is the page's heading on the home page, and the way back to it everywhere else.
export function PanelName ({ name }: { name: string }) {
  const className = 'block font-doto text-5xl font-extrabold leading-none tracking-tight xl:text-[2.75rem]'
  return usePathname() === '/'
    ? <h1 className={className}>{name}</h1>
    : <Link href='/' aria-label={`${name}, home`} data-no-snap='' className={className}>{name}</Link>
}
