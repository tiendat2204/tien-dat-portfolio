'use client'

import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLenis } from 'lenis/react'
import { useEffect, useRef, type ReactNode } from 'react'

import { createFrameThrottle } from '@/lib/projects/frame-throttle'
import { PIN_MIN_WIDTH, PIN_START, PIN_VIEWPORTS, scrollPlan } from '@/lib/projects/scroll-plan'

gsap.registerPlugin(ScrollTrigger)

// Figures read progress from these two outputs, so no React re-render is involved.
function writeProgress (section: HTMLElement, progress: number) {
  section.dataset.progress = progress.toFixed(4)
  section.style.setProperty('--p', progress.toFixed(4))
}

export function ProjectsScroller ({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null)

  // Keep ScrollTrigger in step with the global Lenis instance (never create another one).
  useLenis(() => ScrollTrigger.update())

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const sections = gsap.utils.toArray<HTMLElement>('section', root)
    const mm = gsap.matchMedia()
    const touch = new AbortController()
    // Lazy figures and fonts change heights after mount, so triggers must be re-measured (never in static mode).
    let hasTriggers = false
    const throttle = createFrameThrottle(
      () => { if (hasTriggers) ScrollTrigger.refresh() },
      cb => requestAnimationFrame(cb),
      id => cancelAnimationFrame(id)
    )
    const observer = new ResizeObserver(() => throttle.request())
    observer.observe(root)

    mm.add(
      // matchMedia only runs the callback when a condition matches, so `narrow` keeps the stacked mode reachable.
      {
        wide: `(min-width: ${PIN_MIN_WIDTH}px)`,
        narrow: `(width < ${PIN_MIN_WIDTH}px)`,
        reduce: '(prefers-reduced-motion: reduce)',
      },
      (context) => {
        const reduce = context.conditions?.reduce === true
        const mode = scrollPlan(context.conditions?.narrow === true ? PIN_MIN_WIDTH - 1 : PIN_MIN_WIDTH, reduce)

        hasTriggers = mode !== 'static'
        if (mode === 'static') {
          sections.forEach(section => writeProgress(section, 1))
          return
        }

        sections.forEach((section) => {
          writeProgress(section, 0)
          if (mode === 'pinned') {
            ScrollTrigger.create({
              trigger: section.querySelector('[data-pin]'),
              start: PIN_START,
              end: `+=${PIN_VIEWPORTS * 100}%`,
              pin: true,
              scrub: true,
              onUpdate: self => writeProgress(section, self.progress),
            })
            return
          }
          const state = { value: 0 }
          const pan = section.querySelector<HTMLElement>('[data-figure-pan]')
          // On phones the drawing is wider than its frame: play slower and move the view along with it, until touched.
          let follow = true
          const release = () => { follow = false }
          pan?.addEventListener('pointerdown', release, { once: true, signal: touch.signal })
          ScrollTrigger.create({
            trigger: section.querySelector('[data-pin]') ?? section,
            start: 'top 60%',
            once: true,
            onEnter: () => {
              const overflow = pan ? pan.scrollWidth - pan.clientWidth : 0
              gsap.to(state, {
                value: 1,
                duration: overflow > 0 ? 4 : 1,
                ease: overflow > 0 ? 'sine.inOut' : 'power2.out',
                onUpdate: () => {
                  writeProgress(section, state.value)
                  if (pan && follow && overflow > 0) pan.scrollLeft = overflow * state.value
                },
              })
            },
          })
        })
      }
    )

    return () => {
      observer.disconnect()
      throttle.cancel()
      touch.abort()
      mm.revert()
    }
  }, [])

  return <div ref={rootRef}>{children}</div>
}
