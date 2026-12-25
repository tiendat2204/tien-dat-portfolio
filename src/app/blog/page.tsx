import { HoverPrefetchLink } from '@/components/hover-prefetch-link'
import React, { Suspense } from 'react'
import { BlurFade } from '@/components/magicui/blur-fade'
import { Icons } from '@/components/icons'
import { getAllPosts } from '@/data/blog'
import type { Post } from '@/types/blog'
import { BLUR_FADE_DELAY, SITE_INFO } from '@/data/config'
import { SEO_PROFILE } from '@/data/seo'
import { buildPageMetadata } from '@/lib/seo/metadata'
import { Badge } from '@/components/ui/badge'
import Image from 'next/image'
import { Back } from '@/app/blog/back'
import { BackgroundHero } from '@/components/landing/background-hero'
export const metadata = buildPageMetadata({
  siteUrl: SITE_INFO.url,
  siteName: SEO_PROFILE.name,
  path: '/blog',
  title: 'Blog',
  description: 'Articles by Tien Dat on frontend engineering, React, Next.js and building with AI coding agents.',
})

export default function BlogPage () {
  const posts: Post[] = getAllPosts()
  return (
    <main className='flex w-full flex-col gap-4'>
      <section id='blog-header' className='tile relative'>
        <div className='flex w-full items-center justify-between border-b'>
          <Suspense>
            <div className='px-4'>
              <Back />
            </div>
          </Suspense>
          <div className='mr-4 size-6'>
            <Icons.Logo />
          </div>
        </div>
        <div className='relative border-b'>
          <BackgroundHero />
        </div>
        <BlurFade delay={BLUR_FADE_DELAY}>
          <p className='px-4 py-3 text-sm text-muted-foreground'>Thoughts, ideas, and reflections</p>
        </BlurFade>
      </section>

      <section id='blog-posts' className='tile relative'>

        <div className='border-b'>
          <BlurFade delay={BLUR_FADE_DELAY * 3} offset={0}>
            <h1 className='text-2xl font-extrabold px-4 py-2 font-doto'>All Posts</h1>
          </BlurFade>
        </div>

        <div className=''>
          {posts.length > 0
            ? (
              <div className=' font-ibm'>
                {posts.map((post: Post, index: number) => (
                  <BlurFade key={post.slug} delay={BLUR_FADE_DELAY * (index + 4)} offset={0}>
                    <HoverPrefetchLink href={`/blog/${post.slug}`} className='group block border-b'>
                      <div className='relative p-4 transition-colors hover:bg-foreground/5'>
                        <div className='flex gap-4'>
                          {post.metadata.image && (
                            <div className='flex-shrink-0 relative'>
                              <Image
                                src={post.metadata.image}
                                alt={post.metadata.title}
                                width={150}
                                height={120}
                                // The first thumbnails are the page's LCP element; load them eagerly and first.
                                priority={index < 2}
                                className='rounded-xl object-cover h-full w-20 min-[380px]:w-36 md:w-40 lg:w-48'
                              />
                              {post.metadata.new && (
                                <Badge variant='default' className='bg-primary absolute top-2 left-2 text-primary-foreground text-xs h-4.5 px-2 py-1'>NEW</Badge>
                              )}
                            </div>
                          )}
                          <div className='min-w-0 flex-1 break-words'>
                            <div className='flex items-center gap-3 mb-1'>
                              <h2 className='text-base font-bold line-clamp-3 sm:text-xl sm:line-clamp-2'>{post.metadata.title}</h2>
                            </div>
                            <div className='text-sm text-muted-foreground mb-2'>
                              {new Date(post.metadata.publishedAt).toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric'
                              })}
                            </div>
                            <p className='text-sm text-muted-foreground line-clamp-2'>{post.metadata.description || post.metadata.summary}</p>
                            {post.metadata.tags && post.metadata.tags.length > 0 && (
                              <div className='flex flex-wrap gap-1.5 mt-2'>
                                {post.metadata.tags.map((tag: string) => (
                                  <Badge
                                    key={tag}
                                    variant='outline'
                                    className='text-xs hover:bg-primary/10 hover:border-primary/20 transition-colors'
                                  >
                                    # {tag}
                                  </Badge>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </HoverPrefetchLink>
                  </BlurFade>
                ))}
              </div>
              )
            : (
              <p className='text-muted-foreground text-center py-8'>No blog posts found.</p>
              )}
        </div>
      </section>
    </main>
  )
}
