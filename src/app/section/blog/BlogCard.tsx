import Link from 'next/link'
import Image from 'next/image'
import { cn, formatDate } from '@/lib/utils'
import { getBlogCardImageProps } from '@/lib/performance/blog-card-image'
import { Badge } from '@/components/ui/badge'
import { BlurFade } from '@/components/magicui/blur-fade'
import { BLUR_FADE_DELAY } from '@/data/config'
import type { Post } from '@/types/blog'

interface BlogCardProps {
  post: Post
  index: number
  // "312 views"; hidden when unknown.
  views?: string | null
  // Takes the whole row, photo beside the text.
  wide?: boolean
}

export function BlogCard ({ post, index, views, wide = false }: BlogCardProps) {
  const { metadata } = post
  const imageProps = getBlogCardImageProps()
  // The category is usually a tag too; say it once.
  const tags = [...new Set([metadata.category, ...(metadata.tags ?? [])].filter(Boolean))]

  return (
    <Link
      href={`/blog/${post.slug}`}
      className={cn(
        'group flex flex-col rounded-xl p-2 transition-colors duration-300 hover:bg-foreground/[0.05] active:bg-foreground/[0.08]',
        wide && 'md:col-span-2 md:flex-row md:items-center md:gap-4'
      )}
    >
      <BlurFade delay={BLUR_FADE_DELAY * (index + 1)} offset={0} className={cn(wide && 'md:w-[55%] md:shrink-0')}>
        <div className='relative aspect-[16/10] w-full overflow-hidden rounded-lg'>
          <Image
            src={metadata.image || '/images/default-blog-image.jpg'}
            alt={metadata.title}
            fill
            loading={imageProps.loading}
            sizes={imageProps.sizes}
            className='object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]'
          />
          {metadata.new && (
            <span className='absolute left-2 top-2 rounded-full bg-background/80 px-2.5 py-1 text-[11px] font-medium leading-none backdrop-blur-md'>NEW</span>
          )}
        </div>
      </BlurFade>
      <div className='min-w-0 px-1 pt-3 pb-1'>
        <p className='text-xs text-muted-foreground'>
          {metadata.publishedAt && formatDate(metadata.publishedAt)}
          {views && <span className='tabular-nums'> · {views}</span>}
        </p>
        <h3 className={cn('mt-1.5 line-clamp-2 text-balance font-semibold leading-snug', wide ? 'text-lg md:line-clamp-3 md:text-xl' : 'text-base')}>
          {metadata.title}
        </h3>
        <p className={cn('mt-2 line-clamp-2 text-sm text-muted-foreground', wide && 'md:line-clamp-3')}>{metadata.description}</p>
        <div className='mt-3 flex items-center justify-between gap-3'>
          <span className='flex min-w-0 flex-wrap gap-1.5'>
            {tags.slice(0, 2).map((tag) => <Badge key={tag} variant='outline'># {tag}</Badge>)}
          </span>
          <span className='shrink-0 text-xs text-muted-foreground transition-colors group-hover:text-foreground'>
            Read more <span className='sr-only'>about {post.metadata.title}</span>
            <span aria-hidden='true' className='inline-block transition-transform duration-300 group-hover:translate-x-0.5'>→</span>
          </span>
        </div>
      </div>
    </Link>
  )
}
