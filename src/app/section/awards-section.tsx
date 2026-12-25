import { ExternalLinkIcon } from 'lucide-react'
import { AwardCard } from '@/components/AwardCard'
import { BlurFade } from '@/components/magicui/blur-fade'
import { SectionHead } from '@/components/section-head'
import { ImageZoom } from '@/components/zoomable-image'
import { BLUR_FADE_DELAY } from '@/data/config'
import { DATA } from '@/data/resume'

type Award = (typeof DATA.awards)[number]

const photosOf = (award: Award): readonly string[] => 'images' in award ? award.images : 'image' in award ? [award.image] : []

// Awards with photos lead with the photo; certificates without one stay in the compact list below.
export function AwardsSection () {
  const [lead, ...others] = DATA.awards.filter((award) => photosOf(award).length > 0)
  const listed = DATA.awards.filter((award) => photosOf(award).length === 0)
  // The stage shot reads best large; the group photo and certificates sit under it.
  const stage = photosOf(lead).find((src) => src.includes('stage')) ?? photosOf(lead)[0]
  const rest = photosOf(lead).filter((src) => src !== stage)

  return (
    <section
      id='awards'
      // Education links jump here; the scroll margin comes from .tile.
      className='tile relative font-ibm'
    >
      <div className='border-b'>
        <BlurFade delay={BLUR_FADE_DELAY * 13}>
          <SectionHead index={9} total={10} title='Awards' />
        </BlurFade>
      </div>

      <article className='grid items-center gap-6 border-b p-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]'>
        <div>
          <p className='text-xs text-muted-foreground'>{lead.dates}</p>
          <h3 className='mt-3 text-balance font-doto text-3xl font-extrabold leading-none'>{'headline' in lead ? lead.headline : lead.title}</h3>
          <p className='mt-4 text-pretty text-sm text-muted-foreground'>
            {'summary' in lead ? lead.summary : lead.description}
          </p>
          <ul className='mt-6 flex flex-col items-start gap-1 text-xs'>
            {lead.links.map((link) => (
              <li key={link.href}>
                <a href={link.href} target='_blank' rel='noopener noreferrer' className='inline-flex min-h-8 items-center gap-1.5 underline underline-offset-4 hover:decoration-2'>
                  {link.title}<ExternalLinkIcon aria-hidden='true' className='size-3' />
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className='grid grid-cols-3 gap-2'>
          <div className='col-span-3'>
            <ImageZoom src={stage} alt='On stage at the HUIT Startup 2026 award ceremony' width={1600} height={900} sizes='(max-width: 768px) 100vw, (max-width: 1024px) 736px, 440px' className='aspect-video w-full rounded-lg border object-cover' />
          </div>
          {rest.map((src, i) => (
            <ImageZoom key={src} src={src} alt={`HUIT Startup 2026, photo ${i + 2}`} width={800} height={533} sizes='(max-width: 1024px) 33vw, 160px' className='aspect-[3/2] w-full rounded-lg border object-cover' />
          ))}
        </div>
      </article>

      <div className='grid border-b sm:grid-cols-2'>
        {others.map((award) => (
          <article key={award.title} className='border-b p-4 last:border-b-0 sm:border-b-0 sm:border-r sm:last:border-r-0'>
            <ImageZoom src={photosOf(award)[0]} alt={award.title} width={1200} height={675} sizes='(max-width: 640px) 100vw, 384px' className='aspect-video w-full rounded-lg border object-cover' />
            <h3 className='mt-4 text-sm font-semibold'>{award.title}</h3>
            <p className='mt-1 text-xs text-muted-foreground'>{award.location} · {award.dates}</p>
            <p className='mt-2 text-pretty text-xs text-muted-foreground'>{award.description}</p>
          </article>
        ))}
      </div>

      <ul className='ml-5 divide-y divide-dashed border-l'>
        {listed.map((award) => (
          <li key={award.title + award.dates}>
            <AwardCard
              title={award.title}
              description={award.description}
              location={award.location}
              dates={award.dates}
              logo={'logo' in award ? award.logo : undefined}
              links={award.links}
            />
          </li>
        ))}
      </ul>
    </section>
  )
}
