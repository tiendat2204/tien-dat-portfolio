'use client'

import { type ComponentProps, useEffect, useRef } from 'react'

import './pause-offscreen.css'

// Holds the CSS and SVG animations inside it while it is off screen. Endless ones on SVG parts run on the main thread
// and cost a style pass per frame even when nobody can see them.
export function PauseOffscreen (props: ComponentProps<'div'>) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = ref.current
    if (!root) return
    const observer = new IntersectionObserver((entries) => {
      const seen = entries.at(-1)?.isIntersecting ?? true
      root.toggleAttribute('data-offscreen', !seen)
      root.querySelectorAll('svg').forEach((svg) => seen ? svg.unpauseAnimations() : svg.pauseAnimations())
    })
    observer.observe(root)
    return () => observer.disconnect()
  }, [])

  return <div ref={ref} {...props} />
}
