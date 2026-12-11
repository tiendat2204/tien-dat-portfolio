import type { Release } from '@/data/22nd-release'

// The /22nd-dynamic download page reads everything from here: a new release only edits this file.
export const RELEASE_22ND_DYNAMIC: Release = {
  name: '22nd Dynamic',
  tagline: 'A native Dynamic Island for macOS and Windows',
  stack: 'Rust · objc2 / Core Animation · windows-rs / Composition',
  version: '0.3.9',
  date: '2026-12-11',
  // Windows release build on the dev laptop (docs/HANDOFF.md, 2026-12-09); no macOS figure is published yet.
  idleRam: '≈ 13 MB working set · Windows',
  license: 'GPL-3.0',
  repo: 'https://github.com/tiendat2204/22nd-dynamic',
  releasesUrl: 'https://github.com/tiendat2204/22nd-dynamic/releases',
  platforms: [
    { os: 'macOS', minimum: '14+', arch: 'universal', icon: 'skills/apple.svg', iconDark: 'skills/apple-dark.svg', note: '· Apple Silicon + Intel' },
    { os: 'Windows', minimum: '11', arch: 'x64', icon: 'skills/windows.svg', note: '· preview' },
  ],
  assets: [
    {
      id: 'macos',
      label: 'macOS · Universal',
      name: '22nd-Dynamic-0.3.9.dmg',
      url: 'https://github.com/tiendat2204/22nd-dynamic/releases/download/v0.3.9/22nd-Dynamic-0.3.9.dmg',
      size: '8.0 MB',
      sha256: 'e386820bc9c82e2794aef53ead49223bdeaef45f741ce54b30905ac7580e1f39',
      primary: true,
    },
    {
      id: 'windows',
      label: 'Windows x64',
      note: 'preview',
      name: '22nd-Dynamic-windows-x64-0.3.9.zip',
      url: 'https://github.com/tiendat2204/22nd-dynamic/releases/download/v0.3.9/22nd-Dynamic-windows-x64-0.3.9.zip',
      size: '3.6 MB',
      sha256: '05d6f92e06d885363e73746729d45ac81fe12557dce06a97e4df1f24faad4ce4',
      primary: false,
    },
  ],
}
