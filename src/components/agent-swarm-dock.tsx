'use client'

import dynamic from 'next/dynamic'
import { memo, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'

import { BUSY_EVENT, BY_ID, DROP_EVENT, HINT_EVENT, RUN_EVENT, storeOn, usePrefs, useTabHidden } from '@/components/agent-shared'
import { AGENTS, type AgentId } from '@/data/agents'
import { sectionAt } from '@/lib/agent-cursors-plan'

// Drawing the three plush characters takes about 200ms, which froze the page for readers who had just begun to scroll.
// Until someone comes near they are pictures of themselves (public/agents, the library's own drawing at twice the size).
// A character is also drawn again on every render, hence the memo.
const AgentDot = memo(dynamic(() => import('@/registry/AgentDot/agent-dot').then((m) => m.AgentDot), { ssr: false }))

/** Size of a character in the dock. */
export const DOCKED = 40

// Up, down, and two small bounces.
const HOP: Keyframe[] = [
  { translate: '0 0', offset: 0, easing: 'ease-out' },
  { translate: '0 -9px', offset: 0.41, easing: 'ease-in' },
  { translate: '0 0', offset: 0.63, easing: 'ease-out' },
  { translate: '0 -2px', offset: 0.73, easing: 'ease-in' },
  { translate: '0 0', offset: 0.84, easing: 'ease-out' },
  { translate: '0 -0.5px', offset: 0.9, easing: 'ease-in' },
  { translate: '0 0', offset: 1 },
]

// True while a build or a dropped character is at work on the page.
function useBusy () {
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const onBusy = (e: Event) => setBusy((e as CustomEvent<boolean>).detail)
    window.addEventListener(BUSY_EVENT, onBusy)
    return () => window.removeEventListener(BUSY_EVENT, onBusy)
  }, [])

  return busy
}

export const sections = () => [...document.querySelectorAll<HTMLElement>('main > section[id]')]

// The three in the corner of the window. Quiet until someone is curious.
export function AgentDock ({ onNear }: { onNear: () => void }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const heldRef = useRef<HTMLSpanElement>(null)
  const { on, roomy, still } = usePrefs()
  const enabled = on && roomy && !still
  const hidden = useTabHidden()
  const away = useBusy()
  const [said, setSaid] = useState<{ id: AgentId; line: number } | null>(null)
  const [held, setHeld] = useState<AgentId | null>(null)
  // The plush avatars are costly to animate, so in the dock they hold still until someone comes near or pokes one;
  // then they move for a moment.
  const [awake, setAwake] = useState(false)
  // Drawn for real from the first visit on.
  const [live, setLive] = useState(false)
  const drowse = useRef<ReturnType<typeof setTimeout>>(undefined)
  const wake = (ms: number) => {
    setAwake(true)
    setLive(true)
    clearTimeout(drowse.current)
    drowse.current = setTimeout(() => setAwake(false), ms)
  }
  const [hint, setHint] = useState<string | null>(null)

  // A build that could not start says why, in the dock's bubble.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    const onHint = (e: Event) => {
      setHint((e as CustomEvent<string>).detail)
      clearTimeout(timer)
      timer = setTimeout(() => setHint(null), 2600)
    }
    window.addEventListener(HINT_EVENT, onHint)
    return () => {
      clearTimeout(timer)
      window.removeEventListener(HINT_EVENT, onHint)
    }
  }, [])

  useEffect(() => () => clearTimeout(drowse.current), [])

  // A little hop, one after another, when scrolling stops in a new section. The drawing itself stays still: the reader
  // is about to scroll on, and three plush characters coming alive would make that stutter.
  useEffect(() => {
    const root = rootRef.current
    if (!enabled || !root) return
    let settle: ReturnType<typeof setTimeout> | undefined
    let last = -1
    const check = () => {
      const index = sectionAt(sections().map((s) => s.getBoundingClientRect()), window.innerHeight / 2)
      if (index === last || index < 0) return
      const first = last < 0
      last = index
      if (!first) root.querySelectorAll('[data-bot]').forEach((bot, i) => bot.animate(HOP, { duration: 340, delay: i * 80 }))
    }
    const onScroll = () => {
      clearTimeout(settle)
      settle = setTimeout(check, 160)
    }
    check()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      clearTimeout(settle)
      window.removeEventListener('scroll', onScroll)
    }
  }, [enabled])

  // A poked character keeps its line up for a moment.
  useEffect(() => {
    if (!said) return
    const timer = setTimeout(() => setSaid(null), 2600)
    return () => clearTimeout(timer)
  }, [said])

  if (!enabled) return null

  // Press and release to poke; press and move to pick the character up and carry it to a section.
  const grab = (id: AgentId, lines: readonly string[]) => (down: ReactPointerEvent<HTMLButtonElement>) => {
    const el = down.currentTarget
    const start = { x: down.clientX, y: down.clientY }
    let carrying = false
    el.setPointerCapture(down.pointerId)
    const move = (e: PointerEvent) => {
      if (!carrying && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 6) return
      if (!carrying) {
        carrying = true
        setSaid(null)
        setHeld(id)
      }
      // The carried copy follows the pointer directly, without a render per move.
      if (heldRef.current) heldRef.current.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`
    }
    const up = (e: PointerEvent) => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
      if (!carrying) {
        setSaid((prev) => ({ id, line: prev?.id === id ? (prev.line + 1) % lines.length : 0 }))
        return
      }
      setHeld(null)
      if (e.type === 'pointerup') window.dispatchEvent(new CustomEvent(DROP_EVENT, { detail: { id, x: e.clientX, y: e.clientY } }))
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
  }

  return (
    <>
      {/* A column no wider than the three characters, so the bubble and the controls stay in the gutter too. */}
      <div ref={rootRef} onPointerEnter={() => { onNear(); wake(60000) }} onPointerLeave={() => wake(1200)} onFocus={() => { onNear(); wake(60000) }} onBlur={() => wake(1200)} className={`group/dock pointer-events-none fixed bottom-3 right-3 z-30 flex w-32 flex-col items-end gap-1 font-ibm transition-opacity duration-200 ${away ? 'opacity-0' : '*:pointer-events-auto'}`}>
        <span role='status' className='w-full text-[11px] leading-4'>
          {(said || hint) && <span className='block rounded-lg border bg-background px-2 py-1 shadow-sm'>{said ? `${BY_ID[said.id].name}: ${BY_ID[said.id].lines[said.line]}` : hint}</span>}
        </span>
        {/* Hidden until the dock is hovered or focused, and takes no clicks while hidden. */}
        <span className='invisible flex w-full flex-col gap-1 text-[11px] text-muted-foreground opacity-0 transition-opacity focus-within:visible focus-within:opacity-100 group-hover/dock:visible group-hover/dock:opacity-100 group-focus-within/dock:visible group-focus-within/dock:opacity-100'>
          <button type='button' onClick={() => window.dispatchEvent(new CustomEvent(RUN_EVENT, { detail: {} }))} className='rounded-md border bg-background px-1.5 py-0.5 text-left transition-colors hover:text-foreground'>▶ watch us build</button>
          <button type='button' onClick={() => storeOn(false)} className='rounded-md border bg-background px-1.5 py-0.5 text-left transition-colors hover:text-foreground'>× send us home</button>
        </span>
        {/* Stacked, because the gutter beside the home page is only 112px at 1280. */}
        <span className='flex flex-col items-end gap-1'>
          {AGENTS.map(({ id, name, verb, avatar, color, lines }, i) => (
            <button
              key={id}
              type='button'
              aria-label={`${name}, ${verb}. Press to hear a line, or drag onto a section.`}
              data-agent-home={id}
              onPointerDown={grab(id, lines)}
              // The pointer handlers do the poking; this is for the keyboard.
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setSaid((prev) => ({ id, line: prev?.id === id ? (prev.line + 1) % lines.length : 0 })) }}
              className={`cursor-grab touch-none select-none active:cursor-grabbing ${held === id ? 'opacity-30' : ''}`}
            >
              <span data-bot='' className='agent-still relative block size-10 origin-bottom'>
                {/* Placed as the library places its canvas, and gone once that has faded in. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/agents/${id}.webp`} alt='' width={60} height={60} draggable={false} className='absolute -left-2.5 -top-3.5 max-w-none' />
                {live && <AgentDot type={avatar} color={color} size={DOCKED} seed={i / AGENTS.length} paused={hidden || away || !(awake || said)} mood={said?.id === id ? 'happy' : 'idle'} />}
              </span>
            </button>
          ))}
        </span>
      </div>
      {held && (
        <span ref={heldRef} aria-hidden='true' className='pointer-events-none fixed left-0 top-0 z-50' style={{ transform: 'translate(-200px, -200px)' }}>
          <span className='block -translate-x-1/2 -translate-y-1/2'>
            <AgentDot type={BY_ID[held].avatar} color={BY_ID[held].color} size={52} shading='crisp' mood='surprised' interactive={false} />
          </span>
        </span>
      )}
    </>
  )
}
