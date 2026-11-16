import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/core/lib/supabase/service'
import { fetchTranscript, buildTranscriptText, parseActionItems } from '@/modules/m18-meetings/lib/fireflies'

/**
 * Fireflies calls this when an uploaded recording finishes transcribing. The
 * per-upload webhook sends the V1 payload { meetingId, eventType,
 * clientReferenceId }; clientReferenceId is the meeting_transcripts row id.
 *
 * Auth: a shared secret in the `?key=` query (FIREFLIES_WEBHOOK_SECRET), set on
 * the webhook URL we register at upload time. The row id is itself an
 * unguessable uuid, so this is belt-and-braces.
 */
export async function POST(req: NextRequest) {
  const secret = process.env.FIREFLIES_WEBHOOK_SECRET
  if (secret && new URL(req.url).searchParams.get('key') !== secret) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  }

  let body: Record<string, unknown>
  try { body = await req.json() } catch { return NextResponse.json({ received: true }, { status: 200 }) }

  const meetingId = (body.meetingId || body.meeting_id) as string | undefined
  const clientRef = (body.clientReferenceId || body.client_reference_id) as string | undefined
  if (!meetingId || !clientRef) {
    return NextResponse.json({ received: true, note: 'missing meetingId/clientReferenceId' }, { status: 200 })
  }

  const service = createServiceClient()
  try {
    const t = await fetchTranscript(meetingId)
    await service.from('meeting_transcripts').update({
      fireflies_id: meetingId,
      status: 'done',
      summary: t.summary?.overview || t.summary?.short_summary || null,
      action_items: parseActionItems(t.summary?.action_items),
      transcript: buildTranscriptText(t.sentences),
      ...(t.date ? { meeting_date: new Date(t.date).toISOString() } : {}),
      error: null,
    }).eq('id', clientRef)
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Transcript fetch failed'
    await service.from('meeting_transcripts').update({ status: 'error', error: msg }).eq('id', clientRef)
    return NextResponse.json({ received: true, error: msg }, { status: 200 }) // 200 so Fireflies doesn't retry-storm
  }

  return NextResponse.json({ received: true })
}
