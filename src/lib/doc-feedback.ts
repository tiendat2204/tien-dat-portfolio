export type DocFeedbackCategory = 'blog' | 'components'
export type DocFeedbackVote = 'yes' | 'no'

export type DocFeedback = {
  category: DocFeedbackCategory
  slug: string
  vote: DocFeedbackVote
  message?: string
}

export type DocFeedbackState =
  | { status: 'idle' | 'success' }
  | { status: 'error'; message: string }

export const DOC_FEEDBACK_MESSAGE_MAX = 500

const CATEGORIES: readonly DocFeedbackCategory[] = ['blog', 'components']
const VOTES: readonly DocFeedbackVote[] = ['yes', 'no']
const SLUG_PATTERN = /^[a-z0-9-]{1,120}$/
const GENERIC_ERROR = 'Something went wrong. Try again.'

type ParseResult = { ok: true; data: DocFeedback } | { ok: false; error: string }

export function parseDocFeedback (input: {
  category: unknown
  slug: unknown
  vote: unknown
  message: unknown
}): ParseResult {
  const { category, slug, vote, message } = input

  if (!CATEGORIES.includes(category as DocFeedbackCategory)) return { ok: false, error: GENERIC_ERROR }
  if (typeof slug !== 'string' || !SLUG_PATTERN.test(slug)) return { ok: false, error: GENERIC_ERROR }
  if (!VOTES.includes(vote as DocFeedbackVote)) return { ok: false, error: GENERIC_ERROR }

  const data: DocFeedback = {
    category: category as DocFeedbackCategory,
    slug,
    vote: vote as DocFeedbackVote,
  }

  // Form encoding sends textarea line breaks as CRLF; normalise so the limit matches the client counter.
  const note = typeof message === 'string' ? message.replace(/\r\n?/g, '\n').trim() : ''
  if (note.length > DOC_FEEDBACK_MESSAGE_MAX) {
    return { ok: false, error: `Note is too long (max ${DOC_FEEDBACK_MESSAGE_MAX} characters).` }
  }
  if (note) data.message = note

  return { ok: true, data }
}

const EMBED_COLOR: Record<DocFeedbackVote, number> = { yes: 0x22c55e, no: 0xef4444 }

export function buildDiscordPayload (feedback: DocFeedback, siteUrl: string, receivedAt: Date) {
  const path = `/${feedback.category}/${feedback.slug}/`

  return {
    embeds: [
      {
        title: `Was this helpful? ${feedback.vote === 'yes' ? 'Yes' : 'No'}`,
        url: new URL(path, siteUrl).toString(),
        description: feedback.message,
        color: EMBED_COLOR[feedback.vote],
        fields: [{ name: 'Page', value: path }],
        timestamp: receivedAt.toISOString(),
      },
    ] as object[],
    // The note is visitor-written text; it must never ping anyone.
    allowed_mentions: { parse: [] as [] },
  }
}

export async function postToDiscord (webhookUrl: string, payload: unknown, fetchImpl: typeof fetch = fetch) {
  const res = await fetchImpl(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(10_000),
  })

  if (!res.ok) {
    throw new Error(`Discord webhook ${res.status} ${res.statusText}`)
  }
}
