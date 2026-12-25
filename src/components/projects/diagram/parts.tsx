import { type CSSProperties, type ReactNode, useId } from 'react'

import { seg, travel } from '@/components/projects/diagram/anim'

type Beat = readonly [number, number]
interface Layer { label: string, tech: string, lit: readonly Beat[] }

const CH = 6.6 // advance of one 11px mono character
const STRIP_H = 50
const PAD = 5

const sum = (from: number, steps: string[]) => `calc(${[`${from}px`, ...steps].join(' + ')})`

// The thumb of the stack strip. The edge in front leaves first and the edge behind catches up, so it stretches on the
// way to the next cell (the home panel's nav does the same). It is quick: scrolling rarely stops with it between two.
function thumbStyle (stops: { x: number, a: number, b: number }[], w: number) {
  const run = [...stops].sort((p, q) => p.a - q.a)
  const left: string[] = []
  const right: string[] = []
  for (let i = 1; i < run.length; i++) {
    const dx = run[i]!.x - run[i - 1]!.x
    const start = (run[i - 1]!.b + run[i]!.a) / 2 - 0.013
    const lag = 0.01 * w / Math.abs(dx) // less over a long way, so it never covers half the strip
    const lead = `${seg(start, start + 0.016)} * ${dx}px`
    const trail = `${seg(start + lag, start + 0.016 + lag)} * ${dx}px`
    left.push(dx > 0 ? trail : lead)
    right.push(dx > 0 ? lead : trail)
  }
  const first = run[0]!
  const x = sum(first.x, left)
  // `x` and `width` are CSS geometry properties, which React's CSSProperties does not list for SVG.
  return { x, width: `calc(${sum(first.x + w, right)} - ${x})` } as CSSProperties
}

// The project's stack as the site's header bar: a glass capsule, and the header's pill moving to the layer the scene is
// touching. Labels are dim, as unselected header links are; a bright copy shows only through the pill.
export function StackStrip ({ layers, x = 24, y, w = 592 }: { layers: readonly Layer[], x?: number, y: number, w?: number }) {
  const cell = (w - PAD * 2) / layers.length
  const cellX = (i: number) => x + PAD + i * cell
  const id = useId()
  const top = y + (60 - STRIP_H) / 2 // the scenes leave 60 for it
  const pill = {
    y: top + PAD,
    height: STRIP_H - PAD * 2,
    style: thumbStyle(layers.flatMap(({ lit }, i) => lit.map(([a, b]) => ({ x: cellX(i), a, b }))), cell),
  }
  const labels = (className: string) => layers.map(({ label, tech }, i) => (
    <g key={label} className={className}>
      <text x={cellX(i) + cell / 2} y={top + 17} textAnchor='middle' className='dg-dim dg-small'>{label}</text>
      <text x={cellX(i) + cell / 2} y={top + 33} textAnchor='middle' style={{ fontSize: Math.min(11, (cell - 14) / (tech.length * 0.6)) }}>{tech}</text>
    </g>
  ))
  return (
    <g>
      <rect x={x} y={top} width={w} height={STRIP_H} className='dg-bar' />
      <rect {...pill} className='dg-thumb' />
      <clipPath id={id}><rect {...pill} /></clipPath>
      <g aria-hidden='true'>{labels('dg-off')}</g>
      <g clipPath={`url(#${id})`}>{labels('dg-lit')}</g>
    </g>
  )
}

// The command bar under the strip: `cmd` is typed between `from` and `to`; children sit in it on the right.
export function Prompt ({ id, cmd, x = 24, y, w = 592, from, to, children }: { id: string, cmd: string, x?: number, y: number, w?: number, from: number, to: number, children?: ReactNode }) {
  const width = cmd.length * CH
  const mid = y + 17
  return (
    <g>
      <rect x={x} y={y} width={w} height={34} className='dg-bar dg-r-17' />
      <clipPath id={id}>
        <rect x={x + 14} y={y} width={width} height={34} style={{ width: `calc(${seg(from, to)} * ${width}px)` }} />
      </clipPath>
      {/* the whole command waits as a placeholder, like a search field */}
      <text x={x + 14} y={mid} textLength={width} lengthAdjust='spacing' className='dg-dim' opacity={0.45}>{cmd}</text>
      <text x={x + 14} y={mid} textLength={width} lengthAdjust='spacing' clipPath={`url(#${id})`}>{cmd}</text>
      <rect x={x + 15} y={mid - 7} width={2} height={14} className='dg-caret' style={travel(from, to, width)} />
      {children}
    </g>
  )
}

// macOS window buttons.
export function Lights ({ x, y }: { x: number, y: number }) {
  return (
    <g>
      {['#ff5f57', '#febc2e', '#28c840'].map((fill, i) => <circle key={fill} cx={x + i * 11} cy={y} r={3.4} fill={fill} />)}
    </g>
  )
}

const GRADIENTS = ['face', 'rim', 'thumb', 'accent', 'wall'] as const

// Paint of the diagrams: diagram.css points at these ids and sets the stops per theme. The whole set goes once on a page;
// a figure with its own hues adds its `accent` and `wall` under a suffix (diagram-slot.tsx).
export function DiagramDefs ({ only = GRADIENTS, suffix = '' }: { only?: readonly (typeof GRADIENTS[number])[], suffix?: string }) {
  return (
    <svg width={0} height={0} aria-hidden='true' className='dg-defs absolute'>
      <defs>
        {only.map((name) => (
          <linearGradient key={name} id={`dg-${name}${suffix}`} x1={0} y1={0} x2={name === 'wall' ? 1 : 0} y2={1}>
            <stop offset={0} style={{ stopColor: `var(--dg-${name}-0)` }} />
            <stop offset={name === 'rim' ? 0.35 : 1} style={{ stopColor: `var(--dg-${name}-1)` }} />
          </linearGradient>
        ))}
      </defs>
    </svg>
  )
}
