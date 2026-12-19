'use client'

import { ArrowLeftIcon } from 'lucide-react'
import Link from 'next/link'
import { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { motion } from 'framer-motion'

import { Button } from '@/components/ui/button'

type BackProps = { href?: string; label?: string }

// href/label override the default: Home, or Components when arriving with utm_source=components.
// useSearchParams() renders nothing on the server, so the link used to pop in after hydration and
// shift the page (CLS). Render it statically when both props are given, and otherwise show the
// default link as the Suspense fallback so the server HTML already has the same box.
export function Back ({ href, label }: BackProps) {
  if (href && label) return <BackLink target={href} text={label} />
  return (
    <Suspense fallback={<BackLink target={href ?? '/'} text={label ?? 'Home'} />}>
      <BackFromParams href={href} label={label} />
    </Suspense>
  )
}

function BackFromParams ({ href, label }: BackProps) {
  const searchParams = useSearchParams()
  const isComponents = searchParams.get('utm_source') === 'components'
  return (
    <BackLink
      target={href ?? (isComponents ? '/components' : '/')}
      text={label ?? (isComponents ? 'Components' : 'Home')}
    />
  )
}

function BackLink ({ target, text }: { target: string; text: string }) {
  return (
    <Button
      className='px-0 text-muted-foreground gap-2 relative hover:no-underline group hover:text-foreground transition-colors duration-300'
      variant='link'
      asChild
    >
      <Link href={target}>
        <motion.div
          initial={{ x: 0 }}
          whileHover={{ x: -4 }}
          transition={{ type: 'spring', stiffness: 400, damping: 25 }}
          className='inline-flex items-center'
        >
          <ArrowLeftIcon className='size-4 mr-1 transition-transform duration-300' />
        </motion.div>
        <span className='relative'>
          {text}
          <span className='absolute -bottom-1 left-0 w-0 h-[1px] bg-foreground group-hover:w-full transition-all duration-300' />
        </span>
      </Link>
    </Button>
  )
}
