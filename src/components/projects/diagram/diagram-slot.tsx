import type { ComponentType, CSSProperties } from 'react'

import { TwentySecondDiagram } from '@/components/projects/diagram/22nd'
import { TwentySecondDynamicDiagram } from '@/components/projects/diagram/22nd-dynamic'
import { AgritaDiagram } from '@/components/projects/diagram/agrita'
import { AgritaMobileDiagram } from '@/components/projects/diagram/agrita-mobile'
import { BetatruyenDiagram } from '@/components/projects/diagram/betatruyen'
import { EofficeDiagram } from '@/components/projects/diagram/eoffice'
import { LibraryDiagram } from '@/components/projects/diagram/library'
import { PortfolioDiagram } from '@/components/projects/diagram/portfolio'
import { TangniDiagram } from '@/components/projects/diagram/tangni'
import { Xn2Diagram } from '@/components/projects/diagram/xn2'
import { DiagramDefs } from '@/components/projects/diagram/parts'
import type { FigureId } from '@/data/projects-page'

import '@/components/projects/diagram/diagram.css'

// One hand-drawn diagram per project; the section's scroll progress (`--p`) animates it (see anim.ts).
// `hues` are the project's own two colours: the first is its accent, both light the stage behind the drawing.
const DIAGRAMS: Record<FigureId, { fig: number, title: string, hint: string, hues: [string, string], Diagram: ComponentType }> = {
  '22nd': { fig: 1, title: 'workspace', hint: 'scroll to quit and reattach', hues: ['#7c6cf6', '#38a3ff'], Diagram: TwentySecondDiagram },
  '22nd-dynamic': { fig: 2, title: 'island', hint: 'scroll to split the island', hues: ['#f0559a', '#8b5cf6'], Diagram: TwentySecondDynamicDiagram },
  portfolio: { fig: 3, title: 'site', hint: 'scroll to publish a post', hues: ['#2f8bff', '#22d3c5'], Diagram: PortfolioDiagram },
  agrita: { fig: 4, title: 'trace', hint: 'scroll to trace a product', hues: ['#22b866', '#b5d334'], Diagram: AgritaDiagram },
  eoffice: { fig: 5, title: 'approval', hint: 'scroll to approve a document', hues: ['#f59324', '#f0566a'], Diagram: EofficeDiagram },
  library: { fig: 6, title: 'catalog', hint: 'scroll to catalog a book', hues: ['#e0607e', '#f7a65a'], Diagram: LibraryDiagram },
  'agrita-mobile': { fig: 7, title: 'field app', hint: 'scroll to sync the field journal', hues: ['#14b8a6', '#58c94a'], Diagram: AgritaMobileDiagram },
  tangni: { fig: 8, title: 'review', hint: 'scroll to review a profile', hues: ['#e8a21c', '#e8663c'], Diagram: TangniDiagram },
  xn2: { fig: 9, title: 'records', hint: 'scroll to open a bridge record', hues: ['#1fa2e8', '#5b6cf5'], Diagram: Xn2Diagram },
  betatruyen: { fig: 10, title: 'forum', hint: 'scroll to top up and collect', hues: ['#a855f7', '#f0559a'], Diagram: BetatruyenDiagram },
}

export function DiagramSlot ({ figureId }: { figureId?: FigureId }) {
  if (!figureId) return null
  const { fig, title, hint, hues: [accent, second], Diagram } = DIAGRAMS[figureId]
  const paint = { '--dg-h1': accent, '--dg-h2': second, '--dg-paint-accent': `url(#dg-accent-${figureId})`, '--dg-paint-wall': `url(#dg-wall-${figureId})` } as CSSProperties
  return (
    <figure data-figure={figureId} className='dg-stage' style={paint}>
      <DiagramDefs only={['accent', 'wall']} suffix={`-${figureId}`} />
      {/* On phones the drawing is wider than this and pans (projects-scroller.tsx). */}
      <div className='dg-stage-body' data-figure-pan=''>
        <Diagram />
      </div>
      <figcaption className='flex items-baseline justify-between gap-4 px-4 pb-3 font-ibm text-[11px] text-foreground/60'>
        <span className='flex shrink-0 items-baseline gap-2'><span className='font-doto text-sm font-extrabold leading-none text-foreground'>Fig {fig}</span>{title}</span>
        <span className='truncate'><span className='sm:hidden'>swipe ↔</span><span className='max-sm:hidden'>{hint}</span></span>
      </figcaption>
    </figure>
  )
}
