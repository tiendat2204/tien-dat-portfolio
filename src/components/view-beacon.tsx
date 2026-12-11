'use client'

import { useEffect } from 'react'

import { markViewed } from '@/lib/view-seen'

const STORAGE_KEY = 'stats_views_v1'

// Counts one view of `path` per visitor per day. The /api/hit edge function only exists on Netlify,
// so in `next dev` the request 404s quietly.
export function ViewBeacon ({ path }: { path: string }) {
  useEffect(() => {
    const day = new Date().toISOString().slice(0, 10)
    let raw: string | null = null
    try {
      raw = localStorage.getItem(STORAGE_KEY)
    } catch {
      // Storage blocked: still count, the Worker dedupes.
    }
    const { send, next } = markViewed(raw, path, day)
    if (!send) return
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Ignore.
    }
    fetch('/api/hit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind: 'view', key: path }),
      keepalive: true,
    }).catch(() => {})
  }, [path])

  return null
}
