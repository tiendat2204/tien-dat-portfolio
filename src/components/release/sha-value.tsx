'use client'

import { useEffect, useState } from 'react'

import { copyText } from '@/utils/copy'

// A short SHA-256 that shows the full hash on hover and copies it on click.
export function ShaValue ({ label, sha }: { label: string; sha: string }) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 1600)
    return () => clearTimeout(timer)
  }, [copied])

  return (
    <button
      type='button'
      title={sha}
      aria-label={`Copy ${label} SHA-256 ${sha}`}
      onClick={() => {
        copyText(sha)
        setCopied(true)
      }}
      className='group inline-flex min-h-6 flex-wrap items-baseline gap-x-2 text-left tabular-nums hover:text-foreground'
    >
      <span className='text-muted-foreground'>{label}</span>
      <span className='underline decoration-dotted underline-offset-4 group-hover:decoration-solid'>{sha.slice(0, 8)}…</span>
      <span aria-live='polite' className='text-[10px] uppercase tracking-wide text-muted-foreground'>{copied ? 'copied' : 'copy'}</span>
    </button>
  )
}
