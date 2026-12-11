import type { Release } from '@/data/22nd-release'

// The /22nd-dynamic download page reads everything from here: a new release only edits this file.
export const RELEASE_22ND_DYNAMIC: Release = {
  name: '22nd Dynamic',
  tagline: 'A native Dynamic Island for macOS and Windows',
  stack: 'Rust · objc2 / Core Animation · windows-rs / Composition',
  version: '0.3.11',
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
      name: '22nd-Dynamic-0.3.11.dmg',
      url: 'https://github.com/tiendat2204/22nd-dynamic/releases/download/v0.3.11/22nd-Dynamic-0.3.11.dmg',
      size: '8.5 MB',
      sha256: '3c97867a70c588a3845f791c6d57160b8bdd76e404a2f8489ac5e6b9579eaa8f',
      primary: true,
    },
    {
      id: 'windows',
      label: 'Windows x64',
      note: 'preview',
      name: '22nd-Dynamic-windows-x64-0.3.11.zip',
      url: 'https://github.com/tiendat2204/22nd-dynamic/releases/download/v0.3.11/22nd-Dynamic-windows-x64-0.3.11.zip',
      size: '4.0 MB',
      sha256: '7487dec78f8b18ec016bea05a092cfb06de4da7e642b5c81f8739400ca34d846',
      primary: false,
    },
  ],
}
