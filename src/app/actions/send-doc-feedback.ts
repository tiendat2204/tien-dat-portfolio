'use server'

import { SITE_INFO } from '@/data/config'
import {
  buildDiscordPayload,
  parseDocFeedback,
  postToDiscord,
  type DocFeedback,
  type DocFeedbackState,
} from '@/lib/doc-feedback'

const SEND_ERROR = 'Couldn\'t send. Try again later.'

export async function sendDocFeedback (
  _prev: DocFeedbackState,
  formData: FormData
): Promise<DocFeedbackState> {
  // Honeypot: people never see this field, so a value means a bot. Reply success so it learns nothing.
  if (formData.get('website')) {
    return { status: 'success' }
  }

  const parsed = parseDocFeedback({
    category: formData.get('category'),
    slug: formData.get('slug'),
    vote: formData.get('vote'),
    message: formData.get('message'),
  })

  if (!parsed.ok) {
    return { status: 'error', message: parsed.error }
  }

  try {
    await deliver(parsed.data)
  } catch (error) {
    console.error('[doc-feedback]', error)
    return { status: 'error', message: SEND_ERROR }
  }

  return { status: 'success' }
}

async function deliver (feedback: DocFeedback) {
  const webhookUrl = process.env.DISCORD_FEEDBACK_WEBHOOK_URL

  if (webhookUrl) {
    await postToDiscord(webhookUrl, buildDiscordPayload(feedback, SITE_INFO.url, new Date()))
    return
  }

  if (process.env.NODE_ENV === 'development') {
    console.log('[doc-feedback]', feedback)
    return
  }

  throw new Error('DISCORD_FEEDBACK_WEBHOOK_URL is not set')
}
