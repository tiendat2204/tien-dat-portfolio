// Client-side "already counted today" memory, kept in localStorage as { path: day }.
// The Worker dedupes too; this only saves a request per reload. Old days are dropped so it never grows.
export function markViewed (raw: string | null, path: string, day: string): { send: boolean; next: string } {
  let seen: Record<string, string> = {}
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : {}
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) seen = parsed as Record<string, string>
  } catch {
    // Corrupt storage: start over.
  }

  const send = seen[path] !== day
  const today: Record<string, string> = {}
  for (const [key, value] of Object.entries(seen)) {
    if (value === day) today[key] = value
  }
  today[path] = day
  return { send, next: JSON.stringify(today) }
}
