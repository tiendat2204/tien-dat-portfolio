// Pages beside the pinned profile panel (page-frame.tsx).
export function hasPanel (pathname: string) {
  return pathname === '/' || ['/projects', '/22nd', '/blog', '/uses', '/starters', '/components'].some((prefix) => pathname.startsWith(prefix))
}

// One width for every page, panel included; the header and footer line up with it.
export function frameWidth (pathname: string) {
  return hasPanel(pathname) ? 'max-w-3xl xl:max-w-[1064px]' : 'max-w-3xl'
}
