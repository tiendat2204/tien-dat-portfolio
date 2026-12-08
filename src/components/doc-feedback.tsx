'use client'

import { startTransition, useActionState, useCallback, useEffect, useId, useRef, useState } from 'react'
import { useAtom } from 'jotai'
import { atomWithStorage } from 'jotai/utils'

import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { sendDocFeedback } from '@/app/actions/send-doc-feedback'
import {
  DOC_FEEDBACK_MESSAGE_MAX,
  type DocFeedbackCategory,
  type DocFeedbackState,
  type DocFeedbackVote,
} from '@/lib/doc-feedback'

const votesAtom = atomWithStorage<Record<string, DocFeedbackVote>>('doc_feedback_v1', {})

const NOTE_PROMPT: Record<DocFeedbackVote, string> = {
  yes: 'thanks. anything to add? (optional)',
  no: 'what could be better? (optional)',
}

const idle: DocFeedbackState = { status: 'idle' }
const SEND_ERROR = 'Couldn\'t send. Try again later.'

function Prompt ({ children }: { children: React.ReactNode }) {
  return (
    // A span, not a p: it sits inside <h2>, <label> and <p>, which only allow phrasing content.
    <span className='flex items-baseline gap-2'>
      <span aria-hidden='true' className='select-none text-emerald-600 dark:text-emerald-400'>$</span>
      <span>{children}</span>
    </span>
  )
}

type DocFeedbackProps = {
  category: DocFeedbackCategory
  slug: string
}

export function DocFeedback ({ category, slug }: DocFeedbackProps) {
  const headingId = useId()
  const noteId = useId()
  const key = `${category}/${slug}`

  const [votes, setVotes] = useAtom(votesAtom)
  // The vote is only remembered once it reached Discord, so a failed one can be sent again after a reload.
  const [pendingVote, setPendingVote] = useState<DocFeedbackVote>()
  const vote = votes[key] ?? pendingVote
  // Not persisted: the note box only shows right after voting, never to a returning visitor.
  const [justVoted, setJustVoted] = useState(false)
  const [voteError, setVoteError] = useState<string>()
  const [note, setNote] = useState('')

  // Offline, a 502 or a stale action id make the call reject; without this catch React rethrows and the page crashes.
  const [noteState, sendNote, isSending] = useActionState(
    async (prev: DocFeedbackState, formData: FormData): Promise<DocFeedbackState> => {
      try {
        return await sendDocFeedback(prev, formData)
      } catch {
        return { status: 'error', message: SEND_ERROR }
      }
    },
    idle
  )

  const noteRef = useRef<HTMLTextAreaElement>(null)
  const doneRef = useRef<HTMLParagraphElement>(null)

  const rememberVote = useCallback(
    (value: DocFeedbackVote) => setVotes((prev) => ({ ...prev, [key]: value })),
    [key, setVotes]
  )

  // A sent note carries the vote too, so it also counts as a delivered vote.
  useEffect(() => {
    if (noteState.status === 'success' && pendingVote) rememberVote(pendingVote)
  }, [noteState, pendingVote, rememberVote])

  // Each step removes the control that had focus, so move focus to what comes next.
  useEffect(() => {
    if (!justVoted) return
    if (noteState.status === 'success') doneRef.current?.focus()
    else noteRef.current?.focus()
  }, [justVoted, noteState])

  const handleVote = (value: DocFeedbackVote) => {
    setPendingVote(value)
    setJustVoted(true)
    setVoteError(undefined)

    const formData = new FormData()
    formData.set('category', category)
    formData.set('slug', slug)
    formData.set('vote', value)
    startTransition(async () => {
      try {
        const result = await sendDocFeedback(idle, formData)
        if (result.status === 'error') setVoteError(result.message)
        else rememberVote(value)
      } catch {
        setVoteError(SEND_ERROR)
      }
    })
  }

  return (
    <section
      aria-labelledby={headingId}
      className='not-prose relative flex flex-col gap-3 border-t p-4 font-ibm text-sm'
    >
      {!vote && (
        <div className='flex flex-wrap items-center justify-between gap-3'>
          <h2 id={headingId} className='font-normal'>
            <Prompt>was this helpful?</Prompt>
          </h2>
          <div className='flex gap-2'>
            <Button variant='outline' size='sm' aria-label='Yes, helpful' onClick={() => handleVote('yes')}>
              [ y ]
            </Button>
            <Button variant='outline' size='sm' aria-label='No, not helpful' onClick={() => handleVote('no')}>
              [ n ]
            </Button>
          </div>
        </div>
      )}

      {vote && !justVoted && (
        <h2 id={headingId} className='font-normal text-muted-foreground'>
          <Prompt>you voted {vote === 'yes' ? 'y' : 'n'}. thanks.</Prompt>
        </h2>
      )}

      {vote && justVoted && noteState.status !== 'success' && (
        <form action={sendNote} className='flex flex-col gap-2'>
          {/* Independent of the note: the vote stays retryable until it (or a note carrying it) is delivered. */}
          {voteError && (
            <div role='alert' className='flex flex-wrap items-center justify-between gap-2 text-xs text-destructive'>
              <span>vote not sent: {voteError}</span>
              <Button type='button' variant='outline' size='xs' onClick={() => handleVote(vote)}>
                retry
              </Button>
            </div>
          )}
          <label id={headingId} htmlFor={noteId}>
            <Prompt>{NOTE_PROMPT[vote]}</Prompt>
          </label>
          <input type='hidden' name='category' value={category} />
          <input type='hidden' name='slug' value={slug} />
          <input type='hidden' name='vote' value={vote} />
          {/* Honeypot for bots; hidden from people and assistive tech. */}
          <input
            type='text'
            name='website'
            tabIndex={-1}
            autoComplete='off'
            aria-hidden='true'
            className='absolute -left-[9999px] h-px w-px opacity-0'
          />
          <Textarea
            ref={noteRef}
            id={noteId}
            name='message'
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={DOC_FEEDBACK_MESSAGE_MAX}
            aria-invalid={noteState.status === 'error' || undefined}
            aria-describedby={noteState.status === 'error' ? `${noteId}-error` : undefined}
            className='min-h-20 font-ibm'
          />
          <div className='flex items-center justify-between gap-3'>
            <div className='min-w-0 text-xs'>
              {noteState.status === 'error' && (
                <p id={`${noteId}-error`} role='alert' className='text-destructive'>
                  {noteState.message}
                </p>
              )}
            </div>
            <div className='flex shrink-0 items-center gap-3'>
              <span className='text-xs tabular-nums text-muted-foreground'>
                {note.length}/{DOC_FEEDBACK_MESSAGE_MAX}
              </span>
              <Button type='submit' variant='outline' size='sm' disabled={isSending || !note.trim()}>
                {isSending ? 'sending…' : 'send'}
              </Button>
            </div>
          </div>
        </form>
      )}

      {vote && justVoted && noteState.status === 'success' && (
        <p ref={doneRef} id={headingId} tabIndex={-1} aria-live='polite' className='outline-none'>
          <Prompt>sent. thanks.</Prompt>
        </p>
      )}
    </section>
  )
}
