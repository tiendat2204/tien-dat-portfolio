import type { StackConfig } from '@/components/iso/stack/types'

// 22nd Dynamic: the owner's native Dynamic Island for macOS and Windows (Rust). Tech from the repo's Cargo.toml
// files and docs/HANDOFF.md: objc2 bindings driving Core Animation on macOS, windows-rs driving Composition on
// Windows, shared pure crates (dyn-core, dyn-style) for activities and springs, dyn-media / dyn-lyrics for now
// playing, dyn-notify / dyn-quota / dyn-rex for coding agents. Snippets are representative Rust, not the app's code.
export const twentySecondDynamicConfig: StackConfig = {
  id: '22nd-dynamic',
  fig: 2,
  title: '22nd Dynamic stack',
  hint: 'scroll to split the island',
  skin: 'editor',
  layers: [
    { id: 'island', label: 'island', tech: ['objc2', 'Core Animation'], icon: 'apple.svg' },
    { id: 'core', label: 'core', tech: ['dyn-core', 'dyn-style'], icon: 'rust.svg' },
    { id: 'media', label: 'media', tech: ['dyn-media', 'dyn-lyrics'] },
    { id: 'agents', label: 'agents', tech: ['dyn-notify', 'dyn-quota', 'dyn-rex'] },
  ],
  side: [
    { id: 'windows', label: 'windows', tech: ['windows-rs', 'Composition'], icon: 'windows.svg' },
  ],
  steps: [
    {
      layer: 0,
      prompt: 'cat island.rs',
      lines: ['let s = CASpringAnimation::new();'],
      result: 'sprung',
    },
    {
      layer: 1,
      prompt: 'cat arbiter.rs',
      lines: ['let (pill, bubble) = arbiter.pick();'],
      result: 'split',
    },
    {
      layer: 2,
      prompt: 'cat lyrics.rs',
      lines: ['let line = lrc.line_at(position);'],
      result: 'synced',
    },
    {
      layer: 3,
      prompt: 'cat agent.rs',
      lines: ['card.show(Prompt::AllowDeny);'],
      result: 'allowed',
    },
  ],
}
