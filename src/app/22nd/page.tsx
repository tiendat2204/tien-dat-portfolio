import Image from 'next/image'

import { Command, InstallSection, InstallStep, ReleaseFrame, ReleaseHero, ReleaseSpecs } from '@/components/release/release-parts'
import { HashScroll } from '@/components/hash-scroll'
import { SectionBar } from '@/components/section-bar'
import { RELEASE_SECTIONS } from '@/data/page-sections'
import { RELEASE_22ND as RELEASE } from '@/data/22nd-release'
import { SITE_INFO } from '@/data/config'
import { SEO_PROFILE } from '@/data/seo'
import { buildPageMetadata } from '@/lib/seo/metadata'
import { formatCount, getReleaseDownloads } from '@/lib/stats'
import { cn } from '@/lib/utils'

import screenshotDark from '../../../public/22nd/workspace-0.2.0-dark.png'
import screenshotLight from '../../../public/22nd/workspace-0.2.0-light.png'

const DESCRIPTION = `Download ${RELEASE.name} ${RELEASE.version}: a native workspace for coding agents, built with ${RELEASE.stack}. macOS Apple Silicon and Windows x64.`

export const metadata = buildPageMetadata({
  siteUrl: SITE_INFO.url,
  siteName: SEO_PROFILE.name,
  path: '/22nd',
  title: `${RELEASE.name} – download`,
  description: DESCRIPTION,
})

// From the v0.2.0 release notes (macOS).
const KEYS: [string, string][] = [
  ['⌘T', 'New tab in the focused folder'],
  ['⌘K', 'Worktree and tab picker'],
  ['⇧⌘P', 'Command palette'],
  ['⌘/', 'Toggle sidebar'],
  ['⇧⌘S', 'Sidebar ↔ horizontal tabs'],
  ['⇧⌘T', 'Reopen closed tab'],
]

export default async function TwentySecondPage () {
  return (
    <ReleaseFrame release={RELEASE} path='/22nd'>
      <HashScroll />
      <SectionBar after='download' items={RELEASE_SECTIONS['/22nd']} />
      <ReleaseHero release={RELEASE} />

      <section id='specs' aria-label='Screenshot and spec sheet' className='tile relative grid'>
        <figure className='bg-foreground/[0.03] p-4'>
          {/* Real 0.2.0 captures (fake repos, throwaway home), one per app scheme to match the site theme. */}
          {[
            { src: screenshotLight, className: 'dark:hidden' },
            { src: screenshotDark, className: 'hidden dark:block' },
          ].map(({ src, className }) => (
            <Image
              key={className}
              src={src}
              alt={`${RELEASE.name} ${RELEASE.version} workspace: nine repos in the sidebar, each tab a row under its worktree, and a zsh pane showing git log and git status`}
              sizes='(min-width: 1024px) 60vw, 100vw'
              placeholder='blur'
              className={cn('h-auto w-full rounded-xl border bg-background', className)}
            />
          ))}
        </figure>
        <ReleaseSpecs release={RELEASE} downloads={formatCount(await getReleaseDownloads(RELEASE.repo))} />
      </section>

      <InstallSection release={RELEASE} index={2} total={2}>
        <InstallStep label={`macOS ${RELEASE.version} · ad-hoc signed`}>
          <p className='mt-3'>Not notarized yet. Unzip, move <code>22nd.app</code> to Applications, then right-click it and choose Open the first time. Or clear the quarantine flag:</p>
          <Command>xattr -dr com.apple.quarantine /Applications/22nd.app</Command>
        </InstallStep>
        <InstallStep label='Windows 0.1.0 · unsigned preview'>
          <p className='mt-3'>Windows stays on the 0.1.0 egui preview until its gpui port. Unzip and run <code>22nd.exe</code>. SmartScreen may warn about the unsigned download: More info → Run anyway.</p>
          <p className='mt-3 text-muted-foreground'>No daemon on Windows yet: its PowerShell terminals close with the app.</p>
        </InstallStep>
        <InstallStep label={`Keys · macOS ${RELEASE.version}`} last>
          <dl className='mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5'>
            {KEYS.map(([keys, action]) => (
              <div key={keys} className='contents'>
                <dt><kbd className='rounded-md border bg-muted/40 px-1.5 py-0.5 text-xs'>{keys}</kbd></dt>
                <dd className='text-muted-foreground'>{action}</dd>
              </div>
            ))}
          </dl>
        </InstallStep>
      </InstallSection>
    </ReleaseFrame>
  )
}
