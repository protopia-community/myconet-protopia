import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/core/lib/supabase/service'
import { meetingManagerFromRequest } from '@/modules/m18-meetings/lib/access'
import type { ActionItem } from '@/modules/m18-meetings/types'

// Puts a meeting's action items on the Operations board as tasks (deliverables) in one project.
// Each item is claimed in meeting_action_links first, so it can't be added twice; the task is
// written as the signed-in person, so the board's own rules (can_manage_project) still apply.
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const who = await meetingManagerFromRequest()
  if ('error' in who && who.error) return NextResponse.json({ error: who.error.message }, { status: who.error.status })
  const { supabase, user } = who

  let body: { project_id?: unknown; items?: unknown }
  try { body = await req.json() } catch { return NextResponse.json({ error: 'Bad JSON' }, { status: 400 }) }
  const projectId = typeof body.project_id === 'string' ? body.project_id : ''
  const items = Array.isArray(body.items) ? body.items.slice(0, 100) as { index?: unknown; title?: unknown; assignee_id?: unknown }[] : []
  if (!projectId || items.length === 0) return NextResponse.json({ error: 'Choose a project and at least one item.' }, { status: 400 })

  const { data: meeting } = await supabase.from('meeting_transcripts').select('id, action_items').eq('id', id).maybeSingle()
  if (!meeting) return NextResponse.json({ error: 'Meeting not found' }, { status: 404 })
  const actionItems = (meeting.action_items ?? []) as ActionItem[]
  const { data: project } = await supabase.from('projects').select('id').eq('id', projectId).maybeSingle()
  if (!project) return NextResponse.json({ error: 'Project not found' }, { status: 404 })

  // Assignees must be portal members
  const assigneeIds = [...new Set(items.map(i => i.assignee_id).filter((a): a is string => typeof a === 'string' && a.length > 0))]
  const known = new Set<string>()
  if (assigneeIds.length) {
    const { data } = await supabase.from('user_profiles').select('id').in('id', assigneeIds)
    for (const p of data ?? []) known.add(p.id)
  }

  const admin = createServiceClient()
  const added: { index: number; deliverable_id: string }[] = []
  const skipped: number[] = []
  const errors: { index: number; error: string }[] = []
  for (const it of items) {
    const index = typeof it.index === 'number' && Number.isInteger(it.index) ? it.index : -1
    const source = actionItems[index]
    if (!source) { errors.push({ index, error: 'No such action item' }); continue }
    const title = (typeof it.title === 'string' && it.title.trim() ? it.title.trim() : source.text).slice(0, 300)
    const assignee = typeof it.assignee_id === 'string' && known.has(it.assignee_id) ? it.assignee_id : null

    const { error: claimErr } = await admin.from('meeting_action_links')
      .insert({ meeting_id: id, item_index: index, item_text: source.text, added_by: user.id })
    if (claimErr) {
      if (claimErr.code === '23505') skipped.push(index)
      else errors.push({ index, error: claimErr.message })
      continue
    }
    const { data: task, error: taskErr } = await supabase.from('deliverables')
      .insert({ project_id: projectId, title, assignee_id: assignee, status: 'backlog', progress: 0 })
      .select('id').single()
    if (taskErr || !task) {
      await admin.from('meeting_action_links').delete().eq('meeting_id', id).eq('item_index', index)
      errors.push({ index, error: taskErr?.message || 'Could not create the task' })
      continue
    }
    await admin.from('meeting_action_links').update({ deliverable_id: task.id }).eq('meeting_id', id).eq('item_index', index)
    added.push({ index, deliverable_id: task.id })
  }
  return NextResponse.json({ added, skipped, errors }, { status: added.length || skipped.length || !errors.length ? 200 : 400 })
}
