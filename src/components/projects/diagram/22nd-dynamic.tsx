import type { CSSProperties } from 'react'

import { draw, fade, pulse, rise, seg, travel } from '@/components/projects/diagram/anim'

/*
  22nd Dynamic, the island: a screen with its menu bar and a notch-sized island centred at the top, a Rex terminal
  running Claude Code on the desktop, and a column of callouts whose leader lines point at the island's parts (the
  bubble's usage ring, the gooey neck, the island itself, the now-playing art). Under it, the stack as five cells lit
  in turn.
  Beats of `--p`: 0-0.18 the ghosted scene comes to full strength while `$ cargo build --release` is typed;
  0.2-0.42 a track starts, the island springs open into the now-playing card, a lyric line rises, the card settles
  back into a compact activity (media, lyrics); 0.44-0.58 a second activity buds off as a bubble on a gooey neck
  (split); 0.6-0.82 the agent asks to run a command, the island opens into Allow / Deny, Allow is pressed and the
  command runs in the terminal (agents); 0.84-1 the usage ring draws in the bubble and the idle readout lands (quota).
  With reduced motion the scroller pins `--p` at 1: the resting island, bubble and ring, every callout in place.
*/

const SCREEN = { x: 24, y: 24, w: 592, h: 276 }
const R = SCREEN.x + SCREEN.w
const BAR_Y = 46
const CX = 320

// The resting island (a compact activity) and the notch it grows from before the first track; square top, round foot.
const ISLAND = { x: 260, y: 24, w: 120, h: 24 }
const NOTCH_W = 76
// The expanded card: same top edge and centre as the island.
const CARD = { x: 200, y: 24, w: 240, h: 108 }
// The split bubble at rest, how far it travels out from under the island, and the gooey neck joining them.
const BUBBLE = { cx: 402, cy: 36, r: 12 }
const SPLIT_DX = 34
const NECK = 'M376 26C382 32 386 32 392 26V46C386 40 382 40 376 46Z'

// A flat-topped pill: the island hangs from the top edge of the screen.
const pill = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x} ${y}H${x + w}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}Z`

// Callouts: one column on the right; each leader runs left, then up to the part it names. Ordered so leaders nest
// without crossing; `late` leaders wait until their part exists.
const CALLOUT = { x: 464, w: 140, h: 34 }
const LEAD_Y = 54
const CALLOUTS = [
  { label: 'usage ring', sub: 'claude · codex quota', y: 84, tx: BUBBLE.cx, a: 0.84, b: 0.99, late: true },
  { label: 'split island', sub: 'a second activity buds', y: 128, tx: 384, a: 0.5, b: 0.6, late: true },
  { label: 'allow / deny', sub: 'agent asks to run', y: 172, tx: CX, a: 0.6, b: 0.83, late: false },
  { label: 'now playing', sub: 'art · synced lyrics', y: 216, tx: 274, a: 0.2, b: 0.43, late: false },
] as const
const leader = (y: number, tx: number) => `M${CALLOUT.x} ${y}H${tx}V${LEAD_Y}`

// The Rex terminal on the desktop, running Claude Code.
const TERM = { x: 40, y: 148, w: 200, h: 136 }

// The stack strip: label / main tech per layer, and the progress window in which the scene touches that layer.
const CELL = { y: 352, w: 112, h: 64, gap: 8 }
const cellX = (i: number) => SCREEN.x + i * (CELL.w + CELL.gap)
const LAYERS: [string, string, number, number][] = [
  ['media', 'dyn-media', 0.18, 0.32],
  ['lyrics', 'dyn-lyrics', 0.28, 0.42],
  ['split', 'Core Animation', 0.42, 0.58],
  ['agents', 'dyn-notify', 0.58, 0.82],
  ['quota', 'dyn-quota', 0.82, 0.98],
]

const CMD = '$ cargo build --release'
const CMD_X = 24
const CMD_Y = 456
const CMD_W = CMD.length * 6.6

// How far a card is open (0..1) over [a, c], plus a small spring overshoot just after it opens.
const openness = (a: number, c: number) => `min(${seg(a, a + 0.05)}, 1 - ${seg(c, c + 0.04)})`
const spring = (a: number, c: number) => `(${openness(a, c)} + 0.06 * min(${seg(a + 0.03, a + 0.05)}, 1 - ${seg(a + 0.05, a + 0.08)}))`
// The card's ink grows out of the resting island, from its top centre.
const grow = (a: number, c: number): CSSProperties => {
  const sx = ISLAND.w / CARD.w
  const sy = ISLAND.h / CARD.h
  const t = spring(a, c)
  return {
    opacity: `calc(${openness(a, c)} * 40)`,
    transform: `scale(calc(${sx} + ${1 - sx} * ${t}), calc(${sy} + ${1 - sy} * ${t}))`,
    transformOrigin: `${CX}px ${CARD.y}px`,
  }
}
// Card contents show only once the card is mostly open.
const inside = (a: number, c: number): CSSProperties => ({ opacity: `calc(${openness(a, c)} * 3 - 2)` })

const MUSIC: [number, number] = [0.2, 0.38]
const AGENT: [number, number] = [0.6, 0.8]

// Everything is ghosted at p=0 and stays at full strength from 0.18.
const GHOST: CSSProperties = { opacity: `calc(0.3 + 0.7 * ${seg(0, 0.18)})` }
const bar = (w: number): CSSProperties => ({ strokeWidth: w })
const SMALL: CSSProperties = { fontSize: 10 }
const NONE: CSSProperties = { fill: 'none' }
// Line art drawn on the island's ink.
const ON_LINE: CSSProperties = { fill: 'none', stroke: 'hsl(var(--primary-foreground) / 0.75)', strokeWidth: 1.2 }
const ON_FILL: CSSProperties = { fill: 'hsl(var(--primary-foreground))' }

export function TwentySecondDynamicDiagram () {
  return (
    <svg
      viewBox='0 0 640 520'
      role='img'
      aria-label='22nd Dynamic: a screen with a notch-sized island at the top and a Rex terminal running Claude Code; a track starts and the island springs open into a now-playing card with artwork and a synced lyric line, then settles into a compact activity; a second activity buds off as a bubble joined by a gooey neck; the agent asks to run cargo test and the island opens into Allow and Deny, Allow is pressed and the command runs; the usage ring draws in the bubble; callouts name the usage ring, the split island, Allow / Deny and now playing; below, the stack cells media dyn-media, lyrics dyn-lyrics, split Core Animation, agents dyn-notify and quota dyn-quota light up in turn'
      className='dg'
    >
      <g style={GHOST}>
        {/* ---- the screen and its menu bar ---- */}
        <rect x={SCREEN.x} y={SCREEN.y} width={SCREEN.w} height={SCREEN.h} className='dg-fill' />
        <path d={`M${SCREEN.x} ${BAR_Y}H${R}`} className='dg-edge' />
        <path d={`M36 35H48M60 35H92M104 35H128M${R - 108} 35H${R - 84}M${R - 72} 35H${R - 12}`} className='dg-edge' style={bar(4)} />

        {/* ---- the Rex terminal: Claude Code at work ---- */}
        <rect x={TERM.x} y={TERM.y} width={TERM.w} height={TERM.h} className='dg-fill' />
        <path d={`M${TERM.x} ${TERM.y + 20}H${TERM.x + TERM.w}`} className='dg-edge' />
        <text x={TERM.x + 10} y={TERM.y + 10} className='dg-dim dg-small'>rex</text>
        <text x={TERM.x + TERM.w - 10} y={TERM.y + 10} textAnchor='end' className='dg-dim dg-small'>~/web</text>
        <text x={TERM.x + 10} y={TERM.y + 36} style={SMALL}>› claude</text>
        <path d={`M${TERM.x + 10} ${TERM.y + 54}h128M${TERM.x + 10} ${TERM.y + 68}h96M${TERM.x + 10} ${TERM.y + 82}h144`} className='dg-edge' style={bar(4)} />

        {/* ---- callouts: one column, leaders up to the parts they name ---- */}
        {CALLOUTS.map(c => (
          <g key={c.label}>
            <rect x={CALLOUT.x} y={c.y - CALLOUT.h / 2} width={CALLOUT.w} height={CALLOUT.h} className='dg-fill' />
            <text x={CALLOUT.x + 10} y={c.y - 7} style={SMALL}>{c.label}</text>
            <text x={CALLOUT.x + 10} y={c.y + 8} className='dg-dim dg-small'>{c.sub}</text>
            {!c.late && (
              <g>
                <path d={leader(c.y, c.tx)} className='dg-edge' />
                <rect x={c.tx - 2} y={LEAD_Y - 2} width={4} height={4} className='dg-ink' />
              </g>
            )}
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

      {/* leaders to the neck and the bubble appear once those exist */}
      {CALLOUTS.filter(c => c.late).map(c => (
        <g key={c.label} style={fade(0.52, 0.56)}>
          <path d={leader(c.y, c.tx)} className='dg-edge' />
          <rect x={c.tx - 2} y={LEAD_Y - 2} width={4} height={4} className='dg-ink' />
        </g>
      ))}
      {/* each callout and its leader light in its beat */}
      {CALLOUTS.map(c => (
        <g key={c.label} style={pulse(c.a, c.b, 0.03)}>
          <rect x={CALLOUT.x} y={c.y - CALLOUT.h / 2} width={CALLOUT.w} height={CALLOUT.h} className='dg-wash' />
          <rect x={CALLOUT.x} y={c.y - CALLOUT.h / 2} width={CALLOUT.w} height={CALLOUT.h} className='dg-accent' />
          <path d={leader(c.y, c.tx)} className='dg-accent' />
        </g>
      ))}

      {/* ---- the island: a notch until the first track, then a compact activity (art left, waveform right) ---- */}
      <path
        d={pill(ISLAND.x, ISLAND.y, ISLAND.w, ISLAND.h, 12)}
        className='dg-ink'
        style={{ transform: `scale(calc(${NOTCH_W / ISLAND.w} + ${1 - NOTCH_W / ISLAND.w} * ${seg(0.38, 0.42)}), 1)`, transformOrigin: `${CX}px ${ISLAND.y}px` }}
      />
      <g style={fade(0.41, 0.44)}>
        <rect x={268} y={30} width={12} height={12} style={ON_LINE} />
        <path d='M356 33v6M361 30v12M366 34v4M371 31v10' style={{ ...ON_LINE, ...bar(2) }} />
      </g>

      {/* ---- split: a bubble buds off to the right, joined by a gooey neck ---- */}
      <path d={NECK} className='dg-ink' style={{ transform: `scale(${seg(0.46, 0.54)}, 1)`, transformOrigin: '376px 36px', opacity: seg(0.45, 0.47) }} />
      <g style={{ transform: `translate(calc((${seg(0.46, 0.54)} - 1) * ${SPLIT_DX}px), 0)`, opacity: seg(0.45, 0.47) }}>
        <circle cx={BUBBLE.cx} cy={BUBBLE.cy} r={BUBBLE.r} className='dg-ink' />
        <circle cx={BUBBLE.cx} cy={BUBBLE.cy} r={2.5} style={{ ...ON_FILL, ...pulse(0.52, 0.86, 0.03) }} />
        <circle cx={BUBBLE.cx} cy={BUBBLE.cy} r={7} style={{ ...ON_LINE, opacity: 0.35 }} />
        <circle
          cx={BUBBLE.cx}
          cy={BUBBLE.cy}
          r={7}
          pathLength={1}
          style={{ ...ON_LINE, ...bar(2), strokeDasharray: '0.62 1', strokeDashoffset: `calc(0.62 - 0.62 * ${seg(0.84, 0.94)})`, transform: 'rotate(-90deg)', transformOrigin: `${BUBBLE.cx}px ${BUBBLE.cy}px` }}
        />
      </g>

      {/* ---- media: a track starts, the island springs open into the now-playing card ---- */}
      <path d={pill(CARD.x, CARD.y, CARD.w, CARD.h, 22)} className='dg-ink' style={grow(...MUSIC)} />
      <g style={inside(...MUSIC)}>
        <rect x={216} y={40} width={44} height={44} style={ON_LINE} />
        <path d='M222 76l10-12 8 8 6-6 8 10' style={ON_LINE} />
        <path d='M272 52h120M272 66h72' style={{ ...ON_LINE, ...bar(4) }} />
        <path d='M216 98H424' style={{ ...ON_LINE, opacity: 0.4 }} />
        <path d='M216 98H424' pathLength={1} style={{ ...ON_LINE, ...bar(2), ...draw(0.24, 0.38) }} />
        <text x={216} y={116} className='dg-on dg-small' style={rise(0.28, 0.32, 0, 6)}>♪ a synced lyric line</text>
      </g>

      {/* ---- agents: the island opens into Allow / Deny; Allow is pressed ---- */}
      <path d={pill(CARD.x, CARD.y, CARD.w, CARD.h, 22)} className='dg-ink' style={grow(...AGENT)} />
      <g style={inside(...AGENT)}>
        <text x={216} y={44} className='dg-on'>claude</text>
        <text x={216} y={62} className='dg-on dg-small' style={{ opacity: 0.75 }}>wants to run: cargo test</text>
        <rect x={216} y={78} width={96} height={26} style={{ ...ON_FILL, ...fade(0.72, 0.74) }} />
        <rect x={216} y={78} width={96} height={26} style={ON_LINE} />
        <text x={264} y={91} textAnchor='middle' className='dg-on' style={SMALL}>Allow</text>
        <text x={264} y={91} textAnchor='middle' style={{ ...SMALL, fill: 'hsl(var(--primary))', ...fade(0.72, 0.74) }}>Allow</text>
        <rect x={324} y={78} width={96} height={26} style={ON_LINE} />
        <text x={372} y={91} textAnchor='middle' className='dg-on' style={{ ...SMALL, opacity: 0.75 }}>Deny</text>
      </g>

      {/* allowed: the command runs in the terminal */}
      <text x={TERM.x + 10} y={TERM.y + 102} style={{ ...SMALL, ...fade(0.75, 0.78) }}>$ cargo test</text>
      <path d={`M${TERM.x + 10} ${TERM.y + 118}h112`} pathLength={1} className='dg-accent' style={{ ...bar(4), ...draw(0.77, 0.86) }} />
      <rect x={TERM.x + 128} y={TERM.y + 111} width={6} height={14} className='dg-ink' style={fade(0.86, 0.88)} />

      {/* ---- the story line, the idle readout ---- */}
      <text x={24} y={322} className='dg-dim' style={pulse(0.2, 0.43, 0.02)}>a track starts: the island springs open</text>
      <text x={24} y={322} className='dg-dim' style={pulse(0.44, 0.6, 0.02)}>two activities: a bubble splits off</text>
      <text x={24} y={322} style={pulse(0.6, 0.83, 0.02)}>an agent asks: Allow / Deny from the island</text>
      <text x={24} y={322} style={rise(0.86, 0.92, 0, 6)}>rest: one island on macOS and Windows</text>
      <text x={616} y={CMD_Y} textAnchor='end' className='dg-dim' style={fade(0.92, 0.97)}>idle ≈ 0 % CPU · no web view</text>

      {/* the typed build command: a paper rect slides off it, the block cursor rides its edge */}
      <rect x={CMD_X - 1} y={CMD_Y - 8} width={CMD_W + 2} height={16} style={{ fill: 'hsl(var(--card))', transform: `translate(calc(${seg(0.04, 0.16)} * ${CMD_W + 2}px), 0)` }} />
      <rect x={CMD_X} y={CMD_Y - 7} width={6} height={14} className='dg-ink' style={{ ...travel(0.04, 0.16, CMD_W), ...pulse(0.03, 0.2, 0.02) }} />
    </svg>
  )
}
