import { notFound } from 'next/navigation'
import MeetingDetail from '@/modules/m18-meetings/MeetingDetail'
import { canManageMeetingActions, requireMeetingsAccess } from '@/modules/m18-meetings/lib/access'
import { notesEmailOn } from '@/modules/m18-meetings/lib/notes-email'
import { isOpenForProposals } from '@/core/lib/project-status'
import type { ActionLink, BoardProject, Meeting, MemberOption } from '@/modules/m18-meetings/types'

export default async function MeetingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { supabase, role } = await requireMeetingsAccess()
  const { data } = await supabase.from('meeting_transcripts')
    .select('id, title, meeting_date, attendees, status, summary, action_items, transcript, error, source, needs_review, circle, created_by, created_at, notes_emailed_at, notes_email_count, notes_email_error')
    .eq('id', id).maybeSingle()
  if (!data) notFound()
  const canManage = canManageMeetingActions(role)

  const { data: linkRows } = await supabase.from('meeting_action_links').select('item_index, deliverable_id').eq('meeting_id', id)
  const taskIds = (linkRows ?? []).map(l => l.deliverable_id).filter((d): d is string => Boolean(d))
  const projectOf = new Map<string, string>()
  if (taskIds.length) {
    const { data: tasks } = await supabase.from('deliverables').select('id, project_id').in('id', taskIds)
    for (const t of tasks ?? []) projectOf.set(t.id, t.project_id)
  }
  const links: ActionLink[] = (linkRows ?? []).map(l => ({
    item_index: l.item_index, deliverable_id: l.deliverable_id, project_id: l.deliverable_id ? projectOf.get(l.deliverable_id) ?? null : null,
  }))

  let projects: BoardProject[] = []
  let members: MemberOption[] = []
  if (canManage) {
    const [{ data: p }, { data: people }] = await Promise.all([
      supabase.from('projects').select('id, title, circle, status').order('title'),
      supabase.from('user_profiles').select('id, first_name, last_name, username').order('first_name'),
    ])
    projects = ((p ?? []) as BoardProject[]).filter(x => isOpenForProposals(x.status))
    members = (people ?? []).map(u => ({
      id: u.id, username: u.username,
      name: [u.first_name, u.last_name].map(s => s?.trim()).filter(Boolean).join(' ') || u.username || 'Member',
    }))
  }

  return <MeetingDetail meeting={data as Meeting} links={links} canManage={canManage} projects={projects} members={members} emailOn={notesEmailOn()} />
}
