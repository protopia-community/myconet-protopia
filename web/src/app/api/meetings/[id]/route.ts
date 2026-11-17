import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/core/lib/supabase/service'
import { loadCircles } from '@/core/lib/circles-server'
import { meetingManagerFromRequest } from '@/modules/m18-meetings/lib/access'

// Sets a meeting's circle (and marks a direct recording as reviewed).
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const who = await meetingManagerFromRequest()
  if ('error' in who && who.error) return NextResponse.json({ error: who.error.message }, { status: who.error.status })

  let body: { circle?: unknown }
  try { body = await req.json() } catch { return NextResponse.json({ error: 'Bad JSON' }, { status: 400 }) }
  const circles = await loadCircles(who.supabase)
  const circle = typeof body.circle === 'string' && circles.has(body.circle) ? body.circle : null
  if (!circle) return NextResponse.json({ error: 'Choose a circle.' }, { status: 400 })

  const { data: meeting } = await who.supabase.from('meeting_transcripts').select('id').eq('id', id).maybeSingle()
  if (!meeting) return NextResponse.json({ error: 'Meeting not found' }, { status: 404 })
  const { error } = await createServiceClient().from('meeting_transcripts')
    .update({ circle, needs_review: false }).eq('id', id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ circle })
}
