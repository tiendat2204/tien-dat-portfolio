// Kept apart from command-menu.tsx so buttons can open the menu without pulling cmdk and the dialog into the
// page's first JS: the menu itself loads on demand (command-menu-lazy.tsx).
export const OPEN_COMMAND_MENU = 'open-command-menu'

export function openCommandMenu () {
  window.dispatchEvent(new Event(OPEN_COMMAND_MENU))
}

export function isCommandMenuShortcut (e: KeyboardEvent) {
  return e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)
}
