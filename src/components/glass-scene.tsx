// What the glass on the home page looks through: one ribbon, fixed behind everything. Without a shape behind it,
// frosted glass is only a grey box.
export function GlassScene () {
  return (
    <svg
      aria-hidden='true'
      viewBox='0 0 1280 800'
      preserveAspectRatio='xMinYMid slice'
      className='glass-scene pointer-events-none fixed inset-0 -z-10 h-full w-full'
    >
      <defs>
        <linearGradient id='ribbon' x1='0' y1='1' x2='1' y2='0'>
          <stop offset='0' stopColor='var(--ribbon-a)' />
          <stop offset='0.35' stopColor='var(--ribbon-b)' />
          <stop offset='1' stopColor='var(--ribbon-c)' />
        </linearGradient>
        <linearGradient id='ribbon-fold' x1='0' y1='0' x2='0' y2='1'>
          <stop offset='0' stopColor='var(--ribbon-c)' />
          <stop offset='1' stopColor='var(--ribbon-a)' />
        </linearGradient>
      </defs>
      <path d='M-80 900C60 860 120 690 230 600S420 520 560 640 860 900 1400 760V880C900 1010 640 860 520 740S330 660 250 760 90 980-80 1000Z' fill='url(#ribbon-fold)' opacity='0.55' />
      <path d='M-80 560C100 540 170 270 330 190S760 110 1400-60V100C900 210 560 200 430 310S230 700-80 740Z' fill='url(#ribbon)' />
      <path d='M-80 560C100 540 170 270 330 190S760 110 1400-60' fill='none' stroke='white' strokeOpacity='0.25' strokeWidth='1.5' />
    </svg>
  )
}
