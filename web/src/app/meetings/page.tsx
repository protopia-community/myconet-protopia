import { createClient } from '@/core/lib/supabase/server'
import { redirect } from 'next/navigation'
import { isJoiningOrAbove } from '@/core/lib/roles'
import MeetingsClient from '@/modules/m18-meetings/MeetingsClient'
import type { MeetingListItem } from '@/modules/m18-meetings/types'

export default async function MeetingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase
    .from('user_profiles').select('role').eq('id', user.id).maybeSingle()
  const role = profile?.role ?? 'explorer'
  if (!isJoiningOrAbove(role)) redirect('/dashboard')

  const { data } = await supabase
    .from('meeting_transcripts')
    .select('id, title, meeting_date, attendees, status, source, needs_review, created_at')
    .order('created_at', { ascending: false })

  return <MeetingsClient meetings={(data ?? []) as MeetingListItem[]} />
}
