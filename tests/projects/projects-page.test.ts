import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import test from 'node:test'
import { buildProjectSections, PROJECT_PAGE_ENTRIES, toSection } from '../../src/data/projects-page'

test('buildProjectSections returns the page list in order with figures', () => {
  const sections = buildProjectSections()
  assert.deepEqual(sections.map(s => s.id), ['22nd', '22nd-dynamic', 'tien-dat-portfolio', 'agrita', 'eoffice', 'digital-library', 'agrita-mobile', 'tangni-web', 'xn2-admin', 'betatruyen'])
  assert.deepEqual(sections.map(s => s.index), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
  assert.deepEqual(sections.map(s => s.figureId), ['22nd', '22nd-dynamic', 'portfolio', 'agrita', 'eoffice', 'library', 'agrita-mobile', 'tangni', 'xn2', 'betatruyen'])
  assert.ok(sections.every(s => s.company.length > 0 && s.summary.length > 0))
  assert.equal(sections[9].company, 'VietDev Studio')
  assert.deepEqual(sections.map(s => s.period), ['Dec 2026 - Present', 'Dec 2026 - Present', 'June 2024 - Present', 'Jun 2025 - Present', 'Jun 2025 - Present', 'Jun 2025 - Present', undefined, undefined, undefined, 'Sep 2024 - Jun 2025'])
})

test('agrita-mobile is AgriTA Mobile and betatruyen leads with the owner statement', () => {
  const sections = buildProjectSections()
  const mobile = sections.find(s => s.id === 'agrita-mobile')
  assert.equal(mobile?.title, 'AgriTA Mobile')
  assert.equal(mobile?.role, 'Mobile Developer')
  assert.equal(mobile?.period, undefined)
  assert.ok(mobile?.summary.some(l => l.includes('field workers')))
  assert.ok(!mobile?.summary.some(l => /attendance|HR|face/i.test(l)))
  assert.deepEqual(mobile?.links, [])
  const beta = sections.find(s => s.id === 'betatruyen')
  assert.equal(beta?.summary[0], 'Built and maintained a story community forum with over 10,000 users, supporting reading, community interaction and content sharing')
  assert.ok(beta?.technologies.some(t => t.name === 'Django'))
  assert.ok(!beta?.technologies.some(t => ['Dragonfly', 'Celery', 'RabbitMQ'].includes(t.name)))
})

test('agrita, the library and tangni describe the real repos', () => {
  const sections = buildProjectSections()
  const text = (id: string) => sections.find(s => s.id === id)?.summary.join('\n') ?? ''
  const techs = (id: string) => sections.find(s => s.id === id)?.technologies.map(t => t.name) ?? []
  const agrita = text('agrita')
  assert.match(agrita, /land lot, crop season, harvest lot/)
  assert.match(agrita, /TA Farm/)
  assert.match(agrita, /TA Market/)
  assert.match(agrita, /Vite SPA/)
  assert.match(agrita, /Next\.js 16/)
  assert.match(agrita, /Geoman/)
  assert.ok(!/NestJS|Drizzle/.test(agrita))
  assert.ok(!techs('agrita').some(n => /NestJS|Drizzle/.test(n)))
  assert.ok(techs('agrita').includes('Vite'))
  assert.ok(techs('agrita').includes('Zustand'))
  const library = text('digital-library')
  assert.match(library, /barcode/)
  assert.match(library, /40,000\+ books with 1,000\+ active users/)
  assert.ok(techs('digital-library').includes('Redux Toolkit'))
  const tangni = text('tangni-web')
  assert.match(tangni, /secretary reviews/)
  assert.match(tangni, /Vite SPA/)
  assert.ok(techs('tangni-web').includes('Zustand'))
})

test('22nd leads the list with its real facts and links', () => {
  const [first] = buildProjectSections()
  assert.equal(first.id, '22nd')
  assert.equal(first.title, '22nd')
  assert.equal(first.role, 'Personal Project')
  assert.equal(first.company, 'Desktop app')
  assert.equal(first.period, 'Dec 2026 - Present')
  const text = first.summary.join('\n')
  assert.match(text, /coding agents \(Claude Code, Codex\)/)
  assert.match(text, /Unix socket/)
  assert.match(text, /ConPTY with Job Objects/)
  assert.match(text, /about 107 MB for app and daemon/)
  assert.match(text, /over 3,300 automated tests/)
  assert.ok(!/orca/i.test(text))
  assert.deepEqual(first.technologies.map(t => t.name), ['Rust', 'gpui', 'egui', 'libghostty-vt', 'Zig', 'alacritty_terminal', 'portable-pty', 'Git', 'macOS', 'Windows', 'GitHub'])
  // Every 22nd tech shows a real logo file, never the monogram fallback.
  for (const t of first.technologies) {
    assert.ok(t.icon && existsSync(new URL(`../../public/icons/${t.icon}`, import.meta.url)), `${t.name} has no logo file`)
  }
  assert.deepEqual(first.links, [
    { type: 'Download', href: '/22nd' },
    { type: 'Source', href: 'https://github.com/tiendat2204/22nd' },
    { type: 'Releases', href: 'https://github.com/tiendat2204/22nd/releases' },
  ])
})

test('22nd Dynamic follows 22nd with its real facts and links', () => {
  const section = buildProjectSections()[1]
  assert.equal(section.id, '22nd-dynamic')
  assert.equal(section.title, '22nd Dynamic')
  assert.equal(section.company, 'Desktop app')
  const text = section.summary.join('\n')
  assert.match(text, /Dynamic Island for macOS and Windows/)
  assert.match(text, /Claude Code and Codex/)
  assert.match(text, /about 13 MB on Windows/)
  assert.match(text, /no web view/)
  // A short entry: at most five tight bullets, and only techs with a real logo file (no monogram chips).
  assert.ok(section.summary.length <= 5)
  assert.ok(section.summary.every(l => l.split(/\s+/).length <= 16), 'a 22nd Dynamic bullet runs past 16 words')
  for (const t of section.technologies) {
    assert.ok(t.icon && existsSync(new URL(`../../public/icons/${t.icon}`, import.meta.url)), `${t.name} has no logo file`)
  }
  assert.deepEqual(section.links, [
    { type: 'Download', href: '/22nd-dynamic' },
    { type: 'Source', href: 'https://github.com/tiendat2204/22nd-dynamic' },
    { type: 'Releases', href: 'https://github.com/tiendat2204/22nd-dynamic/releases' },
  ])
})

test('toSection tolerates an entry without a figure', () => {
  const [entry] = PROJECT_PAGE_ENTRIES
  const section = toSection({ ...entry, id: 'unknown-thing', figureId: undefined }, 1)
  assert.equal(section.id, 'unknown-thing')
  assert.equal(section.figureId, undefined)
})
