import { buildProjectSections } from '@/data/projects-page'
import { STARTERS } from '@/data/starters'

/** A section of the page (`#id`), for the header's second row (section-bar.tsx). */
export type PageSection = { id: string, label: string }

export const USES_SECTIONS: PageSection[] = ['workflow', 'agents', 'review-loop', 'qa', 'superpowers', 'skills', 'mcp', 'context', 'orchestration', 'stack']
  .map((id) => ({ id, label: id === 'qa' || id === 'mcp' ? id.toUpperCase() : id[0].toUpperCase() + id.slice(1).replace('-', ' ') }))

export const STARTER_SECTIONS: PageSection[] = STARTERS.map((s) => ({ id: s.repo, label: s.title }))

const PROJECT_LABEL: Record<string, string> = {
  'tien-dat-portfolio': 'Portfolio',
  eoffice: 'E-Office',
  'digital-library': 'Library',
  'tangni-web': 'TangNi',
  'xn2-admin': 'XN2',
  betatruyen: 'BetaTruyen',
}

export const PROJECT_SECTIONS: PageSection[] = buildProjectSections().map(({ id, title }) => ({ id, label: PROJECT_LABEL[id] ?? title }))

const release = (...ids: string[]): PageSection[] => ids.map((id) => ({ id, label: id[0].toUpperCase() + id.slice(1) }))
export const RELEASE_SECTIONS = {
  '/22nd': release('download', 'specs', 'install'),
  '/22nd-dynamic': release('download', 'specs', 'features', 'install'),
}
