import { Suspense } from 'react'

import GitContributionSection, { GitHubContributionFallback } from './git-contribution-section'
import { PauseOffscreen } from '@/components/magicui/pause-offscreen'
import { getGitHubContributions } from '@/data/github-contributions'

export function GitHubContributions () {
  const contributions = getGitHubContributions()

  return (
    <section id='github-contributions' className='tile relative'>
      <Suspense fallback={<GitHubContributionFallback />}>
        {/* The busiest days pulse for ever. */}
        <PauseOffscreen>
          <GitContributionSection contributions={contributions} />
        </PauseOffscreen>
      </Suspense>
    </section>
  )
}
