'use client'

import type { ComponentType } from 'react'
import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'

import { OPEN_COMMAND_MENU, isCommandMenuShortcut } from './command-menu-events'

type CommandLink = { slug: string; title: string }
type MenuProps = { posts: CommandLink[]; components: CommandLink[]; initialOpen?: boolean }

const loadMenu = () => import('./command-menu').then((mod) => mod.CommandMenu)

// cmdk, the Radix dialog and the menu's data stay out of the first load. The first ⌘K (or a search button) loads
// the menu and opens it; from then on the menu handles its own shortcut. The chunk is fetched in the event handler,
// not during render, so a failed download (offline) leaves the page alone, says so, and the next ⌘K tries again.
// Escape or a page change while it is still loading cancels the open, so a slow chunk never pops up late.
export function CommandMenuLazy (props: { posts: CommandLink[]; components: CommandLink[] }) {
  const [Menu, setMenu] = useState<ComponentType<MenuProps> | null>(null)
  const [failed, setFailed] = useState(false)
  const [openOnLoad, setOpenOnLoad] = useState(false)
  const wantOpen = useRef(false)
  const pathname = usePathname()

  useEffect(() => { wantOpen.current = false }, [pathname])

  useEffect(() => {
    if (Menu) return
    let loading = false
    const load = (open: boolean) => {
      if (open) wantOpen.current = true
      if (loading) return
      loading = true
      loadMenu()
        .then((menu) => {
          setOpenOnLoad(wantOpen.current)
          setMenu(() => menu)
        })
        .catch(() => {
          loading = false
          if (!wantOpen.current) return
          wantOpen.current = false
          setFailed(true)
          window.setTimeout(() => setFailed(false), 3000)
        })
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { wantOpen.current = false; return }
      if (!isCommandMenuShortcut(e)) return
      e.preventDefault()
      load(true)
    }
    const onOpen = () => load(true)
    // Start the download as soon as someone heads for a search button, so the click rarely waits.
    const onIntent = (e: Event) => {
      if ((e.target as Element | null)?.closest?.('[data-command-menu-trigger]')) load(false)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener(OPEN_COMMAND_MENU, onOpen)
    document.addEventListener('pointerover', onIntent)
    document.addEventListener('focusin', onIntent)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener(OPEN_COMMAND_MENU, onOpen)
      document.removeEventListener('pointerover', onIntent)
      document.removeEventListener('focusin', onIntent)
    }
  }, [Menu])

  return (
    <>
      {Menu && <Menu {...props} initialOpen={openOnLoad} />}
      {failed && (
        <p role='status' className='fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-full border bg-background px-3 py-2 font-ibm text-xs text-muted-foreground shadow-sm'>
          Search couldn’t load. Check your connection and try again.
        </p>
      )}
    </>
  )
}
