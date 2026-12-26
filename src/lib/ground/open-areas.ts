export type Box = { left: number, top: number, right: number, bottom: number }

// The parts of the window no solid tile covers. The ground is drawn only there. `inset` shrinks every tile, so the
// ground still shows behind its round corners.
export function openAreas (width: number, height: number, tiles: Box[], inset: number): Box[] {
  const covers = tiles
    .map((t) => ({ left: Math.max(0, t.left + inset), top: Math.max(0, t.top + inset), right: Math.min(width, t.right - inset), bottom: Math.min(height, t.bottom - inset) }))
    .filter((t) => t.right > t.left && t.bottom > t.top)
    .sort((a, b) => a.top - b.top)
  const edges = [...new Set([0, width, ...covers.flatMap((t) => [t.left, t.right])])].sort((a, b) => a - b)
  const areas: Box[] = []
  for (let i = 0; i < edges.length - 1; i++) {
    const left = edges[i]; const right = edges[i + 1]
    let y = 0
    const open = (bottom: number) => { if (bottom > y) areas.push({ left, top: y, right, bottom }) }
    for (const t of covers) {
      if (t.left > left || t.right < right) continue
      open(t.top)
      y = Math.max(y, t.bottom)
    }
    open(height)
  }
  return areas
}
