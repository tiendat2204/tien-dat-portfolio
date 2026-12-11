import type { Release } from '@/data/22nd-release'

// The /22nd-dynamic download page reads everything from here: a new release only edits this file.
export const RELEASE_22ND_DYNAMIC: Release = {
  name: '22nd Dynamic',
  tagline: 'A native Dynamic Island for macOS and Windows',
  stack: 'Rust · objc2 / Core Animation · windows-rs / Composition',
  version: '0.3.6',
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
      name: '22nd-Dynamic-0.3.6.dmg',
      url: 'https://github.com/tiendat2204/22nd-dynamic/releases/download/v0.3.6/22nd-Dynamic-0.3.6.dmg',
      size: '8.4 MB',
      sha256: 'be7f7364f812da7fcfe808590d08a9a16f37247599b85eaad5b37d96bfc886f1',
      primary: true,
    },
    {
      id: 'windows',
      label: 'Windows x64',
      note: 'preview',
      name: '22nd-Dynamic-windows-x64-0.3.6.zip',
      url: 'https://github.com/tiendat2204/22nd-dynamic/releases/download/v0.3.6/22nd-Dynamic-windows-x64-0.3.6.zip',
      size: '3.6 MB',
      sha256: 'cce2630154d27194d479c68bbb06d933d59b35312acd34f7114093efbaa949cc',
      primary: false,
    },
  ],
}
