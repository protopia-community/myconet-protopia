import Link from 'next/link'
import { Button, EmptyState, Icon, List, ListRow, PageHeader, Result, Tag } from '@/core/components/v4'
import { requestClashes } from '../lib/overlaps'
import { BOOKED, FOLDED, PIPELINE, STAGE_LABEL } from '../lib/stages'
import { addDays, dates, day, fullName, money, partyName, sourceLabel, todayKey } from '../lib/show'
import type { StayPersonRow, StayRow } from '../lib/types'
import { loadFood, loadStays, requireStaysTeam, type StaysData } from './admin-server'
import { PipelineBoard, type PipelineCard } from './PipelineBoard'
import { UnmatchedMoney } from './UnmatchedMoney'
import { StaysLocked } from './StaysLocked'
import '../stays-admin.css'

export type StaysView = 'today' | 'pipeline' | 'arrivals' | 'people'
const VIEWS: { key: StaysView; label: string }[] = [
  { key: 'today', label: 'Today' }, { key: 'pipeline', label: 'Pipeline' }, { key: 'arrivals', label: 'Arrivals' }, { key: 'people', label: 'People' },
]

/** Admin › Stays: what needs someone now, every stay by stage, who arrives this week, and everyone who has booked. */
export async function renderStaysAdmin(view: StaysView) {
  const gate = await requireStaysTeam()
  if ('locked' in gate) return <StaysLocked />
  const data = await loadStays(gate.supabase)
  const today = todayKey()
  const peopleOf = groupPeople(data.people)
  const roomName = new Map(data.rooms.map(r => [r.id, r.name]))

  return (
    <div className="v4-page sty">
      <PageHeader
        title="Stays"
        subtitle="Every stay, from the first request to the day they leave."
        actions={<>
          <Button variant="secondary" size="sm" icon="calendar" href="/admin/bookings">Who stays where</Button>
          {gate.access.admin && <Button size="sm" icon="plus" href="/admin/stays/new">Add a stay</Button>}
        </>}
      />
      <nav className="v4-seg v4-seg--links sty-views" aria-label="Views">
        {VIEWS.map(v => (
          <Link key={v.key} href={v.key === 'today' ? '/admin/stays' : `/admin/stays?view=${v.key}`} className={v.key === view ? 'on' : undefined} aria-current={v.key === view ? 'page' : undefined}>{v.label}</Link>
        ))}
      </nav>
      {view === 'today' && <Today data={data} today={today} peopleOf={peopleOf} roomName={roomName} admin={gate.access.admin} />}
      {view === 'pipeline' && <PipelineBoard cards={pipelineCards(data, peopleOf, roomName)} columns={[...PIPELINE, ...FOLDED]} labels={STAGE_LABEL} />}
      {view === 'arrivals' && <Arrivals data={data} today={today} peopleOf={peopleOf} roomName={roomName}
        {...await loadFood(gate.supabase, data.people.map(p => p.profile_id).filter(Boolean) as string[])} />}
      {view === 'people' && <People data={data} peopleOf={peopleOf} />}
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

/* ── Today: what needs someone now ─────────────────────────────────────────── */

export function Today({ data, today, peopleOf, roomName, admin = false }: { data: StaysData; today: string; peopleOf: Map<string, StayPersonRow[]>; roomName: Map<string, string>; admin?: boolean }) {
  const byId = new Map(data.stays.map(s => [s.id, s]))
  const clashes = requestClashes(data.stays)
  const name = (s: StayRow) => partyName(peopleOf.get(s.id) ?? [])
  const nowIso = new Date().toISOString()
  const soon = new Date(Date.now() + 24 * 3600e3).toISOString()
  const dayAgo = new Date(Date.now() - 24 * 3600e3).toISOString()

  const groups: { title: string; rows: { stay: StayRow; meta: string; tone?: 'attention' | 'bad' | 'good'; flag?: string }[] }[] = [
    { title: 'New requests', rows: data.stays.filter(s => s.stage === 'new').map(s => ({
      stay: s, meta: [dates(s.check_in, s.check_out), s.item_id ? roomName.get(s.item_id) : 'Nothing free', sourceLabel(s.source_channel, s.source_note)].filter(Boolean).join(' · '),
      ...(clashes.has(s.id) ? { tone: 'attention' as const, flag: `Same room and nights as ${clashes.get(s.id)!.join(', ')}` } : {}),
    })) },
    { title: 'Payments to check', rows: data.payments.filter(p => (p.claimed_at || p.wise_seen) && !p.checked_at).flatMap(p => {
      const s = byId.get(p.stay_id)
      return s ? [{ stay: s, meta: `${p.claimed_at ? 'Says they paid' : 'Wise received'} ${money(p.amount, p.currency)} · ${s.ref}`, tone: p.wise_seen ? 'good' as const : 'attention' as const, flag: p.wise_seen ? 'Wise saw it' : 'Not seen in Wise yet' }] : []
    }) },
    { title: 'Links never opened', rows: data.stays.filter(s => !['not_coming', 'left'].includes(s.stage)).flatMap(s => {
      const b = (peopleOf.get(s.id) ?? []).find(p => p.is_booker)
      return b && b.link_sent_at && !b.link_opened_at && b.link_sent_at < dayAgo ? [{ stay: s, meta: `Sent ${day(b.link_sent_at)} to ${b.email ?? 'them'}` }] : []
    }) },
    { title: 'Holds ending', rows: data.stays.filter(s => s.stage === 'confirmed' && s.hold_until && s.hold_until < soon).map(s => ({
      stay: s, meta: `Not paid yet · ${s.ref}`, tone: s.hold_until! < nowIso ? 'bad' as const : 'attention' as const, flag: `Hold ${s.hold_until! < nowIso ? 'ended' : 'ends'} ${day(s.hold_until)}`,
    })) },
    { title: 'Arriving in the next 48 hours', rows: data.stays.filter(s => BOOKED.includes(s.stage) && s.check_in && s.check_in >= today && s.check_in <= addDays(today, 2)).map(s => ({
      stay: s, meta: [day(s.check_in), s.item_id ? roomName.get(s.item_id) : null].filter(Boolean).join(' · '),
    })) },
    { title: 'Next steps due', rows: data.staff.filter(x => x.next_step && x.next_step_on && x.next_step_on <= today).flatMap(x => {
      const s = byId.get(x.stay_id)
      return s && !['not_coming', 'left'].includes(s.stage) ? [{ stay: s, meta: `${x.next_step} · ${day(x.next_step_on)}`, tone: x.next_step_on! < today ? 'bad' as const : undefined }] : []
    }) },
  ].filter(g => g.rows.length)

  const noStay = data.unmatched.length > 0 && (
    <section className="sty-group">
      <h2 className="sty-h2">Money with no stay found <span className="sty-n">{data.unmatched.length}</span></h2>
      <UnmatchedMoney rows={data.unmatched} admin={admin} />
    </section>
  )
  if (!groups.length && !noStay) return <EmptyState icon="check" title="Nothing needs anyone today" text="New requests, payments to check and arrivals show here." />
  return (
    <div className="sty-today">
      {noStay}
      {groups.map(g => (
        <section key={g.title} className="sty-group">
          <h2 className="sty-h2">{g.title} <span className="sty-n">{g.rows.length}</span></h2>
          <List>
            {g.rows.map(r => (
              <ListRow key={`${g.title}-${r.stay.id}`} href={`/admin/stays/${r.stay.id}`} title={name(r.stay)}
                meta={<>{r.meta}{r.flag && <span className="sty-flag"><Result tone={r.tone ?? 'neutral'}>{r.flag}</Result></span>}</>} />
            ))}
          </List>
        </section>
      ))}
    </div>
  )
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

/* ── People: everyone who has booked ───────────────────────────────────────── */

export function People({ data, peopleOf }: { data: StaysData; peopleOf: Map<string, StayPersonRow[]> }) {
  const profile = new Map(data.profiles.map(p => [p.id, p]))
  const stayById = new Map(data.stays.map(s => [s.id, s]))
  // One row per person: their profile, or their email when they have none yet
  const people = new Map<string, { name: string; key: string; stays: StayRow[]; profileId: string | null }>()
  for (const list of peopleOf.values()) for (const p of list) {
    if (p.is_child) continue
    const key = p.profile_id ?? p.email ?? p.id
    const s = stayById.get(p.stay_id)
    if (!s) continue
    const cur = people.get(key) ?? { name: fullName(p), key, stays: [], profileId: p.profile_id }
    cur.stays.push(s)
    people.set(key, cur)
  }
  const rows = [...people.values()].sort((a, b) => a.name.localeCompare(b.name))
  if (!rows.length) return <EmptyState icon="users" title="Nobody has booked yet" text="Everyone who books shows here, with or without a Protopia Portal account." />
  return (
    <List>
      {rows.map(r => {
        const latest = [...r.stays].sort((a, b) => (b.check_in ?? '').localeCompare(a.check_in ?? ''))[0]
        const pr = r.profileId ? profile.get(r.profileId) : undefined
        return (
          <ListRow key={r.key} href={`/admin/stays/${latest.id}`} title={r.name}
            meta={`${r.stays.length} ${r.stays.length === 1 ? 'stay' : 'stays'} · last ${dates(latest.check_in, latest.check_out)}`}
            trail={<Tag>{!pr ? 'Link not opened' : pr.approved ? 'In Members' : 'Guest'}</Tag>} />
        )
      })}
    </List>
  )
}
