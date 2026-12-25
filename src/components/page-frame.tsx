'use client'

import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'
import { frameWidth, hasPanel } from '@/lib/frame'
import { cn } from '@/lib/utils'

// Rounded tiles (see .tile in globals.css): a 280px panel, a 16px gap and the usual 768px column. It sits in the root
// layout so the panel stays mounted from page to page. Below xl only the home page shows the panel, above its sections.
export function PageFrame ({ panel, children }: { panel: ReactNode, children: ReactNode }) {
  const pathname = usePathname()
  if (!hasPanel(pathname)) return children
  return (
    <div className={cn('mx-auto w-full py-4 xl:grid xl:grid-cols-[280px_minmax(0,1fr)] xl:gap-4', frameWidth(pathname))}>
      <div className={pathname === '/' ? 'contents' : 'hidden xl:contents'}>{panel}</div>
      <div className='min-w-0'>{children}</div>
    </div>
  )
}
