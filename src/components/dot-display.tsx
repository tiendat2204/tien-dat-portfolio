'use client'

import { useEffect, useRef } from 'react'

// A dot-matrix display in the panel, the same dots as the Doto titles. It turns between three pictures: the time in Ho
// Chi Minh City, Boo watching the pointer, and Conway's Game of Life, where the pointer draws. Dots light up near the
// pointer, and a press sends a ripple and turns to the next picture.

const CELL = 8
const FACES = ['clock', 'boo', 'life'] as const
const FACE_MS = 9000
const FRAME_MS = 1000 / 30

const DIGITS = [
  '01110 10001 10011 10101 11001 10001 01110',
  '00100 01100 00100 00100 00100 00100 01110',
  '01110 10001 00001 00110 01000 10000 11111',
  '01110 10001 00001 00110 00001 10001 01110',
  '00010 00110 01010 10010 11111 00010 00010',
  '11111 10000 11110 00001 00001 10001 01110',
  '00110 01000 10000 11110 10001 10001 01110',
  '11111 00001 00010 00100 01000 01000 01000',
  '01110 10001 10001 01110 10001 10001 01110',
  '01110 10001 10001 01111 00001 00010 01100',
].map((digit) => digit.split(' '))

const BOO = [
  '0000111110000',
  '0011111111100',
  '0111111111110',
  '0111111111110',
  '1111111111111',
  '1111111111111',
  '1111111111111',
  '1111111111111',
  '1111111111111',
  '1111111111111',
  '1101110111011',
  '1000100010001',
]

type Point = { x: number, y: number }
/** 0 off, 1 lit, 2 lit in the accent colour. */
type Picture = (x: number, y: number) => 0 | 1 | 2

function clockPicture (cols: number, rows: number): Picture {
  const [hours, minutes, seconds] = new Date()
    .toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: 'Asia/Ho_Chi_Minh' })
    .split(':')
  const left = Math.floor((cols - 25) / 2)
  const top = Math.floor((rows - 10) / 2)
  const glyphs = [[hours[0], 0], [hours[1], 6], [minutes[0], 14], [minutes[1], 20]] as const
  const second = Number(seconds)
  return (x, y) => {
    const col = x - left
    const row = y - top
    // The minute fills up under the digits.
    if (row === 9) return col >= 0 && col < 25 && col < Math.ceil(second / 60 * 25) ? 2 : 0
    if (row < 0 || row > 6) return 0
    if (col === 12) return (row === 2 || row === 4) && second % 2 === 0 ? 2 : 0
    const glyph = glyphs.find(([, start]) => col >= start && col < start + 5)
    return glyph && DIGITS[Number(glyph[0])][row][col - glyph[1]] === '1' ? 1 : 0
  }
}

function booPicture (cols: number, rows: number, time: number, pointer: Point | null): Picture {
  const left = Math.floor((cols - 13) / 2)
  const top = Math.floor((rows - 12) / 2) + Math.round(Math.sin(time / 600))
  const look = pointer
    ? { x: Math.sign(Math.round((pointer.x - left - 6) / 5)), y: Math.sign(Math.round((pointer.y - top - 5) / 5)) }
    : { x: Math.round(Math.sin(time / 1300)), y: 0 }
  const blink = time % 3400 < 140
  return (x, y) => {
    const col = x - left
    const row = y - top
    if (BOO[row]?.[col] !== '1') return 0
    const eye = [3, 8].some((start) => col - look.x >= start && col - look.x < start + 2)
    const open = blink ? row - look.y === 5 : row - look.y >= 4 && row - look.y < 7
    return eye && open ? 0 : 2
  }
}

function seedLife (cols: number, rows: number) {
  return Uint8Array.from({ length: cols * rows }, () => Math.random() < 0.28 ? 1 : 0)
}

function stepLife (cells: Uint8Array, cols: number, rows: number) {
  return cells.map((alive, i) => {
    const x = i % cols
    const y = (i - x) / cols
    let around = 0
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (dx || dy) around += cells[(y + dy + rows) % rows * cols + (x + dx + cols) % cols]
      }
    }
    return around === 3 || (alive && around === 2) ? 1 : 0
  })
}

export function DotDisplay ({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pressRef = useRef(() => {})

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let cols = 0
    let rows = 0
    let light = new Float32Array(0)
    let accent = new Uint8Array(0)
    let cells = new Uint8Array(0)
    let face = 0
    let before = 0
    let turned = performance.now()
    let stepped = 0
    let pointer: Point | null = null
    let ripples: (Point & { start: number })[] = []
    let frame = 0
    let last = 0
    let visible = false

    const turn = (time: number) => {
      before = face
      face = (face + 1) % FACES.length
      turned = time
      if (FACES[face] === 'life') cells = seedLife(cols, rows)
    }

    const draw = (time: number) => {
      const pictureOf = (index: number): Picture => {
        const name = FACES[index]
        if (name === 'clock') return clockPicture(cols, rows)
        if (name === 'boo') return booPicture(cols, rows, time, pointer)
        return (x, y) => cells[y * cols + x] ? 1 : 0
      }
      const next = pictureOf(face)
      const previous = pictureOf(before)
      const dark = document.documentElement.classList.contains('dark')
      const ink = dark ? '#fafafa' : '#18181b'
      const green = dark ? '#34d399' : '#059669'
      const insetX = (canvas.clientWidth - cols * CELL) / 2
      const insetY = (canvas.clientHeight - rows * CELL) / 2
      context.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight)
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const i = y * cols + x
          // The new picture sweeps in from the top left corner.
          const lit = (calm || time - turned > (x + y) * 14 ? next : previous)(x, y)
          let target = lit ? 1 : calm ? 0.12 : 0.12 + 0.05 * Math.sin(x * 0.35 + y * 0.3 + time / 900)
          if (pointer) target = Math.max(target, 0.6 - Math.hypot(x - pointer.x, y - pointer.y) * 0.13)
          for (const ripple of ripples) {
            const ring = Math.abs(Math.hypot(x - ripple.x, y - ripple.y) - (time - ripple.start) * 0.024)
            if (ring < 1.6) target = Math.max(target, 0.85 - (time - ripple.start) / 1600)
          }
          light[i] += (target - light[i]) * (calm ? 1 : 0.24)
          if (lit) accent[i] = lit === 2 ? 1 : 0
          else if (light[i] < 0.3) accent[i] = 0
          context.globalAlpha = Math.min(1, light[i])
          context.fillStyle = accent[i] ? green : ink
          context.beginPath()
          context.arc(insetX + (x + 0.5) * CELL, insetY + (y + 0.5) * CELL, 1.2 + 1.9 * light[i], 0, Math.PI * 2)
          context.fill()
        }
      }
      context.globalAlpha = 1
    }

    const tick = (time: number) => {
      frame = requestAnimationFrame(tick)
      if (time - last < FRAME_MS) return
      last = time
      ripples = ripples.filter(({ start }) => time - start < 1500)
      if (!pointer && time - turned > FACE_MS) turn(time)
      if (FACES[face] === 'life' && time - stepped > 150) {
        stepped = time
        cells = stepLife(cells, cols, rows)
        if (pointer) {
          for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [-1, 1], [1, -1]]) {
            const x = Math.floor(pointer.x) + dx
            const y = Math.floor(pointer.y) + dy
            if (x >= 0 && y >= 0 && x < cols && y < rows) cells[y * cols + x] = 1
          }
        }
      }
      draw(time)
    }

    // Runs only while it is on screen. With reduced motion it is a still picture, redrawn when the minute may change.
    const play = () => {
      cancelAnimationFrame(frame)
      if (!visible || cols === 0) return
      if (calm) draw(performance.now())
      else frame = requestAnimationFrame(tick)
    }
    const still = calm ? window.setInterval(play, 5000) : 0

    const size = new ResizeObserver(() => {
      const ratio = Math.min(2, window.devicePixelRatio)
      canvas.width = canvas.clientWidth * ratio
      canvas.height = canvas.clientHeight * ratio
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      const nextCols = Math.floor(canvas.clientWidth / CELL)
      const nextRows = Math.floor(canvas.clientHeight / CELL)
      if (nextCols !== cols || nextRows !== rows) {
        cols = nextCols
        rows = nextRows
        light = new Float32Array(cols * rows)
        accent = new Uint8Array(cols * rows)
        cells = seedLife(cols, rows)
      }
      play()
    })
    size.observe(canvas)
    const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; play() })
    seen.observe(canvas)

    const at = (event: PointerEvent): Point => {
      const box = canvas.getBoundingClientRect()
      return { x: (event.clientX - box.left) / CELL - 0.5, y: (event.clientY - box.top) / CELL - 0.5 }
    }
    const move = (event: PointerEvent) => { pointer = at(event) }
    const leave = () => { pointer = null }
    canvas.addEventListener('pointermove', move)
    canvas.addEventListener('pointerleave', leave)
    pressRef.current = () => {
      const time = performance.now()
      if (!calm) ripples.push({ ...(pointer ?? { x: cols / 2, y: rows / 2 }), start: time })
      turn(time)
      if (calm) play()
    }

    return () => {
      cancelAnimationFrame(frame)
      window.clearInterval(still)
      size.disconnect()
      seen.disconnect()
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerleave', leave)
    }
  }, [])

  return (
    <button
      type='button'
      data-no-snap=''
      aria-label='Dot display: the time in Ho Chi Minh City, Boo and the Game of Life. Press for the next picture.'
      onClick={() => pressRef.current()}
      className={className}
    >
      <canvas ref={canvasRef} aria-hidden='true' className='absolute inset-0 size-full' />
    </button>
  )
}
