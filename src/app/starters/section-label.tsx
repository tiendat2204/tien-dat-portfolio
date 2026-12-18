import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'

// Full class strings so Tailwind sees them. Each block of a starter gets one colour, the same in both starters.
export const TONES = {
  emerald: { text: 'text-emerald-600 dark:text-emerald-400', bar: 'border-l-emerald-500 bg-emerald-500/5' },
  sky: { text: 'text-sky-600 dark:text-sky-400', bar: 'border-l-sky-500 bg-sky-500/5' },
  amber: { text: 'text-amber-600 dark:text-amber-400', bar: 'border-l-amber-500 bg-amber-500/5' },
  violet: { text: 'text-violet-600 dark:text-violet-400', bar: 'border-l-violet-500 bg-violet-500/5' },
  orange: { text: 'text-orange-600 dark:text-orange-400', bar: 'border-l-orange-500 bg-orange-500/5' },
  rose: { text: 'text-rose-600 dark:text-rose-400', bar: 'border-l-rose-500 bg-rose-500/5' },
} as const
export type Tone = keyof typeof TONES

export function SectionLabel ({ icon: IconCmp, tone, children, aside, className }: {
  icon: LucideIcon
  tone: Tone
  children: ReactNode
  aside?: ReactNode
  className?: string
}) {
  const t = TONES[tone]
  return (
    <div className={cn('flex flex-wrap items-center justify-between gap-2 border-b border-l-2 border-b-dashed px-4 py-1.5', t.bar, className)}>
      <span className={cn('inline-flex items-center gap-1.5 text-xs font-medium', t.text)}>
        <IconCmp className='size-3.5' />
        {children}
      </span>
      {aside}
    </div>
  )
}
