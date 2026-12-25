import Image from 'next/image'
import Link from 'next/link'
import { Suspense } from 'react'

import { Back } from '@/app/blog/back'
import { Icons } from '@/components/icons'

import { DiagramSlot } from '@/components/projects/diagram/diagram-slot'
import { DiagramDefs } from '@/components/projects/diagram/parts'
import { ProjectsScroller } from '@/components/projects/projects-scroller'
import { SectionBar } from '@/components/section-bar'
import { SITE_INFO } from '@/data/config'
import { buildProjectSections } from '@/data/projects-page'
import { PROJECT_SECTIONS } from '@/data/page-sections'
import { SEO_PROFILE } from '@/data/seo'
import { buildBreadcrumbJsonLd, buildProjectsCollectionJsonLd } from '@/lib/seo/jsonld'
import { buildPageMetadata } from '@/lib/seo/metadata'

export const metadata = buildPageMetadata({
  siteUrl: SITE_INFO.url,
  siteName: SEO_PROFILE.name,
  path: '/projects',
  title: 'Projects',
  description: 'Selected projects by Tien Dat: what each one is, the stack behind it and where to see it live.',
})

const KIND: Record<string, string> = {
  '22nd': 'desktop',
  '22nd-dynamic': 'desktop',
  'tien-dat-portfolio': 'site',
  agrita: 'saas',
  eoffice: 'workflow',
  'digital-library': 'library',
  'agrita-mobile': 'mobile',
  'tangni-web': 'admin',
  'xn2-admin': 'admin',
  betatruyen: 'forum',
}

// Techs without a logo file show a square monogram tile (name in the tooltip), the same 24px box as the logos.
const monogram = (name: string) => {
  const words = name.split(/[\s_-]+/).filter(Boolean)
  return (words.length > 1 ? words.map(word => word[0]).join('').slice(0, 2) : name.slice(0, 2)).toLowerCase()
}

export default function ProjectsPage () {
  const sections = buildProjectSections()
  const jsonLd = [
    buildBreadcrumbJsonLd(SITE_INFO.url, [{ name: 'Home', path: '/' }, { name: 'Projects', path: '/projects' }]),
    buildProjectsCollectionJsonLd(SITE_INFO.url, sections.map(section => ({ id: section.id, title: section.title, description: section.summary[0] }))),
  ]
  return (
    <main>
      <script
        type='application/ld+json'
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <section id='projects-header' className='tile relative'>
        <div className='flex items-center justify-between border-b'>
          <div className='px-4'>
            <Suspense>
              <Back />
            </Suspense>
          </div>
          <div className='mr-4 size-6'>
            <Icons.Logo />
          </div>
        </div>
        <div className='px-4 pt-10 pb-6'>
          <p className='font-ibm text-sm text-muted-foreground'>Selected work</p>
          <h1 className='font-doto text-5xl font-extrabold leading-tight md:text-6xl'>projects</h1>
          <p className='mt-2 max-w-2xl font-ibm text-sm text-muted-foreground'>What each project is and the stack behind it, one scroll at a time.</p>
        </div>
      </section>
      <nav id='project-index' aria-label='Projects' className='tile relative mt-4'>
        <ol className='-mr-px grid grid-cols-2 sm:grid-cols-5'>
          {sections.map(section => (
            <li key={section.id} className='border-r border-b'>
              <a href={`#${section.id}`} className='group block h-full px-4 py-3 transition-colors hover:bg-foreground/[0.06]'>
                <span className='flex flex-wrap items-baseline justify-between gap-x-2'>
                  <span className='font-doto text-2xl font-extrabold leading-none'>{String(section.index).padStart(2, '0')}</span>
                  <span className='font-ibm text-[10px] uppercase tracking-wide text-muted-foreground'>{KIND[section.id]}</span>
                </span>
                <span className='mt-3 block font-ibm text-xs uppercase tracking-wide'>{PROJECT_SECTIONS.find(({ id }) => id === section.id)?.label}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
      <SectionBar replaces after='project-index' items={PROJECT_SECTIONS} />
      <DiagramDefs />
      <ProjectsScroller>
        {sections.map(section => (
          <div key={section.id} className='mt-4'>
            <section id={section.id} className='dg-section tile grid'>
              <div className='flex flex-col px-4 pt-8 pb-6'>
                <p className='text-xs tabular-nums text-muted-foreground'>{String(section.index).padStart(2, '0')}</p>
                <h2 className='mt-1 font-doto text-3xl font-extrabold leading-tight'>{section.title}</h2>
                <p className='text-sm text-muted-foreground'>{[section.role, section.company, section.period].filter(Boolean).join(' · ')}</p>
                <ul className='mt-4 list-disc space-y-1 pl-5 text-sm marker:text-muted-foreground'>
                  {section.summary.map(line => <li key={line}>{line}</li>)}
                </ul>
                <ul className='mt-4 flex flex-wrap gap-1.5'>
                  {section.technologies.map(tech => (
                    <li key={tech.name} title={tech.name} className='flex size-9 items-center justify-center gap-2 rounded-full bg-foreground/[0.05] text-xs'>
                      {tech.icon == null && <span className='grid size-6 place-items-center font-ibm text-[9px] leading-none'>{monogram(tech.name)}</span>}
                      {tech.icon != null && <Image src={`/icons/${tech.icon}`} alt={tech.name} width={24} height={24} className={tech.iconDark ? 'size-6 dark:hidden' : `size-6${tech.icon === 'skills/zustand.svg' ? ' dark:invert' : ''}`} />}
                      {tech.iconDark && <Image src={`/icons/${tech.iconDark}`} alt={tech.name} width={24} height={24} className='hidden size-6 dark:block' />}
                    </li>
                  ))}
                </ul>
                <ul className='mt-4 flex flex-wrap gap-2 text-xs empty:hidden'>
                  {section.links.map(link => (
                    <li key={link.href}>
                      {/* Site pages (e.g. the /22nd download page) open in place; outside links open a new tab. */}
                      {link.href.startsWith('/')
                        ? <Link href={link.href} className='glass-pill flex h-8 items-center rounded-full px-4 text-foreground/80 transition-colors hover:text-foreground'>{link.type}</Link>
                        : <a href={link.href} target='_blank' rel='noreferrer' className='glass-pill flex h-8 items-center rounded-full px-4 text-foreground/80 transition-colors hover:text-foreground'>{link.type}</a>}
                    </li>
                  ))}
                </ul>
              </div>
              <div data-pin='' className='flex min-w-0 items-center p-2'>
                <DiagramSlot figureId={section.figureId} />
              </div>
            </section>
          </div>
        ))}
      </ProjectsScroller>
    </main>
  )
}
