'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

// The name is the page's heading on the home page, and the way back to it everywhere else.
export function PanelName ({ name }: { name: string }) {
  const className = 'block font-doto text-5xl font-extrabold leading-none tracking-tight xl:text-[2.75rem]'
  return usePathname() === '/'
    ? <h1 className={className}>{name}</h1>
    : <Link href='/' aria-label={`${name}, home`} data-no-snap='' className={className}>{name}</Link>
}

// First thing on the home page, so it loads early there; elsewhere small screens never show it.
export function PanelDrawing ({ src, alt, className }: { src: string, alt: string, className: string }) {
  const home = usePathname() === '/'
  return <Image src={src} alt={alt} width={320} height={320} unoptimized priority={home} className={className} />
}
