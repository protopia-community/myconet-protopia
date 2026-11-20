// TEMPORARY local preview with a made-up meeting. Do not commit.
'use client'
import { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import MeetingDetail from '@/modules/m18-meetings/MeetingDetail'
import { useCircles } from '@/core/components/CirclesProvider'
import type { Meeting, MeetingTask } from '@/modules/m18-meetings/types'

function P() {
  const s = useSearchParams().get('s') ?? '2'
  const c = useCircles().slugs
  const base: Meeting = {
    id: 'm1', title: 'Hospitality applications, bookings and guest onboarding', original_title: '18.11.2026 Hospitality', meeting_date: '2026-11-18',
    attendees: ['Alex', 'Bo', 'Chris', 'Dee'], status: 'done', source: 'fireflies', needs_review: false, created_at: '2026-11-18', circle: c[2] ?? null,
    visibility: 'community', summary: '- **Applications:** Keep the long application and manual review.\n- **Bookings:** One calendar for guest rooms.',
    action_items: [{ text: 'Draft the guest welcome email', speaker: 'Alex' }, { text: 'Set up the booking calendar', speaker: 'Bo' }],
    processed_at: '2026-11-18T15:10:00Z', circle_source: 'agent', agent_note: 'Guests, bookings and applications are Hospitality’s work.',
    transcript: null, error: null, created_by: null, processing_started_at: null, processing_error: null, tasks_drafted: 2,
    notes_path: 'meetings/2026-11-18 Hospitality applications, bookings and guest onboarding.md', notes_url: 'https://example.org/note',
    fireflies_notes: null, notes_emailed_at: null, notes_email_count: null, notes_email_error: null,
  }
  const task = (i: number, title: string, draft: boolean, project: string | null = null): MeetingTask => ({
    deliverable_id: `d${i}`, project_id: project ? 'p1' : null, project_title: project, title, status: 'backlog', needs_review: draft,
    due_date: null, due_time: null, person_name: null, assignee: ['Alex', 'Bo', 'Chris'][i % 3], item_text: title, can_decide: true,
  })
  let m = base, tasks: MeetingTask[] = [task(1, 'Draft the guest welcome email', true), task(2, 'Set up the booking calendar', true, 'Guest house opening')]
  if (s === '1') { m = { ...base, circle: null, processed_at: null, needs_review: true, circle_source: null, notes_path: null, notes_url: null, agent_note: 'Few people from the community were there; it may be a private call.' }; tasks = [] }
  if (s === '3') { m = { ...base, notes_emailed_at: '2026-11-18T16:00:00Z', notes_email_count: 3 }; tasks = tasks.map(t => ({ ...t, needs_review: false })) }
  return <MeetingDetail meeting={m} tasks={tasks} canManage emailOn secondBrainOn brainNote={null} />
}
export default function Preview() { return <Suspense><P /></Suspense> }
