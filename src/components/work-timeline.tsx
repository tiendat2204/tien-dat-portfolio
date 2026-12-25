'use client'

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import Image from 'next/image'
import { cn } from '@/lib/utils'

export type TimelineStop = {
  id: string
  name: string
  period: string
  logo?: string
}

type WorkTimelineProps = {
  stops: (TimelineStop & { panel: ReactNode })[]
  // Last stop on the rail: a plain link to a section further down, not a tab.
  end?: TimelineStop & { href: string }
}

// The rail runs across the row from `sm` up, and down the left edge on phones.
const STOP = 'group relative flex min-w-0 flex-1 items-center gap-3 py-3 pl-7 text-left sm:flex-col sm:items-start sm:gap-2 sm:py-0 sm:pl-0 sm:pr-4 sm:pt-8 focus-visible:outline-none focus-visible:ring-0'

function StopBody ({ stop, active }: { stop: TimelineStop, active: boolean }) {
  return (
    <>
      <span aria-hidden='true' className='absolute bottom-0 left-[5px] top-0 w-px bg-border sm:bottom-auto sm:left-0 sm:right-0 sm:top-[5px] sm:h-px sm:w-auto' />
      <span
        aria-hidden='true'
        className={cn(
          'absolute left-[5px] top-1/2 h-1/2 w-px origin-top bg-gradient-to-b from-foreground to-transparent transition-transform duration-500 ease-out motion-reduce:transition-none sm:left-0 sm:right-0 sm:top-[5px] sm:h-px sm:w-auto sm:origin-left sm:bg-gradient-to-r',
          active ? 'scale-100' : 'scale-y-0 sm:scale-x-0 sm:scale-y-100'
        )}
      />
      <span aria-hidden='true' className='absolute left-0 top-1/2 size-[11px] -translate-y-1/2 rounded-full bg-background p-0.5 ring-2 ring-background sm:top-0 sm:translate-y-0'>
        {active && <span className='absolute inset-0 rounded-full bg-foreground/50 motion-safe:animate-ping' />}
        <span className={cn('relative block size-full rounded-full transition-colors', active ? 'bg-foreground' : 'bg-muted-foreground/40 group-hover:bg-foreground')} />
      </span>
      <span className='flex min-w-0 flex-1 items-center gap-2 sm:flex-none'>
        <span className='flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-md border bg-white text-xs font-medium text-black'>
          {stop.logo
            ? <Image src={stop.logo} alt='' width={28} height={28} className='size-full object-contain' />
            : stop.name.charAt(0)}
        </span>
        <span className={cn('truncate text-sm transition-colors group-hover:text-foreground group-focus-visible:underline group-focus-visible:decoration-2 group-focus-visible:underline-offset-4', active ? 'font-semibold text-foreground' : 'text-muted-foreground')}>{stop.name}</span>
      </span>
      <span className='shrink-0 text-xs tabular-nums text-muted-foreground'>{stop.period}</span>
    </>
  )
}

// Horizontal career rail: pick a stop to read that role below. Every role stays in the HTML.
export function WorkTimeline ({ stops, end }: WorkTimelineProps) {
  const [active, setActive] = useState(0)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const uid = useId()

  const onKeyDown = (e: KeyboardEvent) => {
    const last = stops.length - 1
    const next = {
      ArrowRight: active === last ? 0 : active + 1,
      ArrowDown: active === last ? 0 : active + 1,
      ArrowLeft: active === 0 ? last : active - 1,
      ArrowUp: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    }[e.key]
    if (next === undefined) return
    e.preventDefault()
    setActive(next)
    tabs.current[next]?.focus()
  }

  return (
    <div>
      <div className='flex flex-col border-b px-4 py-3 sm:flex-row sm:py-6'>
        <div role='tablist' aria-label='Work history' onKeyDown={onKeyDown} className='flex min-w-0 flex-col sm:flex-row' style={{ flex: stops.length }}>
          {stops.map((stop, i) => (
            <button
              key={stop.id}
              ref={(el) => { tabs.current[i] = el }}
              type='button'
              role='tab'
              id={`${uid}-tab-${stop.id}`}
              aria-controls={`${uid}-panel-${stop.id}`}
              aria-selected={i === active}
              tabIndex={i === active ? 0 : -1}
              onClick={() => setActive(i)}
              className={STOP}
            >
              <StopBody stop={stop} active={i === active} />
            </button>
          ))}
        </div>
        {end && (
          <a href={end.href} className={STOP}>
            <StopBody stop={end} active={false} />
          </a>
        )}
      </div>

      {stops.map((stop, i) => (
        <div
          key={stop.id}
          role='tabpanel'
          id={`${uid}-panel-${stop.id}`}
          aria-labelledby={`${uid}-tab-${stop.id}`}
          hidden={i !== active}
          className='p-4 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-300'
        >
          {stop.panel}
        </div>
      ))}
    </div>
  )
}
