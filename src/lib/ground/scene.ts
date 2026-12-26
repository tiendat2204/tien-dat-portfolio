import { openAreas, type Box } from './open-areas'
import { LAND, LOOK, VERTEX } from './shaders'

const CELL = 3 // px per texel of the height map
const CORNER = 20 // the tiles' radius
const IDLE = 1000 / 30 // ms between frames while nothing but the water moves
const BUDGET = 16 // ms the graphics card may spend on one frame of the ground
const SLEEP = 20_000 // after this long without input the ground holds still
const UNIFORMS = ['mouse', 'grid', 'time', 'dark', 'shift', 'water', 'near', 'scale', 'height', 'quake', 'land'] as const

type Program = { program: WebGLProgram, at: Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null> }

// Draws the ground behind the tiles: land that rises under the cursor, and water that rises as the page scrolls.
// Returns null where WebGL would run on the CPU; the plain ground stays.
export function startGround (canvas: HTMLCanvasElement): (() => void) | null {
  const gl = canvas.getContext('webgl2', { antialias: false, depth: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true })
  if (!gl || !(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))) return null
  const compiled = gl.getExtension('KHR_parallel_shader_compile')
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches

  const link = (source: string) => {
    const program = gl.createProgram()
    for (const [type, text] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, source]] as const) {
      const shader = gl.createShader(type)!
      gl.shaderSource(shader, text)
      gl.compileShader(shader)
      gl.attachShader(program, shader)
    }
    gl.linkProgram(program)
    return program
  }
  const linking = [link(LAND), link(LOOK)]
  let programs: Program[] | null = null

  const texture = gl.createTexture(); const buffer = gl.createFramebuffer()
  const scales = [Math.min(devicePixelRatio, 1.5), 1, 0.75].filter((s, i, all) => i === 0 || s < all[i - 1])
  let scale = scales.shift()!
  let grid: [number, number] = [0, 0]

  const mouse = { x: 0, y: 0, toX: 0, toY: 0, near: 0, toNear: 0 }
  const quake = { x: 0, y: 0, at: -Infinity }
  const reveals = new WeakMap<Element, number>()
  let water = -1; let frame = 0; let drawn = 0; let busyUntil = 0; let awakeUntil = 0; let late = 0; let fence: WebGLSync | null = null; let lastScroll = scrollY; let stopped = false

  // A section that still fades in (ui-effects.tsx) lets the ground through.
  const covers = (tile: Element, now: number) => {
    if (!tile.hasAttribute('data-reveal')) return true
    if (!tile.hasAttribute('data-revealed')) return false
    if (!reveals.has(tile)) reveals.set(tile, now)
    return now - reveals.get(tile)! > 700
  }

  function resize () {
    const w = Math.round(innerWidth * scale); const h = Math.round(innerHeight * scale)
    if (canvas.width !== w || canvas.height !== h) Object.assign(canvas, { width: w, height: h })
    const next: [number, number] = [Math.ceil(innerWidth / CELL) + 6, Math.ceil(innerHeight / CELL) + 6]
    if (next[0] === grid[0] && next[1] === grid[1]) return
    grid = next
    gl!.bindTexture(gl!.TEXTURE_2D, texture)
    gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.R16F, grid[0], grid[1], 0, gl!.RED, gl!.HALF_FLOAT, null)
    for (const side of [gl!.TEXTURE_WRAP_S, gl!.TEXTURE_WRAP_T]) gl!.texParameteri(gl!.TEXTURE_2D, side, gl!.CLAMP_TO_EDGE)
    for (const filter of [gl!.TEXTURE_MIN_FILTER, gl!.TEXTURE_MAG_FILTER]) gl!.texParameteri(gl!.TEXTURE_2D, filter, gl!.LINEAR)
    gl!.bindFramebuffer(gl!.FRAMEBUFFER, buffer)
    gl!.framebufferTexture2D(gl!.FRAMEBUFFER, gl!.COLOR_ATTACHMENT0, gl!.TEXTURE_2D, texture, 0)
  }

  function setUniforms ({ program, at }: Program, now: number) {
    const age = (now - quake.at) / 1000
    gl!.useProgram(program)
    gl!.uniform2f(at.mouse, mouse.x, mouse.y)
    gl!.uniform2f(at.grid, ...grid)
    gl!.uniform1f(at.time, 40 + (still ? 0 : now / 1000))
    gl!.uniform1f(at.dark, document.documentElement.classList.contains('dark') ? 1 : 0)
    gl!.uniform1f(at.shift, still ? 0 : scrollY * 0.3)
    gl!.uniform1f(at.water, water)
    gl!.uniform1f(at.near, mouse.near)
    gl!.uniform1f(at.scale, scale)
    gl!.uniform1f(at.height, canvas.height)
    gl!.uniform3f(at.quake, quake.x, quake.y, age < 4 ? age : -1)
    gl!.uniform1i(at.land, 0)
  }

  function draw (now: number, step: number) {
    // Same easing at any frame rate.
    const ease = (from: number, to: number, speed: number) => still ? to : from + (to - from) * (1 - Math.exp(-step * speed))
    mouse.x = ease(mouse.x, mouse.toX, 0.0057)
    mouse.y = ease(mouse.y, mouse.toY, 0.0057)
    mouse.near = ease(mouse.near, mouse.toNear, 0.0031)
    const room = document.documentElement.scrollHeight - innerHeight
    const tide = 0.3 + 0.24 * (still || room <= 0 ? 0.25 : Math.min(1, Math.max(0, scrollY / room)))
    water = water < 0 ? tide : ease(water, tide, 0.0031)
    if (Math.abs(tide - water) > 0.001) busyUntil = Math.max(busyUntil, now + 100)

    // Read the page before touching the canvas. The still picture is drawn whole, since it is not redrawn on scroll.
    const tiles: Box[] = still ? [] : [...document.querySelectorAll('.tile, .glass-panel')].filter((tile) => covers(tile, now)).map((tile) => tile.getBoundingClientRect())
    // On a fast scroll the tiles can already be further along than what is read here, so more is drawn around them.
    const moved = Math.min(200, 2 * Math.abs(scrollY - lastScroll))
    lastScroll = scrollY
    const areas = openAreas(innerWidth, innerHeight, tiles, CORNER + moved)

    resize()
    gl!.disable(gl!.SCISSOR_TEST)
    gl!.bindFramebuffer(gl!.FRAMEBUFFER, buffer)
    gl!.viewport(0, 0, ...grid)
    setUniforms(programs![0], now)
    gl!.drawArrays(gl!.TRIANGLES, 0, 3)
    gl!.bindFramebuffer(gl!.FRAMEBUFFER, null)
    gl!.viewport(0, 0, canvas.width, canvas.height)
    gl!.bindTexture(gl!.TEXTURE_2D, texture)
    setUniforms(programs![1], now)
    gl!.enable(gl!.SCISSOR_TEST)
    for (const area of areas) {
      const left = Math.floor(area.left * scale); const bottom = Math.floor(canvas.height - area.bottom * scale)
      gl!.scissor(left, bottom, Math.ceil(area.right * scale) - left, Math.ceil(canvas.height - area.top * scale) - bottom)
      gl!.drawArrays(gl!.TRIANGLES, 0, 3)
    }
    canvas.dataset.on = ''
  }

  // Slow frames alone prove nothing: the page may be busy, or the browser saving power. So on a slow frame the graphics
  // card is asked whether it is still at work on the ground. If it often is, the ground gets fewer pixels, and in the
  // end the plain ground.
  function time () {
    if (fence) return
    const start = performance.now()
    fence = gl!.fenceSync(gl!.SYNC_GPU_COMMANDS_COMPLETE, 0)
    gl!.flush()
    const check = () => {
      if (stopped || !fence) return
      const done = gl!.getSyncParameter(fence, gl!.SYNC_STATUS) !== gl!.UNSIGNALED
      const over = !done && performance.now() - start > BUDGET
      if (!done && !over) { setTimeout(check, 4); return }
      gl!.deleteSync(fence)
      fence = null
      late = over ? late + 1 : Math.max(0, late - 1)
      if (late < 6) return
      late = 0
      const next = scales.shift()
      if (next) scale = next
      else stop()
    }
    setTimeout(check, 4)
  }

  function tick (now: number) {
    frame = 0
    if (stopped) return
    if (!programs) {
      if (compiled && !linking.every((p) => gl!.getProgramParameter(p, compiled.COMPLETION_STATUS_KHR))) { frame = requestAnimationFrame(tick); return }
      if (!linking.every((p) => gl!.getProgramParameter(p, gl!.LINK_STATUS))) { stop(); return }
      programs = linking.map((program) => ({ program, at: Object.fromEntries(UNIFORMS.map((name) => [name, gl!.getUniformLocation(program, name)])) as Program['at'] }))
    }
    const busy = now < busyUntil; const step = now - drawn
    // While something moves, every frame is drawn: at half the page's rate the ground would shake against the tiles.
    // 2ms of slack: frames never land exactly on time.
    if (busy || step >= IDLE - 2) {
      drawn = now
      draw(now, Math.min(step, 100))
      if (busy && step > 18) time() // below 60 a second
    }
    if (!still && now < awakeUntil) frame = requestAnimationFrame(tick)
  }

  function wake (busy = 0) {
    const now = performance.now()
    busyUntil = Math.max(busyUntil, now + busy)
    awakeUntil = now + SLEEP
    if (!stopped) frame ||= requestAnimationFrame(tick)
  }

  const events = new AbortController(); const on = { passive: true, signal: events.signal }
  if (!still) {
    addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return
      if (!mouse.toNear) Object.assign(mouse, { x: e.clientX, y: e.clientY })
      Object.assign(mouse, { toX: e.clientX, toY: e.clientY, toNear: 1 })
      wake(900)
    }, on)
    document.documentElement.addEventListener('pointerleave', () => { mouse.toNear = 0; wake(900) }, on)
    addEventListener('pointerdown', (e) => {
      if ((e.target as Element).closest('.tile, .glass-panel, header, a, button, [role="dialog"], [data-agent-home]')) return
      Object.assign(quake, { x: e.clientX, y: e.clientY, at: performance.now() })
      wake(3000)
    }, on)
    addEventListener('scroll', () => wake(300), on)
  }
  addEventListener('resize', () => wake(), on)
  canvas.addEventListener('webglcontextlost', () => stop(), on)
  const theme = new MutationObserver(() => wake())
  theme.observe(document.documentElement, { attributeFilter: ['class'] })

  function stop () {
    if (stopped) return
    stopped = true
    cancelAnimationFrame(frame)
    events.abort()
    theme.disconnect()
    delete canvas.dataset.on
  }

  wake()
  return stop
}
