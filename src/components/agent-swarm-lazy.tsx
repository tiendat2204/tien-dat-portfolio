'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'

import { DROP_EVENT, holdRun, RUN_EVENT, takePendingRun, TOGGLE_EVENT, usePrefs } from '@/components/agent-shared'
import { whenAtRest } from '@/components/magicui/at-rest'

const loadScene = () => import('@/components/agent-swarm')
const AgentDock = dynamic(() => import('@/components/agent-swarm-dock').then((m) => m.AgentDock), { ssr: false })
const AgentScene = dynamic(() => loadScene().then((m) => m.AgentScene), { ssr: false })

const preloadScene = () => { loadScene().catch(() => {}) }

// The on-page agents are an extra, fetched in two parts. The characters in the corner come once the reader has let the
// page rest for a moment, and only where there is room for them. The scene, with the animation library, comes when
// somebody asks for a build. Neither loads for visitors who asked for reduced motion (until they turn that off).
export function AgentSwarmLazy () {
  const { on, roomy, still } = usePrefs()
  const [dock, setDock] = useState(false)
  const [scene, setScene] = useState(false)
  const wanted = on && roomy && !still

  useEffect(() => {
    if (!wanted || dock) return
    let idle = 0
    const cancel = whenAtRest(() => {
      // Safari has no requestIdleCallback.
      if ('requestIdleCallback' in window) idle = window.requestIdleCallback(() => setDock(true), { timeout: 4000 })
      else setDock(true)
    }, 2000)
    return () => {
      cancel()
      if (idle) window.cancelIdleCallback(idle)
    }
  }, [wanted, dock])

  useEffect(() => {
    if (still) return
    // Asked to build before the code arrived: load it now and let the scene start once it is there. After that the
    // scene listens for itself, and holdRun() does nothing.
    const onRun = (e: Event) => {
      holdRun((e as CustomEvent<{ section?: string } | undefined>).detail)
      setScene(true)
    }
    const onDrop = (e: Event) => {
      const { x, y } = (e as CustomEvent<{ x: number, y: number }>).detail
      const section = document.elementsFromPoint(x, y).map((el) => el.closest('main > section[id]')).find(Boolean)
      if (!section) return
      holdRun({ section: section.id })
      setScene(true)
    }
    // Switched on by hand: no waiting.
    const onToggle = () => setDock(true)
    window.addEventListener(RUN_EVENT, onRun)
    window.addEventListener(DROP_EVENT, onDrop)
    window.addEventListener(TOGGLE_EVENT, onToggle)
    return () => {
      window.removeEventListener(RUN_EVENT, onRun)
      window.removeEventListener(DROP_EVENT, onDrop)
      window.removeEventListener(TOGGLE_EVENT, onToggle)
    }
  }, [still])

  // A Run asked for on this view of the home page does not outlive it.
  useEffect(() => () => { takePendingRun() }, [])

  return (
    <>
      {scene && <AgentScene />}
      {dock && <AgentDock onNear={preloadScene} />}
    </>
  )
}
