// TEMPORARY, not committed: Finish booking with a made-up guest, for the PR's screenshots (dev only)
import { readFileSync } from 'node:fs'
import { notFound } from 'next/navigation'
import { parseNote, stayValues } from '@/modules/m20-stays/lib/agreements'
import Client from './Client'

export const dynamic = 'force-dynamic'
const BRAIN = '/Users/soniawendorff/Coding repos/protopia-second-brain/'

export default async function Page({ searchParams }: { searchParams: Promise<{ at?: string }> }) {
  if (process.env.NODE_ENV !== 'development') notFound()
  const { at = 'stay' } = await searchParams
  const fin = at === 'stay' ? { answers_at: 'x' } : { answers_at: 'x', room_at: 'x', hours_at: 'x' }
  const stay = {
    id: 's1', ref: 'PROTO-0000', check_in: '2027-01-05', check_out: '2027-02-05', hours_per_week: 20, skills: ['Kitchen'], total_amount: 700.6,
    deposit_amount: 350.3, currency: 'USD', hold_until: '2026-12-12', agreed_at: null, agreements_version: null, stage: 'confirmed', deal_note: null,
    pay_link: null, balance_link: null, answers: { about: 'Gardener and cook', what_brings_you: 'Learning permaculture', finish: fin },
  }
  const people = [
    { id: 'p1', first_name: 'Maya', last_name: 'Example', is_booker: true, is_child: false, age: null, email: 'maya@example.com' },
    { id: 'p2', first_name: 'Leo', last_name: 'Example', is_booker: false, is_child: true, age: 7, email: null },
  ]
  const ca = parseNote(readFileSync(BRAIN + 'community coordination operations/sops/community-agreements.md', 'utf8'), {})
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const st = parseNote(readFileSync(BRAIN + 'hospitality/stay-agreement.md', 'utf8'), stayValues(stay as any, people as any, 'Female dorm, any bed', ca.version))
  const values = ['Protopia', 'Sincere Irony', 'Magic Realism', 'Pragmatic Idealism', 'Compassion', 'Humility', 'Horizontality', 'Participation', 'Regeneration', 'Creativity', 'Reflective Momentum', 'Playful Seriousness']
    .map(title => ({ title, description: null }))
  const v = { stay, me: people[0], people, roomName: 'Female dorm, any bed', phone: '+50688887777', payments: [], values: {} }
  const x = { settings: { wise: { details: [] }, agreements: { version: '', url: '', title: 'Community Agreements', note: '', stayNote: '' } }, agreements: { community: ca, stay: st }, values, hasAccount: true, due: 700.6, waiting: false }
  return <Client v={v} x={x} />
}
