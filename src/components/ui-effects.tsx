'use client'

import { ReactLenis, useLenis } from 'lenis/react'
import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'

import { playSound } from '@/lib/sound'

const INTERACTIVE = 'a[href], button, [role="button"], input, summary, [cmdk-item]'

const DOT = 10
// Small controls only: cards and rows have their own hover, and the mascots are dragged around.
const NO_SNAP = 'input, [data-agent-home], [data-no-snap]'

function snapTarget (under: Element | null) {
  const el = under?.closest?.(INTERACTIVE) ?? null
  if (!el || el.matches(NO_SNAP) || el.getClientRects().length !== 1) return null
  const { width, height } = el.getBoundingClientRect()
  return width <= 300 && height <= 56 ? el : null
}

// The page's smooth scroll. Lenis on its own asks for animation frames forever; here it gets them only while it glides.
export function SmoothScroll () {
  const lenis = useLenis()

  useEffect(() => {
    if (!lenis) return
    let frame = 0
    const tick = (now: number) => {
      frame = 0
      lenis.raf(now)
      if (lenis.isScrolling === 'smooth') frame ||= requestAnimationFrame(tick)
    }
    const { scrollTo } = lenis
    Object.assign(lenis, {
      // The wheel comes through here too.
      scrollTo: (...args: Parameters<typeof scrollTo>) => {
        scrollTo.apply(lenis, args)
        if (frame || lenis.isScrolling !== 'smooth') return
        // As if the last frame had just passed, so the glide starts at once and without a leap.
        lenis.time = performance.now() - 16
        frame = requestAnimationFrame(tick)
      },
      // It would put its state on <html> as classes. Nothing here uses them, and a class change there restyles the whole
      // page: the typography plugin's rules all depend on [class~="not-prose"] ancestors.
      updateClassName: () => {},
    })
    return () => {
      cancelAnimationFrame(frame)
      Object.assign(lenis, { scrollTo })
    }
  }, [lenis])

  return <ReactLenis root autoRaf={false} />
}

// Endless decorations (globals.css). They restyle the page many times a second, also where nobody sees them.
const ENDLESS = new Set(['ping', 'pulse', 'workflow-flow'])

function endlessAnimations (animations: Animation[]) {
  return animations.filter((a) => a instanceof CSSAnimation && ENDLESS.has(a.animationName))
}

// Site-wide polish: click sounds, terminal-style scroll reveal and a glass cursor.
export function UiEffects () {
  const pathname = usePathname()
  const cursorRef = useRef<HTMLDivElement>(null)

  // Click sounds (only when the visitor turned sound on).
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if ((e.target as Element | null)?.closest?.(INTERACTIVE)) playSound('click')
    }
    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [])

  // Endless animations rest while they are off screen.
  useEffect(() => {
    // Going on from the original start keeps those that pulse together in step.
    const starts = new WeakMap<Animation, Animation['startTime']>()
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        for (const animation of endlessAnimations(target.getAnimations())) {
          if (isIntersecting) {
            const start = starts.get(animation)
            if (start == null) continue
            animation.startTime = start
            starts.delete(animation)
          } else if (animation.startTime !== null) {
            starts.set(animation, animation.startTime)
            animation.pause()
          }
        }
      }
    })
    const watch = (target: Element) => {
      // Again for one already watched, whose animation is new.
      observer.unobserve(target)
      observer.observe(target)
    }
    const onStart = (e: AnimationEvent) => {
      if (ENDLESS.has(e.animationName) && e.target instanceof Element) watch(e.target)
    }
    document.addEventListener('animationstart', onStart)
    for (const { effect } of endlessAnimations(document.getAnimations())) {
      if (effect instanceof KeyframeEffect && effect.target) watch(effect.target)
    }
    return () => {
      document.removeEventListener('animationstart', onStart)
      observer.disconnect()
    }
  }, [])

  // Sections below the fold fade up, and their headings type out like a terminal.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const sections = [...document.querySelectorAll<HTMLElement>('main > section')]
      .filter((s) => s.getBoundingClientRect().top > window.innerHeight)

    for (const section of sections) {
      section.dataset.reveal = ''
      section.querySelectorAll<HTMLElement>('h2.font-doto').forEach((h) => {
        h.style.setProperty('--chars', String(Math.max(h.textContent?.trim().length ?? 1, 1)))
      })
    }

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        ;(entry.target as HTMLElement).dataset.revealed = ''
        observer.unobserve(entry.target)
      }
    }, { rootMargin: '0px 0px -10% 0px' })
    sections.forEach((s) => observer.observe(s))

    return () => {
      observer.disconnect()
      sections.forEach((s) => {
        delete s.dataset.reveal
        delete s.dataset.revealed
      })
    }
  }, [pathname])

  // Glass cursor, after iPadOS: a small dot trails the pointer, flows into the button or link under it and takes its
  // shape. The edge in front moves faster than the edge behind, so it stretches between neighbours.
  useEffect(() => {
    const el = cursorRef.current
    if (!el) return
    if (!window.matchMedia('(pointer: fine)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let x = -100
    let y = -100
    let target: Element | null = null
    let shape = { padX: 0, padY: 0, radius: 0 }
    let box = { left: x, top: y, right: x, bottom: y, radius: DOT / 2 }
    let frame = 0
    let last = 0

    const aim = (under: Element | null) => {
      const next = snapTarget(under)
      if (next && next !== target) {
        const radius = parseFloat(getComputedStyle(next).borderTopLeftRadius) || 0
        // Bare text links get a little room around the words; buttons are covered exactly.
        shape = radius > 0 ? { padX: 0, padY: 0, radius } : { padX: 6, padY: 3, radius: 8 }
      }
      target = next
      el.toggleAttribute('data-snap', target !== null)
      frame ||= requestAnimationFrame(tick)
    }

    const goal = () => {
      if (!target?.isConnected) {
        target = null
        el.removeAttribute('data-snap')
        return { left: x + 10, top: y + 12, right: x + 10 + DOT, bottom: y + 12 + DOT, radius: DOT / 2 }
      }
      const r = target.getBoundingClientRect()
      return {
        left: r.left - shape.padX,
        top: r.top - shape.padY,
        right: r.right + shape.padX,
        bottom: r.bottom + shape.padY,
        radius: Math.min(shape.radius, r.height / 2 + shape.padY),
      }
    }

    const tick = (now: number) => {
      const dt = last ? Math.min(now - last, 50) : 16
      last = now
      const to = goal()
      const lead = 1 - Math.exp(-dt / 45)
      // Stretch between neighbours only: over a long way both edges keep pace, or the pane would cover half the screen.
      const far = Math.hypot(to.left - box.left, to.top - box.top)
      const trail = 1 - Math.exp(-dt / (45 + 50 * Math.max(0, 1 - far / 240)))
      const rightward = to.left + to.right > box.left + box.right
      const downward = to.top + to.bottom > box.top + box.bottom
      const step = {
        left: (to.left - box.left) * (rightward ? trail : lead),
        right: (to.right - box.right) * (rightward ? lead : trail),
        top: (to.top - box.top) * (downward ? trail : lead),
        bottom: (to.bottom - box.bottom) * (downward ? lead : trail),
      }
      box = {
        left: box.left + step.left,
        right: box.right + step.right,
        top: box.top + step.top,
        bottom: box.bottom + step.bottom,
        radius: box.radius + (to.radius - box.radius) * lead,
      }
      const speed = Math.max(...Object.values(step).map(Math.abs))
      el.toggleAttribute('data-moving', speed > 0.5)
      el.style.transform = `translate3d(${box.left}px, ${box.top}px, 0)`
      el.style.width = `${box.right - box.left}px`
      el.style.height = `${box.bottom - box.top}px`
      el.style.borderRadius = `${box.radius}px`
      // Keep following a target (it may scroll or animate); at rest over nothing, stop.
      if (target || speed > 0.05) {
        frame = requestAnimationFrame(tick)
      } else {
        frame = 0
        last = 0
      }
    }

    const onMove = (e: PointerEvent) => {
      x = e.clientX
      y = e.clientY
      el.dataset.visible = ''
      aim(e.target as Element | null)
    }
    // Scrolling moves the page under a still pointer.
    const onScroll = () => { if ('visible' in el.dataset) aim(document.elementFromPoint(x, y)) }
    const onLeave = () => { delete el.dataset.visible }
    const onDown = () => { el.dataset.pressed = '' }
    const onUp = () => { delete el.dataset.pressed }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onUp)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('scroll', onScroll)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
    }
  }, [])

  return <div ref={cursorRef} aria-hidden='true' className='glass-cursor' />
}
