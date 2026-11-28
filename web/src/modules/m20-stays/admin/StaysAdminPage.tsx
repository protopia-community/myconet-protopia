import Link from 'next/link'
import { Button, EmptyState, Icon, List, ListRow, PageHeader, Result } from '@/core/components/v4'
import { BOOKED, FOLDED, PIPELINE, STAGE_LABEL, OPEN } from '../lib/stages'
import { addDays, dates, day, fullName, partyName, todayKey } from '../lib/show'
import type { StayPersonRow, StayRow } from '../lib/types'
import { loadFood, loadStays, requireStaysTeam, type StaysData } from './admin-server'
import { PipelineBoard, type PipelineCard } from './PipelineBoard'
import { UnmatchedMoney } from './UnmatchedMoney'
import { ActionList, ContactsTable } from './ContactsTable'
import { loadContacts, type ContactRow } from './contacts-server'
import { STAY_SETTINGS } from '../lib/config'
import { requestClashes } from '../lib/overlaps'
import { StaysLocked } from './StaysLocked'
import '../stays-admin.css'

export type StaysView = 'contacts' | 'today' | 'pipeline' | 'arrivals' | 'payments' | 'calendar'
const VIEWS: { key: StaysView; label: string }[] = [
  { key: 'contacts', label: 'Contacts' }, { key: 'today', label: 'Today' }, { key: 'pipeline', label: 'Pipeline' },
  { key: 'arrivals', label: 'Arrivals' }, { key: 'payments', label: 'Payments' }, { key: 'calendar', label: 'Calendar' },
]

/** What needs someone today: the rows with something waiting, a hold ending, a balance due soon or an arrival close */
function todayRows(rows: ContactRow[], today: string): ContactRow[] {
  const soon = addDays(today, 1), twoWeeks = addDays(today, 14), twoDays = addDays(today, 2)
  return rows.filter(r => {
    const s = r.stay
    if (!s) return false
    if (r.needs.length) return true
    if (s.stage === 'confirmed' && s.holdUntil && s.holdUntil.slice(0, 10) <= soon) return true
    if (['deposit_paid', 'arriving'].includes(s.stage) && (s.due ?? 0) > 0 && s.checkIn && s.checkIn <= twoWeeks) return true
    if (['deposit_paid', 'fully_paid', 'arriving'].includes(s.stage) && s.checkIn && s.checkIn >= today && s.checkIn <= twoDays) return true
    return false
  })
}

/**
 * Admin › Stays, the CRM (Sonia, 28 Nov): Contacts (everyone, each with their next action), Today (only what needs
 * someone now), Pipeline (by stage), Arrivals (this week, for the kitchen), Payments (what to check, what's due, money
 * with no stay) and Calendar (who stays where, holds and requests), each tab with its count.
 */
export async function renderStaysAdmin(view: StaysView, everyone = false) {
  const gate = await requireStaysTeam()
  if ('locked' in gate) return <StaysLocked />
  const data = await loadStays(gate.supabase)
  const today = todayKey()
  const peopleOf = groupPeople(data.people)
  const roomName = new Map(data.rooms.map(r => [r.id, r.name]))
  const rows = await loadContacts(gate.supabase, data, view === 'contacts' && everyone)
  const ctx = { access: gate.access, today, meetLink: STAY_SETTINGS?.meetLink ?? '', holdDays: STAY_SETTINGS?.holdDays ?? 3 }
  const todays = todayRows(rows, today)
  const weekEnd = addDays(today, 7)
  const counts: Record<StaysView, number> = {
    contacts: rows.filter(r => r.needs.length).length,
    today: todays.length + data.unmatched.length,
    pipeline: data.stays.filter(s => OPEN.includes(s.stage)).length,
    arrivals: data.stays.filter(s => [...BOOKED, 'left'].includes(s.stage) && ((s.check_in && s.check_in >= today && s.check_in < weekEnd) || (s.check_out && s.check_out >= today && s.check_out < weekEnd))).length,
    payments: rows.filter(r => r.toCheck).length + data.unmatched.length,
    calendar: 0,
  }

  return (
    <div className="v4-page sty">
      <PageHeader
        title="Stays"
        subtitle="Everyone who wants to come, and the one thing to do next for each."
        actions={<Button size="sm" icon="plus" href="/admin/stays/new">Add a stay</Button>}
      />
      <nav className="v4-seg v4-seg--links sty-views" aria-label="Views">
        {VIEWS.map(v => (
          <Link key={v.key} href={v.key === 'contacts' ? '/admin/stays' : `/admin/stays?view=${v.key}`} className={v.key === view ? 'on' : undefined} aria-current={v.key === view ? 'page' : undefined}>
            {v.label}{counts[v.key] > 0 && <span className="sty-tabn">{counts[v.key]}</span>}
          </Link>
        ))}
      </nav>
      {view === 'contacts' && <ContactsTable rows={rows} {...ctx} everyone={everyone} />}
      {view === 'today' && <>
        {data.unmatched.length > 0 && (
          <section className="ct-sec">
            <h2 className="sty-h2">Money with no stay found <span className="sty-n">{data.unmatched.length}</span></h2>
            <UnmatchedMoney rows={data.unmatched} admin={gate.access.admin} />
          </section>
        )}
        <ActionList rows={todays} {...ctx} title="To do now"
          empty={data.unmatched.length ? undefined : { title: 'Nothing needs anyone today', text: 'New requests, payments to check, late next steps, holds ending and arrivals show up here.' }} />
      </>}
      {view === 'pipeline' && <PipelineBoard cards={pipelineCards(data, peopleOf, roomName)} columns={[...PIPELINE, ...FOLDED]} labels={STAGE_LABEL} />}
      {view === 'arrivals' && <Arrivals data={data} today={today} peopleOf={peopleOf} roomName={roomName}
        {...await loadFood(gate.supabase, data.people.map(p => p.profile_id).filter(Boolean) as string[])} />}
      {view === 'payments' && <>
        <ActionList rows={rows.filter(r => r.toCheck)} {...ctx} title="To check"
          empty={{ title: 'No payment to check', text: 'A guest\'s "I paid" and money Wise reports for a stay wait here for an admin.' }} />
        <section className="ct-sec">
          <h2 className="sty-h2">Money with no stay found <span className="sty-n">{data.unmatched.length}</span></h2>
          {data.unmatched.length ? <UnmatchedMoney rows={data.unmatched} admin={gate.access.admin} /> : <p className="sty-quiet">Every payment Wise reported has its stay.</p>}
        </section>
        <ActionList rows={rows.filter(r => r.stay?.stage === 'confirmed' && !r.toCheck)} {...ctx} title="Deposits due" sortByUrgency={false} />
        <ActionList rows={rows.filter(r => r.stay && ['deposit_paid', 'arriving', 'on_site'].includes(r.stay.stage) && (r.stay.due ?? 0) > 0 && !r.toCheck)} {...ctx} title="Balances due" sortByUrgency={false} />
      </>}
      {view === 'calendar' && <StayTimeline data={data} today={today} peopleOf={peopleOf} />}
    </div>
  )
}

export function groupPeople(people: StayPersonRow[]) {
  const m = new Map<string, StayPersonRow[]>()
  for (const p of people) m.set(p.stay_id, [...(m.get(p.stay_id) ?? []), p])
  return m
}

export function pipelineCards(data: StaysData, peopleOf: Map<string, StayPersonRow[]>, roomName: Map<string, string>): PipelineCard[] {
  const clashes = requestClashes(data.stays)
  const next = new Map(data.staff.map(s => [s.stay_id, s]))
  return data.stays.filter(s => s.stage !== 'left' || (s.check_out ?? '') >= addDays(todayKey(), -60)).map(s => ({
    id: s.id,
    stage: s.stage,
    title: partyName(peopleOf.get(s.id) ?? []),
    meta: [dates(s.check_in, s.check_out), s.item_id ? roomName.get(s.item_id) : s.nothing_free ? 'Nothing free' : null].filter(Boolean).join(' · '),
    next: next.get(s.id)?.next_step ?? null,
    late: !!next.get(s.id)?.next_step_on && next.get(s.id)!.next_step_on! <= todayKey(),
    clash: clashes.has(s.id),
  }))
}

/* ── Arrivals: the kitchen's view, no phone or email ──────────────────────── */

export function Arrivals({ data, today, peopleOf, roomName, ready, food }: {
  data: StaysData; today: string; peopleOf: Map<string, StayPersonRow[]>; roomName: Map<string, string>
} & Awaited<ReturnType<typeof loadFood>>) {
  const end = addDays(today, 7)
  const booked = data.stays.filter(s => [...BOOKED, 'left'].includes(s.stage))
  const arriving = booked.filter(s => s.check_in && s.check_in >= today && s.check_in < end).sort((a, b) => a.check_in!.localeCompare(b.check_in!))
  const leaving = booked.filter(s => s.check_out && s.check_out >= today && s.check_out < end).sort((a, b) => a.check_out!.localeCompare(b.check_out!))

  const block = (title: string, list: StayRow[], when: (s: StayRow) => string | null) => (
    <section className="sty-group">
      <h2 className="sty-h2">{title} <span className="sty-n">{list.reduce((n, s) => n + (peopleOf.get(s.id)?.length ?? 0), 0)}</span></h2>
      {list.length === 0 ? <p className="sty-quiet">Nobody this week.</p> : (
        <List>
          {list.flatMap(s => (peopleOf.get(s.id) ?? []).map(p => {
            const f = p.profile_id ? food[p.profile_id] : undefined
            const diet = f ? [...f.diet.filter(d => d !== 'none'), f.diet_other].filter(Boolean).join(', ') : ''
            return (
              <ListRow key={`${title}-${p.id}`} title={`${fullName(p)}${p.is_child ? ` (${p.age})` : ''}`}
                meta={[day(when(s)), s.item_id ? roomName.get(s.item_id) : null].filter(Boolean).join(' · ')}
                trail={<span className="sty-food">{diet ? diet[0].toUpperCase() + diet.slice(1) : ready ? 'No diet given' : ''}{f?.allergies ? <Result tone="attention">{f.allergies}</Result> : null}</span>} />
            )
          }))}
        </List>
      )}
    </section>
  )
  return (
    <div className="sty-today">
      {!ready && <p className="sty-quiet"><Icon name="info" size={14} /> Diet and allergies show here once Edit profile asks for them.</p>}
      {block('Arriving this week', arriving, s => s.check_in)}
      {block('Leaving this week', leaving, s => s.check_out)}
    </div>
  )
}

/* ── Calendar: who stays where, the next 8 weeks, holds and requests ───────── */

const DAYS = 56
export function StayTimeline({ data, today, peopleOf }: { data: StaysData; today: string; peopleOf: Map<string, StayPersonRow[]> }) {
  const end = addDays(today, DAYS)
  const t0 = Date.parse(`${today}T00:00:00Z`)
  const at = (d: string) => Math.max(0, Math.min(DAYS, Math.round((Date.parse(`${d.slice(0, 10)}T00:00:00Z`) - t0) / 86400000)))
  const shown = data.stays.filter(s => s.item_id && s.check_in && s.check_out && s.check_out > today && s.check_in < end && !['left', 'not_coming'].includes(s.stage))
  const clashes = requestClashes(data.stays)
  const rooms = data.rooms.filter(r => shown.some(s => s.item_id === r.id))
  const weeks = Array.from({ length: DAYS / 7 }, (_, i) => addDays(today, i * 7))
  const kind = (s: StayRow) => (BOOKED.includes(s.stage) ? (s.stage === 'confirmed' ? 'hold' : 'booked') : 'request')
  return (
    <div className="stl">
      <p className="sty-quiet">The next 8 weeks. <span className="stl-key stl-key--booked" /> booked · <span className="stl-key stl-key--hold" /> confirmed, held until paid · <span className="stl-key stl-key--request" /> a request (holds nothing). Every room and the inventory: <Link href="/admin/places">Places</Link>.</p>
      {rooms.length === 0 ? <EmptyState icon="calendar" title="No stays in the next 8 weeks" text="Confirmed stays and requests with a room show here by room." /> : (
        <div className="stl-grid">
          <div className="stl-row stl-row--head"><span />{<span className="stl-track">{weeks.map(w => <i key={w} style={{ left: `${(at(w) / DAYS) * 100}%` }}>{day(w)}</i>)}</span>}</div>
          {rooms.map(r => (
            <div key={r.id} className="stl-row">
              <b>{r.name}</b>
              <span className="stl-track">
                {shown.filter(s => s.item_id === r.id).map(s => {
                  const left = at(s.check_in!), width = Math.max(1, at(s.check_out!) - left)
                  return (
                    <Link key={s.id} href={`/admin/stays/${s.id}`} className={`stl-bar stl-bar--${kind(s)}${clashes.has(s.id) ? ' stl-bar--clash' : ''}`}
                      style={{ left: `${(left / DAYS) * 100}%`, width: `${(width / DAYS) * 100}%` }}
                      title={`${partyName(peopleOf.get(s.id) ?? [])} · ${dates(s.check_in, s.check_out)} · ${STAGE_LABEL[s.stage]}${s.stage === 'confirmed' && s.hold_until ? ` · held until ${day(s.hold_until)}` : ''}`}>
                      {(peopleOf.get(s.id) ?? []).find(p => p.is_booker)?.first_name ?? STAGE_LABEL[s.stage]}
                    </Link>
                  )
                })}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
