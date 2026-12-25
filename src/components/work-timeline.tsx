'use client'

import { useId, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react'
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

// Cards side by side from `sm` up, rows on phones. The line after each logo is the rail: it leads back in time.
const STOP = 'group relative flex min-w-0 flex-1 items-center gap-3 rounded-xl p-3 text-left sm:flex-col sm:items-stretch focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring'

function StopBody ({ stop, active, last }: { stop: TimelineStop, active: boolean, last?: boolean }) {
  const now = stop.period.endsWith('Now')
  return (
    <>
      <span className='flex shrink-0 items-center gap-3'>
        <span
          className={cn(
            'flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-[10px] bg-white text-sm font-medium text-black shadow-[0_0_0_1px_rgb(0_0_0/0.08),0_2px_6px_-1px_rgb(0_0_0/0.25)] transition-[filter,opacity] duration-300',
            !active && 'opacity-70 saturate-50 group-hover:opacity-100 group-hover:saturate-100'
          )}
        >
          {stop.logo
            ? <Image src={stop.logo} alt='' width={40} height={40} className='size-full object-contain' />
            : stop.name.charAt(0)}
        </span>
        {!last && <span aria-hidden='true' className={cn('hidden h-px flex-1 bg-gradient-to-r to-transparent transition-colors duration-300 sm:block', active ? 'from-foreground/50' : 'from-foreground/20')} />}
      </span>
      <span className='min-w-0 flex-1'>
        <span className={cn('block truncate text-[13px] font-medium transition-colors', active ? 'text-foreground' : 'text-foreground/75 group-hover:text-foreground')}>{stop.name}</span>
        <span className='mt-0.5 flex items-center gap-1.5 whitespace-nowrap text-xs tabular-nums text-muted-foreground'>
          {now && <span aria-hidden='true' className='size-1.5 shrink-0 rounded-full bg-emerald-600 dark:bg-emerald-400' />}
          {stop.period}
        </span>
      </span>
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
      <div className='mx-4 mt-4 flex flex-col rounded-2xl bg-foreground/[0.05] p-1 shadow-[inset_0_1px_2px_rgb(0_0_0/0.1)] sm:flex-row'>
        <div role='tablist' aria-label='Work history' onKeyDown={onKeyDown} className='relative flex min-w-0 flex-col sm:flex-row' style={{ flex: stops.length, '--n': stops.length, '--i': active } as CSSProperties}>
          {/* One raised card that slides to the chosen stop. */}
          <span
            aria-hidden='true'
            className='absolute left-0 top-0 h-[calc(100%/var(--n))] w-full translate-y-[calc(var(--i)*100%)] rounded-xl bg-(image:--pill) shadow-(--pill-shadow) transition-transform duration-500 ease-[cubic-bezier(0.3,1.2,0.4,1)] motion-reduce:transition-none sm:h-full sm:w-[calc(100%/var(--n))] sm:translate-x-[calc(var(--i)*100%)] sm:translate-y-0'
          />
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
            <StopBody stop={end} active={false} last />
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
