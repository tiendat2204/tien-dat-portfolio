import type { CSSProperties } from 'react'

import { draw, fade, pulse, rise, seg, travel } from '@/components/projects/diagram/anim'

/*
  22nd, the architecture: the app window (gpui) on the left with its sidebar of worktrees, two tab groups and their
  terminal panes; on the right the git CLI it shells out to, the `22nd-daemon` it talks to over a Unix socket, and the
  PTYs the daemon owns (zsh running claude, codex, a plain shell). Under it, the stack as five cells lit in turn.
  Beats of `--p`: 0-0.18 the ghosted scene comes to full strength while `$ cargo build --release` is typed;
  0.18-0.32 the sidebar (ui); 0.26-0.38 git status fills the dirty counts (git); 0.36-0.5 the socket link and a
  request packet (ipc); 0.5-0.64 the daemon spawns the PTYs and agent states appear (pty); 0.64-0.8 output packets
  come back and the panes fill (term); 0.8-0.9 the app quits but the shells keep running; 0.9-1 it reopens with its
  tabs and scrollback, and the idle memory readout lands.
*/

const WIN = { x: 24, y: 24, w: 360, h: 268 }
const R = WIN.x + WIN.w
const BOTTOM = WIN.y + WIN.h
const SIDE = 144
const SPLIT = 264
const TAB_Y = 70
const ROWS = [
  { name: 'web', dirty: '+2', state: 'RUN' },
  { name: 'web/auth', dirty: '↑1', state: 'WAIT' },
  { name: 'api', dirty: '', state: 'IDLE' },
] as const
const rowY = (i: number) => 84 + i * 26
const TABS = [
  { label: 'claude', x: SIDE, w: 60, active: true },
  { label: 'zsh', x: SIDE + 60, w: 40, active: false },
  { label: 'codex', x: SPLIT, w: 56, active: true },
] as const
// Terminal output bars per pane (left: claude, right: codex), drawn in during the term beat.
const PANES = [
  { x: SIDE + 8, prompt: '$ claude', bars: [88, 64, 100, 52, 80, 70, 94, 46] },
  { x: SPLIT + 8, prompt: '$ codex', bars: [70, 96, 58, 84, 66, 100, 40, 76] },
] as const
const barY = (i: number) => 104 + i * 16

// The right column: git CLI, the daemon, the PTYs it owns.
const COL = { x: 456, w: 160 }
const GIT = { y: 24, h: 48 }
const DAEMON = { y: 120, h: 56 }
const SOCKET_Y = DAEMON.y + DAEMON.h / 2
const GIT_Y = 48
const SPINE_X = 476
const PTY = { x: 492, w: 124, h: 26 }
const PTYS = [
  { label: 'zsh › claude', y: 196, at: 0.54 },
  { label: 'zsh › codex', y: 230, at: 0.57 },
  { label: 'zsh', y: 264, at: 0.6 },
] as const

// The stack strip: label / main tech per layer, and the progress window in which the scene touches that layer.
const CELL = { y: 352, w: 112, h: 64, gap: 8 }
const cellX = (i: number) => 24 + i * (CELL.w + CELL.gap)
const LAYERS: [string, string, number, number][] = [
  ['ui', 'gpui', 0.18, 0.32],
  ['git', 'git CLI', 0.26, 0.38],
  ['ipc', 'unix socket', 0.36, 0.5],
  ['pty', 'portable-pty', 0.5, 0.64],
  ['term', 'alacritty_terminal', 0.64, 0.8],
]

const CMD = '$ cargo build --release'
const CMD_X = 24
const CMD_Y = 456
const CMD_W = CMD.length * 6.6

// The quit window: 0 outside, 1 while the app is closed (0.83-0.88), with short ramps on both sides.
const GAP = `min(${seg(0.8, 0.83)}, 1 - ${seg(0.88, 0.91)})`
// The app is ghosted at p=0, full by 0.18, and dims again while it is closed.
const APP: CSSProperties = { opacity: `calc(0.3 + 0.7 * ${seg(0, 0.18)} - 0.65 * ${GAP})` }
// Everything else is ghosted at p=0 and stays at full strength from 0.18.
const GHOST: CSSProperties = { opacity: `calc(0.3 + 0.7 * ${seg(0, 0.18)})` }
const bar = (w: number): CSSProperties => ({ strokeWidth: w })
const SMALL: CSSProperties = { fontSize: 10 }
const NONE: CSSProperties = { fill: 'none' }
const PRIMARY: CSSProperties = { fill: 'hsl(var(--primary))' }

export function TwentySecondDiagram () {
  return (
    <svg
      viewBox='0 0 640 520'
      role='img'
      aria-label='22nd: the app window (gpui) with a sidebar of worktrees showing dirty counts and RUN, WAIT and IDLE agent states, two tab groups (claude and zsh, codex) and their terminal panes; it runs the git CLI and talks over a Unix socket to 22nd-daemon, which owns three PTYs (zsh running claude, zsh running codex, a plain zsh); the app quits while the shells keep running, then reopens with its tabs and scrollback; below, the stack cells ui egui, git CLI, ipc unix socket, pty portable-pty and term alacritty_terminal light up in turn'
      className='dg'
    >
      {/* ---- the app window: chrome, sidebar, tab groups, panes ---- */}
      <g style={APP}>
        <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} className='dg-fill' />
        <path d={`M${WIN.x} 46H${R}M${SIDE} 46V${BOTTOM}M${SIDE} ${TAB_Y}H${R}M${SPLIT} 46V${BOTTOM}`} className='dg-edge' />
        {[38, 50, 62].map(x => <circle key={x} cx={x} cy={35} r={3} className='dg-edge' style={NONE} />)}
        <text x={WIN.x + WIN.w / 2} y={35} textAnchor='middle' className='dg-dim'>22nd</text>

        {/* sidebar: worktrees, their dirty counts (git) and agent states (once the PTYs run) */}
        <text x={34} y={60} className='dg-dim dg-small'>repos</text>
        <rect x={WIN.x + 1} y={rowY(0) - 11} width={SIDE - WIN.x - 2} height={22} className='dg-wash' style={fade(0.2, 0.26)} />
        {ROWS.map((row, i) => (
          <g key={row.name}>
            <text x={34} y={rowY(i)} style={SMALL}>{row.name}</text>
            <text x={98} y={rowY(i)} className='dg-dim dg-small' style={fade(0.28 + i * 0.02, 0.32 + i * 0.02)}>{row.dirty}</text>
            <text x={SIDE - 8} y={rowY(i)} textAnchor='end' className='dg-small' style={{ ...(i === 0 ? PRIMARY : {}), ...fade(0.6 + i * 0.01, 0.64 + i * 0.01) }}>{row.state}</text>
          </g>
        ))}
        <path d={`M34 ${rowY(3) + 4}H110M34 ${rowY(3) + 18}H92`} className='dg-edge' style={bar(4)} />

        {/* tab bar: one group per side of the split, the active tab underlined */}
        {TABS.map(tab => (
          <g key={tab.label}>
            <path d={`M${tab.x + tab.w} 46V${TAB_Y}`} className='dg-edge' />
            <text x={tab.x + tab.w / 2} y={58} textAnchor='middle' className={tab.active ? undefined : 'dg-dim'} style={SMALL}>{tab.label}</text>
            {tab.active && <path d={`M${tab.x + 6} ${TAB_Y - 2}H${tab.x + tab.w - 6}`} className='dg-accent' style={{ ...bar(2), ...fade(0.2, 0.26) }} />}
          </g>
        ))}

        {/* panes: the agent command once its PTY exists, then its output */}
        {PANES.map(pane => (
          <g key={pane.prompt}>
            <text x={pane.x} y={86} style={{ ...SMALL, ...fade(0.55, 0.6) }}>{pane.prompt}</text>
            {pane.bars.map((w, i) => (
              <path key={i} d={`M${pane.x} ${barY(i)}h${w}`} className={i % 3 === 2 ? 'dg-accent' : 'dg-edge'} style={{ ...bar(4), ...fade(0.66 + i * 0.015, 0.68 + i * 0.015) }} />
            ))}
          </g>
        ))}
        <rect x={PANES[0].x} y={barY(8) - 7} width={6} height={14} className='dg-ink' style={fade(0.78, 0.8)} />
        {/* reopen: tabs and scrollback come back */}
        <rect x={SIDE + 1} y={TAB_Y + 1} width={R - SIDE - 2} height={BOTTOM - TAB_Y - 2} className='dg-wash' style={pulse(0.9, 0.98, 0.03)} />
      </g>

      <g style={GHOST}>
        {/* ---- git CLI, beside the app ---- */}
        <rect x={COL.x} y={GIT.y} width={COL.w} height={GIT.h} className='dg-fill' />
        <text x={COL.x + 12} y={GIT.y + 16}>git CLI</text>
        <text x={COL.x + 12} y={GIT.y + 34} className='dg-dim dg-small'>status · diff · worktree</text>
        <path d={`M${R} ${GIT_Y}H${COL.x}`} className='dg-edge dg-dash' />

        {/* ---- the daemon, its socket, the PTYs it owns ---- */}
        <rect x={COL.x} y={DAEMON.y} width={COL.w} height={DAEMON.h} className='dg-fill' />
        <text x={COL.x + 12} y={DAEMON.y + 20}>22nd-daemon</text>
        <text x={COL.x + 12} y={DAEMON.y + 40} className='dg-dim dg-small'>owns every shell</text>
        <path d={`M${R} ${SOCKET_Y}H${COL.x}`} className='dg-edge' />
        <text x={(R + COL.x) / 2} y={SOCKET_Y - 12} textAnchor='middle' className='dg-dim dg-small'>unix socket</text>
        <path d={`M${SPINE_X} ${DAEMON.y + DAEMON.h}V${PTYS[2].y + PTY.h / 2}${PTYS.map(t => `M${SPINE_X} ${t.y + PTY.h / 2}H${PTY.x}`).join('')}`} className='dg-edge' />
        {PTYS.map(t => (
          <g key={t.label}>
            <rect x={PTY.x} y={t.y} width={PTY.w} height={PTY.h} className='dg-fill' />
            <text x={PTY.x + 10} y={t.y + PTY.h / 2} style={SMALL}>{t.label}</text>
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

      {/* ---- git: the app shells out and the dirty counts fill ---- */}
      <path d={`M${R} ${GIT_Y}H${COL.x}`} pathLength={1} className='dg-accent' style={draw(0.26, 0.3)} />
      <rect x={COL.x} y={GIT.y} width={COL.w} height={GIT.h} className='dg-wash' style={pulse(0.26, 0.38, 0.03)} />

      {/* ---- ipc: the socket link draws, a request rides it; it drops while the app is closed ---- */}
      <path d={`M${R} ${SOCKET_Y}H${COL.x}`} pathLength={1} className='dg-accent' style={{ ...draw(0.36, 0.42), opacity: `calc(1 - ${GAP})` }} />
      <rect x={R} y={SOCKET_Y - 4} width={8} height={8} className='dg-solid' style={{ ...travel(0.4, 0.48, COL.x - R - 8), ...pulse(0.39, 0.49, 0.02) }} />
      <rect x={COL.x} y={DAEMON.y} width={COL.w} height={DAEMON.h} className='dg-accent' style={{ ...NONE, ...fade(0.46, 0.5) }} />

      {/* ---- pty: the daemon spawns one PTY per tab; each stays running ---- */}
      <path d={`M${SPINE_X} ${DAEMON.y + DAEMON.h}V${PTYS[2].y + PTY.h / 2}`} pathLength={1} className='dg-accent' style={draw(0.5, 0.6)} />
      {PTYS.map(t => (
        <g key={t.label}>
          <path d={`M${SPINE_X} ${t.y + PTY.h / 2}H${PTY.x}`} pathLength={1} className='dg-accent' style={draw(t.at - 0.02, t.at + 0.01)} />
          <rect x={PTY.x} y={t.y} width={PTY.w} height={PTY.h} className='dg-accent' style={{ ...NONE, ...fade(t.at, t.at + 0.03) }} />
          <rect x={PTY.x + PTY.w - 14} y={t.y + PTY.h / 2 - 3} width={6} height={6} className='dg-solid' style={fade(t.at + 0.01, t.at + 0.04)} />
        </g>
      ))}

      {/* ---- term: output comes back over the socket ---- */}
      {[0.66, 0.71].map(a => (
        <rect key={a} x={COL.x - 8} y={SOCKET_Y - 4} width={8} height={8} className='dg-solid' style={{ ...travel(a, a + 0.06, R - COL.x + 8), ...pulse(a - 0.01, a + 0.07, 0.02) }} />
      ))}

      {/* ---- quit and reopen: the shells outlive the app ---- */}
      <text x={24} y={322} className='dg-dim' style={pulse(0.8, 0.9, 0.02)}>quit 22nd: the daemon keeps every shell</text>
      <text x={24} y={322} style={rise(0.9, 0.95, 0, 6)}>reopen: tabs and scrollback come back</text>
      <text x={616} y={CMD_Y} textAnchor='end' className='dg-dim' style={fade(0.92, 0.97)}>idle ≈ 80 MB · app + daemon</text>

      {/* the typed build command: a paper rect slides off it, the block cursor rides its edge */}
      <rect x={CMD_X - 1} y={CMD_Y - 8} width={CMD_W + 2} height={16} style={{ fill: 'hsl(var(--card))', transform: `translate(calc(${seg(0.04, 0.16)} * ${CMD_W + 2}px), 0)` }} />
      <rect x={CMD_X} y={CMD_Y - 7} width={6} height={14} className='dg-ink' style={{ ...travel(0.04, 0.16, CMD_W), ...pulse(0.03, 0.2, 0.02) }} />
    </svg>
  )
}
