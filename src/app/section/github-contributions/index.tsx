import { Suspense } from 'react'

import GitContributionSection, { GitHubContributionFallback } from './git-contribution-section'
import { getGitHubContributions } from '@/data/github-contributions'

export function GitHubContributions () {
  const contributions = getGitHubContributions()

  return (
    <section id='github-contributions' className='tile relative'>
      <Suspense fallback={<GitHubContributionFallback />}>
        <GitContributionSection contributions={contributions} />
      </Suspense>
    </section>
  )
}
