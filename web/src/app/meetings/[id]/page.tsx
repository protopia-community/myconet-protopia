import { createClient } from '@/core/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import { isJoiningOrAbove } from '@/core/lib/roles'
import MeetingDetailClient from '@/modules/m18-meetings/MeetingDetailClient'
import type { MeetingTranscript } from '@/modules/m18-meetings/types'

export default async function MeetingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase
    .from('user_profiles').select('role').eq('id', user.id).maybeSingle()
  const role = profile?.role ?? 'explorer'
  if (!isJoiningOrAbove(role)) redirect('/dashboard')

  const { data } = await supabase
    .from('meeting_transcripts')
    .select('id, title, meeting_date, attendees, status, summary, action_items, transcript, error, source, needs_review, circle, created_by, created_at')
    .eq('id', id)
    .maybeSingle()
  if (!data) notFound()

  return <MeetingDetailClient meeting={data as MeetingTranscript} />
}
