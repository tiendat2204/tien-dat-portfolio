// The /22nd download page reads everything from here: a new release only edits this file.
// The Release types are shared with the /22nd-dynamic page (src/data/22nd-dynamic-release.ts).

export type ReleaseAsset = {
  id: 'macos' | 'windows'
  label: string
  // Shown after the label on the download plate, e.g. "preview".
  note?: string
  name: string
  url: string
  size: string
  sha256: string
  primary: boolean
}

export type ReleasePlatform = {
  os: string
  minimum: string
  arch: string
  // Logo under public/icons, with an optional dark-theme variant (same convention as /projects).
  icon: string
  iconDark?: string
  // Shown after the arch when a platform lags the main version, e.g. "· 0.1.0 preview".
  note?: string
}

export type Release = {
  name: string
  tagline: string
  stack: string
  version: string
  date: string
  // Measured idle memory; leave it out when there is no measurement and the spec sheet drops the row.
  idleRam?: string
  license: string
  repo: string
  releasesUrl: string
  platforms: ReleasePlatform[]
  assets: ReleaseAsset[]
}

export const RELEASE_22ND: Release = {
  name: '22nd',
  tagline: 'Native workspace for coding agents',
  stack: 'Rust + gpui',
  version: '0.2.0',
  date: '2026-12-08',
  idleRam: '≈ 107 MB app + daemon',
  license: 'MIT',
  repo: 'https://github.com/tiendat2204/22nd',
  releasesUrl: 'https://github.com/tiendat2204/22nd/releases',
  platforms: [
    { os: 'macOS', minimum: '13+', arch: 'arm64', icon: 'skills/apple.svg', iconDark: 'skills/apple-dark.svg' },
    { os: 'Windows', minimum: '10 1809+', arch: 'x64', icon: 'skills/windows.svg', note: '· 0.1.0 preview' },
  ],
  assets: [
    {
      id: 'macos',
      label: 'macOS · Apple Silicon',
      name: '22nd-0.2.0-macos-arm64.zip',
      url: 'https://github.com/tiendat2204/22nd/releases/download/v0.2.0/22nd-0.2.0-macos-arm64.zip',
      size: '10.5 MB',
      sha256: '8fb478764625425992ddded9b77348d4c8f89d1eb707e9bab28fbb548f9d6ffb',
      primary: true,
    },
    {
      id: 'windows',
      label: 'Windows x64',
      // Windows stays on the 0.1.0 egui preview until its gpui port.
      note: 'preview · 0.1.0',
      name: '22nd-0.1.0-windows-x64.zip',
      url: 'https://github.com/tiendat2204/22nd/releases/download/v0.1.0/22nd-0.1.0-windows-x64.zip',
      size: '11.5 MB',
      sha256: '449dc0eac0aa1d006e447eb39e75133bc06201b18819353f661ce657179f8a40',
      primary: false,
    },
  ],
}
