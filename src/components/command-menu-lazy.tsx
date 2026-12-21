'use client'

import type { ComponentType } from 'react'
import { useEffect, useState } from 'react'

import { OPEN_COMMAND_MENU, isCommandMenuShortcut } from './command-menu-events'

type CommandLink = { slug: string; title: string }
type MenuProps = { posts: CommandLink[]; components: CommandLink[]; initialOpen?: boolean }

// cmdk, the Radix dialog and the menu's data stay out of the first load. The first ⌘K (or a search button) loads
// the menu and opens it; from then on the menu handles its own shortcut. The chunk is fetched in the event handler,
// not during render, so a failed download (offline) leaves the page alone and the next ⌘K simply tries again.
export function CommandMenuLazy (props: { posts: CommandLink[]; components: CommandLink[] }) {
  const [Menu, setMenu] = useState<ComponentType<MenuProps> | null>(null)

  useEffect(() => {
    if (Menu) return
    let loading = false
    const load = () => {
      if (loading) return
      loading = true
      import('./command-menu')
        .then((mod) => setMenu(() => mod.CommandMenu))
        .catch(() => { loading = false })
    }
    const onKey = (e: KeyboardEvent) => {
      if (!isCommandMenuShortcut(e)) return
      e.preventDefault()
      load()
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener(OPEN_COMMAND_MENU, load)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener(OPEN_COMMAND_MENU, load)
    }
  }, [Menu])

  return Menu ? <Menu {...props} initialOpen /> : null
}
