'use client'

import { Command } from 'cmdk'
import {
  ArrowRightIcon,
  BlocksIcon,
  BoxesIcon,
  CopyIcon,
  CpuIcon,
  DownloadIcon,
  FileTextIcon,
  HashIcon,
  MoonIcon,
  SearchIcon,
} from 'lucide-react'
import { Dialog } from 'radix-ui'
import { useRouter } from 'next/navigation'
import { useTheme } from 'next-themes'
import { useLenis } from 'lenis/react'
import { useEffect, useRef, useState } from 'react'

import { BASICS } from '@/data/basics'
import { STARTERS, setupSteps } from '@/data/starters'
import { playSound } from '@/lib/sound'

import { OPEN_COMMAND_MENU, isCommandMenuShortcut } from './command-menu-events'

const SECTIONS = [
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'insights', label: 'Insights' },
  { id: 'work', label: 'Experience' },
  { id: 'education', label: 'Education' },
  { id: 'projects', label: 'Projects' },
  { id: 'components', label: 'Components' },
  { id: 'awards', label: 'Awards' },
  { id: 'blog', label: 'Recent articles' },
]

const itemClass =
  'flex h-9 cursor-pointer items-center gap-3 rounded-xl px-3 text-sm text-foreground/70 aria-selected:bg-foreground/10 aria-selected:text-foreground'

type CommandLink = { slug: string; title: string }

function focusedElement () {
  const el = document.activeElement
  return el instanceof HTMLElement && el !== document.body ? el : null
}

export function CommandMenu ({ posts, components, initialOpen = false }: { posts: CommandLink[]; components: CommandLink[]; initialOpen?: boolean }) {
  const [open, setOpen] = useState(initialOpen)
  const router = useRouter()
  const { resolvedTheme, setTheme } = useTheme()
  const lenis = useLenis()
  // Where focus was when the menu opened (the ⌘K button, or the page for the shortcut), restored on close.
  const returnFocus = useRef<HTMLElement | null>(initialOpen ? focusedElement() : null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isCommandMenuShortcut(e)) {
        e.preventDefault()
        const focused = focusedElement()
        if (!focused?.closest('[role=dialog]')) returnFocus.current = focused
        setOpen((v) => !v)
      }
    }
    const onOpen = () => {
      returnFocus.current = focusedElement()
      setOpen(true)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener(OPEN_COMMAND_MENU, onOpen)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener(OPEN_COMMAND_MENU, onOpen)
    }
  }, [])

  // Pause the page's smooth scroll while open so wheel/touch scroll the list, not the page.
  useEffect(() => {
    if (!open) return
    playSound('open')
    lenis?.stop()
    return () => lenis?.start()
  }, [open, lenis])

  const run = (action: () => void) => {
    setOpen(false)
    action()
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className='fixed inset-0 z-50 bg-background/30 backdrop-blur-[2px] data-[state=open]:animate-in data-[state=open]:fade-in-0' />
        <Dialog.Content
          onCloseAutoFocus={(e) => {
            if (!returnFocus.current?.isConnected) return
            e.preventDefault()
            returnFocus.current.focus({ preventScroll: true })
          }}
          className='fixed top-[12vh] left-1/2 z-50 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 overflow-hidden rounded-[20px] bg-background/75 bg-clip-padding font-ibm shadow-[0_20px_48px_-20px_rgb(0_0_0/0.22)] dark:shadow-[0_20px_48px_-20px_rgb(0_0_0/0.6)] ring-4 ring-white/40 backdrop-blur-2xl backdrop-saturate-150 dark:bg-neutral-900/70 dark:ring-white/[0.06] outline-none focus-visible:ring-4 focus-visible:ring-white/40 focus-visible:ring-offset-0 dark:focus-visible:ring-white/[0.06] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95'
        >
          <Dialog.Title className='sr-only'>Command menu</Dialog.Title>
          <Dialog.Description className='sr-only'>Search sections, articles and actions</Dialog.Description>
          <Command loop>
            <div className='m-2 mb-0 flex items-center gap-2 rounded-xl border border-foreground/10 bg-foreground/5 px-3'>
              <SearchIcon className='size-4 shrink-0 text-muted-foreground' />
              <Command.Input
                autoFocus
                placeholder='Type a command or search…'
                className='h-9 w-full border-0 bg-transparent text-sm shadow-none outline-none ring-0 placeholder:text-muted-foreground focus:outline-none focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0'
              />
              <kbd className='hidden shrink-0 rounded border bg-background px-1.5 py-0.5 text-[11px] text-muted-foreground sm:block'>esc</kbd>
            </div>
            <Command.List data-lenis-prevent className='max-h-[60vh] overflow-y-auto overscroll-contain scroll-fade no-scrollbar p-2'>
              <Command.Empty className='px-3 py-6 text-center text-sm text-muted-foreground'>
                No results. Try “blog” or “resume”.
              </Command.Empty>

              <Command.Group heading='# sections' className='[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:text-muted-foreground/70'>
                {SECTIONS.map((s) => (
                  <Command.Item
                    key={s.id}
                    value={`section ${s.label}`}
                    onSelect={() => run(() => router.push(`/#${s.id}`))}
                    className={itemClass}
                  >
                    <HashIcon className='size-4' />
                    {s.label}
                  </Command.Item>
                ))}
              </Command.Group>

              {posts.length > 0 && (
                <Command.Group heading='# blog' className='[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:text-muted-foreground/70'>
                  {posts.map((p) => (
                    <Command.Item
                      key={p.slug}
                      value={`blog ${p.title}`}
                      onSelect={() => run(() => router.push(`/blog/${p.slug}`))}
                      className={itemClass}
                    >
                      <FileTextIcon className='size-4 shrink-0' />
                      <span className='truncate'>{p.title}</span>
                    </Command.Item>
                  ))}
                </Command.Group>
              )}

              {components.length > 0 && (
                <Command.Group heading='# components' className='[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:text-muted-foreground/70'>
                  {components.map((c) => (
                    <Command.Item
                      key={c.slug}
                      value={`component ${c.title}`}
                      onSelect={() => run(() => router.push(`/components/${c.slug}`))}
                      className={itemClass}
                    >
                      <BlocksIcon className='size-4 shrink-0' />
                      <span className='truncate'>{c.title}</span>
                    </Command.Item>
                  ))}
                </Command.Group>
              )}

              <Command.Group heading='# actions' className='[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:text-muted-foreground/70'>
                <Command.Item value='uses ai workflow tools setup claude codex' onSelect={() => run(() => router.push('/uses'))} className={itemClass}>
                  <CpuIcon className='size-4' />
                  Uses: how I work with AI
                </Command.Item>
                <Command.Item value='starters templates boilerplate next react vite clone' onSelect={() => run(() => router.push('/starters'))} className={itemClass}>
                  <BoxesIcon className='size-4' />
                  Starters: clone a project template
                </Command.Item>
                {STARTERS.map((st) => (
                  <Command.Item
                    key={st.repo}
                    value={`copy setup command starter ${st.repo} ${st.title}`}
                    onSelect={() => run(() => navigator.clipboard?.writeText(setupSteps(st, { name: 'my-app', pm: 'pnpm', method: 'degit' }).join(' && ')))}
                    className={itemClass}
                  >
                    <CopyIcon className='size-4' />
                    Copy setup: {st.title}
                    <span className='ml-auto truncate text-xs text-muted-foreground/70'>{st.repo}</span>
                  </Command.Item>
                ))}
                <Command.Item value='download resume cv pdf' onSelect={() => run(() => window.open('/TrieuTienDatCV.pdf', '_blank'))} className={itemClass}>
                  <DownloadIcon className='size-4' />
                  Download resume
                </Command.Item>
                <Command.Item value='copy email contact' onSelect={() => run(() => navigator.clipboard?.writeText(BASICS.contact.email))} className={itemClass}>
                  <CopyIcon className='size-4' />
                  Copy email
                  <span className='ml-auto truncate text-xs text-muted-foreground/70'>{BASICS.contact.email}</span>
                </Command.Item>
                <Command.Item value='toggle theme dark light mode' onSelect={() => run(() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark'))} className={itemClass}>
                  <MoonIcon className='size-4' />
                  Switch to {resolvedTheme === 'dark' ? 'light' : 'dark'} theme
                </Command.Item>
              </Command.Group>

              <Command.Group heading='# connect' className='[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:text-muted-foreground/70'>
                {Object.values(BASICS.contact.social).map((s) => (
                  <Command.Item
                    key={s.name}
                    value={`social ${s.name}`}
                    onSelect={() => run(() => window.open(s.url, '_blank', 'noopener'))}
                    className={itemClass}
                  >
                    <s.icon className='size-4' />
                    {s.name}
                    <ArrowRightIcon className='ml-auto size-3.5 -rotate-45 opacity-60' />
                  </Command.Item>
                ))}
              </Command.Group>
            </Command.List>
            <div className='flex h-10 items-center justify-between border-t border-foreground/10 bg-foreground/5 px-4 text-[11px] text-muted-foreground'>
              <span><kbd className='rounded border bg-background px-1'>↑</kbd> <kbd className='rounded border bg-background px-1'>↓</kbd> navigate</span>
              <span><kbd className='rounded border bg-background px-1'>↵</kbd> select</span>
            </div>
          </Command>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
