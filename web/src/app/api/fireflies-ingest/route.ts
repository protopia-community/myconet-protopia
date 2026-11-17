import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/core/lib/supabase/service'
import { fetchTranscript, buildTranscriptText, parseActionItems } from '@/modules/m18-meetings/lib/fireflies'

/**
 * Direct-ingest for meetings the fireflies-divider routes to Protopia (recordings
 * that came through Fireflies directly, not the app upload page). Creates a
 * meeting_transcripts row from a Fireflies meetingId, marked source=fireflies_direct
 * and needs_review=true (no circle chosen yet — a human sets it later).
 *
 * Auth: shared secret in ?key= (PROTOPIA_INGEST_SECRET), which the divider holds.
 */
export async function POST(req: NextRequest) {
  const secret = process.env.PROTOPIA_INGEST_SECRET
  if (!secret || new URL(req.url).searchParams.get('key') !== secret) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  }

  let body: { meetingId?: unknown; meeting_id?: unknown }
  try { body = await req.json() } catch { return NextResponse.json({ error: 'bad json' }, { status: 400 }) }
  const meetingId = (body.meetingId || body.meeting_id) as string | undefined
  if (!meetingId) return NextResponse.json({ error: 'no meetingId' }, { status: 400 })

  const service = createServiceClient()

  const { data: existing } = await service
    .from('meeting_transcripts').select('id').eq('fireflies_id', meetingId).maybeSingle()
  if (existing) return NextResponse.json({ received: true, skipped: 'already imported', id: existing.id })

  try {
    const t = await fetchTranscript(meetingId)
    const names = (t.speakers ?? []).map((s) => s.name).filter(Boolean)
    const { data: row, error } = await service.from('meeting_transcripts').insert({
      title: t.title || 'Untitled meeting',
      meeting_date: t.date ? new Date(t.date).toISOString() : null,
      attendees: names,
      fireflies_id: meetingId,
      status: 'done',
      summary: t.summary?.overview || t.summary?.short_summary || null,
      action_items: parseActionItems(t.summary?.action_items),
      transcript: buildTranscriptText(t.sentences),
      source: 'fireflies_direct',
      needs_review: true,
      circle: null,
      created_by: null,
    }).select('id').single()
    if (error) throw new Error(error.message)
    return NextResponse.json({ received: true, id: row.id })
  } catch (e) {
    return NextResponse.json({ received: true, error: e instanceof Error ? e.message : 'error' }, { status: 200 })
  }
}
