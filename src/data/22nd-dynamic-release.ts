import type { Release } from '@/data/22nd-release'

// The /22nd-dynamic download page reads everything from here: a new release only edits this file.
export const RELEASE_22ND_DYNAMIC: Release = {
  name: '22nd Dynamic',
  tagline: 'A native Dynamic Island for macOS and Windows',
  stack: 'Rust · objc2 / Core Animation · windows-rs / Composition',
  version: '0.3.3',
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
      name: '22nd-Dynamic-0.3.3.dmg',
      url: 'https://github.com/tiendat2204/22nd-dynamic/releases/download/v0.3.3/22nd-Dynamic-0.3.3.dmg',
      size: '8.0 MB',
      sha256: '847130e5c086f0f77d54781c970fd54216d1140449d9d0667f9cc5b465917ac7',
      primary: true,
    },
    {
      id: 'windows',
      label: 'Windows x64',
      note: 'preview',
      name: '22nd-Dynamic-windows-x64-0.3.3.zip',
      url: 'https://github.com/tiendat2204/22nd-dynamic/releases/download/v0.3.3/22nd-Dynamic-windows-x64-0.3.3.zip',
      size: '3.6 MB',
      sha256: 'b512c9001011089f5f8aae68ca3c5a6ebf30dc9f82e3b911944691b8c6e219db',
      primary: false,
    },
  ],
}
