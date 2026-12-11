import type { Release } from '@/data/22nd-release'

// The /22nd-dynamic download page reads everything from here: a new release only edits this file.
export const RELEASE_22ND_DYNAMIC: Release = {
  name: '22nd Dynamic',
  tagline: 'A native Dynamic Island for macOS and Windows',
  stack: 'Rust · objc2 / Core Animation · windows-rs / Composition',
  version: '0.3.7',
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
      name: '22nd-Dynamic-0.3.7.dmg',
      url: 'https://github.com/tiendat2204/22nd-dynamic/releases/download/v0.3.7/22nd-Dynamic-0.3.7.dmg',
      size: '8.0 MB',
      sha256: 'c1b22f78a1084f776e918bf48b23538e4ec23fba831379515696e8fbf2a9213a',
      primary: true,
    },
    {
      id: 'windows',
      label: 'Windows x64',
      note: 'preview',
      name: '22nd-Dynamic-windows-x64-0.3.7.zip',
      url: 'https://github.com/tiendat2204/22nd-dynamic/releases/download/v0.3.7/22nd-Dynamic-windows-x64-0.3.7.zip',
      size: '3.6 MB',
      sha256: 'b422671699fc2d232553bfd4b2ba39ad96814355e54cde21046511f87a5c3106',
      primary: false,
    },
  ],
}
