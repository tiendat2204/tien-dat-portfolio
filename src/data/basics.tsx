import { GitHub } from '@/components/icons/github-icon'
import { Facebook } from '@/components/icons/facebook-icon'
import { LinkedIn } from '@/components/icons/linked-icon'
import { BoxesIcon, CpuIcon, FolderIcon, NotebookIcon } from 'lucide-react'
import { Zalo } from '@/components/icons/zalo-icon'

// The part of DATA (resume.tsx) that client components need. Importing DATA itself in one of them sends the whole resume
// and every icon in components/icons.tsx to the browser (22 KB compressed).
export const BASICS = {
  name: 'Tien Dat',
  initials: 'TD',
  summary:
    'I am a fullstack developer whose strongest side is the frontend. For 2+ years I have built data-heavy web apps with React, Next.js, TypeScript, TanStack Query and Table, and complex validated forms, plus mobile apps with React Native and Flutter. On the backend I work with Node.js (NestJS, Express), Django, PostgreSQL and MySQL, so I can own a feature from the API to the UI. I care about fast, accessible interfaces and tested code.',
  avatarUrl: '/me-avatar.webp',
  avatarLineArtUrl: '/me-lineart.webp',
  avatarLineArtDarkUrl: '/me-lineart-dark.webp',
  navbar: [
    // { href: '/', icon: HomeIcon, label: 'Home' },
    { href: '/projects', icon: FolderIcon, label: 'Projects' },
    { href: '/blog', icon: NotebookIcon, label: 'Blog' },
    { href: '/uses', icon: CpuIcon, label: 'Uses' },
    { href: '/starters', icon: BoxesIcon, label: 'Starters' },
  ],
  contact: {
    email: 'tiendat220404@gmail.com',
    tel: '035 4411 541',
    social: {
      GitHub: {
        name: 'GitHub',
        icon: GitHub,
        url: 'https://github.com/tiendat2204',
        image:
          'https://upload.wikimedia.org/wikipedia/commons/9/91/Octicons-mark-github.svg',
        navbar: true,
      },
      LinkedIn: {
        name: 'LinkedIn',
        icon: LinkedIn,
        url: 'https://www.linkedin.com/in/ttd-7796b5341/',
        image:
          'https://upload.wikimedia.org/wikipedia/commons/c/ca/LinkedIn_logo_initials.png',
        navbar: true,
      },
      Facebook: {
        name: 'Facebook',
        url: 'https://www.facebook.com/tien.at.761069/',
        icon: Facebook,
        image:
          'https://upload.wikimedia.org/wikipedia/commons/5/51/Facebook_f_logo_%282019%29.svg',
        navbar: true,
      },
      Zalo: {
        name: 'Zalo',
        url: 'https://zalo.me/0354411541',
        icon: Zalo,
        image:
          'https://upload.wikimedia.org/wikipedia/commons/d/d6/Logo_Zalo.png',
        navbar: true,
      },
    },
  },
}
