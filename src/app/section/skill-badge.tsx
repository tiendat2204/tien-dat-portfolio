import { Badge } from '@/components/ui/badge'

interface SkillBadgeProps {
  name: string;
  icon?: string;
  iconDark?: string;
  variant?: 'secondary' | 'outline';
}

export function SkillIcon ({ name, icon, iconDark }: { name: string; icon?: string; iconDark?: string }) {
  if (!icon) {
    return (
      <span aria-hidden='true' className='flex size-3.5 shrink-0 items-center justify-center'>
        <span className='size-1.5 bg-foreground' />
      </span>
    )
  }
  // Plain <img>: next/image passes SVGs through as they are, and would hydrate a component for each of ~200 icons.
  const img = (src: string, className: string) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`/icons/${src}`} alt={name} width={14} height={14} loading='lazy' decoding='async' className={`size-3.5 shrink-0 text-transparent ${className}`} />
  )
  if (!iconDark) return img(icon, '')
  return (
    <>
      {img(icon, 'dark:hidden')}
      {img(iconDark, 'hidden dark:block')}
    </>
  )
}

export function SkillBadge ({ name, icon, iconDark, variant = 'secondary' }: SkillBadgeProps) {
  return (
    <Badge
      variant={variant}
      className='text-xs font-medium py-2.5'
    >
      <SkillIcon name={name} icon={icon} iconDark={iconDark} />
      {name}
    </Badge>
  )
}
