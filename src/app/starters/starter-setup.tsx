'use client'

import Image from 'next/image'
import { createContext, useContext, useState, useSyncExternalStore, type ReactNode } from 'react'
import { FolderInputIcon, PlayIcon, TerminalIcon } from 'lucide-react'

import { CopyButton } from '@/components/copy-button'
import { cn } from '@/lib/utils'
import { SectionLabel } from './section-label'
import {
  PACKAGE_MANAGERS,
  SETUP_METHODS,
  runScript,
  sanitizeProjectName,
  setupSteps,
  type PackageManager,
  type SetupMethod,
  type Starter,
} from '@/data/starters'

type Setup = { name: string; pm: PackageManager; setName: (v: string) => void; setPm: (v: PackageManager) => void }

const SetupContext = createContext<Setup | null>(null)
const NAME_KEY = 'starters:name'
const PM_KEY = 'starters:pm'

// The project name and package manager are chosen once, shared by every starter and remembered between visits.
// localStorage is read through useSyncExternalStore: the server renders the defaults, the client swaps in saved values.
const listeners = new Set<() => void>()
// This visit's choices live in memory first, so a failed write (blocked storage, quota) never shows a stale value.
// localStorage only carries them across visits.
const memory = new Map<string, string>()
function read (key: string): string | null {
  if (memory.has(key)) return memory.get(key) ?? null
  try { return localStorage.getItem(key) } catch { return null }
}
function subscribe (listener: () => void) {
  listeners.add(listener)
  window.addEventListener('storage', listener)
  return () => { listeners.delete(listener); window.removeEventListener('storage', listener) }
}
function save (key: string, value: string) {
  memory.set(key, value)
  try { localStorage.setItem(key, value) } catch {}
  listeners.forEach((l) => l())
}

export function SetupProvider ({ children }: { children: ReactNode }) {
  const name = useSyncExternalStore(subscribe, () => read(NAME_KEY) ?? 'my-app', () => 'my-app')
  const savedPm = useSyncExternalStore(subscribe, () => read(PM_KEY), () => null)
  const pm: PackageManager = PACKAGE_MANAGERS.includes(savedPm as PackageManager) ? savedPm as PackageManager : 'pnpm'

  const setName = (v: string) => save(NAME_KEY, v)
  const setPm = (v: PackageManager) => save(PM_KEY, v)

  return <SetupContext.Provider value={{ name, pm, setName, setPm }}>{children}</SetupContext.Provider>
}

function useSetup () {
  const ctx = useContext(SetupContext)
  if (!ctx) throw new Error('useSetup must be used inside SetupProvider')
  return ctx
}

function Segmented<T extends string> ({ label, value, options, onChange }: {
  label: string
  value: T
  options: { id: T; label: string; icon?: ReactNode }[]
  onChange: (v: T) => void
}) {
  return (
    <div role='radiogroup' aria-label={label} className='flex w-fit border'>
      {options.map((o) => (
        <button
          key={o.id}
          type='button'
          role='radio'
          aria-checked={value === o.id}
          onClick={() => onChange(o.id)}
          className={cn(
            'inline-flex items-center gap-1.5 border-r px-2.5 py-1 text-xs last:border-r-0 transition-colors',
            value === o.id
              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
              : 'text-muted-foreground hover:bg-muted hover:text-foreground'
          )}
        >
          {o.icon}{o.label}
        </button>
      ))}
    </div>
  )
}

function PmLogo ({ pm }: { pm: PackageManager }) {
  const img = (src: string, className = '') => <Image src={`/icons/skills/${src}`} alt='' width={14} height={14} className={`size-3.5 ${className}`} />
  return pm === 'bun' ? <>{img('bun.svg', 'dark:hidden')}{img('bun-dark.svg', 'hidden dark:block')}</> : img(`${pm}.svg`)
}

// Light syntax colours: the program, its flags and the && joins.
function Command ({ line }: { line: string }) {
  return (
    <>
      {line.split(' && ').map((part, pi) => {
        const [prog, ...args] = part.split(' ')
        return (
          <span key={pi}>
            {pi > 0 && <span className='text-muted-foreground'>{' && '}</span>}
            <span className='text-emerald-600 dark:text-emerald-400'>{prog}</span>
            {args.map((a, ai) => (
              <span key={ai} className={a.startsWith('-') ? 'text-amber-600 dark:text-amber-400' : a.includes('/') || a.includes('.') ? 'text-sky-700 dark:text-sky-300' : undefined}>
                {' '}{a}
              </span>
            ))}
          </span>
        )
      })}
    </>
  )
}

export function SetupControls () {
  const { name, pm, setName, setPm } = useSetup()
  return (
    <div className='flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between'>
      <label className='flex min-w-0 items-center gap-2 text-sm'>
        <FolderInputIcon className='size-4 shrink-0 text-amber-500' />
        <span className='shrink-0 text-muted-foreground'><span className='text-emerald-600 dark:text-emerald-400'>$</span> project</span>
        <input
          value={name}
          onChange={(e) => setName(sanitizeProjectName(e.target.value))}
          placeholder='my-app'
          spellCheck={false}
          autoComplete='off'
          aria-label='Project folder name'
          className='w-full min-w-0 border-b border-dashed bg-transparent px-1 py-0.5 outline-none focus:border-foreground sm:w-48'
        />
      </label>
      <Segmented label='Package manager' value={pm} onChange={setPm} options={PACKAGE_MANAGERS.map((p) => ({ id: p, label: p, icon: <PmLogo pm={p} /> }))} />
    </div>
  )
}

export function StarterGetIt ({ starter }: { starter: Pick<Starter, 'repo' | 'envFile' | 'port' | 'scripts'> }) {
  const { name, pm } = useSetup()
  const [method, setMethod] = useState<SetupMethod>('degit')
  const steps = setupSteps(starter, { name, pm, method })
  const oneLiner = steps.join(' && ')
  const note = SETUP_METHODS.find((m) => m.id === method)?.note

  return (
    <>
      <div className='border-b'>
        <SectionLabel icon={TerminalIcon} tone='emerald' aside={<Segmented label='Setup method' value={method} onChange={setMethod} options={SETUP_METHODS} />}>
          get it
        </SectionLabel>
        <div className='relative'>
          <pre className='overflow-x-auto px-4 py-3 pr-12 text-xs leading-6'>
            {/* One && chain even when copied by hand: if a step fails, nothing after it runs in the wrong folder. */}
            {steps.map((s, i) => (
              <div key={s} className={i > 0 ? 'pl-4' : undefined}>
                {i === 0 && <span aria-hidden='true' className='select-none text-muted-foreground'>$ </span>}
                <Command line={s} />{i < steps.length - 1 && <span className='text-muted-foreground'>{' && \\'}</span>}
              </div>
            ))}
          </pre>
          <CopyButton value={oneLiner} className='absolute right-3 top-3' />
        </div>
        <p className='border-t border-dashed px-4 py-1.5 text-[11px] text-muted-foreground'>
          {note} Copy pastes every step as one line. Then open <span className='text-emerald-700 dark:text-emerald-300'>http://localhost:{starter.port}</span>.
        </p>
      </div>

      <div className='border-b'>
        <SectionLabel icon={PlayIcon} tone='sky'>scripts</SectionLabel>
        <ul className='divide-y divide-dashed'>
          {starter.scripts.map((s) => {
            const cmd = runScript(pm, s.name)
            return (
              <li key={s.name} className='flex items-center gap-3 px-4 py-1.5'>
                <code className='w-36 shrink-0 text-xs text-sky-700 dark:text-sky-300 sm:w-44'>{cmd}</code>
                <span className='min-w-0 flex-1 truncate text-xs text-muted-foreground'>{s.note}</span>
                <CopyButton value={cmd} className='shrink-0' />
              </li>
            )
          })}
        </ul>
      </div>
    </>
  )
}
