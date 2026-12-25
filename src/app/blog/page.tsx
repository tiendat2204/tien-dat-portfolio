import { HoverPrefetchLink } from '@/components/hover-prefetch-link'
import { BlurFade } from '@/components/magicui/blur-fade'
import { PageHead } from '@/components/page-head'
import { getAllPosts } from '@/data/blog'
import type { Post } from '@/types/blog'
import { BLUR_FADE_DELAY, SITE_INFO } from '@/data/config'
import { SEO_PROFILE } from '@/data/seo'
import { buildPageMetadata } from '@/lib/seo/metadata'
import Image from 'next/image'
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
      <PageHead id='blog-header' title='Blog' description='Thoughts, ideas, and reflections.' />

      <section id='blog-posts' className='tile relative'>

        <div className='border-b'>
          <BlurFade delay={BLUR_FADE_DELAY * 3} offset={0}>
            <h2 className='text-2xl font-extrabold px-4 py-2 font-doto'>All Posts</h2>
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
                                <span className='glass-bar absolute left-2 top-2 flex h-6 items-center px-2.5 text-[11px] font-medium'>New</span>
                              )}
                            </div>
                          )}
                          <div className='min-w-0 flex-1 break-words'>
                            <div className='flex items-center gap-3 mb-1'>
                              <h3 className='text-base font-bold line-clamp-3 sm:text-xl sm:line-clamp-2'>{post.metadata.title}</h3>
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
                              <p className='mt-2 truncate text-xs text-muted-foreground'>{post.metadata.tags.slice(0, 3).join(' · ')}</p>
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
