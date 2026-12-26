import { DotDisplay } from '@/components/dot-display'
import { PanelName } from '@/components/home-nav'
import { Status, StatusIndicator, StatusLabel } from '@/components/kibo-ui/status'
import { LocalTime } from '@/components/local-time'
import { Portrait } from '@/components/portrait'
import { getGitHubContributions } from '@/data/github-contributions'
import { DATA } from '@/data/resume'

// Who this is and how to reach them. From xl up it stays pinned beside the page, under the header
// (page-frame.tsx); below that it is the top of the home page.
export function HomePanel () {
  // Not awaited: a slow contributions API must not hold up every page.
  const days = getGitHubContributions().then((all) => (all ?? []).slice(-7).map(({ date, count }) => ({ date, count })))
  return (
    <aside
      aria-label='Profile'
      className='glass-panel relative flex flex-col font-ibm xl:sticky xl:top-20 xl:h-[calc(100dvh-7.125rem)] xl:self-start'
    >
      {/* Up to 20rem; a shorter window leaves at least 9rem for the dot display. */}
      <Portrait className='portrait-glow h-72 shrink-0 border-b xl:h-[clamp(8rem,calc(100dvh-28.125rem),20rem)]' />

      <div className='flex min-h-0 flex-1 flex-col'>
        <div className='shrink-0 border-b px-3 py-4'>
          <div className='px-1'>
            <PanelName name={DATA.name} />
            <p className='mt-2 text-sm'>Fullstack <span className='text-foreground/70'>· frontend first</span></p>
          </div>
          <div className='mt-2 flex items-center justify-between whitespace-nowrap px-1 text-xs'>
            <Status status='online' className='flex h-4 rounded-none border-0 bg-transparent p-0 text-xs font-normal hover:bg-transparent'>
              <StatusIndicator />
              <StatusLabel className='text-foreground'>Open to work</StatusLabel>
            </Status>
            {/* From xl up the dot display tells the time. */}
            <span className='text-foreground/70'>HCMC <span className='xl:hidden'><LocalTime /></span></span>
          </div>
        </div>

        {/* Takes whatever height the window has left, so the panel reaches the bottom at every size. */}
        <DotDisplay days={days} className='relative mx-3 mt-3 hidden min-h-0 flex-1 cursor-pointer overflow-hidden rounded-xl bg-foreground/[0.04] shadow-[inset_0_1px_3px_rgb(0_0_0/0.12)] outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring xl:block [@media(max-height:40rem)]:hidden' />

        <div className='grid shrink-0 grid-cols-2 gap-2 p-3 text-sm'>
          <a href='/TrieuTienDatCV.pdf' target='_blank' rel='noopener noreferrer' className='flex h-9 items-center justify-center glass-dark rounded-full font-medium transition-transform active:scale-[0.97]'>Resume</a>
          <a href={`mailto:${DATA.contact.email}`} className='flex h-9 items-center justify-center glass-pill rounded-full transition-transform active:scale-[0.97]'>Email</a>
        </div>
      </div>
    </aside>
  )
}
