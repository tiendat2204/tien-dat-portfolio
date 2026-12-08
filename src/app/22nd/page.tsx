import { DownloadIcon } from 'lucide-react'
import Image from 'next/image'
import { Suspense } from 'react'

import { Back } from '@/app/blog/back'
import { Icon } from '@/components/Icon'
import { Icons } from '@/components/icons'
import { SectionHead } from '@/components/section-head'
import { RELEASE_22ND as RELEASE } from '@/data/22nd-release'
import { SITE_INFO } from '@/data/config'
import { SEO_PROFILE } from '@/data/seo'
import { buildBreadcrumbJsonLd, buildSoftwareApplicationJsonLd } from '@/lib/seo/jsonld'
import { buildPageMetadata } from '@/lib/seo/metadata'
import { cn } from '@/lib/utils'

import screenshotDark from '../../../public/22nd/workspace-0.2.0-dark.png'
import screenshotLight from '../../../public/22nd/workspace-0.2.0-light.png'
import { ShaValue } from './sha-value'

const SUBTITLE = `${RELEASE.tagline} · ${RELEASE.stack}`
const DESCRIPTION = `Download ${RELEASE.name} ${RELEASE.version}: a native workspace for coding agents, built with ${RELEASE.stack}. macOS Apple Silicon and Windows x64.`
const SOURCE = RELEASE.repo.replace(/^https:\/\//, '')

export const metadata = buildPageMetadata({
  siteUrl: SITE_INFO.url,
  siteName: SEO_PROFILE.name,
  path: '/22nd',
  title: `${RELEASE.name} – download`,
  description: DESCRIPTION,
})

const PLATFORM_ICON = { macos: Icons.Apple, windows: Icons.Windows }

// From the v0.2.0 release notes (macOS).
const KEYS: [string, string][] = [
  ['⌘T', 'New tab in the focused folder'],
  ['⌘K', 'Worktree and tab picker'],
  ['⇧⌘P', 'Command palette'],
  ['⌘/', 'Toggle sidebar'],
  ['⇧⌘S', 'Sidebar ↔ horizontal tabs'],
  ['⇧⌘T', 'Reopen closed tab'],
]

// A real tech logo, rendered the way /projects renders them: a light file plus an optional dark-theme file.
function Logo ({ icon, iconDark, alt }: { icon: string; iconDark?: string; alt: string }) {
  return (
    <>
      <Image src={`/icons/${icon}`} alt={alt} width={16} height={16} className={cn('size-4 shrink-0', iconDark && 'dark:hidden')} />
      {iconDark && <Image src={`/icons/${iconDark}`} alt={alt} width={16} height={16} className='hidden size-4 shrink-0 dark:block' />}
    </>
  )
}

const ROW_ITEM = 'flex items-center gap-2'

const SPEC_LABEL = 'w-24 shrink-0 text-[11px] uppercase tracking-wide text-muted-foreground sm:w-32'

function Rule ({ middle = false }: { middle?: boolean }) {
  return (
    <div aria-hidden='true' className='screen-line-before relative h-px'>
      <Icon className='absolute -top-3 -left-3 z-20 size-6 text-black dark:text-white' />
      <Icon className='absolute -top-3 -right-3 z-20 size-6 text-black dark:text-white' />
      {middle && <Icon className='absolute -top-3 left-[58.333%] z-20 hidden size-6 -translate-x-1/2 text-black lg:block dark:text-white' />}
    </div>
  )
}

export default function TwentySecondPage () {
  const jsonLd = [
    buildBreadcrumbJsonLd(SITE_INFO.url, [{ name: 'Home', path: '/' }, { name: RELEASE.name, path: '/22nd' }]),
    buildSoftwareApplicationJsonLd({
      siteUrl: SITE_INFO.url,
      path: '/22nd',
      name: RELEASE.name,
      description: SUBTITLE,
      version: RELEASE.version,
      datePublished: RELEASE.date,
      operatingSystem: RELEASE.platforms.map(p => `${p.os} ${p.minimum}`).join(', '),
      downloadUrl: RELEASE.releasesUrl,
      license: RELEASE.license,
      sourceUrl: RELEASE.repo,
    }),
  ]

  return (
    <main className='mx-auto w-full max-w-3xl border-x lg:max-w-[min(1360px,calc(100vw-14rem))] 2xl:max-w-[min(1600px,calc(100vw-14rem))]'>
      <script
        type='application/ld+json'
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />

      <section id='download' className='relative screen-line-after'>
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
        <div className='px-4 pt-10 pb-8 lg:px-8'>
          <p className='font-ibm text-sm text-muted-foreground'>Desktop app · v{RELEASE.version}</p>
          <h1 className='font-doto text-6xl font-extrabold uppercase leading-tight md:text-7xl'>{RELEASE.name}</h1>
          <p className='mt-2 max-w-2xl font-ibm text-sm text-muted-foreground'>{SUBTITLE}</p>
          <ul className='mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap'>
            {RELEASE.assets.map(asset => {
              const PlatformIcon = PLATFORM_ICON[asset.id]
              return (
                <li key={asset.id}>
                  <a
                    href={asset.url}
                    aria-label={`Download ${RELEASE.name} for ${asset.label}${asset.note ? ` (${asset.note})` : ''}, ${asset.size}`}
                    className={cn(
                      'flex items-stretch border font-ibm text-xs font-semibold uppercase tracking-wide transition-colors',
                      asset.primary
                        ? 'border-foreground bg-foreground text-background hover:bg-foreground/85'
                        : 'bg-muted/60 hover:bg-muted'
                    )}
                  >
                    <span className='flex flex-1 items-center gap-2.5 px-3 py-3 sm:px-4'>
                      <PlatformIcon aria-hidden='true' className='size-4 shrink-0' />
                      <span>{asset.label}{asset.note && <> · {asset.note}</>}</span>
                    </span>
                    <span className={cn('flex shrink-0 items-center gap-2 border-l px-3 py-3 font-normal tabular-nums sm:px-4', asset.primary ? 'border-background/30 text-background/70' : 'text-muted-foreground')}>
                      {asset.size}
                      <DownloadIcon aria-hidden='true' className='size-3.5' />
                    </span>
                  </a>
                </li>
              )
            })}
          </ul>
        </div>
      </section>

      <Rule middle />
      <section aria-label='Screenshot and spec sheet' className='relative grid screen-line-after lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]'>
        <figure className='bg-lines-pattern-light bg-[length:30px_30px] bg-repeat p-4 dark:bg-lines-pattern lg:p-8'>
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
              className={cn('h-auto w-full border bg-background', className)}
            />
          ))}
        </figure>
        <dl className='flex flex-col justify-center border-t px-4 py-8 font-ibm text-sm lg:border-t-0 lg:border-l lg:px-8'>
          <div className='flex gap-3 sm:gap-4 border-y py-3'>
            <dt className={SPEC_LABEL}>Version</dt>
            <dd className='tabular-nums'>{RELEASE.version} · {RELEASE.date}</dd>
          </div>
          <div className='flex gap-3 sm:gap-4 border-b py-3'>
            <dt className={SPEC_LABEL}>Idle RAM</dt>
            <dd>{RELEASE.idleRam}</dd>
          </div>
          <div className='flex gap-3 sm:gap-4 border-b py-3'>
            <dt className={SPEC_LABEL}>Platforms</dt>
            <dd className='flex flex-col gap-1'>
              {RELEASE.platforms.map(p => (
                <span key={p.os} className={ROW_ITEM}>
                  <Logo icon={p.icon} iconDark={p.iconDark} alt={p.os} />
                  <span>
                    {p.os} {p.minimum} {p.arch}
                    {p.note && <span className='text-muted-foreground'> {p.note}</span>}
                  </span>
                </span>
              ))}
            </dd>
          </div>
          <div className='flex gap-3 sm:gap-4 border-b py-3'>
            <dt className={SPEC_LABEL}>Stack</dt>
            <dd className={ROW_ITEM}>
              <Logo icon='skills/rust.svg' iconDark='skills/rust-dark.svg' alt='Rust' />
              {RELEASE.stack}
            </dd>
          </div>
          <div className='flex gap-3 sm:gap-4 border-b py-3'>
            <dt className={SPEC_LABEL}>Source</dt>
            <dd className='flex min-w-0 items-start gap-2'>
              <span className='mt-0.5 flex'><Logo icon='skills/github.svg' iconDark='skills/github-dark.svg' alt='GitHub' /></span>
              <span className='min-w-0'>
                <a href={RELEASE.repo} target='_blank' rel='noreferrer' className='break-all underline underline-offset-4'>{SOURCE}</a>
                {' · '}{RELEASE.license}
              </span>
            </dd>
          </div>
          <div className='flex gap-3 sm:gap-4 border-b py-3'>
            <dt className={SPEC_LABEL}>SHA-256</dt>
            <dd className='flex flex-col gap-1'>
              {RELEASE.assets.map(asset => <ShaValue key={asset.id} label={asset.id} sha={asset.sha256} />)}
            </dd>
          </div>
        </dl>
      </section>

      <Rule />
      <section id='install' className='relative screen-line-after'>
        <div className='border-b py-4'>
          <SectionHead index={2} total={2} title='Install' link={{ href: RELEASE.releasesUrl, label: 'All releases' }} />
        </div>
        <ol className='grid grid-cols-1 font-ibm text-sm md:grid-cols-3 [&>li]:min-w-0'>
          <li className='border-b px-4 py-6 md:border-r md:border-b-0 lg:px-8'>
            <p className='text-[11px] uppercase tracking-wide text-muted-foreground'>macOS {RELEASE.version} · ad-hoc signed</p>
            <p className='mt-3'>Not notarized yet. Unzip, move <code>22nd.app</code> to Applications, then right-click it and choose Open the first time. Or clear the quarantine flag:</p>
            <pre className='mt-3 overflow-x-auto border bg-muted/40 px-3 py-2 text-xs whitespace-pre' data-lenis-prevent>
              <code><span aria-hidden='true' className='text-muted-foreground'>$ </span>xattr -dr com.apple.quarantine /Applications/22nd.app</code>
            </pre>
          </li>
          <li className='border-b px-4 py-6 md:border-r md:border-b-0 lg:px-8'>
            <p className='text-[11px] uppercase tracking-wide text-muted-foreground'>Windows 0.1.0 · unsigned preview</p>
            <p className='mt-3'>Windows stays on the 0.1.0 egui preview until its gpui port. Unzip and run <code>22nd.exe</code>. SmartScreen may warn about the unsigned download: More info → Run anyway.</p>
            <p className='mt-3 text-muted-foreground'>No daemon on Windows yet: its PowerShell terminals close with the app.</p>
          </li>
          <li className='px-4 py-6 lg:px-8'>
            <p className='text-[11px] uppercase tracking-wide text-muted-foreground'>Keys · macOS {RELEASE.version}</p>
            <dl className='mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5'>
              {KEYS.map(([keys, action]) => (
                <div key={keys} className='contents'>
                  <dt><kbd className='border bg-muted/40 px-1.5 py-0.5 text-xs'>{keys}</kbd></dt>
                  <dd className='text-muted-foreground'>{action}</dd>
                </div>
              ))}
            </dl>
          </li>
        </ol>
      </section>

      <section aria-hidden='true' className='relative h-16 screen-line-after bg-lines-pattern-light bg-[length:30px_30px] bg-repeat dark:bg-lines-pattern'>
        <Icon className='absolute -bottom-3 -left-3 z-20 size-6 text-black dark:text-white' />
        <Icon className='absolute -right-3 -bottom-3 z-20 size-6 text-black dark:text-white' />
      </section>
    </main>
  )
}
