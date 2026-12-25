'use client'

import dynamic from 'next/dynamic'
import { useRef } from 'react'

import { useNearAtRest } from '@/components/magicui/at-rest'
import type { InsightDay } from '@/data/insights'

// The chart library is by far the largest script on the home page and the chart sits below the fold, so its code
// is fetched only when the chart is near and the page is not scrolling: starting it takes long enough to freeze a scroll. The box keeps the chart's height meanwhile.
const InsightsChart = dynamic(() => import('./insights-chart').then((m) => m.InsightsChart), { ssr: false })

export function InsightsChartLazy ({ data }: { data: InsightDay[] }) {
  const ref = useRef<HTMLDivElement>(null)
  const near = useNearAtRest(ref, '600px 0px')

  return (
    <div ref={ref} className='h-56 w-full'>
      {near && <InsightsChart data={data} />}
    </div>
  )
}
