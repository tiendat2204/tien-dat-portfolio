'use client'

import { useLenis } from 'lenis/react'
import { useEffect } from 'react'

// Lazy sections above the target (GitHub graph, Insights chart) can finish several seconds after navigation.
const SETTLE_MS = 8000

// Page position ignoring transforms: a section that has not faded in yet is shifted down (ui-effects.tsx), and
// getBoundingClientRect would aim that much too low, cutting off the heading.
export function layoutTop (el: HTMLElement) {
  let top = 0
  for (let node: HTMLElement | null = el; node; node = node.offsetParent as HTMLElement | null) top += node.offsetTop
  return top
}

// Also corrects in-page jumps to a tile that has not faded in yet (section-bar.tsx).
// Arriving on the home page with a #hash from another page (☰ menu, ⌘K), the jump happened against the previous
// page's height (Lenis clamps to its stale limit) and before the sections above the target had their final height:
// /uses → /#awards stopped in Projects. Re-aim at the target while the page is still growing, until the user
// scrolls or it settles.
export function HashScroll () {
  const lenis = useLenis()

  useEffect(() => {
    if (!lenis) return
    let stop = () => {}
    const aim = () => {
      stop()
      const id = decodeURIComponent(window.location.hash.slice(1))
      const target = id ? document.getElementById(id) : null
      if (!target) return
      const go = () => {
        const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0
        // Lenis still holds the previous page's scroll limit after a client navigation and clamps to it (that was
        // the real reason /uses → /#awards stopped short); re-measure before scrolling.
        lenis.resize()
        lenis.scrollTo(layoutTop(target) - margin, { immediate: true, force: true })
      }
      go()
      const observer = new ResizeObserver(go)
      observer.observe(document.body)
      const timer = window.setTimeout(() => stop(), SETTLE_MS)
      const userScroll = () => stop()
      const events = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const
      events.forEach((e) => window.addEventListener(e, userScroll, { passive: true }))
      stop = () => {
        observer.disconnect()
        window.clearTimeout(timer)
        events.forEach((e) => window.removeEventListener(e, userScroll))
        stop = () => {}
      }
    }
    let aimed = false
    // On a client-side navigation the router writes the URL (and its #hash) a moment after this page mounts, and
    // pushState fires no hashchange; look again on the next frames until the hash is there.
    const retries = [0, 50, 150, 400].map((ms) => window.setTimeout(() => {
      if (window.location.hash && !aimed) { aimed = true; aim() }
    }, ms))
    const onHash = () => { aimed = true; aim() }
    window.addEventListener('hashchange', onHash)
    return () => {
      retries.forEach((t) => window.clearTimeout(t))
      window.removeEventListener('hashchange', onHash)
      stop()
    }
  }, [lenis])

  return null
}
