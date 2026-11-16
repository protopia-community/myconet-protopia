import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/core/lib/supabase/server'
import { createServiceClient } from '@/core/lib/supabase/service'
import { uploadAudio } from '@/modules/m18-meetings/lib/fireflies'

/**
 * Called by the upload page after the browser has put the audio file into the
 * private `meeting-audio` bucket. Creates the transcript row, signs the audio
 * URL, and hands it to Fireflies with this row's id as client_reference_id so
 * the webhook can fill it in on completion.
 */
export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Not signed in' }, { status: 401 })

  let body: { audio_path?: unknown; title?: unknown; attendees?: unknown; meeting_date?: unknown }
  try { body = await req.json() } catch { return NextResponse.json({ error: 'Bad JSON' }, { status: 400 }) }

  const audioPath = typeof body.audio_path === 'string' ? body.audio_path : ''
  const title = typeof body.title === 'string' && body.title.trim() ? body.title.trim() : 'Untitled meeting'
  const attendees = Array.isArray(body.attendees) ? body.attendees.filter((a): a is string => typeof a === 'string') : []
  const meetingDate = typeof body.meeting_date === 'string' && body.meeting_date ? body.meeting_date : null

  // The object must live in the caller's own folder (matches the storage RLS policy).
  if (!audioPath || !audioPath.startsWith(`${user.id}/`)) {
    return NextResponse.json({ error: 'Invalid audio path' }, { status: 400 })
  }

  const service = createServiceClient()
  const { data: row, error: insErr } = await service
    .from('meeting_transcripts')
    .insert({ title, attendees, audio_path: audioPath, meeting_date: meetingDate, created_by: user.id, status: 'processing' })
    .select('id')
    .single()
  if (insErr || !row) return NextResponse.json({ error: insErr?.message || 'Insert failed' }, { status: 500 })

  const { data: signed, error: signErr } = await service.storage
    .from('meeting-audio')
    .createSignedUrl(audioPath, 60 * 60 * 2) // 2h — Fireflies fetches ~immediately
  if (signErr || !signed?.signedUrl) {
    await service.from('meeting_transcripts').update({ status: 'error', error: 'Could not sign audio URL' }).eq('id', row.id)
    return NextResponse.json({ error: 'Could not sign audio URL' }, { status: 500 })
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || new URL(req.url).origin
  const secret = process.env.FIREFLIES_WEBHOOK_SECRET || ''
  const webhook = `${appUrl}/api/fireflies-webhook${secret ? `?key=${encodeURIComponent(secret)}` : ''}`

  try {
    const up = await uploadAudio({
      url: signed.signedUrl,
      title,
      clientReferenceId: row.id,
      webhook,
      attendees: attendees.map((name) => ({ displayName: name })),
      meetingDate,
    })
    if (!up.success) throw new Error(up.message || 'uploadAudio returned success=false')
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Fireflies upload failed'
    await service.from('meeting_transcripts').update({ status: 'error', error: msg }).eq('id', row.id)
    return NextResponse.json({ error: msg }, { status: 502 })
  }

  return NextResponse.json({ id: row.id })
}
