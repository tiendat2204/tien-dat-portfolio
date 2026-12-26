'use client'

import type { Activity } from '@/components/kibo-ui/contribution-graph'
import {
  ContributionGraph,
  ContributionGraphBlock,
  ContributionGraphCalendar,
  ContributionGraphFooter,
  ContributionGraphLegend,
  ContributionGraphTotalCount,
} from '@/components/kibo-ui/contribution-graph'
import { GITHUB_USERNAME } from '@/data/config'
import { format } from 'date-fns'
import { LoaderIcon } from 'lucide-react'
import { memo, use, useEffect, useRef, useState } from 'react'
import type { PointerEvent } from 'react'

interface GitContributionSectionProps {
  contributions: Promise<Activity[] | null>;
}

// Apart from the tooltip, which moves from cell to cell as the page scrolls under the pointer: 366 cells need not follow.
const Calendar = memo(function Calendar ({ data }: { data: Activity[] }) {
  return (
    <ContributionGraph
      className='mx-auto p-4 scroll-fade-x no-scrollbar'
      data={data}
      blockSize={11}
      blockMargin={4}
      blockRadius={3}
    >
      <ContributionGraphCalendar
        className='hidden-scrollbar '
        title='GitHub Contributions'
      >
        {({ activity, dayIndex, weekIndex }) => (
          <ContributionGraphBlock
            activity={activity}
            className='cg-day'
            dayIndex={dayIndex}
            weekIndex={weekIndex}
          />
        )}
      </ContributionGraphCalendar>

      <ContributionGraphFooter className=''>
        <ContributionGraphTotalCount>
          {({ totalCount, year }) => (
            <div className='whitespace-normal text-muted-foreground'>
              {totalCount.toLocaleString('en')} contributions in {year} on{' '}
              <a
                className='font-medium underline underline-offset-4'
                href={`https://github.com/${GITHUB_USERNAME}`}
                target='_blank'
                rel='noopener noreferrer'
              >
                GitHub
              </a>
              .
            </div>
          )}
        </ContributionGraphTotalCount>

        <ContributionGraphLegend />
      </ContributionGraphFooter>
    </ContributionGraph>
  )
})

const GitContributionSection = ({ contributions }: GitContributionSectionProps) => {
  const data = use(contributions)
  const ref = useRef<HTMLDivElement>(null)
  // One tooltip for the whole calendar, positioned over the hovered cell. A Radix Tooltip per cell meant 366
  // components to hydrate on the home page.
  const [tip, setTip] = useState<{ x: number; y: number; text: string } | null>(null)

  const onPointerOver = (e: PointerEvent<HTMLDivElement>) => {
    const cell = (e.target as Element).closest?.('rect[data-date]')
    const box = ref.current
    if (!cell || !box) return setTip(null)
    const count = Number(cell.getAttribute('data-count'))
    const date = cell.getAttribute('data-date')
    if (!date) return setTip(null)
    const r = cell.getBoundingClientRect()
    const b = box.getBoundingClientRect()
    setTip({
      x: r.left - b.left + r.width / 2,
      y: r.top - b.top,
      text: `${count} contribution${count > 1 ? 's' : ''} on ${format(new Date(date), 'dd.MM.yyyy')}`,
    })
  }

  // On narrow screens the calendar scrolls horizontally; start at the latest weeks.
  useEffect(() => {
    const scroller = ref.current?.querySelector<HTMLElement>('.overflow-x-auto')
    if (scroller) scroller.scrollLeft = scroller.scrollWidth
  }, [data])

  if (!data) {
    return (
      <div className='flex h-[162px] w-full items-center justify-center font-ibm text-sm text-muted-foreground'>
        GitHub contributions are unavailable right now.
      </div>
    )
  }

  return (
    <div ref={ref} className='relative' onPointerOver={onPointerOver} onPointerLeave={() => setTip(null)}>
      {tip && (
        <p
          role='tooltip'
          className='pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full whitespace-nowrap bg-foreground px-2 py-1 font-ibm text-xs text-background'
          style={{ left: tip.x, top: tip.y - 6 }}
        >
          {tip.text}
        </p>
      )}
      <Calendar data={data} />
    </div>
  )
}

export default GitContributionSection
export function GitHubContributionFallback () {
  return (
    <div className='flex h-[162px] w-full items-center justify-center'>
      <LoaderIcon className='animate-spin text-muted-foreground' />
    </div>
  )
}
