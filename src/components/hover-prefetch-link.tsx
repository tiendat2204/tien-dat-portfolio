'use client'

import Link from 'next/link'
import type { ComponentProps } from 'react'
import { useState } from 'react'

// For long lists of links: a plain <Link> prefetches every route that scrolls into view (~220 KB on /components).
// This one prefetches only once the pointer or keyboard focus reaches it, the pattern Next's prefetching guide
// suggests, so a click still feels instant without paying for links nobody opens.
export function HoverPrefetchLink ({ onMouseEnter, onFocus, ...props }: Omit<ComponentProps<typeof Link>, 'prefetch'>) {
  const [active, setActive] = useState(false)
  return (
    <Link
      {...props}
      prefetch={active ? null : false}
      onMouseEnter={(e) => { setActive(true); onMouseEnter?.(e) }}
      onFocus={(e) => { setActive(true); onFocus?.(e) }}
    />
  )
}
