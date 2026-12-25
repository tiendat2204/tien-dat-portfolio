import type { Weather } from './weather'

// The garden in the dot display (dot-display.tsx): a flower for each of the last seven days, as tall as that day's
// GitHub contributions, today's in green, under the sky the visitor has outside.

export type Point = { x: number, y: number }
/** Brightness of a dot, 0 (off) to 1. Below zero it is the same in the accent colour. */
export type Dot = number
export type Day = { date: string, count: number }
export type Picture = (x: number, y: number) => Dot

type Scene = {
  cols: number
  rows: number
  /** ms; it moves the wind and the rain. A fixed time gives a still picture. */
  time: number
  /** ms since the garden came up; the flowers grow in. */
  since: number
  /** Hour of the day at the visitor's place. */
  hour: number
  days: number[]
  weather: Weather | null
  /** `grip` is how much the pointer holds the picture: it eases in and out, 0 to 1. */
  pointer: (Point & { grip: number }) | null
  /** The flower pointed at, or -1. */
  over: number
}

/** Rows under the ground, for the line that names the place. */
export const CAPTION_ROWS = 4

// Blooms, brightest at the rim: digits are tenths of full light, `c` is the heart.
const bloom = (rows: string) => rows.split(' ').map((row) => [...row])
const SMALL = bloom('.8. 8c8 .8.')
const DAISY = bloom('.898. 89998 99c99 89998 .898.')
const TULIP = bloom('9.9.9 99999 97879 86768 .666.')
const TODAY = bloom('.99.99. 9879789 987c789 .7ccc7. 987c789 9879789 .99.99.')

/** Puffs of a cloud as [x, y, radius] from the middle of its flat base. */
const PUFFS = [[-6, -1.5, 3], [-2, -3.5, 4.2], [3, -2.8, 3.6], [6.5, -1, 2.6]]
const DOME = 6
const STARS = [[0.12, 0.14], [0.36, 0.08], [0.8, 0.17], [0.6, 0.28], [0.22, 0.36], [0.9, 0.4], [0.45, 0.46], [0.06, 0.52], [0.5, 0.18], [0.7, 0.5], [0.28, 0.22], [0.95, 0.06]]

const clamp = (value: number) => Math.min(1, Math.max(0, value))
/** The same "random" number, 0 to 1, for the same n. */
const chance = (n: number) => {
  const wave = Math.sin(n * 127.1 + 11.7) * 43758.5453
  return wave - Math.floor(wave)
}

/** Heights of the flowers in rows; a day without contributions is a sprout of four. The root keeps one big day from flattening the rest. */
export function flowerHeights (days: number[], room: number) {
  const most = Math.max(1, ...days)
  return days.map((count) => count > 0 ? Math.round(7 + (room - 7) * Math.sqrt(count / most)) : 4)
}

/** Where the sun or the moon stands: 0 rising, 1 setting. */
export function skyClock (hour: number, weather: Weather | null) {
  const rise = weather?.sunrise ?? 6
  const set = weather?.sunset ?? 18
  const day = hour >= rise && hour < set
  const across = day ? (hour - rise) / (set - rise) : ((hour - set + 24) % 24) / (24 - set + rise)
  return { day, across }
}

const isShort = (rows: number) => rows - 1 - CAPTION_ROWS < 24

function bed (cols: number, rows: number, days: number[]) {
  const ground = rows - 1 - CAPTION_ROWS
  // A short window leaves few rows: lower flowers, higher clouds.
  const heights = flowerHeights(days, Math.max(8, Math.floor(ground * (isShort(rows) ? 0.5 : 0.56))))
  // Room at both edges for the petals.
  const roots = days.map((_, i) => days.length > 1 ? 4 + i * (cols - 9) / (days.length - 1) : (cols - 1) / 2)
  return { ground, heights, roots }
}

/** The flower under the pointer, or -1: the nearest one, up to a little above its petals. */
export function flowerAt (pointer: Point, cols: number, rows: number, days: number[]) {
  const { ground, heights, roots } = bed(cols, rows, days)
  let nearest = -1
  roots.forEach((root, i) => {
    if (nearest < 0 || Math.abs(root - pointer.x) < Math.abs(roots[nearest] - pointer.x)) nearest = i
  })
  return nearest >= 0 && pointer.y >= ground - heights[nearest] - 4 ? nearest : -1
}

// Out fast, a little past the end, and back.
function spring (t: number) {
  const left = Math.min(1, Math.max(0, t)) - 1
  return 1 + 2.4 * left ** 3 + 1.4 * left ** 2
}

export function gardenPicture ({ cols, rows, time, since, hour, days, weather, pointer, over }: Scene): Picture {
  const sky = weather?.sky ?? 'clear'
  const wet = sky === 'rain' || sky === 'storm'
  const falling = wet || sky === 'snow'
  const covered = falling || sky === 'cloudy'
  const short = isShort(rows)
  const { ground, heights, roots } = bed(cols, rows, days)
  const { day, across } = skyClock(hour, weather)

  // Painted from the back to the front: sky, clouds, rain, flowers, umbrella.
  const dots = new Float32Array(cols * rows)
  const inside = (x: number, y: number) => x >= 0 && x < cols && y >= 0 && y < ground
  const put = (x: number, y: number, dot: Dot) => {
    const col = Math.round(x)
    const row = Math.round(y)
    if (inside(col, row)) dots[row * cols + col] = dot
  }
  const each = (paint: (x: number, y: number, now: Dot) => Dot) => {
    for (let y = 0; y < ground; y++) for (let x = 0; x < cols; x++) dots[y * cols + x] = paint(x, y, dots[y * cols + x])
  }

  if (!covered && sky !== 'fog') {
    const sun = { x: (cols - 1) / 2 - Math.cos(across * Math.PI) * cols * 0.36, y: ground - 8 - Math.sin(across * Math.PI) * Math.max(0, ground - 16) }
    if (!day) STARS.forEach(([x, y], i) => put(x * (cols - 1), y * ground, 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(time / 700 + i * 2)) * (i % 3 === 0 ? 1 : 0.6)))
    each((x, y, now) => {
      const away = Math.hypot(x - sun.x, y - sun.y)
      const disc = clamp(4.9 - away)
      if (day) {
        // A disc with a gap around it, then short rays that breathe.
        const ray = Math.abs(Math.sin(Math.atan2(y - sun.y, x - sun.x) * 4 + time / 6000)) < 0.42 && away > 6 && away < 8.2 + Math.sin(time / 1100) * 0.6
        return disc > 0 ? disc * (1 - away * 0.05) : ray ? 0.5 : now
      }
      if (disc === 0) return away < 6 ? 0 : now
      return Math.max(0.2, clamp(Math.hypot(x - sun.x - 2.6, y - sun.y + 1.6) - 3.8) * disc)
    })
  }
  if (sky === 'fog') each((x, y) => clamp(0.42 * Math.sin(y * 0.75 + Math.sin(x * 0.12 + time / 3200) * 1.6) * (0.65 + 0.35 * Math.sin(x * 0.17 - time / 2100 + y))))

  // Hills far behind keep the ground from ending in a bare line.
  each((x, y, now) => now === 0 && y > ground - (short ? 2.5 : 4.5) - Math.sin(x * 0.16 + 0.6) * 1.8 - Math.sin(x * 0.07) * 1.2 ? 0.2 : now)

  const drift = Math.sin(time / 4200) * 2.5
  const base = short ? 6 : 10
  const clouds = covered || sky === 'partly'
    ? [{ x: cols * 0.76 - drift * 0.6, y: base + (short ? 0 : 2), size: short ? 0.6 : 0.75, light: 0.6 }, { x: cols * 0.32 + drift, y: base, size: short ? 0.75 : 1, light: 0.9 }].slice(sky === 'partly' ? 1 : 0)
    : []
  for (const { x: middle, y: foot, size, light } of clouds) {
    each((x, y, now) => {
      if (y > foot) return now
      const cover = Math.max(...PUFFS.map(([dx, dy, r]) => clamp(r * size + 0.5 - Math.hypot(x - middle - dx * size, y - foot - dy * size))))
      // Lit from above, in shade underneath.
      return cover > 0 ? cover * light * (0.3 + 0.7 * clamp((foot - y) / (7 * size))) : now
    })
  }
  // A short fork of lightning every few seconds, drawn as a line: the display never flashes as a whole.
  if (sky === 'storm' && time % 4700 < 180) {
    let x = Math.floor(cols * (0.3 + 0.45 * (Math.floor(time / 4700) % 2)))
    for (let y = base + 1; y < ground - 3; y++) {
      put(x, y, 1)
      if (y % 5 === 0) for (let k = 0; k < 2; k++) put(++x, y, 1)
      else if (y % 5 > 1) x--
    }
  }

  // In rain and snow the pointer holds an umbrella by its handle, folded while it points at a flower.
  const umbrella = falling && over < 0 && pointer && pointer.grip > 0.4 ? { x: Math.round(pointer.x), y: Math.round(pointer.y) - 9 } : null
  const dry = (x: number, y: number) => umbrella !== null && Math.abs(x - umbrella.x) <= DOME && y >= umbrella.y

  if (falling) {
    // Every second drop is far away: dimmer, shorter, slower.
    const count = Math.round(cols * (sky === 'storm' ? 1.7 : wet ? 1.3 : 0.9))
    for (let i = 0; i < count; i++) {
      const near = i % 2 === 0
      const fall = ground - base - 1
      const trip = fall + 8
      const run = time / (wet ? (near ? 34 : 52) : (near ? 170 : 250)) + chance(i) * trip * 9
      const turn = Math.floor(run / trip)
      const down = run % trip
      const start = chance(i * 13 + turn * 7) * (cols + 4)
      if (!wet) {
        const x = start + Math.sin(time / 900 + i) * 1.5
        if (down < fall && !dry(Math.round(x), base + 1 + down)) put(x, base + 1 + down, near ? 0.85 : 0.35)
        continue
      }
      // It leans with the wind and has a tail that fades.
      const tail = near ? [0.85, 0.6, 0.42, 0.28] : [0.42, 0.3]
      tail.forEach((light, k) => {
        const y = Math.floor(down) - k
        const x = Math.round(start - y / 7)
        if (y >= 0 && y < fall && !dry(x, base + 1 + y)) put(x, base + 1 + y, light)
      })
      // And splashes.
      const land = Math.round(start - fall / 7)
      if (near && down >= fall && down < fall + 5 && !dry(land, ground)) {
        const spread = down < fall + 2.5 ? 1 : 2
        for (const side of [-spread, spread]) put(land + side, ground - spread, spread === 1 ? 0.55 : 0.3)
      }
    }
  }

  // Grass, or a cover of snow.
  for (let x = 0; x < cols; x++) {
    if (sky === 'snow') put(x, ground - 1, 0.5 + 0.2 * Math.sin(x * 0.5))
    else if (chance(x) > 0.62) {
      put(x, ground - 1, 0.35)
      if (chance(x + 90) > 0.6) put(x + Math.sin(time / 900 + x * 0.4) * 0.8, ground - 2, 0.25)
    }
  }

  const plants = new Float32Array(cols * rows)
  const grow = (x: number, y: number, dot: Dot) => {
    const col = Math.round(x)
    const row = Math.round(y)
    if (inside(col, row)) plants[row * cols + col] = dot
  }
  days.forEach((count, i) => {
    const today = i === days.length - 1
    const ink = today ? -1 : 1
    const stem = ink * (today ? 0.65 : i === over ? 0.8 : 0.42)
    const height = Math.round(heights[i] * spring((since - 350 - i * 70) / 700))
    let x = roots[i]
    for (let k = 1; k <= height; k++) {
      const y = ground - k
      const bend = (k / 26) ** 1.4
      let lean = (Math.sin(time / 1100 + i * 0.7) + 0.35 * Math.sin(time / 430 + i)) * bend * (wet ? 1.9 : 1.2)
      // It makes way for the pointer.
      if (pointer && Math.abs(pointer.y - y) < 12) {
        const away = roots[i] - pointer.x
        if (Math.abs(away) < 9) lean += Math.sign(away || 1) * Math.min(3, 9 - Math.abs(away)) * bend * pointer.grip * (i === over ? 0.3 : 1)
      }
      x = roots[i] + lean
      grow(x, y, stem)
      // Leaves in turn, left and right.
      if (k % 5 === 3 && k < heights[i] - 4) {
        const side = k % 10 === 3 ? 1 : -1
        grow(x + side, y - 1, stem)
        grow(x + side * 2, y - 2, stem * 0.8)
      }
    }
    if (count === 0) {
      if (height >= 4) for (const side of [-1, 1]) grow(x + side, ground - 5, ink * 0.75)
      return
    }
    const open = clamp((since - 800 - i * 70) / 300)
    if (open === 0) return
    const shape = heights[i] < 8 || open < 0.5 ? SMALL : today ? (heights[i] < 12 ? DAISY : TODAY) : i % 2 === 0 ? DAISY : TULIP
    const half = (shape.length - 1) / 2
    shape.forEach((row, dy) => row.forEach((light, dx) => {
      if (light !== '.') grow(x + dx - half, ground - height + dy - half, light === 'c' ? (today ? 1 : 0.35) : ink * Number(light) / 10 * (i === over || today ? 1 : 0.92))
    }))
  })
  // A dark edge keeps a flower apart from what is behind it.
  each((x, y, now) => {
    const own = plants[y * cols + x]
    if (own) return own
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) if (inside(x + dx, y + dy) && plants[(y + dy) * cols + x + dx]) return 0
    }
    return now
  })

  if (!day && !covered) {
    for (let i = 0; i < 6; i++) {
      const light = Math.sin(time / 600 + i * 2)
      if (light > 0) put(cols / 2 + Math.sin(time / 2600 + i * 2.1) * cols * 0.42, ground * 0.68 + Math.cos(time / 2000 + i * 1.7) * ground * 0.24, -0.3 - light * 0.7)
    }
  }

  if (umbrella) {
    const { x: middle, y: top } = umbrella
    each((x, y, now) => {
      const dx = x - middle
      const down = y - top
      if (dx === 0 && (down === -1 || (down > 4 && down < 10))) return 0.6
      if ((dx === 1 && down === 10) || (dx === 2 && down === 9)) return 0.6
      if (Math.abs(dx) > DOME + 1 || down < -1 || down > 6) return now
      const roof = 5 - 5 * Math.sqrt(Math.max(0, 1 - (dx / (DOME + 0.6)) ** 2))
      // Panels between the ribs, with a scalloped hem.
      const hem = Math.abs(dx) === 2 || Math.abs(dx) === DOME ? 5 : 4
      if (Math.abs(dx) <= DOME && down >= Math.round(roof) && down <= hem) return -(Math.abs(dx) === 2 ? 0.55 : clamp(0.95 - dx * 0.03 - down * 0.05))
      return down >= Math.round(roof) - 1 ? 0 : now
    })
  }

  return (x, y) => y > ground ? 0 : y === ground ? 0.5 + 0.12 * Math.sin(x * 0.45) : dots[y * cols + x]
}
