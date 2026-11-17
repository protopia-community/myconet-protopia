import { NextResponse } from 'next/server'
import { createServiceClient } from '@/core/lib/supabase/service'
import { meetingManagerFromRequest } from '@/modules/m18-meetings/lib/access'
import { notesEmailOn, sendMeetingNotes } from '@/modules/m18-meetings/lib/notes-email'

// Sends (or re-sends) a meeting's notes by email. Needs the meeting's circle set first, so a
// recording that isn't really this community's is never mailed to its attendees by accident.
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const who = await meetingManagerFromRequest()
  if ('error' in who && who.error) return NextResponse.json({ error: who.error.message }, { status: who.error.status })
  if (!notesEmailOn()) return NextResponse.json({ error: 'The notes email isn’t set up for this community.' }, { status: 400 })

  const { data: meeting } = await who.supabase.from('meeting_transcripts').select('id, status, circle').eq('id', id).maybeSingle()
  if (!meeting) return NextResponse.json({ error: 'Meeting not found' }, { status: 404 })
  if (meeting.status !== 'done') return NextResponse.json({ error: 'The notes aren’t ready yet.' }, { status: 400 })
  if (!meeting.circle) return NextResponse.json({ error: 'Set the meeting’s circle first.' }, { status: 400 })

  const result = await sendMeetingNotes(createServiceClient(), id, { auto: false })
  return NextResponse.json(result, { status: result.sent > 0 ? 200 : 502 })
}
