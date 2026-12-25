'use client'

import React from 'react'
import { Button, buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { ModeToggle } from '@/components/mode-toggle'
import { DATA } from '@/data/resume'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ArrowRightIcon, DownloadIcon, SearchIcon } from 'lucide-react'
import { MenuToggleIcon } from './ui/menu-toggle-icon'
import { useLenis } from 'lenis/react'
import { openCommandMenu } from './command-menu-events'
import { GitHubStars } from './github-stars'
import { frameWidth } from '@/lib/frame'
import { sectionHref } from '@/lib/nav'

const MENU_SECTIONS = [
  { id: 'about', label: 'about' },
  { id: 'skills', label: 'skills' },
  { id: 'work', label: 'experience' },
  { id: 'awards', label: 'awards' },
  { id: 'blog', label: 'articles' },
]

export function Header ({ stars }: { stars: number | null }) {
  const [open, setOpen] = React.useState(false)
  const pathname = usePathname()
  const lenis = useLenis()
  React.useEffect(() => {
    // Lock the page (and its smooth scroll) behind the open menu.
    if (open) {
      document.body.style.overflow = 'hidden'
      lenis?.stop()
    } else {
      document.body.style.overflow = ''
      lenis?.start()
    }

    return () => {
      document.body.style.overflow = ''
      lenis?.start()
    }
  }, [open, lenis])

  React.useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header
      className={cn(
        'sticky top-2 z-40 mx-auto mt-2 w-full',
        frameWidth(pathname),
        open && 'max-md:bg-background'
      )}
    >
      {/* The glass is a layer of its own: it grows over a second row without moving the page, and a backdrop-filter on
          the header itself would trap the open menu (a fixed child) inside the bar. */}
      {!open && <div aria-hidden='true' className='header-glass glass-bar absolute inset-x-0 top-0 h-14' />}
      <nav className='relative flex h-14 w-full items-center justify-between px-3'>
        {/* Logo or Brand - Desktop */}
        <div className='hidden md:flex items-center gap-4'>
          <Link
            key='home'
            data-no-snap=''
            href='/'
            className={cn(
              buttonVariants({ variant: 'ghost', size: 'icon' }),
              'size-10 dark:hover:bg-transparent  hover:bg-transparent'
            )}
          >
            <span className='hero-fade inline-block text-4xl font-extrabold tracking-normal sm:text-4xl font-doto ml-8'>TTD</span>

          </Link>
        </div>

        {/* Right Side - Desktop */}
        <div className='hidden md:flex items-center gap-2'>
          <div className='flex items-center gap-1 pr-1'>
            {DATA.navbar.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={pathname.startsWith(item.href) ? 'page' : undefined}
                className={cn('flex h-8 items-center rounded-full px-3 text-sm font-medium text-foreground/70 transition-colors hover:text-foreground aria-[current=page]:text-foreground', pathname.startsWith(item.href) && 'glass-pill')}
              >
                {item.label.toLowerCase()}
              </Link>
            ))}
          </div>
          <button
            type='button'
            onClick={openCommandMenu}
            aria-label='Open command menu'
            data-command-menu-trigger
            className='glass-pill flex h-8 items-center gap-2 rounded-full px-3 text-xs text-foreground/70 transition-colors hover:text-foreground'
          >
            <SearchIcon className='size-3.5' />
            <kbd className='font-ibm'>⌘K</kbd>
          </button>
          <GitHubStars stars={stars} />
          <ModeToggle />
        </div>

        {/* Mobile Menu Button */}
        <Link
          key='home'
          data-no-snap=''
          href='/'
          className={cn(
            buttonVariants({ variant: 'ghost', size: 'icon' }),
            'size-10 hover:bg-transparent md:hidden'
          )}
        >
          <span className='hero-fade inline-block text-3xl font-extrabold tracking-normal sm:text-4xl font-doto ml-8'>TTD</span>

        </Link>
        <div className='flex items-center gap-2 justify-center md:hidden'>
          <GitHubStars stars={stars} />
          <ModeToggle />

          <Button
            size='icon'
            variant='outline'
            onClick={() => setOpen(!open)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls='mobile-menu'
          >
            <MenuToggleIcon open={open} className='size-5' duration={300} />
          </Button>
        </div>
      </nav>

      {/* Second row: the page's sections (section-bar.tsx). */}
      <div id='header-row' className={cn('absolute inset-x-0 top-12', open && 'hidden')} />

      {/* Mobile Menu */}
      {open && (
        <div
          id='mobile-menu'
          data-lenis-prevent
          className='fixed inset-x-0 top-16 bottom-0 z-50 overflow-y-auto overscroll-contain no-scrollbar bg-background/80 px-4 backdrop-blur-2xl md:hidden'
        >
          <div className='mx-auto flex min-h-full max-w-3xl flex-col font-ibm'>
            <button
              type='button'
              onClick={() => { setOpen(false); openCommandMenu() }}
              data-command-menu-trigger
              className='menu-row my-4 flex items-center gap-2 rounded-xl bg-foreground/5 px-4 py-3 text-sm text-muted-foreground'
              style={{ '--i': 0 } as React.CSSProperties}
            >
              <SearchIcon className='size-4' />
              Search the site…
              <kbd className='ml-auto rounded-md border px-1.5 text-[11px] pointer-coarse:hidden'>⌘K</kbd>
            </button>

            <p className='px-4 pb-1 text-xs text-muted-foreground'># navigate</p>
            <ul className='overflow-hidden rounded-2xl bg-foreground/5'>
              {MENU_SECTIONS.map((item, i) => (
                <li key={item.id} className='menu-row border-b border-foreground/10 last:border-b-0' style={{ '--i': i + 1 } as React.CSSProperties}>
                  <Link
                    href={sectionHref(item.id)}
                    onClick={() => setOpen(false)}
                    className='group flex min-h-12 items-center gap-4 px-4 text-base active:bg-muted'
                  >
                    <span className='tabular-nums text-xs text-muted-foreground'>{String(i + 1).padStart(2, '0')}</span>
                    <span className='font-doto text-xl font-extrabold'>{item.label}</span>
                    <ArrowRightIcon className='ml-auto size-4 text-muted-foreground transition-transform group-active:translate-x-1' />
                  </Link>
                </li>
              ))}
            </ul>

            <p className='px-4 pt-5 pb-1 text-xs text-muted-foreground'># actions</p>
            <div className='grid grid-cols-3 gap-2'>
              {DATA.navbar.map((item, i) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className='menu-row flex min-h-14 items-center gap-2 rounded-2xl bg-foreground/5 px-3 text-sm active:bg-muted'
                  style={{ '--i': MENU_SECTIONS.length + 1 + i } as React.CSSProperties}
                >
                  <item.icon className='size-4' />
                  {item.label}
                </Link>
              ))}
              <Link
                href='/TrieuTienDatCV.pdf'
                target='_blank'
                rel='noopener noreferrer'
                download
                // Fill the row: with 4 pages + Resume in 3 columns the last row had an empty grey cell.
                className={cn(
                  'menu-row flex min-h-14 items-center gap-2 rounded-2xl bg-foreground/5 px-3 text-sm active:bg-muted',
                  { 'col-span-2': (DATA.navbar.length + 1) % 3 === 2, 'col-span-3': (DATA.navbar.length + 1) % 3 === 1 }
                )}
                style={{ '--i': MENU_SECTIONS.length + 2 } as React.CSSProperties}
              >
                <DownloadIcon className='size-4' />
                Resume
              </Link>
            </div>

            <p className='px-4 pt-5 pb-1 text-xs text-muted-foreground'># connect</p>
            <div className='grid grid-cols-4 gap-2'>
              {Object.entries(DATA.contact.social)
                .filter(([, social]) => social.navbar)
                .map(([name, social], i) => (
                  <Link
                    key={name}
                    href={social.url}
                    target='_blank'
                    rel='noopener noreferrer'
                    className='menu-row flex min-h-16 flex-col items-center justify-center gap-1.5 rounded-2xl bg-foreground/5 text-[11px] text-muted-foreground active:bg-muted'
                    style={{ '--i': MENU_SECTIONS.length + 3 + i } as React.CSSProperties}
                  >
                    {social.icon && <social.icon className='size-5 text-foreground' />}
                    {name}
                  </Link>
                ))}
            </div>

            <div className='mt-auto flex items-center justify-between px-4 py-3'>
              <span className='text-sm'>
                <span className='text-muted-foreground'>~/</span>tiendat.work
                <span className='ml-0.5 inline-block h-4 w-2 translate-y-0.5 bg-foreground motion-safe:animate-pulse' />
              </span>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
