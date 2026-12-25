'use client'

import {
  BadgeCheckIcon, BotIcon, BugIcon, CameraIcon, CheckIcon, FlaskConicalIcon, GitBranchIcon, GitMergeIcon, GlobeIcon, LightbulbIcon,
  ListChecksIcon, type LucideIcon, MessageSquareTextIcon, NetworkIcon, PlayIcon, RotateCcwIcon, ScanSearchIcon, SplitIcon, XIcon
} from 'lucide-react'
import { useEffect, useState } from 'react'

import { PauseOffscreen } from '@/components/magicui/pause-offscreen'
import { DiagramDefs } from '@/components/projects/diagram/parts'
import '@/components/projects/diagram/diagram.css'
import { cn } from '@/lib/utils'

// Interactive workflow diagrams for /uses. Collapsed by default so the page stays short;
// "View workflow" draws the chosen diagram step by step, then the edges start flowing.
// Drawn in the material of the project diagrams (diagram.css): raised cards, green for what moves, amber for what goes back.

const W = 520
const X = 104 // left edge of the main column (room on the left for the way back)
const NODE_W = 280
const CX = X + NODE_W / 2
const BOX_H = 56
const DIAMOND_H = 108
const DIAMOND_W = 172
const GAP = 40
const STEP_MS = 240
const LOOP_X = 50

type Mark = LucideIcon | 'claude' | 'codex'
type Step = { kind?: 'box' | 'decision'; title: string; sub: string; mark?: Mark; done?: boolean }

type FlowSpec = {
  steps: Step[]
  loop?: { from: number; to: number; label: string[] }
  side?: { at: number; title: string; lines: [string, string]; mark: LucideIcon }
  noLabelAfterDecision?: string
}

const delay = (ms: number, doneMs?: number) =>
  ({ '--d': `${ms}ms`, ...(doneMs !== undefined && { '--done': `${doneMs}ms` }) }) as React.CSSProperties

/** A path through the points, its corners rounded by `r`. */
function rounded (points: [number, number][], r: number, closed = false) {
  const n = points.length
  const toward = ([x, y]: [number, number], [tx, ty]: [number, number]) => {
    const far = Math.hypot(tx - x, ty - y)
    const step = Math.min(r, far / 2) / (far || 1)
    return `${(x + (tx - x) * step).toFixed(1)} ${(y + (ty - y) * step).toFixed(1)}`
  }
  const corner = (i: number) => {
    const [before, at, after] = [points[(i + n - 1) % n], points[i], points[(i + 1) % n]]
    return `${toward(at, before)} Q ${at[0]} ${at[1]} ${toward(at, after)}`
  }
  if (closed) return `M ${points.map((_, i) => corner(i)).join(' L ')} Z`
  return `M ${points[0].join(' ')} ${points.slice(1, -1).map((_, i) => `L ${corner(i + 1)}`).join(' ')} L ${points[n - 1].join(' ')}`
}

function layout (steps: Step[]) {
  let y = 16
  return steps.map((s) => {
    const h = s.kind === 'decision' ? DIAMOND_H : BOX_H
    const out = { y, h }
    y += h + GAP
    return out
  })
}

/** The rounded square with an icon or a logo at the start of a card. */
function Chip ({ x, y, size = 32, mark, done }: { x: number; y: number; size?: number; mark: Mark; done?: boolean }) {
  const pad = size * 0.25
  const at = { x: x + pad, y: y + pad, width: size - pad * 2, height: size - pad * 2 }
  const Icon = mark
  return (
    <g>
      <rect x={x} y={y} width={size} height={size} className={done ? 'dg-solid dg-r-10' : 'dg-well dg-r-10'} />
      {typeof Icon === 'string'
        ? <Logo name={Icon} {...at} />
        : <Icon {...at} strokeWidth={2} style={{ color: done ? 'var(--dg-on)' : undefined }} />}
    </g>
  )
}

function Logo ({ name, ...at }: { name: 'claude' | 'codex'; x: number; y: number; width: number; height: number }) {
  if (name === 'claude') return <image href='/icons/skills/claude.svg' {...at} />
  return (
    <>
      <image href='/icons/skills/openai.svg' {...at} className='dark:hidden' />
      <image href='/icons/skills/openai-dark.svg' {...at} className='hidden dark:inline' />
    </>
  )
}

function Card ({ x, y, w, title, sub, mark, done, ms }: { x: number; y: number; w: number; title: string; sub: string; mark: Mark; done?: boolean; ms: number }) {
  const small = w < 200
  const text = x + (small ? 46 : 56)
  return (
    <g className='wf-node' style={delay(ms)}>
      <rect x={x} y={y} width={w} height={BOX_H} className='dg-fill dg-win' />
      <Chip x={x + (small ? 10 : 12)} y={y + (small ? 14 : 12)} size={small ? 28 : 32} mark={mark} done={done} />
      <text x={text} y={y + 20} style={{ fontSize: 12, fontWeight: 600 }}>{title}</text>
      <text x={text} y={y + 37} className='dg-dim' style={{ fontSize: 10.5 }}>{sub}</text>
    </g>
  )
}

/** A label that sits on a line, one row per string. */
function Tag ({ x, y, lines, ms, back }: { x: number; y: number; lines: string[]; ms: number; back?: boolean }) {
  const w = Math.max(...lines.map((line) => line.length)) * 6 + 18
  const h = lines.length * 13 + 9
  return (
    <g className='wf-node' style={delay(ms)}>
      {/* Solid underneath, so the line does not run through the words. */}
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} className='dg-fill dg-r-11' />
      {lines.map((line, i) => (
        <text key={line} x={x} y={y + (i - (lines.length - 1) / 2) * 13} textAnchor='middle' style={{ fontSize: 10, fill: back ? 'var(--dg-wait)' : undefined }}>{line}</text>
      ))}
    </g>
  )
}

function Edge ({ d, ms, drawnAt, back }: { d: string; ms: number; drawnAt: number; back?: boolean }) {
  const stroke = back ? 'var(--dg-wait)' : undefined
  return (
    <g>
      <path d={d} pathLength={1} className='wf-edge dg-line' style={{ ...delay(ms, drawnAt), stroke }} />
      <path d={d} className={cn('wf-flow dg-line', back && 'wf-flow-fast')} style={{ ...delay(drawnAt), stroke }} />
    </g>
  )
}

/** The head of an arrow that ends at x, y: it points right, or left with `left`. */
function Head ({ x, y, ms, left }: { x: number; y: number; ms: number; left?: boolean }) {
  const back = left ? 6 : -6
  return <path d={`M ${x + back} ${y - 4.5} L ${x} ${y} L ${x + back} ${y + 4.5}`} className='wf-node dg-line' style={{ ...delay(ms), stroke: 'var(--dg-wait)', strokeWidth: 1.6 }} />
}

function VerticalFlow ({ spec, title, desc }: { spec: FlowSpec; title: string; desc: string }) {
  const pos = layout(spec.steps)
  const last = spec.steps.length - 1
  const height = pos[last].y + pos[last].h + 24
  const drawnAt = last * STEP_MS + 400

  const mainPath = `M ${CX} ${pos[0].y + pos[0].h} V ${pos[last].y}`
  const loop = spec.loop && (() => {
    const { from, to, label } = spec.loop
    const start = spec.steps[from].kind === 'decision' ? CX - DIAMOND_W / 2 : X
    const a = pos[from].y + pos[from].h / 2
    const b = pos[to].y + pos[to].h / 2
    return { d: rounded([[start, a], [LOOP_X, a], [LOOP_X, b], [X - 3, b]], 14), end: b, middle: (a + b) / 2, label }
  })()
  const decision = spec.steps.findIndex((s) => s.kind === 'decision')

  return (
    <svg viewBox={`0 0 ${W} ${height}`} className='dg mx-auto max-w-xl' role='img' aria-label={title}>
      <desc>{desc}</desc>

      {/* Edges between consecutive steps: drawn in, then they start flowing. */}
      {spec.steps.slice(0, -1).map((s, i) => (
        <Edge key={s.title} d={`M ${CX} ${pos[i].y + pos[i].h} V ${pos[i + 1].y}`} ms={i * STEP_MS + 160} drawnAt={drawnAt} />
      ))}
      {loop && <Edge d={loop.d} ms={drawnAt - 200} drawnAt={drawnAt} back />}
      {loop && <Head x={X - 3} y={loop.end} ms={drawnAt} />}

      {/* Under the nodes, so a dot hides behind each card it passes. */}
      <Packets paths={[mainPath, loop?.d].filter(Boolean) as string[]} startMs={drawnAt} />

      {loop && <Tag x={LOOP_X} y={loop.middle} lines={loop.label} ms={drawnAt - 200} back />}
      {spec.noLabelAfterDecision && <Tag x={CX} y={pos[decision + 1].y - GAP / 2} lines={[spec.noLabelAfterDecision]} ms={(decision + 1) * STEP_MS} />}

      {spec.steps.map((s, i) => {
        const { y, h } = pos[i]
        if (s.kind !== 'decision') return <Card key={s.title} x={X} y={y} w={NODE_W} title={s.title} sub={s.sub} mark={s.mark ?? CheckIcon} done={s.done} ms={i * STEP_MS} />
        const middle = y + h / 2
        return (
          <g key={s.title} className='wf-node' style={delay(i * STEP_MS)}>
            <path d={rounded([[CX, y], [CX + DIAMOND_W / 2, middle], [CX, y + h], [CX - DIAMOND_W / 2, middle]], 12, true)} className='dg-fill dg-win' />
            <text x={CX} y={middle - 8} textAnchor='middle' style={{ fontSize: 13, fontWeight: 600 }}>{s.title}</text>
            <text x={CX} y={middle + 10} textAnchor='middle' className='dg-dim' style={{ fontSize: 10 }}>{s.sub}</text>
          </g>
        )
      })}

      {spec.side && (() => {
        const { at, title: name, lines, mark: Icon } = spec.side
        const { y, h } = pos[at]
        const x = X + NODE_W + 16
        return (
          <g className='wf-node' style={delay(at * STEP_MS + 120)}>
            <path d={`M ${X + NODE_W} ${y + h / 2} H ${x}`} className='dg-dash' fill='none' />
            <rect x={x} y={y - 6} width={W - x - 4} height={h + 12} className='dg-fill dg-r-win' />
            <Icon x={x + 11} y={y + 6} width={12} height={12} strokeWidth={2} />
            <text x={x + 28} y={y + 12.5} style={{ fontWeight: 600 }}>{name}</text>
            {lines.map((line, i) => <text key={line} x={x + 11} y={y + 31 + i * 13} className='dg-dim' style={{ fontSize: 9.5 }}>{line}</text>)}
          </g>
        )
      })()}
    </svg>
  )
}

// Moving dots appear only once the diagram has finished drawing.
function Packets ({ paths, startMs }: { paths: string[]; startMs: number }) {
  const [on, setOn] = useState(false)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = window.setTimeout(() => setOn(true), startMs)
    return () => window.clearTimeout(id)
  }, [startMs])
  if (!on) return null
  return (
    <g>
      {paths.map((d, i) => (
        <g key={d} style={{ color: i === 0 ? 'var(--dg-accent)' : 'var(--dg-wait)' }}>
          <circle r={7} fill='currentColor' opacity={0.22} />
          <circle r={3} fill='currentColor' />
          <animateMotion dur={i === 0 ? '6s' : '3s'} repeatCount='indefinite' path={d} />
        </g>
      ))}
    </g>
  )
}

// Orca: one coordinator fans a task DAG out to workers in their own worktrees.
function OrcaFlow () {
  const workers = [
    { title: 'Claude', sub: 'worktree A', mark: 'claude' },
    { title: 'Codex', sub: 'worktree B', mark: 'codex' },
    { title: 'Claude', sub: 'worktree C', mark: 'claude' },
  ] as const
  const WW = 146
  const wx = (i: number) => CX - WW * 1.5 - 12 + i * (WW + 12)
  const top = 16
  const dagY = top + BOX_H + GAP
  const wy = dagY + BOX_H + 60
  const gateY = wy + BOX_H + 60
  const doneY = gateY + BOX_H + GAP
  const height = doneY + BOX_H + 24
  const drawnAt = 1900
  const middle = (i: number) => wx(i) + WW / 2
  const branch = (from: number, to: number, x: number, end: number, y: number) =>
    from === x ? `M ${x} ${y} V ${end}` : rounded([[from, y], [from, to], [x, to], [x, end]], 12)
  const fanOut = workers.map((_, i) => branch(CX, dagY + BOX_H + 30, middle(i), wy, dagY + BOX_H))
  const fanIn = workers.map((_, i) => branch(middle(i), wy + BOX_H + 30, CX, gateY, wy + BOX_H))
  const askX = wx(2) + WW - 16
  const ask = rounded([[askX, wy], [askX, top + BOX_H / 2], [X + NODE_W + 3, top + BOX_H / 2]], 14)
  const down = `M ${CX} ${top + BOX_H} V ${dagY}`
  const ship = `M ${CX} ${gateY + BOX_H} V ${doneY}`

  return (
    <svg viewBox={`0 0 ${W} ${height}`} className='dg mx-auto max-w-xl' role='img' aria-label='Orca multi-agent orchestration'>
      <desc>
        A coordinator splits work into a task DAG and dispatches it to Claude Code and Codex workers, each in its own git
        worktree. Workers reply through threaded messages, report worker_done or escalate, results pass a decision gate,
        and the merge updates the Linear ticket.
      </desc>
      <Edge d={down} ms={160} drawnAt={drawnAt} />
      {fanOut.map((d, i) => <Edge key={d} d={d} ms={420 + i * 80} drawnAt={drawnAt} />)}
      {fanIn.map((d, i) => <Edge key={d} d={d} ms={1100 + i * 80} drawnAt={drawnAt} />)}
      <Edge d={ship} ms={1500} drawnAt={drawnAt} />
      {/* ask / reply and escalations travel back up to the coordinator */}
      <Edge d={ask} ms={1500} drawnAt={drawnAt} back />
      <Head x={X + NODE_W + 3} y={top + BOX_H / 2} ms={drawnAt} left />
      <Packets paths={[`${down} V ${dagY + BOX_H} ${fanOut[1].replace(/^M \S+ \S+/, '')} V ${wy + BOX_H} V ${doneY}`, ask]} startMs={drawnAt} />

      <Card x={X} y={top} w={NODE_W} title='coordinator' sub='me + Claude Code, supervising' mark={NetworkIcon} ms={0} />
      <Card x={X} y={dagY} w={NODE_W} title='task DAG' sub='split work · set dependencies' mark={SplitIcon} ms={260} />
      {workers.map((w, i) => <Card key={w.sub} x={wx(i)} y={wy} w={WW} {...w} ms={640 + i * 80} />)}
      <Card x={X} y={gateY} w={NODE_W} title='decision gate' sub='worker_done · review results' mark={ScanSearchIcon} ms={1300} />
      <Card x={X} y={doneY} w={NODE_W} title='merge' sub='PR + Linear ticket updated' mark={CheckIcon} done ms={1560} />
      <Tag x={askX} y={dagY + BOX_H / 2} lines={['ask', 'reply', 'escalate']} ms={1500} back />
    </svg>
  )
}

const REVIEW: FlowSpec = {
  steps: [
    { title: 'prompt', sub: 'I describe the task', mark: MessageSquareTextIcon },
    { title: 'UserPromptSubmit hook', sub: 'snapshot git tree = review base', mark: CameraIcon },
    { title: 'Claude Code', sub: 'superpowers: plan → build', mark: 'claude' },
    { title: 'verify', sub: 'Playwright · ESLint · tests', mark: FlaskConicalIcon },
    { title: 'Stop hook → Codex', sub: 'read-only review of the diff', mark: 'codex' },
    { kind: 'decision', title: 'P0 / P1?', sub: 'high confidence' },
    { title: 'done', sub: 'I review, commit and ship', mark: CheckIcon, done: true },
  ],
  loop: { from: 5, to: 2, label: ['block', 'fix or', 'CODEX-REJECT'] },
  side: { at: 3, title: '/qa', lines: ['Codex QA in', 'headless browser'], mark: GlobeIcon },
  noLabelAfterDecision: 'no',
}

const SUPERPOWERS: FlowSpec = {
  steps: [
    { title: 'brainstorming', sub: 'questions → approved design', mark: LightbulbIcon },
    { title: 'using-git-worktrees', sub: 'isolated branch for the work', mark: GitBranchIcon },
    { title: 'writing-plans', sub: 'small tasks with exact steps', mark: ListChecksIcon },
    { title: 'subagent-driven-dev', sub: 'fresh subagent per task', mark: BotIcon },
    { title: 'test-driven-development', sub: 'red → green → refactor', mark: FlaskConicalIcon },
    { title: 'requesting-code-review', sub: 'review after each task', mark: ScanSearchIcon },
    { title: 'verification-before-completion', sub: 'run checks, show evidence', mark: BadgeCheckIcon },
    { title: 'finishing-a-dev-branch', sub: 'merge · PR · keep · discard', mark: GitMergeIcon, done: true },
  ],
  loop: { from: 5, to: 3, label: ['issues', '→ fix'] },
  side: { at: 4, title: 'debugging', lines: ['systematic: root', 'cause before fix'], mark: BugIcon },
}

const TABS = [
  { id: 'review', label: 'review loop', summary: 'Claude Code writes, a Stop hook asks Codex to review the diff, and only high-confidence bugs send the work back.' },
  { id: 'superpowers', label: 'superpowers', summary: 'Every feature goes brainstorm → plan → subagents with TDD → review → verified before it is called done.' },
  { id: 'orca', label: 'orca', summary: 'A coordinator splits work into a task DAG and runs Claude and Codex workers in parallel worktrees.' },
] as const

type TabId = (typeof TABS)[number]['id']

export function WorkflowExplorer () {
  const [tab, setTab] = useState<TabId>('review')
  const [open, setOpen] = useState(false)
  const [run, setRun] = useState(0)
  const active = TABS.find((t) => t.id === tab)!

  const play = (next?: TabId) => {
    if (next) setTab(next)
    setOpen(true)
    setRun((r) => r + 1)
  }

  // Links like /uses#workflow-orca (from the home page) open that diagram straight away.
  useEffect(() => {
    const id = window.location.hash.match(/^#workflow-(\w+)$/)?.[1]
    const target = TABS.find((t) => t.id === id)
    if (!target) return
    // eslint-disable-next-line react-hooks/set-state-in-effect
    play(target.id)
    document.getElementById('workflow')?.scrollIntoView()
  }, [])

  return (
    <div>
      <div role='tablist' aria-label='Workflow diagrams' className='segmented mx-4 mt-4 flex text-xs'>
        {TABS.map((t) => (
          <button
            key={t.id}
            role='tab'
            type='button'
            aria-selected={tab === t.id}
            onClick={() => (open ? play(t.id) : setTab(t.id))}
            className={cn(
              'min-h-8 flex-1 px-2 transition-colors',
              tab === t.id ? 'text-foreground' : 'text-foreground/70 hover:text-foreground'
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className='flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between'>
        <p className='text-sm text-muted-foreground'>{active.summary}</p>
        <div className='flex shrink-0 gap-2'>
          {!open
            ? (
              <button type='button' onClick={() => play()} className='flex min-h-9 items-center gap-2 rounded-full border bg-foreground px-3 text-xs text-background transition-opacity hover:opacity-90'>
                <PlayIcon className='size-3.5' /> View workflow
              </button>
              )
            : (
              <>
                <button type='button' onClick={() => play()} className='flex min-h-9 items-center gap-2 rounded-full glass-pill px-4 text-xs text-foreground/80 transition-colors hover:text-foreground'>
                  <RotateCcwIcon className='size-3.5' /> Replay
                </button>
                <button type='button' onClick={() => setOpen(false)} aria-label='Hide workflow' className='flex min-h-9 items-center gap-2 rounded-full glass-pill px-4 text-xs text-foreground/80 transition-colors hover:text-foreground'>
                  <XIcon className='size-3.5' /> Hide
                </button>
              </>
              )}
        </div>
      </div>

      {open && (
        // Phones scroll the diagram sideways instead of shrinking its text.
        <PauseOffscreen key={`${tab}-${run}`} data-lenis-prevent-wheel className='overflow-x-auto scroll-fade-x no-scrollbar mx-4 mb-4 rounded-2xl bg-foreground/[0.03] bg-[radial-gradient(hsl(var(--foreground)/0.09)_1px,transparent_1px)] bg-size-[16px_16px] p-4 shadow-[inset_0_1px_3px_rgb(0_0_0/0.1)]'>
          <DiagramDefs />
          <div className='min-w-[480px]'>
            {tab === 'review' && <VerticalFlow spec={REVIEW} title='Claude Code and Codex review loop' desc='A prompt is snapshotted, Claude Code plans and builds with superpowers, the change is verified, then Codex reviews the diff; high-confidence P0 or P1 findings go back to Claude to fix or reject.' />}
            {tab === 'superpowers' && <VerticalFlow spec={SUPERPOWERS} title='Superpowers development workflow' desc='Brainstorm a design, isolate the work in a git worktree, write a plan, run a fresh subagent per task with test-driven development and a review after each task, verify, then finish the branch.' />}
            {tab === 'orca' && <OrcaFlow />}
          </div>
        </PauseOffscreen>
      )}
    </div>
  )
}
