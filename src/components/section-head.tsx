import Link from 'next/link'

import { cn } from '@/lib/utils'

type SectionHeadProps = {
  index: number
  total: number
  title: string
  // Optional link on the right, e.g. "all projects".
  link?: { href: string, label: string }
  // Optional plain note on the right, e.g. a date range.
  note?: string
}

// The section heading in the spec-sheet voice used on /projects: a Doto title on the left, then a mono "§ 05 / 10"
// sheet number and an optional link or note on the right. Phones drop the number when something sits beside it, so the
// row never wraps.
export function SectionHead ({ index, total, title, link, note }: SectionHeadProps) {
  const sheet = `${String(index).padStart(2, '0')} / ${total}`
  return (
    // `data-jsx` is this element's own source line: the home page's agents quote it while they "build" a section.
    <div data-jsx={`<SectionHead index={${index}} total={${total}} title="${title}" />`} className='flex items-baseline justify-between gap-2 px-4 py-1.5 sm:gap-4'>
      <h2 className='min-w-0 font-doto text-lg min-[360px]:text-xl min-[380px]:text-2xl font-extrabold'>{title}</h2>
      <div className='flex shrink-0 items-baseline gap-4 whitespace-nowrap font-ibm text-[11px] uppercase tracking-wide text-muted-foreground'>
        <span className={cn((link || note) && 'hidden sm:inline')}>§ {sheet}</span>
        {note && <span className='tabular-nums'>{note}</span>}
        {link && (
          <Link href={link.href} className='inline-flex min-h-6 items-center underline-offset-4 transition-colors hover:text-foreground hover:underline'>
            {link.label} →
          </Link>
        )}
      </div>
    </div>
  )
}
