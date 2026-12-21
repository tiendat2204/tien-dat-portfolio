'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'

import { OPEN_COMMAND_MENU, isCommandMenuShortcut } from './command-menu-events'

type CommandLink = { slug: string; title: string }

const CommandMenu = dynamic(() => import('./command-menu').then((m) => m.CommandMenu), { ssr: false })

// cmdk, the Radix dialog and the menu's data stay out of the first load. The first ⌘K (or a search button) loads
// the menu and opens it; from then on the menu handles its own shortcut.
export function CommandMenuLazy (props: { posts: CommandLink[]; components: CommandLink[] }) {
  const [opened, setOpened] = useState(false)

  useEffect(() => {
    if (opened) return
    const onKey = (e: KeyboardEvent) => {
      if (!isCommandMenuShortcut(e)) return
      e.preventDefault()
      setOpened(true)
    }
    const onOpen = () => setOpened(true)
    window.addEventListener('keydown', onKey)
    window.addEventListener(OPEN_COMMAND_MENU, onOpen)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener(OPEN_COMMAND_MENU, onOpen)
    }
  }, [opened])

  return opened ? <CommandMenu {...props} initialOpen /> : null
}
