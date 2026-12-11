import { DownloadIcon } from 'lucide-react'
import Image from 'next/image'
import { Suspense, type ReactNode } from 'react'

import { Back } from '@/app/blog/back'
import { Icon } from '@/components/Icon'
import { Icons } from '@/components/icons'
import { ShaValue } from '@/components/release/sha-value'
import { SectionHead } from '@/components/section-head'
import type { Release, ReleaseAsset } from '@/data/22nd-release'
import { SITE_INFO } from '@/data/config'
import { buildBreadcrumbJsonLd, buildSoftwareApplicationJsonLd } from '@/lib/seo/jsonld'
import { cn } from '@/lib/utils'

// The building blocks of the desktop-app download pages (/22nd, /22nd-dynamic). Each page reads one Release
// (src/data/*-release.ts) and adds its own screenshot and install notes between these parts.

// A release field CI has not filled yet (e.g. the size and SHA-256 of assets still being built).
export const PENDING = 'TBD'
const known = (value: string) => value !== PENDING

const PLATFORM_ICON = { macos: Icons.Apple, windows: Icons.Windows }

// A real tech logo, rendered the way /projects renders them: a light file plus an optional dark-theme file.
export function Logo ({ icon, iconDark, alt }: { icon: string; iconDark?: string; alt: string }) {
  return (
    <>
      <Image src={`/icons/${icon}`} alt={alt} width={16} height={16} className={cn('size-4 shrink-0', iconDark && 'dark:hidden')} />
      {iconDark && <Image src={`/icons/${iconDark}`} alt={alt} width={16} height={16} className='hidden size-4 shrink-0 dark:block' />}
    </>
  )
}

const ROW_ITEM = 'flex items-center gap-2'

const SPEC_LABEL = 'w-24 shrink-0 text-[11px] uppercase tracking-wide text-muted-foreground sm:w-32'

export function Rule ({ middle = false }: { middle?: boolean }) {
  return (
    <div aria-hidden='true' className='screen-line-before relative h-px'>
      <Icon className='absolute -top-3 -left-3 z-20 size-6 text-black dark:text-white' />
      <Icon className='absolute -top-3 -right-3 z-20 size-6 text-black dark:text-white' />
      {middle && <Icon className='absolute -top-3 left-[58.333%] z-20 hidden size-6 -translate-x-1/2 text-black lg:block dark:text-white' />}
    </div>
  )
}

// The wide page frame with the page's JSON-LD: breadcrumb plus one SoftwareApplication.
export function ReleaseFrame ({ release, path, applicationCategory, children }: {
  release: Release
  path: string
  applicationCategory?: string
  children: ReactNode
}) {
  const jsonLd = [
    buildBreadcrumbJsonLd(SITE_INFO.url, [{ name: 'Home', path: '/' }, { name: release.name, path }]),
    buildSoftwareApplicationJsonLd({
      siteUrl: SITE_INFO.url,
      path,
      name: release.name,
      description: `${release.tagline} · ${release.stack}`,
      version: release.version,
      datePublished: release.date,
      operatingSystem: release.platforms.map(p => `${p.os} ${p.minimum}`).join(', '),
      downloadUrl: release.releasesUrl,
      license: release.license,
      sourceUrl: release.repo,
      applicationCategory,
    }),
  ]

  return (
    <main className='mx-auto w-full max-w-3xl border-x lg:max-w-[min(1360px,calc(100vw-14rem))] 2xl:max-w-[min(1600px,calc(100vw-14rem))]'>
      <script
        type='application/ld+json'
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      {children}
    </main>
  )
}

function DownloadPlate ({ release, asset }: { release: Release; asset: ReleaseAsset }) {
  const PlatformIcon = PLATFORM_ICON[asset.id]
  const size = known(asset.size) ? asset.size : null
  return (
    <a
      href={asset.url}
      aria-label={`Download ${release.name} for ${asset.label}${asset.note ? ` (${asset.note})` : ''}${size ? `, ${size}` : ''}`}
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
        {size}
        <DownloadIcon aria-hidden='true' className='size-3.5' />
      </span>
    </a>
  )
}

// The top sheet: back link, name, subtitle and one download plate per asset. `icon` is an optional app icon
// shown before the name.
export function ReleaseHero ({ release, icon }: { release: Release; icon?: ReactNode }) {
  return (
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
        <p className='font-ibm text-sm text-muted-foreground'>Desktop app · v{release.version}</p>
        <div className={cn(icon && 'flex items-center gap-4 md:gap-5')}>
          {icon}
          <h1 className='font-doto text-6xl font-extrabold uppercase leading-tight md:text-7xl'>{release.name}</h1>
        </div>
        <p className='mt-2 max-w-2xl font-ibm text-sm text-muted-foreground'>{release.tagline} · {release.stack}</p>
        <ul className='mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap'>
          {release.assets.map(asset => (
            <li key={asset.id}>
              <DownloadPlate release={release} asset={asset} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

// The spec sheet beside the screenshot. Idle RAM shows only when the release has a measurement.
// `downloads`: every asset of every GitHub release; the row hides when unknown or zero.
export function ReleaseSpecs ({ release, downloads }: { release: Release; downloads?: string | null }) {
  const source = release.repo.replace(/^https:\/\//, '')
  return (
    <dl className='flex flex-col justify-center border-t px-4 py-8 font-ibm text-sm lg:border-t-0 lg:border-l lg:px-8'>
      <div className='flex gap-3 sm:gap-4 border-y py-3'>
        <dt className={SPEC_LABEL}>Version</dt>
        <dd className='tabular-nums'>{release.version} · {release.date}</dd>
      </div>
      {downloads && (
        <div className='flex gap-3 sm:gap-4 border-b py-3'>
          <dt className={SPEC_LABEL}>Downloads</dt>
          <dd className='tabular-nums'>{downloads} <span className='text-muted-foreground'>· all releases</span></dd>
        </div>
      )}
      {release.idleRam && (
        <div className='flex gap-3 sm:gap-4 border-b py-3'>
          <dt className={SPEC_LABEL}>Idle RAM</dt>
          <dd>{release.idleRam}</dd>
        </div>
      )}
      <div className='flex gap-3 sm:gap-4 border-b py-3'>
        <dt className={SPEC_LABEL}>Platforms</dt>
        <dd className='flex flex-col gap-1'>
          {release.platforms.map(p => (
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
          {release.stack}
        </dd>
      </div>
      <div className='flex gap-3 sm:gap-4 border-b py-3'>
        <dt className={SPEC_LABEL}>Source</dt>
        <dd className='flex min-w-0 items-start gap-2'>
          <span className='mt-0.5 flex'><Logo icon='skills/github.svg' iconDark='skills/github-dark.svg' alt='GitHub' /></span>
          <span className='min-w-0'>
            <a href={release.repo} target='_blank' rel='noreferrer' className='break-all underline underline-offset-4'>{source}</a>
            {' · '}{release.license}
          </span>
        </dd>
      </div>
      <div className='flex gap-3 sm:gap-4 border-b py-3'>
        <dt className={SPEC_LABEL}>SHA-256</dt>
        <dd className='flex flex-col gap-1'>
          {release.assets.map(asset => known(asset.sha256)
            ? <ShaValue key={asset.id} label={asset.id} sha={asset.sha256} />
            : (
              <span key={asset.id} className='inline-flex items-baseline gap-2'>
                <span className='text-muted-foreground'>{asset.id}</span>
                <span className='text-[10px] uppercase tracking-wide text-muted-foreground'>on the release page</span>
              </span>
              ))}
        </dd>
      </div>
    </dl>
  )
}

// The install sheet: a numbered head and up to three columns of notes.
export function InstallSection ({ release, index, total, children }: { release: Release; index: number; total: number; children: ReactNode }) {
  return (
    <section id='install' className='relative screen-line-after'>
      <div className='border-b py-4'>
        <SectionHead index={index} total={total} title='Install' link={{ href: release.releasesUrl, label: 'All releases' }} />
      </div>
      <ol className='grid grid-cols-1 font-ibm text-sm md:grid-cols-3 [&>li]:min-w-0'>
        {children}
      </ol>
    </section>
  )
}

// One install column; the last one has no divider after it.
export function InstallStep ({ label, last = false, children }: { label: string; last?: boolean; children: ReactNode }) {
  return (
    <li className={cn('px-4 py-6 lg:px-8', !last && 'border-b md:border-r md:border-b-0')}>
      <p className='text-[11px] uppercase tracking-wide text-muted-foreground'>{label}</p>
      {children}
    </li>
  )
}

// A one-line zsh-style command, scrollable on narrow screens.
export function Command ({ children }: { children: ReactNode }) {
  return (
    <pre className='mt-3 overflow-x-auto border bg-muted/40 px-3 py-2 text-xs whitespace-pre' data-lenis-prevent>
      <code><span aria-hidden='true' className='text-muted-foreground'>$ </span>{children}</code>
    </pre>
  )
}

// The hatched strip that closes the page.
export function HatchEnd () {
  return (
    <section aria-hidden='true' className='relative h-16 screen-line-after bg-lines-pattern-light bg-[length:30px_30px] bg-repeat dark:bg-lines-pattern'>
      <Icon className='absolute -bottom-3 -left-3 z-20 size-6 text-black dark:text-white' />
      <Icon className='absolute -right-3 -bottom-3 z-20 size-6 text-black dark:text-white' />
    </section>
  )
}
