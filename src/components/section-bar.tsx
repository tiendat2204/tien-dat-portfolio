'use client'

import { type CSSProperties, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import { PIN_TOP_OFFSET } from '@/lib/projects/scroll-plan'

type Item = { id: string, label: string }

type Props = {
  items: Item[]
  /** The row appears once this element has scrolled up behind the header. Default: once the first section gets there. */
  after?: string
  /** `after` is the same list as a tile (/projects): it fades out as the row fades in, like one thing changing shape. */
  replaces?: boolean
}

// The page's sections as a second row of the header (#header-row in Header.tsx), inside the same glass. The pill follows
// the section being read and fills up on the way through it. Drawn like the stack strip in the /projects diagrams.
export function SectionBar ({ items, after, replaces = false }: Props) {
  const shownRef = useRef(false)
  const listRef = useRef<HTMLOListElement>(null)
  const [slot, setSlot] = useState<HTMLElement | null>(null)
  const [{ index, forward, shown }, setState] = useState({ index: 0, forward: true, shown: false })

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      setSlot(document.getElementById('header-row'))
      const tops = items.map(({ id }) => document.getElementById(id)?.getBoundingClientRect().top ?? Infinity)
      const lead = after ? document.getElementById(after) : null
      // Not at the very top: from xl up the first section starts right under the header.
      // Once open it stays open for another 24px, so resting on the line does not make it flicker.
      const slack = shownRef.current ? 24 : 0
      const shown = window.scrollY > 48 - slack && (lead ? lead.getBoundingClientRect().bottom : tops[0]) <= PIN_TOP_OFFSET + 1 + slack
      shownRef.current = shown
      if (replaces) lead?.toggleAttribute('inert', shown)

      // The reading line sits at 40% of the window and slides to its bottom edge over the last stretch of the page:
      // short closing sections never reach 40%.
      const height = window.innerHeight
      const left = document.documentElement.scrollHeight - height - window.scrollY
      const line = Math.max(height * 0.4, height - Math.max(0, left))
      const next = Math.max(0, tops.findLastIndex((top) => top <= line))

      // Progress through the section, a pinned scene's own when it has one. Not state: it changes on every frame.
      const section = document.getElementById(items[next]?.id ?? '')
      const end = tops[next + 1] ?? tops[next] + (section?.offsetHeight ?? 0)
      const read = Number(section?.dataset.progress ?? (line - tops[next]) / (end - tops[next]))
      listRef.current?.style.setProperty('--read', String(Number.isFinite(read) ? Math.min(1, Math.max(0, read)) : 0))

      setState(prev => prev.index === next && prev.shown === shown
        ? prev
        : { index: next, shown, forward: prev.index === next ? prev.forward : next > prev.index })
    }
    const request = () => { frame ||= requestAnimationFrame(update) }
    request()
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
    }
  }, [items, after, replaces])

  // Names differ in width, so the pill is measured. A row that does not fit scrolls sideways, current name in the middle.
  useEffect(() => {
    const list = listRef.current
    const scroller = list?.parentElement
    const cell = list?.querySelector<HTMLElement>('[aria-current]')?.parentElement
    if (!list || !scroller || !cell) return
    const measure = () => {
      list.style.setProperty('--left', `${cell.offsetLeft}px`)
      list.style.setProperty('--right', `${list.offsetWidth - cell.offsetLeft - cell.offsetWidth}px`)
    }
    // Names cut off at an edge fade out there.
    const fade = () => {
      const rest = scroller.scrollWidth - scroller.clientWidth - scroller.scrollLeft
      scroller.style.setProperty('--fade-left', `${Math.min(28, scroller.scrollLeft)}px`)
      scroller.style.setProperty('--fade-right', `${Math.min(28, Math.max(0, rest))}px`)
    }
    const observer = new ResizeObserver(() => { measure(); fade() })
    observer.observe(list)
    observer.observe(scroller)
    scroller.addEventListener('scroll', fade, { passive: true })
    measure()
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    scroller.scrollTo({ left: cell.offsetLeft + (cell.offsetWidth - scroller.clientWidth) / 2, behavior: calm ? 'auto' : 'smooth' })
    return () => {
      observer.disconnect()
      scroller.removeEventListener('scroll', fade)
    }
  }, [items, index, slot])

  return slot && items.length > 1 && createPortal(
    <nav aria-label='Sections on this page' data-shown={shown} className='section-bar mx-1.5 overflow-hidden rounded-full font-ibm'>
      <div className='section-bar-scroller no-scrollbar overflow-x-auto p-0.5'>
        <ol
          ref={listRef}
          className='relative flex h-6 w-max min-w-full'
        >
          <li aria-hidden='true' className='section-bar-pill' data-forward={forward} />
          {items.map(({ id, label }, i) => (
            <li key={id} className='section-bar-cell relative flex-auto' style={{ '--d': Math.abs(i - index) } as CSSProperties}>
              <a
                href={`#${id}`}
                aria-current={i === index ? 'location' : undefined}
                data-no-snap=''
                className='section-bar-item px-2.5'
              >
                <span className='section-bar-number text-[9px] leading-none'>{String(i + 1).padStart(2, '0')}</span>
                <span className='max-w-44 truncate text-[11px]'>{label}</span>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </nav>,
    slot
  )
}
