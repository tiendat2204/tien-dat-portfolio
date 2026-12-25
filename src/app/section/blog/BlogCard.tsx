import Link from 'next/link'
import Image from 'next/image'
import { ArrowUpRightIcon } from 'lucide-react'
import { cn, formatDate } from '@/lib/utils'
import { getBlogCardImageProps } from '@/lib/performance/blog-card-image'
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
        'group flex flex-col rounded-xl p-2 transition-[background-color,scale] duration-300 hover:bg-foreground/[0.05] active:scale-[0.98] active:bg-foreground/[0.08] motion-reduce:active:scale-100',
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
          {/* The only glass on the card: these two float on the photo. */}
          {metadata.new && (
            <span className='glass-bar absolute left-2.5 top-2.5 flex h-7 items-center px-3 text-[11px] font-medium'>New</span>
          )}
          <span aria-hidden='true' className='glass-bar absolute right-2.5 top-2.5 grid size-7 place-items-center'>
            <ArrowUpRightIcon className='size-3.5 transition-transform duration-300 group-hover:-translate-y-px group-hover:translate-x-px' />
          </span>
        </div>
      </BlurFade>
      <div className='min-w-0 px-1 pt-3 pb-1'>
        <p className='text-xs text-muted-foreground'>
          {metadata.publishedAt && formatDate(metadata.publishedAt)}
          {views && <span className='tabular-nums'> · {views}</span>}
        </p>
        <h3 className={cn('mt-1.5 line-clamp-3 text-balance font-semibold leading-snug', wide ? 'text-lg md:text-xl' : 'text-base')}>
          {metadata.title}
        </h3>
        <p className={cn('mt-2 text-sm text-muted-foreground', wide ? 'line-clamp-2 md:line-clamp-3' : 'line-clamp-1')}>{metadata.description}</p>
        {tags.length > 0 && <p className='mt-2.5 truncate text-xs text-muted-foreground'>{tags.slice(0, 2).join(' · ')}</p>}
      </div>
    </Link>
  )
}
