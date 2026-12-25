'use client'

import { useEffect, useRef, useState } from 'react'

import { CAPTION_ROWS, type Day, flowerAt, gardenPicture, type Picture, type Point } from '@/lib/dot-garden'
import { cn } from '@/lib/utils'
import { getWeather, hourThere, type Weather, weatherLine } from '@/lib/weather'

// A dot-matrix display in the panel, the same dots as the Doto titles. It turns between two pictures: the time in Ho Chi
// Minh City, and a garden of the last week's GitHub contributions under the weather where the visitor is. A press turns
// it from the point pressed; pointing at a flower names its day.
//
// Every change on the canvas makes the GPU blur the panel's glass again. So only dots that changed are painted, from
// ready-made sprites, and between changes the display sleeps: the clock paints about once a second.

const CELL = 6
const CLOCK_COLS = 38
const LEVELS = 24
const FACES = ['clock', 'garden'] as const
const FACE_MS = 10_000
const WEATHER_MS = 30 * 60_000
/** The page counts as scrolling until this long after the last scroll event. */
const SCROLL_MS = 150
/** ms between frames: under the pointer or turning, wind and rain, a clock still fading, a clock at rest. */
const RATE = { busy: 14, garden: 66, fading: 33, rest: 200 }
/** A turn is a ring: it puts the old picture out as it passes, and a moment later the new one lights up behind it. */
const RING_MS = 11
const GAP_MS = 150
const TURN_MS = 1500

const DIGITS = [
  '.#####. ##...## ##...## ##...## ##...## ##...## ##...## ##...## ##...## ##...## .#####.',
  '...##.. ..###.. .####.. ...##.. ...##.. ...##.. ...##.. ...##.. ...##.. ...##.. .######',
  '.#####. ##...## .....## .....## ....##. ...##.. ..##... .##.... ##..... ##..... #######',
  '.#####. ##...## .....## .....## .....## ..####. .....## .....## .....## ##...## .#####.',
  '....##. ...###. ..####. .##.##. ##..##. ##..##. ####### ....##. ....##. ....##. ....##.',
  '####### ##..... ##..... ##..... ######. .....## .....## .....## .....## ##...## .#####.',
  '.#####. ##...## ##..... ##..... ######. ##...## ##...## ##...## ##...## ##...## .#####.',
  '####### .....## .....## ....##. ....##. ...##.. ...##.. ..##... ..##... ..##... ..##...',
  '.#####. ##...## ##...## ##...## ##...## .#####. ##...## ##...## ##...## ##...## .#####.',
  '.#####. ##...## ##...## ##...## ##...## ##...## .###### .....## .....## ##...## .#####.',
].map((digit) => digit.split(' '))

const dark: Picture = () => 0

function clockPicture (cols: number, rows: number): Picture {
  // Vietnam is UTC+7 all year.
  const now = Math.floor(Date.now() / 1000) + 7 * 3600
  const second = now % 60
  const minute = Math.floor(now / 60) % 60
  const hour = Math.floor(now / 3600) % 24
  const left = Math.floor((cols - CLOCK_COLS) / 2)
  const top = Math.floor((rows - CAPTION_ROWS - 14) / 2)
  const glyphs = [[Math.floor(hour / 10), 0], [hour % 10, 9], [Math.floor(minute / 10), 22], [minute % 10, 31]]
  return (x, y) => {
    const col = x - left
    const row = y - top
    if (col < 0 || col >= CLOCK_COLS) return 0
    // The minute fills up under the digits.
    if (row === 13) return col < Math.ceil(second / 60 * CLOCK_COLS) ? -0.9 : 0.28
    if (row < 0 || row > 10) return 0
    if (col === 18 || col === 19) return [3, 4, 7, 8].includes(row) ? (second % 2 === 0 ? -1 : -0.4) : 0
    const glyph = glyphs.find(([, start]) => col >= start && col < start + 7)
    return glyph && DIGITS[glyph[0]][row][col - glyph[1]] === '#' ? 1 - row * 0.025 : 0
  }
}

/** Every brightness of a dot, ink in the first row and the accent in the second. */
function dotSprites (size: number, isDark: boolean) {
  const sheet = document.createElement('canvas')
  sheet.width = size * LEVELS
  sheet.height = size * 2
  const context = sheet.getContext('2d')
  if (!context) return sheet
  const colors = isDark ? ['#fafafa', '#34d399'] : ['#18181b', '#059669']
  colors.forEach((color, row) => {
    context.fillStyle = color
    for (let level = 0; level < LEVELS; level++) {
      const light = level / (LEVELS - 1)
      context.globalAlpha = light
      context.beginPath()
      context.arc((level + 0.5) * size, (row + 0.5) * size, (0.15 + 0.25 * light) * size, 0, Math.PI * 2)
      context.fill()
    }
  })
  return sheet
}

/** `Dec 24 · 5 contributions` */
function dayLine ({ date, count }: Day) {
  const day = new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
  return `${day} · ${count} ${count === 1 ? 'contribution' : 'contributions'}`
}

type Props = {
  /** GitHub contributions of the last seven days, the latest last. */
  days: Promise<Day[]>
  className?: string
}

export function DotDisplay ({ days, className }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pressRef = useRef(() => {})
  const [shown, setShown] = useState<typeof FACES[number]>('clock')
  const [weather, setWeather] = useState<Weather | null>(null)
  const [pointed, setPointed] = useState<Day | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let cols = 0
    let rows = 0
    /** Side of a cell and the margins, in canvas pixels: whole numbers, so sprites land sharp. */
    let size = CELL
    let insetX = 0
    let insetY = 0
    let ratio = 1
    let light = new Float32Array(0)
    let accent = new Uint8Array(0)
    /** The sprite each dot shows now. */
    let painted = new Uint8Array(0)
    let sprites: HTMLCanvasElement | null = null
    let wasDark = false

    let week: Day[] = []
    let counts: number[] = []
    let sky: Weather | null = null
    let asked = -Infinity
    let gone = false

    let face = 0
    /** The picture being put out; -1 on the first turn, out of the dark. */
    let before = -1
    let turned = performance.now()
    let origin: Point | null = null

    /** Where the pointer is, and the hand that follows it. `grip` is how much it holds the picture, 0 to 1. */
    let aim: Point | null = null
    const hand = { x: 0, y: 0 }
    let grip = 0
    let over = -1

    let frame = 0
    let timer = 0
    let last = 0
    let changed = 0
    let visible = false
    let scrolled = -Infinity

    // Asked for once the display is on screen (never on phones), and again when it is half an hour old.
    const ask = () => {
      if (performance.now() - asked < WEATHER_MS) return
      asked = performance.now()
      getWeather().then((found) => {
        if (gone) return
        sky = found
        setWeather(found)
        play()
      })
    }

    const turn = (time: number, from: Point | null) => {
      before = face
      face = (face + 1) % FACES.length
      turned = time
      origin = from
      setShown(FACES[face])
      ask()
    }

    const draw = (time: number, elapsed: number) => {
      const isDark = document.documentElement.classList.contains('dark')
      if (!sprites || sprites.height !== size * 2 || isDark !== wasDark) {
        sprites = dotSprites(size, isDark)
        wasDark = isDark
        painted.fill(255)
      }

      const age = calm ? Infinity : time - turned
      const held = grip > 0.02 ? { ...hand, grip } : null
      const pictureOf = (index: number, since: number): Picture => {
        if (index < 0) return dark
        if (FACES[index] === 'clock') return clockPicture(cols, rows)
        return gardenPicture({ cols, rows, time: calm ? 1000 : time, since, hour: hourThere(sky), days: counts, weather: sky, pointer: calm ? null : held, over })
      }
      const next = pictureOf(face, age)
      const previous = age < TURN_MS ? pictureOf(before, Infinity) : dark
      const from = origin ?? { x: (cols - 1) / 2, y: (rows - CAPTION_ROWS - 1) / 2 }
      const glow = FACES[face] === 'clock' ? 0.5 : 0.28
      // Dots light up faster than they go out, like the phosphor of an old display.
      const rise = calm ? 1 : 1 - 0.6 ** (elapsed / 33)
      const fall = calm ? 1 : 1 - 0.74 ** (elapsed / 33)

      changed = 0
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const i = y * cols + x
          let lit = 0
          let target = 0.11
          if (age < TURN_MS) {
            const passed = age - Math.hypot(x - from.x, y - from.y) * RING_MS
            lit = passed < 0 ? previous(x, y) : passed < GAP_MS ? 0 : next(x, y)
            if (passed >= 0 && passed < 45) target = 0.36
          } else lit = next(x, y)
          if (lit) target = Math.abs(lit)
          if (held && !calm) target = Math.max(target, (glow - Math.hypot(x - hand.x, y - hand.y) * 0.075) * grip)

          const gap = target - light[i]
          light[i] = Math.abs(gap) < 0.02 ? target : light[i] + gap * (gap > 0 ? rise : fall)
          if (lit) accent[i] = lit < 0 ? 1 : 0
          else if (light[i] < 0.3) accent[i] = 0

          const level = Math.round(Math.min(1, light[i]) * (LEVELS - 1))
          const sprite = level + accent[i] * LEVELS
          if (sprite === painted[i]) continue
          painted[i] = sprite
          changed++
          const left = insetX + x * size
          const top = insetY + y * size
          context.clearRect(left, top, size, size)
          context.drawImage(sprites, level * size, accent[i] * size, size, size, left, top, size, size)
        }
      }
    }

    const tick = (time: number) => {
      const elapsed = Math.min(time - last, 200)
      if (elapsed >= RATE.busy - 1) {
        last = time
        // A turn paints most dots for over a second; it can wait until a scroll is over.
        if (!aim && time - turned > FACE_MS && time - scrolled > SCROLL_MS) turn(time, null)
        const follow = 1 - 0.55 ** (elapsed / 33)
        if (aim) {
          hand.x += (aim.x - hand.x) * follow
          hand.y += (aim.y - hand.y) * follow
        }
        grip += ((aim ? 1 : 0) - grip) * follow
        draw(time, elapsed)
      }
      next(time)
    }

    const next = (time: number) => {
      const busy = aim !== null || grip > 0.02 || time - turned < TURN_MS
      if (busy) {
        frame = requestAnimationFrame(tick)
        return
      }
      const wait = time - scrolled < SCROLL_MS ? RATE.rest : FACES[face] === 'garden' ? RATE.garden : changed > 0 ? RATE.fading : RATE.rest
      // A timer rather than idle animation frames: those keep the whole page at the display's full rate.
      timer = window.setTimeout(() => { frame = requestAnimationFrame(tick) }, wait - 8)
    }

    const stop = () => {
      cancelAnimationFrame(frame)
      window.clearTimeout(timer)
    }
    // Runs only while it is on screen. With reduced motion it is a still picture, redrawn when the minute may change.
    const play = () => {
      stop()
      if (!visible || cols === 0) return
      if (calm) draw(performance.now(), 0)
      else frame = requestAnimationFrame(tick)
    }
    const still = calm ? window.setInterval(play, 5000) : 0

    const box = new ResizeObserver(() => {
      ratio = Math.min(2, window.devicePixelRatio || 1)
      size = Math.max(1, Math.round(CELL * ratio))
      canvas.width = Math.round(canvas.clientWidth * ratio)
      canvas.height = Math.round(canvas.clientHeight * ratio)
      cols = Math.floor(canvas.width / size)
      rows = Math.floor(canvas.height / size)
      insetX = Math.floor((canvas.width - cols * size) / 2)
      insetY = Math.floor((canvas.height - rows * size) / 2)
      if (light.length !== cols * rows) {
        light = new Float32Array(cols * rows)
        accent = new Uint8Array(cols * rows)
        painted = new Uint8Array(cols * rows)
      }
      // Sizing a canvas clears it.
      painted.fill(255)
      play()
    })
    box.observe(canvas)
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) ask()
      play()
    })
    seen.observe(canvas)

    const point = (index: number) => {
      if (index === over) return
      over = index
      setPointed(week[index] ?? null)
    }
    const move = (event: PointerEvent) => {
      const bounds = canvas.getBoundingClientRect()
      // The button shrinks a little while pressed; its own size is the scale.
      const scale = canvas.width / bounds.width
      const at = {
        x: ((event.clientX - bounds.left) * scale - insetX) / size - 0.5,
        y: ((event.clientY - bounds.top) * scale - insetY) / size - 0.5,
      }
      if (!aim && grip < 0.1) Object.assign(hand, at)
      const waiting = aim === null
      aim = at
      point(flowerAt(at, cols, rows, counts))
      if (waiting) play()
    }
    const leave = () => {
      aim = null
      point(-1)
    }
    const onScroll = () => { scrolled = performance.now() }
    // Last: React calls back at once when the page already brought the days, so everything above must exist by then.
    days.then((found) => {
      if (gone) return
      week = found
      counts = found.map(({ count }) => count)
      play()
    }, () => {})

    canvas.addEventListener('pointermove', move)
    canvas.addEventListener('pointerleave', leave)
    window.addEventListener('scroll', onScroll, { passive: true })
    pressRef.current = () => {
      turn(performance.now(), aim)
      play()
    }

    return () => {
      gone = true
      stop()
      window.clearInterval(still)
      box.disconnect()
      seen.disconnect()
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerleave', leave)
      window.removeEventListener('scroll', onScroll)
    }
  }, [days])

  const caption = shown === 'clock' ? 'Ho Chi Minh City' : pointed ? dayLine(pointed) : weather ? weatherLine(weather) : 'Last 7 days on GitHub'

  return (
    <button
      type='button'
      data-no-snap=''
      aria-label={`Dot display: the time in Ho Chi Minh City, and a week of GitHub contributions as flowers under the weather where you are${weather ? ` (${weatherLine(weather)})` : ''}. Press for the other picture.`}
      onClick={() => pressRef.current()}
      className={cn('transition-[scale] duration-300 ease-out active:scale-[0.98] motion-reduce:active:scale-100', className)}
    >
      <canvas ref={canvasRef} aria-hidden='true' className='absolute inset-0 size-full' />
      <span aria-hidden='true' className='pointer-events-none absolute inset-x-3 bottom-1.5 flex h-4 items-center justify-between gap-2 text-[10px] text-foreground/70'>
        <span key={caption} className='caption-in truncate'>{caption}</span>
        <span className='flex shrink-0 gap-1'>
          {FACES.map((name) => (
            <span key={name} className={cn('h-1 rounded-full bg-foreground transition-[width,opacity] duration-300', name === shown ? 'w-3 opacity-70' : 'w-1 opacity-25')} />
          ))}
        </span>
      </span>
    </button>
  )
}
