import type { CSSProperties, ReactNode } from 'react'

import { cn } from '@/lib/utils'
import './blur-fade.css'

interface BlurFadeProps {
  children: ReactNode;
  className?: string;
  duration?: number;
  delay?: number;
  offset?: number;
  direction?: 'up' | 'down' | 'left' | 'right';
  // Render as <li> when the fade wraps a list row, so a <ul> keeps only <li> children.
  as?: 'div' | 'li';
}

// Pure CSS and no 'use client': the home page has over a hundred of these. Driven by motion, each one had to hydrate
// and then wrote inline styles on every frame, far below the fold too. Opacity and position only, because a blur is
// painted again on every frame.
export function BlurFade ({
  children,
  className,
  duration = 0.4,
  delay = 0,
  offset = 6,
  direction = 'down',
  as: Tag = 'div',
}: BlurFadeProps) {
  const from = `${direction === 'right' || direction === 'down' ? -offset : offset}px`
  const style = {
    '--fade-time': `${duration}s`,
    '--fade-delay': `${(0.04 + delay).toFixed(2)}s`,
    '--fade-from': direction === 'left' || direction === 'right' ? from : `0 ${from}`,
  } as CSSProperties
  return <Tag className={cn('blur-fade', className)} style={style}>{children}</Tag>
}
