import { getAllPosts } from '@/data/blog'
import type { Post } from '@/types/blog'
import { BlurFade } from '@/components/magicui/blur-fade'
import { BLUR_FADE_DELAY } from '@/data/config'
import { BlogCard } from './blog/BlogCard'
import { SectionHead } from '@/components/section-head'
import { countLabel, getStatsCounts } from '@/lib/stats'

export default async function BlogSection () {
  const posts: Post[] = getAllPosts()
  const counts = await getStatsCounts()
  const featuredPosts: Post[] = posts.slice(0, 4)

  return (
    <section id='blog' className='tile relative'>
      <div className='border-b'>
        <BlurFade delay={BLUR_FADE_DELAY * 3} offset={0}>
          <SectionHead index={10} total={10} title='Recent Articles' link={{ href: '/blog', label: 'view all' }} />
        </BlurFade>
      </div>
      <div className='mx-auto w-full space-y-8'>
        <div className='grid grid-cols-1 md:grid-cols-2 gap-x-1 gap-y-2 p-2'>
          {featuredPosts.length > 0
            ? featuredPosts.map((post, index) => (
              <BlogCard key={post.slug || index} post={post} index={index} wide={index === 0 && featuredPosts.length % 2 === 1} views={countLabel(counts?.view[`/blog/${post.slug}/`], 'view')} />
            ))
            : (
              <div className='col-span-full text-center py-10'>
                <p className='text-muted-foreground'>No blog posts found.</p>
              </div>
              )}
        </div>
      </div>
    </section>
  )
}
