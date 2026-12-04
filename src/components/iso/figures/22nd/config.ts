import type { StackConfig } from '@/components/iso/stack/types'

// 22nd: the owner's native workspace for coding agents (Rust). Tech from the repo's Cargo.toml files and README:
// egui/eframe UI, alacritty_terminal grids, portable-pty shells owned by `22nd-daemon` over a Unix socket on macOS,
// the git CLI, ConPTY with Job Objects on the Windows preview. Snippets are representative Rust, not the app's code.
export const twentySecondConfig: StackConfig = {
  id: '22nd',
  fig: 1,
  title: '22nd stack',
  hint: 'scroll to quit and reattach',
  skin: 'editor',
  layers: [
    { id: 'ui', label: 'ui', tech: ['egui', 'eframe'], icon: 'rust.svg' },
    { id: 'term', label: 'term', tech: ['alacritty_terminal'] },
    { id: 'pty', label: 'pty', tech: ['portable-pty', 'zsh'] },
    { id: 'daemon', label: 'daemon', tech: ['22nd-daemon', 'unix socket'], icon: 'apple.svg' },
    { id: 'git', label: 'git', tech: ['git CLI'], icon: 'git.svg' },
  ],
  side: [
    { id: 'windows', label: 'windows', tech: ['ConPTY', 'Job Objects'], icon: 'windows.svg' },
  ],
  steps: [
    {
      layer: 0,
      prompt: 'cat sidebar.rs',
      lines: ['ui.selectable_label(sel, &wt.name);'],
      result: 'drawn',
    },
    {
      layer: 1,
      prompt: 'cat grid.rs',
      lines: ['let term = Term::new(cfg, &size, proxy);'],
      result: 'rendered',
    },
    {
      layer: 2,
      prompt: 'cat spawn.rs',
      lines: ['let pair = native_pty_system()', '  .openpty(size)?;'],
      result: 'spawned',
    },
    {
      layer: 3,
      prompt: 'cat attach.rs',
      lines: ['let s = UnixStream::connect(&sock)?;'],
      result: 'attached',
    },
    {
      layer: 4,
      prompt: 'cat status.rs',
      lines: ['Command::new("git")', '  .args(["status", "--porcelain=v2"])'],
      result: 'clean',
    },
  ],
}
