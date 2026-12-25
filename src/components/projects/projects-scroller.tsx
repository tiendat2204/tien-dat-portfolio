'use client'

import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLenis } from 'lenis/react'
import { useEffect, useRef, type ReactNode } from 'react'

import { PIN_MIN_WIDTH, PIN_START, PIN_VIEWPORTS, scrollPlan } from '@/lib/projects/scroll-plan'

gsap.registerPlugin(ScrollTrigger)

// ScrollTrigger is on from the start and then asks for an animation frame forever (a Safari workaround), also on every
// page visited afterwards. So it is off away from this page. Turning it on twice would run it twice.
let switchedOff = false

// Two outputs, so no React re-render is involved: `data-progress` for the header's section row, and `--p` for the drawing.
// `--p` is inherited, so every write restyles all that is under it: it goes on the drawing alone, and only when it changed.
function writeProgress (section: HTMLElement, progress: number) {
  const value = progress.toFixed(4)
  if (section.dataset.progress === value) return
  section.dataset.progress = value
  section.querySelector<SVGElement>('svg.dg')?.style.setProperty('--p', value)
}

export function ProjectsScroller ({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null)

  // Keep ScrollTrigger in step with the global Lenis instance (never create another one). Its own scroll listener runs a
  // frame later, which would show as a jump where a figure pins.
  useLenis(() => ScrollTrigger.update())

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    if (switchedOff) ScrollTrigger.enable()
    switchedOff = false
    const sections = gsap.utils.toArray<HTMLElement>('section', root)
    const mm = gsap.matchMedia()
    const touch = new AbortController()
    // Late fonts change heights after mount, so triggers must be re-measured (never in static mode). Only the copy and the
    // figures are watched: the root also holds the pin spacers, so a refresh would set off the next one.
    let hasTriggers = false
    const sizes = new Map<Element, DOMRectReadOnly>()
    const observer = new ResizeObserver((entries) => {
      let changed = false
      for (const { target, contentRect } of entries) {
        const last = sizes.get(target)
        // Pinning rounds a figure's size up to whole pixels: that is not a change.
        if (last && Math.abs(last.width - contentRect.width) <= 1 && Math.abs(last.height - contentRect.height) <= 1) continue
        sizes.set(target, contentRect)
        // The first report is the size the triggers were created with.
        if (last) changed = true
      }
      // `true`: debounced together with ScrollTrigger's own window resize, and held back until scrolling stops.
      if (changed && hasTriggers) ScrollTrigger.refresh(true)
    })
    root.querySelectorAll('section > :not([data-pin]), [data-pin] > *').forEach(element => observer.observe(element))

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

        // All writes before the first trigger, which measures the page.
        sections.forEach(section => writeProgress(section, 0))
        sections.forEach((section) => {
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
      touch.abort()
      mm.revert()
      ScrollTrigger.disable()
      switchedOff = true
    }
  }, [])

  return <div ref={rootRef}>{children}</div>
}
