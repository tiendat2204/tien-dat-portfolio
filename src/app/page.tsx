import { AgentSwarmLazy } from '@/components/agent-swarm-lazy'
import type { CSSProperties } from 'react'
import { ShellPrompt } from '@/components/shell-prompt'
import { ProjectCard } from '@/components/project-card'
import { ResumeCard } from '@/components/resume-card'
import { DATA } from '@/data/resume'
import { RELEASE_22ND } from '@/data/22nd-release'
import { RELEASE_22ND_DYNAMIC } from '@/data/22nd-dynamic-release'
import { countLabel, getReleaseDownloads } from '@/lib/stats'
import Markdown from 'react-markdown'
import { BlurFade } from '@/components/magicui/blur-fade'
import SkillsSection from './section/skills-section'
import WorkSection from '@/app/section/work-section'
import { AwardsSection } from '@/app/section/awards-section'
import BlogSection from '@/app/section/blog-section'
import ComponentsSection from '@/app/section/components-section'
import { BLUR_FADE_DELAY, SITE_INFO } from '@/data/config'
import { SEO_PROFILE } from '@/data/seo'
import { buildPageMetadata } from '@/lib/seo/metadata'
import { buildProfilePageJsonLd } from '@/lib/seo/jsonld'
import { USER } from '@/data/user'
import { GitHubContributions } from './section/github-contributions'
import { InsightsSection } from './section/insights-section'
import { HowIBuildSection } from './section/how-i-build-section'
import { SectionHead } from '@/components/section-head'
import { HashScroll } from '@/components/hash-scroll'
import { SectionBar } from '@/components/section-bar'
import { HOME_SECTIONS } from '@/data/home-sections'

export const metadata = buildPageMetadata({
  siteUrl: SITE_INFO.url,
  siteName: SEO_PROFILE.name,
  path: '/',
  title: SEO_PROFILE.homeTitle,
  description: SEO_PROFILE.description,
  absoluteTitle: true,
  type: 'profile',
  image: SEO_PROFILE.ogImage,
})

// Projects that ship a desktop app: their GitHub release downloads show on the card.
const PROJECT_RELEASE_REPOS: Record<string, string> = {
  [RELEASE_22ND.name]: RELEASE_22ND.repo,
  [RELEASE_22ND_DYNAMIC.name]: RELEASE_22ND_DYNAMIC.repo,
}

export default async function Page () {
  const downloads = Object.fromEntries(await Promise.all(
    Object.entries(PROJECT_RELEASE_REPOS).map(async ([title, repo]) => [title, countLabel(await getReleaseDownloads(repo), 'download')] as const)
  ))

  const profileJsonLd = buildProfilePageJsonLd({
    siteUrl: SITE_INFO.url,
    dateCreated: USER.dateCreated,
    dateModified: new Date().toISOString(),
  })

  return (
    <main className='relative flex min-w-0 flex-col gap-4 max-xl:mt-4'>
      <HashScroll />
      {/* Below xl, where the pinned panel and its section list are not beside the page. */}
      <SectionBar items={HOME_SECTIONS} />
      <script
        type='application/ld+json'
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(profileJsonLd).replace(/</g, '\\u003c'),
        }}
      />

      <section id='about' className='tile relative'>
        <div className='border-b'>
          <div className='hero-fade' style={{ '--hero-delay': '0.1s' } as CSSProperties}>
            <SectionHead index={1} total={10} title='About' />
          </div>
        </div>

        <div className='p-4'>
          <ShellPrompt command='cat about.md'>
            <div className='my-3' data-jsx='<Markdown>{DATA.summary}</Markdown>'>
              <Markdown className='prose max-w-full text-pretty font-ibm text-sm text-muted-foreground -tracking-tighter dark:prose-invert'>
                {DATA.summary}
              </Markdown>
            </div>
          </ShellPrompt>
        </div>
      </section>
      <section id='skills' className='tile relative'>
        <div className='border-b'>
          <BlurFade delay={BLUR_FADE_DELAY * 3} offset={0}>
            <SectionHead index={2} total={10} title='Skills' />
          </BlurFade>
        </div>

        <SkillsSection />

      </section>
      <HowIBuildSection />
      <GitHubContributions />
      <InsightsSection />

      <section
        id='work'
        className='tile relative font-ibm'
      >
        <div className='flex min-h-0 flex-col'>
          <div className='border-b'>
            <BlurFade delay={BLUR_FADE_DELAY * 5} offset={0}>
              <SectionHead index={5} total={10} title='Experience' />
            </BlurFade>
          </div>
          <WorkSection />
        </div>
      </section>
      <section
        id='education'
        className='tile relative font-ibm'
      >
        <div className='border-b'>
          <BlurFade delay={BLUR_FADE_DELAY * 7}>
            <SectionHead index={6} total={10} title='Education' />
          </BlurFade>
        </div>
        <div className='relative p-4 space-y-4'>
          {DATA.education.map((education, id) => (
            <div key={`${education.school}-${education.degree}`}>
              <BlurFade delay={BLUR_FADE_DELAY * 8 + id * 0.05}>
                <ResumeCard
                  key={education.school}
                  href={education.href}
                  logoUrl={education.logoUrl}
                  altText={education.school}
                  title={education.school}
                  description={education.description}
                  technologies={
                  'technologies' in education ? education.technologies : []
                }
                  subtitle={education.degree}
                  isExpanded={false}
                  period={`${education.start} - ${education.end}`}
                />
              </BlurFade>
            </div>
          ))}
        </div>
      </section>

      <section
        id='projects'
        className='tile relative font-ibm'
      >
        <div className='border-b'>
          <BlurFade delay={BLUR_FADE_DELAY * 11}>
            <SectionHead index={7} total={10} title='Project' link={{ href: '/projects', label: 'all projects' }} />
          </BlurFade>
        </div>
        <div className='grid grid-cols-1  '>
          {DATA.projects.map((project, id) => (
            <BlurFade
              key={project.title}
              delay={BLUR_FADE_DELAY * 12 + id * 0.05}
            >
              <ProjectCard
                href={project.href}
                key={project.title}
                title={project.title}
                logoUrl={project.logoUrl}
                positions={project.positions}
                image={'image' in project ? project.image : undefined}
                invertInLight={'invertInLight' in project ? project.invertInLight : undefined}
                lightPlate={'lightPlate' in project ? project.lightPlate : undefined}
                links={project.links}
                downloads={downloads[project.title]}
              />
            </BlurFade>
          ))}
        </div>
      </section>
      <ComponentsSection />
      <AwardsSection />

      <BlogSection />

      <AgentSwarmLazy />
    </main>
  )
}
