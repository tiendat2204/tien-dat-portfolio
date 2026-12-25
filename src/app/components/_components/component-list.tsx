import { HoverPrefetchLink } from '@/components/hover-prefetch-link'
import { ArrowRightIcon } from '@radix-ui/react-icons'
import { Badge } from '@/components/ui/badge'
import { BlurFade } from '@/components/magicui/blur-fade'
import { componentStatsLine, type StatsCounts } from '@/lib/stats'
import type { Post } from '@/types/blog'

// One row per open-source component; shared by the homepage section and /components.
// Text only: the 64px demo screenshots were unreadable and half the components had none.
// headingLevel: h3 under a homepage section head, h2 directly under the /components h1.
export function ComponentList ({ components, delay, counts, headingLevel: Heading = 'h3' }: { components: Post[]; delay: number; counts?: StatsCounts | null; headingLevel?: 'h2' | 'h3' }) {
  return (
    <ul className='divide-y divide-dashed font-ibm'>
      {components.map((component, index) => (
        <BlurFade as='li' key={component.slug} delay={delay + index * 0.05}>
          <HoverPrefetchLink
            href={`/components/${component.slug}`}
            className='group flex items-center gap-4 p-4 transition-colors hover:bg-muted/30'
          >
            <div className='min-w-0 flex-1'>
              <div className='flex items-center gap-2'>
                <Heading className='min-w-0 text-sm font-semibold'>{component.metadata.title}</Heading>
                {component.metadata.new && (
                  <Badge variant='default' className='h-4.5 shrink-0 px-1.5 text-[10px]'>NEW</Badge>
                )}
              </div>
              <p className='mt-1 text-xs text-muted-foreground text-pretty'>
                {component.metadata.description}
              </p>
              {(() => {
                const stats = componentStatsLine(counts ?? null, component.slug, component.metadata.registry)
                return stats && (
                  <p className='mt-1 text-[11px] tabular-nums text-muted-foreground'>
                    <span aria-hidden='true' className='select-none'>$ </span>{stats}
                  </p>
                )
              })()}
              {component.metadata.tags?.length > 0 && (
                <div className='mt-2 flex flex-wrap gap-1.5'>
                  {component.metadata.tags.slice(0, 4).map((tag) => (
                    <Badge key={tag} variant='outline' className='px-1.5 text-[10px] font-normal'>
                      # {tag}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
            <ArrowRightIcon className='size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground' />
          </HoverPrefetchLink>
        </BlurFade>
      ))}
    </ul>
  )
}
