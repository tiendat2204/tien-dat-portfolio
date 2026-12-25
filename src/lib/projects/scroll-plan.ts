export type ScrollMode = 'pinned' | 'stacked' | 'static'

export const PIN_VIEWPORTS = 1.5
export const PIN_MIN_WIDTH = 1024
// The header with its section row (8 + 82) and a gap of 8. globals.css repeats it as the sections' scroll margin.
export const PIN_TOP_OFFSET = 98

export function scrollPlan (width: number, reducedMotion: boolean): ScrollMode {
  if (reducedMotion) return 'static'
  if (width < PIN_MIN_WIDTH) return 'stacked'
  return 'pinned'
}

// The copy scrolls past and the figure stays while its scene plays, in the middle of the room under the header (90px).
export const PIN_START = 'center center+=45'
