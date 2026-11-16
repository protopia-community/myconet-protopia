import type { ActionItem } from '../types'

/**
 * Server-only Fireflies helpers. Uses the single shared Fireflies account key
 * (`FIREFLIES_API_KEY`, a Worker secret) — members never need their own seat;
 * their audio is pushed into this account via `uploadAudio`.
 */

const FIREFLIES_GRAPHQL = 'https://api.fireflies.ai/graphql'

function apiKey(): string {
  const k = process.env.FIREFLIES_API_KEY
  if (!k) throw new Error('FIREFLIES_API_KEY not configured')
  return k
}

async function ffQuery<T>(query: string, variables: Record<string, unknown>): Promise<T> {
  const res = await fetch(FIREFLIES_GRAPHQL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables }),
  })
  if (!res.ok) throw new Error(`Fireflies ${res.status}: ${await res.text()}`)
  const json = await res.json()
  if (json.errors?.length) throw new Error(`Fireflies GraphQL: ${json.errors[0].message}`)
  return json.data as T
}

/**
 * Hand a publicly-fetchable (signed) audio URL to Fireflies for transcription.
 * Returns once queued — Fireflies calls `webhook` when the transcript is ready.
 */
export async function uploadAudio(input: {
  url: string
  title: string
  clientReferenceId: string
  webhook: string
  attendees?: { displayName?: string; email?: string }[]
  meetingDate?: string | null
}): Promise<{ success: boolean; message: string }> {
  const data = await ffQuery<{ uploadAudio: { success: boolean; title: string; message: string } }>(
    `mutation($input: AudioUploadInput) { uploadAudio(input: $input) { success title message } }`,
    {
      input: {
        url: input.url,
        title: input.title.slice(0, 256),
        client_reference_id: input.clientReferenceId,
        webhook: input.webhook,
        ...(input.attendees?.length ? { attendees: input.attendees } : {}),
        ...(input.meetingDate ? { meeting_date: input.meetingDate } : {}),
      },
    }
  )
  return data.uploadAudio
}

export interface FirefliesTranscript {
  id: string
  title: string
  date: number
  duration: number
  speakers: { name: string }[]
  sentences: { speaker_name: string; text: string; start_time: number }[]
  summary: { action_items: string; overview: string; short_summary: string } | null
}

export async function fetchTranscript(meetingId: string): Promise<FirefliesTranscript> {
  const data = await ffQuery<{ transcript: FirefliesTranscript | null }>(
    `query($id: String!) { transcript(id: $id) {
      id title date duration
      speakers { name }
      sentences { speaker_name text start_time }
      summary { action_items overview short_summary }
    } }`,
    { id: meetingId }
  )
  if (!data.transcript) throw new Error(`No Fireflies transcript for ${meetingId}`)
  return data.transcript
}

function ts(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `[${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}]`
}

export function buildTranscriptText(sentences: FirefliesTranscript['sentences']): string {
  return sentences.map((s) => `${ts(s.start_time)} ${s.speaker_name}: ${s.text}`).join('\n')
}

/** Fireflies groups action items under **Person** headers; keep the speaker with each task. */
export function parseActionItems(raw: string | null | undefined): ActionItem[] {
  if (!raw || !raw.trim()) return []
  const out: ActionItem[] = []
  let speaker: string | null = null
  for (const line of raw.split('\n').map((l) => l.trim()).filter(Boolean)) {
    const header = line.match(/^\*{1,2}(.+?)\*{1,2}:?$/)
    if (header) { speaker = header[1].trim(); continue }
    const text = line.replace(/^[-•*]\s*/, '').replace(/\*\*/g, '').trim()
    if (text) out.push({ text, speaker })
  }
  return out
}
