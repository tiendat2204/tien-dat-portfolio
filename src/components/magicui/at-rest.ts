'use client'

import { type RefObject, useEffect, useState } from 'react'

/** Runs `callback` once the page has not scrolled for `ms`. Returns a function that calls it off. */
export function whenAtRest (callback: () => void, ms: number) {
  let timer = 0
  const cancel = () => {
    window.clearTimeout(timer)
    window.removeEventListener('scroll', wait)
  }
  function wait () {
    window.clearTimeout(timer)
    timer = window.setTimeout(() => { cancel(); callback() }, ms)
  }
  window.addEventListener('scroll', wait, { passive: true })
  wait()
  return cancel
}

/**
 * True from the first time the element is near the window while the page is not scrolling. For heavy parts below the
 * fold: starting one takes a few hundred ms on a slow machine, which would freeze the scroll that brought it near.
 */
export function useNearAtRest (ref: RefObject<HTMLElement | null>, rootMargin: string) {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (ready || !ref.current) return
    let cancel = () => {}
    const observer = new IntersectionObserver((entries) => {
      cancel()
      if (entries.at(-1)?.isIntersecting) cancel = whenAtRest(() => setReady(true), 150)
    }, { rootMargin })
    observer.observe(ref.current)
    return () => {
      cancel()
      observer.disconnect()
    }
  }, [ref, rootMargin, ready])

  return ready
}
