'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'

import { hasPanel } from '@/lib/frame'

// The land and water behind the tiles (lib/ground). It loads once the page is idle, and only where the window is wide
// enough to show more than a sliver of it.
export function Ground () {
  const shown = hasPanel(usePathname())
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!shown || !box.current) return
    const wide = matchMedia('(min-width: 880px)'); const parent = box.current
    let stop: (() => void) | undefined; let idle = 0; let run = 0

    const start = async () => {
      const mine = ++run
      const { startGround } = await import('@/lib/ground/scene').catch(() => ({ startGround: null }))
      if (mine !== run || !startGround) return
      // A new canvas each time: a stopped one keeps its old context.
      const canvas = document.createElement('canvas')
      parent.replaceChildren(canvas)
      const end = startGround(canvas)
      stop = () => {
        end?.()
        canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext()
        canvas.remove()
      }
    }
    const whenIdle = () => {
      if ('requestIdleCallback' in window) idle = requestIdleCallback(start, { timeout: 3000 })
      else start()
    }
    const update = () => {
      run++
      window.removeEventListener('load', whenIdle)
      if (idle) cancelIdleCallback(idle)
      stop?.()
      stop = undefined
      if (!wide.matches) return
      if (document.readyState === 'complete') whenIdle()
      else window.addEventListener('load', whenIdle, { once: true })
    }
    update()
    wide.addEventListener('change', update)
    return () => {
      run++
      wide.removeEventListener('change', update)
      window.removeEventListener('load', whenIdle)
      if (idle) cancelIdleCallback(idle)
      stop?.()
    }
  }, [shown])

  return <div ref={box} aria-hidden className='ground' />
}
