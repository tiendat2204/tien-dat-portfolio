'use client'

import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'
import { frameWidth } from '@/lib/frame'
import { cn } from '@/lib/utils'

// Client shell only for the width, which follows the page.
export function FooterFrame ({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  return (
    <footer className={cn('tile relative mx-auto mb-4 w-full font-ibm text-sm', frameWidth(pathname))}>
      {children}
    </footer>
  )
}
