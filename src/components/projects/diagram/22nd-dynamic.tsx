import type { CSSProperties } from 'react'

import { draw, fade, pulse, rise, seg, travel } from '@/components/projects/diagram/anim'

/*
  22nd Dynamic, the island: a desktop with the island at the top of the screen; on the right the sources it listens
  to (now playing and lyrics, Claude Code and Codex through their hooks, Rex for long commands). Under it, the stack
  as five cells lit in turn.
  Beats of `--p`: 0-0.18 the ghosted scene comes to full strength while `$ cargo build --release` is typed;
  0.18-0.34 a track starts and the island springs open into the now-playing card (island); 0.32-0.46 a lyric line
  rises (media); 0.46-0.6 the card closes and a bubble splits off the island (core); 0.58-0.8 an agent asks for a
  permission, the card shows Allow / Deny and Allow is pressed (agents); 0.8-1 the island rests, the AI usage ring
  draws and the idle readout lands (windows: the same island on Composition).
*/

const SCREEN = { x: 24, y: 24, w: 384, h: 268 }
const R = SCREEN.x + SCREEN.w
const BAR_Y = 46
const ISLAND = { x: 176, y: 24, w: 80, h: 22 }
const CARD = { x: 120, y: 24, w: 192, h: 128 }
const BUBBLE = { x: ISLAND.x + ISLAND.w - 22, y: 24, w: 22, h: 22 }
const SPLIT_DX = 34
const AGENT = { x: 200, y: 60, w: 184, h: 92 }
const RING = { cx: 76, cy: 200, r: 24 }

// The right column: the sources the island listens to, and the beat in which each one sends an event.
const COL = { x: 456, w: 160 }
const SOURCES = [
  { label: 'now playing', sub: 'media · lyrics', y: 24, at: 0.2 },
  { label: 'claude · codex', sub: 'hooks · allow / deny', y: 120, at: 0.6 },
  { label: 'rex', sub: 'long-command cards', y: 216, at: 0.84 },
] as const
const SOURCE_H = 52

// The stack strip: label / main tech per layer, and the progress window in which the scene touches that layer.
const CELL = { y: 352, w: 112, h: 64, gap: 8 }
const cellX = (i: number) => 24 + i * (CELL.w + CELL.gap)
const LAYERS: [string, string, number, number][] = [
  ['island', 'Core Animation', 0.18, 0.34],
  ['media', 'dyn-lyrics', 0.32, 0.46],
  ['core', 'dyn-core', 0.46, 0.6],
  ['agents', 'dyn-notify', 0.58, 0.8],
  ['windows', 'Composition', 0.8, 0.96],
]

const CMD = '$ cargo build --release'
const CMD_X = 24
const CMD_Y = 456
const CMD_W = CMD.length * 6.6

// Everything is ghosted at p=0 and stays at full strength from 0.18.
const GHOST: CSSProperties = { opacity: `calc(0.3 + 0.7 * ${seg(0, 0.18)})` }
const bar = (w: number): CSSProperties => ({ strokeWidth: w })
const SMALL: CSSProperties = { fontSize: 10 }
const NONE: CSSProperties = { fill: 'none' }
const PRIMARY: CSSProperties = { fill: 'hsl(var(--primary))' }
// The now-playing card is open from 0.22 to 0.48.
const CARD_OPEN = pulse(0.2, 0.5, 0.04)

export function TwentySecondDynamicDiagram () {
  return (
    <svg
      viewBox='0 0 640 520'
      role='img'
      aria-label='22nd Dynamic: a desktop with the island at the top of the screen; it listens to now playing and lyrics, to Claude Code and Codex through their hooks, and to Rex for long commands; the island springs open into a now-playing card with a lyric line, closes as a bubble splits off it, shows an agent permission card with Allow and Deny, then rests while the AI usage ring draws; below, the stack cells island Core Animation, media dyn-lyrics, core dyn-core, agents dyn-notify and windows Composition light up in turn'
      className='dg'
    >
      <g style={GHOST}>
        {/* ---- the screen: menu bar, the island resting in it ---- */}
        <rect x={SCREEN.x} y={SCREEN.y} width={SCREEN.w} height={SCREEN.h} className='dg-fill' />
        <path d={`M${SCREEN.x} ${BAR_Y}H${R}`} className='dg-edge' />
        <path d={`M36 35H60M${R - 64} 35H${R - 12}`} className='dg-edge' style={bar(4)} />
        <rect x={ISLAND.x} y={ISLAND.y} width={ISLAND.w} height={ISLAND.h} className='dg-ink' />

        {/* ---- the sources, beside the screen ---- */}
        {SOURCES.map(s => (
          <g key={s.label}>
            <rect x={COL.x} y={s.y} width={COL.w} height={SOURCE_H} className='dg-fill' />
            <text x={COL.x + 12} y={s.y + 20}>{s.label}</text>
            <text x={COL.x + 12} y={s.y + 38} className='dg-dim dg-small'>{s.sub}</text>
            <path d={`M${R} ${s.y + SOURCE_H / 2}H${COL.x}`} className='dg-edge dg-dash' />
          </g>
        ))}

        {/* ---- the stack strip ---- */}
        {LAYERS.map(([label, tech, a, b], i) => (
          <g key={label}>
            <rect x={cellX(i)} y={CELL.y} width={CELL.w} height={CELL.h} className='dg-wash' style={pulse(a, b, 0.03)} />
            <rect x={cellX(i)} y={CELL.y} width={CELL.w} height={CELL.h} className='dg-edge' style={NONE} />
            <rect x={cellX(i)} y={CELL.y} width={CELL.w} height={CELL.h} className='dg-accent' style={pulse(a + 0.01, b - 0.01, 0.02)} />
            <text x={cellX(i) + CELL.w / 2} y={CELL.y + 20} textAnchor='middle' className='dg-dim' style={SMALL}>{label}</text>
            <text x={cellX(i) + CELL.w / 2} y={CELL.y + 42} textAnchor='middle' className='dg-small'>{tech}</text>
          </g>
        ))}
        <text x={CMD_X} y={CMD_Y} textLength={CMD_W} lengthAdjust='spacing'>{CMD}</text>
      </g>

      {/* ---- events ride in from each source in its beat ---- */}
      {SOURCES.map(s => (
        <g key={s.label}>
          <path d={`M${R} ${s.y + SOURCE_H / 2}H${COL.x}`} pathLength={1} className='dg-accent' style={{ ...draw(s.at - 0.02, s.at + 0.02), opacity: `calc(1 - ${seg(s.at + 0.12, s.at + 0.16)})` }} />
          <rect x={COL.x - 8} y={s.y + SOURCE_H / 2 - 4} width={8} height={8} className='dg-solid' style={{ ...travel(s.at, s.at + 0.06, R - COL.x + 8), ...pulse(s.at - 0.01, s.at + 0.07, 0.02) }} />
          <rect x={COL.x} y={s.y} width={COL.w} height={SOURCE_H} className='dg-wash' style={pulse(s.at - 0.02, s.at + 0.1, 0.03)} />
        </g>
      ))}

      {/* ---- island: the card springs open from the island, a track playing ---- */}
      <g style={CARD_OPEN}>
        <rect x={CARD.x} y={CARD.y} width={CARD.w} height={CARD.h} className='dg-fill' />
        <rect x={CARD.x} y={CARD.y} width={CARD.w} height={CARD.h} className='dg-accent' style={NONE} />
        <rect x={CARD.x + 12} y={CARD.y + 30} width={36} height={36} className='dg-wash' />
        <rect x={CARD.x + 12} y={CARD.y + 30} width={36} height={36} className='dg-edge' style={NONE} />
        <path d={`M${CARD.x + 58} ${CARD.y + 40}h96M${CARD.x + 58} ${CARD.y + 56}h60`} className='dg-edge' style={bar(4)} />
        <path d={`M${CARD.x + 12} ${CARD.y + 82}H${CARD.x + CARD.w - 12}`} className='dg-edge' />
        <path d={`M${CARD.x + 12} ${CARD.y + 82}H${CARD.x + CARD.w - 12}`} pathLength={1} className='dg-accent' style={{ ...bar(2), ...draw(0.24, 0.46) }} />
        <text x={CARD.x + CARD.w / 2} y={CARD.y + 104} textAnchor='middle' style={SMALL}>◀◀   ▶   ▶▶</text>
        <text x={CARD.x + 12} y={CARD.y + 122} className='dg-small' style={rise(0.32, 0.38, 0, 6)}>♪ a synced lyric line</text>
      </g>

      {/* ---- core: the card closes and a bubble splits off the island, then merges back ---- */}
      <rect
        x={BUBBLE.x}
        y={BUBBLE.y}
        width={BUBBLE.w}
        height={BUBBLE.h}
        className='dg-ink'
        style={{ transform: `translate(calc(min(${seg(0.5, 0.56)}, 1 - ${seg(0.8, 0.86)}) * ${SPLIT_DX}px), 0)`, opacity: `min(${seg(0.48, 0.5)}, 1 - ${seg(0.86, 0.88)})` }}
      />

      {/* ---- agents: a permission card grows from the bubble; Allow is pressed ---- */}
      <g style={pulse(0.6, 0.8, 0.03)}>
        <rect x={AGENT.x} y={AGENT.y} width={AGENT.w} height={AGENT.h} className='dg-fill' />
        <rect x={AGENT.x} y={AGENT.y} width={AGENT.w} height={AGENT.h} className='dg-accent' style={NONE} />
        <text x={AGENT.x + 12} y={AGENT.y + 20} style={PRIMARY}>claude</text>
        <text x={AGENT.x + 12} y={AGENT.y + 38} className='dg-dim dg-small'>wants to run: cargo test</text>
        <rect x={AGENT.x + 12} y={AGENT.y + 54} width={74} height={24} className='dg-solid' style={fade(0.7, 0.73)} />
        <rect x={AGENT.x + 12} y={AGENT.y + 54} width={74} height={24} className='dg-edge' style={NONE} />
        <text x={AGENT.x + 49} y={AGENT.y + 70} textAnchor='middle' style={SMALL}>Allow</text>
        <text x={AGENT.x + 49} y={AGENT.y + 70} textAnchor='middle' className='dg-on' style={{ ...SMALL, ...fade(0.7, 0.73) }}>Allow</text>
        <rect x={AGENT.x + 98} y={AGENT.y + 54} width={74} height={24} className='dg-edge' style={NONE} />
        <text x={AGENT.x + 135} y={AGENT.y + 70} textAnchor='middle' className='dg-dim' style={SMALL}>Deny</text>
      </g>
      <path d={`M${COL.x} ${SOURCES[1].y + SOURCE_H / 2}H${R}`} pathLength={1} className='dg-accent' style={{ ...draw(0.72, 0.76), ...pulse(0.72, 0.8, 0.02) }} />

      {/* ---- rest: the AI usage ring (Claude 5-hour window) fills to 62 %, the idle readout lands ---- */}
      <circle cx={RING.cx} cy={RING.cy} r={RING.r} className='dg-edge' style={{ ...NONE, ...GHOST }} />
      <circle cx={RING.cx} cy={RING.cy} r={RING.r} pathLength={1} className='dg-accent' style={{ ...NONE, ...bar(4), strokeDasharray: '0.62 1', strokeDashoffset: `calc(0.62 - 0.62 * ${seg(0.84, 0.94)})`, transform: 'rotate(-90deg)', transformOrigin: `${RING.cx}px ${RING.cy}px` }} />
      <text x={RING.cx} y={RING.cy + 4} textAnchor='middle' className='dg-small' style={fade(0.9, 0.94)}>5h</text>
      <text x={RING.cx + RING.r + 12} y={RING.cy + 4} className='dg-dim dg-small' style={fade(0.9, 0.94)}>AI usage · resets in 1h 12m</text>

      <text x={24} y={322} className='dg-dim' style={pulse(0.2, 0.48, 0.02)}>a track starts: the island springs open</text>
      <text x={24} y={322} className='dg-dim' style={pulse(0.5, 0.6, 0.02)}>two activities: a bubble splits off</text>
      <text x={24} y={322} style={pulse(0.6, 0.82, 0.02)}>an agent asks: Allow / Deny from the island</text>
      <text x={24} y={322} style={rise(0.86, 0.92, 0, 6)}>rest: same island on macOS and Windows</text>
      <text x={616} y={CMD_Y} textAnchor='end' className='dg-dim' style={fade(0.92, 0.97)}>idle ≈ 0 % CPU · no web view</text>

      {/* the typed build command: a paper rect slides off it, the block cursor rides its edge */}
      <rect x={CMD_X - 1} y={CMD_Y - 8} width={CMD_W + 2} height={16} style={{ fill: 'hsl(var(--card))', transform: `translate(calc(${seg(0.04, 0.16)} * ${CMD_W + 2}px), 0)` }} />
      <rect x={CMD_X} y={CMD_Y - 7} width={6} height={14} className='dg-ink' style={{ ...travel(0.04, 0.16, CMD_W), ...pulse(0.03, 0.2, 0.02) }} />
    </svg>
  )
}
