import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

// Quiet block header: a small icon and a muted label, so the content stays the focus.
export function SectionLabel ({ icon: IconCmp, children, aside }: {
  icon: LucideIcon
  children: ReactNode
  aside?: ReactNode
}) {
  return (
    <div className='flex flex-wrap items-center justify-between gap-2 border-b border-dashed px-4 py-1.5'>
      <span className='inline-flex items-center gap-1.5 text-[11px] text-muted-foreground'>
        <IconCmp className='size-3.5' />
        {children}
      </span>
      {aside}
    </div>
  )
}
