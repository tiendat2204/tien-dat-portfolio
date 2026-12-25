import { DATA } from '@/data/resume'
import { ResumeCard } from '@/components/resume-card'
import { WorkTimeline } from '@/components/work-timeline'

// "Jun 2025" -> "Jun/25"
const short = (date: string) => date.replace(/^(\w{3}) \d{2}(\d{2})$/, '$1/$2')
const range = (start: string, end?: string) => `${short(start)} - ${!end || end === 'Present' ? 'Now' : short(end)}`

const WorkSection = () => {
  const school = DATA.education[0]

  return (
    <WorkTimeline
      stops={DATA.work.map((company) => {
        const newest = company.positions[0]
        const oldest = company.positions[company.positions.length - 1]
        return {
          id: company.company.toLowerCase().replace(/\s+/g, '-'),
          name: company.company,
          period: range(oldest.start, newest.end),
          logo: company.logoUrl,
          panel: (
            <div className='space-y-4'>
              <p className='text-xs text-muted-foreground'>
                {company.href !== '#'
                  ? <a href={company.href} target='_blank' rel='noopener noreferrer' className='text-foreground underline underline-offset-4'>{company.company}</a>
                  : <span className='text-foreground'>{company.company}</span>}
                {' · '}{company.location}
              </p>
              {company.positions.map((position) => (
                <ResumeCard
                  key={position.title}
                  logoUrl={company.logoUrl}
                  altText={company.company}
                  title={position.title}
                  href={company.href}
                  badges={position.badges}
                  period={`${position.start} - ${position.end ?? 'Present'}`}
                  description={position.description}
                  technologies={position.technologies}
                  // The reader picked this stop, so its role opens straight away.
                  isExpanded
                />
              ))}
            </div>
          ),
        }
      })}
      end={{ id: 'education', name: 'FPT Polytechnic', period: range(school.start, school.end), logo: school.logoUrl, href: '#education' }}
    />
  )
}

export default WorkSection
