import type { Release } from '@/data/22nd-release'

// The /22nd-dynamic download page reads everything from here: a new release only edits this file.
// The Windows 11 preview has no release asset yet: add a `windows` asset here (size and sha256 from the release,
// or 'TBD' until known) once it is published, and the page shows its download plate.
export const RELEASE_22ND_DYNAMIC: Release = {
  name: '22nd Dynamic',
  tagline: 'A native Dynamic Island for macOS and Windows',
  stack: 'Rust · objc2 / Core Animation · windows-rs / Composition',
  version: '0.2.0',
  date: '2026-12-10',
  // Windows release build on the dev laptop (docs/HANDOFF.md, 2026-12-09); no macOS figure is published yet.
  idleRam: '≈ 13 MB working set · Windows',
  license: 'GPL-3.0',
  repo: 'https://github.com/tiendat2204/22nd-dynamic',
  releasesUrl: 'https://github.com/tiendat2204/22nd-dynamic/releases',
  platforms: [
    { os: 'macOS', minimum: '14+', arch: 'universal', icon: 'skills/apple.svg', iconDark: 'skills/apple-dark.svg', note: '· Apple Silicon + Intel' },
    { os: 'Windows', minimum: '11', arch: 'x64', icon: 'skills/windows.svg', note: '· preview, coming soon' },
  ],
  assets: [
    {
      id: 'macos',
      label: 'macOS · Universal',
      name: '22nd-Dynamic-0.2.0.dmg',
      url: 'https://github.com/tiendat2204/22nd-dynamic/releases/download/v0.2.0/22nd-Dynamic-0.2.0.dmg',
      size: '6.9 MB',
      sha256: '895b23921cf18914e85a83d742fb3b050295e8d0ae7f68e31b0841bfa3fd844a',
      primary: true,
    },
  ],
}
