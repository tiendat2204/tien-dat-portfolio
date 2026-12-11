import Image from 'next/image'

import { SectionHead } from '@/components/section-head'
import { Command, HatchEnd, InstallSection, InstallStep, ReleaseFrame, ReleaseHero, ReleaseSpecs, Rule } from '@/components/release/release-parts'
import { RELEASE_22ND_DYNAMIC as RELEASE } from '@/data/22nd-dynamic-release'
import { SITE_INFO } from '@/data/config'
import { SEO_PROFILE } from '@/data/seo'
import { buildPageMetadata } from '@/lib/seo/metadata'
import { formatCount, getReleaseDownloads } from '@/lib/stats'
import { cn } from '@/lib/utils'

import agentAskDark from '../../../public/22nd-dynamic/agent-ask-dark.webp'
import agentAskLight from '../../../public/22nd-dynamic/agent-ask-light.webp'
import calendarJoinDark from '../../../public/22nd-dynamic/calendar-join-dark.webp'
import calendarJoinLight from '../../../public/22nd-dynamic/calendar-join-light.webp'
import appIcon from '../../../public/22nd-dynamic/icon-256.png'
import longCommandDark from '../../../public/22nd-dynamic/long-command-dark.webp'
import longCommandLight from '../../../public/22nd-dynamic/long-command-light.webp'
import notchCompactDark from '../../../public/22nd-dynamic/notch-compact-dark.webp'
import notchCompactLight from '../../../public/22nd-dynamic/notch-compact-light.webp'
import nowPlayingDark from '../../../public/22nd-dynamic/now-playing-expanded-dark.webp'
import nowPlayingLight from '../../../public/22nd-dynamic/now-playing-expanded-light.webp'
import shelfDark from '../../../public/22nd-dynamic/widget-shelf-dark.webp'
import shelfLight from '../../../public/22nd-dynamic/widget-shelf-light.webp'
import splitIslandDark from '../../../public/22nd-dynamic/split-island-dark.webp'
import splitIslandLight from '../../../public/22nd-dynamic/split-island-light.webp'

const PATH = '/22nd-dynamic'
const DESCRIPTION = `Download ${RELEASE.name} ${RELEASE.version}: ${RELEASE.tagline.charAt(0).toLowerCase()}${RELEASE.tagline.slice(1)}, written in Rust. macOS 14+ universal; a Windows 11 x64 preview is coming soon.`

export const metadata = buildPageMetadata({
  siteUrl: SITE_INFO.url,
  siteName: SEO_PROFILE.name,
  path: PATH,
  title: `${RELEASE.name} – download`,
  description: DESCRIPTION,
})

// What the 0.2.0 island shows, from the owner's release facts and the repo's docs/HANDOFF.md.
const FEATURES: [string, string][] = [
  ['Now playing', 'Artwork, progress and controls for any app that reports to the system, with synced lyrics'],
  ['Split island', 'Two activities at once: a bubble splits off the island and merges back'],
  ['HUDs', 'Volume and brightness changes shown in the island'],
  ['Shelf', 'Drop files on the island to keep them at hand, then AirDrop or drag them out'],
  ['Calendar', 'Upcoming events with a Join button for the meeting link (macOS)'],
  ['Per-app volume', 'A volume slider for each app that is playing sound'],
  ['Agent status', 'Claude Code and Codex activity, with Allow / Deny for permission prompts'],
  ['AI usage ring', 'Claude Code and Codex quota as a ring, with the reset countdown'],
  ['Rex', 'Rex integration, with a card when a long-running terminal command finishes'],
]

// Each shot has a light and a dark backdrop; the one matching the site theme shows.
const HERO = {
  light: nowPlayingLight,
  dark: nowPlayingDark,
  alt: `${RELEASE.name} expanded island playing a demo track: artwork, title, progress bar, playback controls and synced lyrics`,
}

const SHOTS = [
  { light: notchCompactLight, dark: notchCompactDark, alt: `${RELEASE.name} compact island merged with a MacBook notch, showing the current lyric and a level meter` },
  { light: splitIslandLight, dark: splitIslandDark, alt: `${RELEASE.name} split island: the media pill with a charging bubble beside it` },
  { light: agentAskLight, dark: agentAskDark, alt: `${RELEASE.name} Claude Code permission card for a two-line command, with Always Allow, Deny and Allow` },
  { light: calendarJoinLight, dark: calendarJoinDark, alt: `${RELEASE.name} meeting card for a standup starting in one minute, with a Join button` },
  { light: longCommandLight, dark: longCommandDark, alt: `${RELEASE.name} card saying cargo build finished after 3 minutes 34 seconds` },
  { light: shelfLight, dark: shelfDark, alt: `${RELEASE.name} Shelf holding four files, with AirDrop and Clear buttons` },
]

const THEMES = [
  { key: 'light', className: 'dark:hidden' },
  { key: 'dark', className: 'hidden dark:block' },
] as const

export default async function TwentySecondDynamicPage () {
  return (
    <ReleaseFrame release={RELEASE} path={PATH} applicationCategory='UtilitiesApplication'>
      <ReleaseHero
        release={RELEASE}
        icon={<Image src={appIcon} alt='' priority className='size-14 shrink-0 md:size-20' />}
      />

      <Rule middle />
      <section aria-label='Screenshots and spec sheet' className='relative grid screen-line-after lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]'>
        <figure className='flex flex-col gap-4 bg-lines-pattern-light bg-[length:30px_30px] bg-repeat p-4 dark:bg-lines-pattern lg:gap-6 lg:p-8'>
          {/* Captures of the app's demo mode (made-up track, fake meeting and agent), from the README (docs/screenshots). */}
          {THEMES.map(({ key, className }) => (
            <Image
              key={key}
              src={HERO[key]}
              alt={HERO.alt}
              sizes='(min-width: 1024px) 60vw, 100vw'
              placeholder='blur'
              className={cn('h-auto w-full border bg-background', className)}
            />
          ))}
          <div className='grid grid-cols-2 gap-4 lg:gap-6'>
            {SHOTS.map(shot => THEMES.map(({ key, className }) => (
              <Image
                key={`${shot.alt}-${key}`}
                src={shot[key]}
                alt={shot.alt}
                sizes='(min-width: 1024px) 30vw, 50vw'
                placeholder='blur'
                className={cn('h-auto w-full border bg-background', className)}
              />
            )))}
          </div>
        </figure>
        <ReleaseSpecs release={RELEASE} downloads={formatCount(await getReleaseDownloads(RELEASE.repo))} />
      </section>

      <Rule />
      <section id='features' className='relative screen-line-after'>
        <div className='border-b py-4'>
          <SectionHead index={2} total={3} title='Features' />
        </div>
        <ul className='grid grid-cols-1 font-ibm text-sm sm:grid-cols-2 lg:grid-cols-3'>
          {FEATURES.map(([name, line]) => (
            <li key={name} className='border-b px-4 py-4 sm:odd:border-r lg:border-r lg:odd:border-r lg:[&:nth-child(3n)]:border-r-0 lg:px-8'>
              <p className='text-[11px] uppercase tracking-wide text-muted-foreground'>{name}</p>
              <p className='mt-1'>{line}</p>
            </li>
          ))}
        </ul>
        <p className='px-4 py-6 font-ibm text-sm text-muted-foreground lg:px-8'>
          Built by Trieu Tien Dat, inspired by Rex and developer workflows. Written in Rust for native performance: about 0 % CPU at idle, no web view.
        </p>
      </section>

      <Rule />
      <InstallSection release={RELEASE} index={3} total={3}>
        <InstallStep label={`macOS ${RELEASE.version} · unsigned`}>
          <p className='mt-3'>Not signed or notarized yet. Open the DMG, drag <code>22nd Dynamic.app</code> to Applications, then right-click it and choose Open the first time. Or clear the quarantine flag:</p>
          <Command>xattr -dr com.apple.quarantine &quot;/Applications/22nd Dynamic.app&quot;</Command>
        </InstallStep>
        <InstallStep label='Windows 11 · preview, coming soon'>
          <p className='mt-3'>The Windows 11 x64 build is not published yet; it will appear on the releases page. It is unsigned: unzip and run the app, and if SmartScreen warns, choose More info → Run anyway.</p>
        </InstallStep>
        <InstallStep label='Requirements' last>
          <ul className='mt-3 flex flex-col gap-1.5'>
            {RELEASE.platforms.map(p => (
              <li key={p.os}>
                {p.os} {p.minimum} {p.arch}
                {p.note && <span className='text-muted-foreground'> {p.note}</span>}
              </li>
            ))}
          </ul>
        </InstallStep>
      </InstallSection>

      <HatchEnd />
    </ReleaseFrame>
  )
}
