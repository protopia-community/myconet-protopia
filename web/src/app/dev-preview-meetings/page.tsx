// TEMPORARY local preview with made-up meetings. Do not commit.
'use client'
import MeetingsList from '@/modules/m18-meetings/MeetingsList'
import { useCircles } from '@/core/components/CirclesProvider'
import type { MeetingListItem } from '@/modules/m18-meetings/types'

const day = (n: number) => { const d = new Date(); d.setDate(d.getDate() - n); return d.toISOString().slice(0, 10) }
export default function Preview() {
  const c = useCircles().slugs
  const mk = (i: number, title: string, ago: number, circle: string | null, extra: Partial<MeetingListItem> = {}): MeetingListItem => ({
    id: `m${i}`, title, meeting_date: day(ago), attendees: ['Alex', 'Bo', 'Chris', 'Dee'], status: 'done', source: 'fireflies', needs_review: false,
    created_at: day(ago), circle, visibility: 'community', processed_at: day(ago),
    summary: '- **Federated Product:** Single-user instances enable personal websites with social features. - **Data Ownership:** Portability is central.',
    action_items: Array.from({ length: 5 + i }, () => ({ text: 'x', speaker: null })), circle_source: 'agent', agent_note: null, ...extra,
  })
  const meetings = [
    mk(1, '19.11.2026 Incubator workshop: federated social web and ActivityPub', 1, c[0] ?? null),
    mk(2, '19.11.2026 Onboarding and portal workflow', 1, c[1] ?? null, { visibility: 'circle' }),
    mk(3, '18.11.2026 Hospitality applications, bookings and guest onboarding', 2, c[2] ?? null),
    mk(4, 'Weekly sync', 9, null, { needs_review: true, processed_at: null, agent_note: 'Looks private.' }),
    mk(5, '2026-10-28 Kitchen lead handover', 23, c[3] ?? null),
  ]
  return <MeetingsList meetings={meetings} taskCounts={{ m1: { total: 8, drafts: 8 }, m2: { total: 14, drafts: 0 }, m3: { total: 9, drafts: 2 } }}
    myCircles={c.slice(0, 3)} canManage initialCircle="all" initialQuery="" />
}
