// TEMPORARY: local screenshots only, never committed (fake data, no database)
import { StayPage } from '@/modules/m20-stays/admin/StayPage'
import type { StayDetail } from '@/modules/m20-stays/admin/admin-server'
import '@/modules/m20-stays/stays-admin.css'

const ev = (i: number) => ({ id: `e${i}`, stay_id: 's1', at: `2026-11-${String(28 - i).padStart(2, '0')}T15:00:00Z`, by: 'a1', kind: i % 3 ? 'note' : 'whatsapp', body: `Test log line ${i + 1}: something the team wrote down`, data: {} })
const d = {
  bedTaken: null,
  stay: { id: '00000000-0000-0000-0000-000000000001', ref: 'PROTO-0000', booker_id: 'p1', created_by: null, entered_via: 'link', check_in: '2026-12-15', check_out: '2026-12-31', item_id: 'r1', booking_id: 'b1', nothing_free: false, wish: null, hours_per_week: 15, skills: ['Ecology'], answers: { about: 'Test guest: builds furniture', what_brings_you: 'Learning permaculture', daily_work: 'part_time', exchange_experience: 'Yes, two farms' }, source_channel: 'instagram', source_by: null, source_note: null, stage: 'confirmed', stage_changed_at: '2026-11-28T10:00:00Z', closed_as: null, closed_at: null, total_amount: 1400, deposit_amount: 420, currency: 'USD', deal_note: '10% off for 15 hours a week', pay_link: null, balance_link: null, hold_until: '2026-12-01T10:00:00Z', decided_by: null, decided_at: null, agreements_version: null, agreed_at: null, purge_after: null, created_at: '2026-11-20T10:00:00Z', updated_at: '2026-11-28T10:00:00Z' },
  people: [{ id: 'p1', stay_id: 's1', profile_id: null, is_booker: true, first_name: 'Test', last_name: 'Guest', email: 'test.guest@example.com', is_child: false, age: null, link_sent_at: null, link_opened_at: null, sort_order: 0 }],
  staff: null,
  payments: [{ id: 'pay1', stay_id: 's1', kind: 'deposit', amount: 420, currency: 'USD', source: 'guest', claimed_at: '2026-11-28T12:00:00Z', checked_at: null, wise_seen: null, screenshot_path: null, created_at: '2026-11-28T12:00:00Z' }],
  events: Array.from({ length: 12 }, (_, i) => ev(i)),
  rooms: [{ id: 'r1', name: 'Private Room 3', photo_url: null, stay_prices: null, tags: [] }],
  contacts: [{ person_id: 'p1', phone: '+4915112345678', arrival: {}, media: {} }],
  emergency: [],
  otherStays: [{ id: '00000000-0000-0000-0000-000000000002', ref: 'PROTO-0001', check_in: '2026-11-09', check_out: '2026-11-30', stage: 'on_site' }],
  profiles: [], authors: { a1: 'Admin' }, sameRoom: [], photos: {},
} as unknown as StayDetail

export default function Preview() {
  return <StayPage d={d} access={{ admin: true, host: true } as never} meetLink="" holdDays={3} />
}
