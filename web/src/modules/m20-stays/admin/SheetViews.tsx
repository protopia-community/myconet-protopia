/**
 * Admin › Stays, Alban's sheets as views (Sonia, 28 Nov: "let's try to match the files Alban is already using"):
 * - MonthGrid: his "Availability and Occupancy" tabs, a month with one row per bed and a name across the nights.
 *   Requests that hold nothing are faint, "?Name" (his prospects). Under it, per night: free beds, free if the requests
 *   book, and the requests that would lose their bed.
 * - MonthsTable: his "Monthly Arrivals" and "Monthly Totals": who arrives, nights sold, total, paid, to be paid,
 *   occupancy.
 * Server components; the data is what loadStays read with the team's own session.
 */
import Link from 'next/link'
import { EmptyState } from '@/core/components/v4'
import { BOOKED, EARLY, STAGE_LABEL } from '../lib/stages'
import { addDays, dates, fullName, money } from '../lib/show'
import type { StayPersonRow, StayRow } from '../lib/types'
import type { StaysData } from './admin-server'
import '../sheets.css'

/** A room booking with no stay (made in Rooms, or brought in from the sheet before the import) */
export interface LooseBooking { id: string; item_id: string; starts_at: string; ends_at: string; status: string; name: string }

type Kind = 'booked' | 'hold' | 'request'
interface Seg { key: string; itemId: string; from: string; to: string; kind: Kind; name: string; href: string | null; title: string }

const kindOf = (s: StayRow): Kind | null =>
  s.stage === 'confirmed' ? 'hold' : [...BOOKED, 'left'].includes(s.stage) ? 'booked' : [...EARLY, 'waiting_list'].includes(s.stage) ? 'request' : null

export function monthKey(d: string) { return d.slice(0, 7) }
export function monthStart(m: string) { return `${m}-01` }
export function nextMonth(m: string) { const [y, mo] = m.split('-').map(Number); return mo === 12 ? `${y + 1}-01` : `${y}-${String(mo + 1).padStart(2, '0')}` }
export function prevMonth(m: string) { const [y, mo] = m.split('-').map(Number); return mo === 1 ? `${y - 1}-12` : `${y}-${String(mo - 1).padStart(2, '0')}` }
const monthName = (m: string) => new Date(`${m}-01T12:00:00Z`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })
const daysIn = (m: string) => { const out: string[] = []; for (let d = monthStart(m); monthKey(d) === m; d = addDays(d, 1)) out.push(d); return out }

function segments(data: StaysData, peopleOf: Map<string, StayPersonRow[]>, loose: LooseBooking[]): Seg[] {
  const segs: Seg[] = []
  for (const s of data.stays) {
    const k = kindOf(s)
    if (!k || !s.item_id || !s.check_in || !s.check_out) continue
    const first = (peopleOf.get(s.id) ?? []).find(p => p.is_booker) ?? (peopleOf.get(s.id) ?? [])[0]
    const name = first ? fullName(first) : s.ref
    segs.push({ key: s.id, itemId: s.item_id, from: s.check_in, to: s.check_out, kind: k, name, href: `/admin/stays/${s.id}`, title: `${name} · ${s.ref} · ${dates(s.check_in, s.check_out)} · ${STAGE_LABEL[s.stage]}` })
  }
  for (const b of loose) {
    segs.push({ key: b.id, itemId: b.item_id, from: b.starts_at.slice(0, 10), to: b.ends_at.slice(0, 10), kind: b.status === 'pending' ? 'request' : 'booked', name: b.name, href: null, title: `${b.name} · ${dates(b.starts_at.slice(0, 10), b.ends_at.slice(0, 10))} · a room booking with no stay yet` })
  }
  return segs
}
const holds = (k: Kind) => k !== 'request'
const on = (s: Seg, night: string) => s.from <= night && night < s.to

export function MonthGrid({ data, peopleOf, loose, month, today }: {
  data: StaysData; peopleOf: Map<string, StayPersonRow[]>; loose: LooseBooking[]; month: string; today: string
}) {
  const days = daysIn(month)
  const first = days[0], end = addDays(days[days.length - 1], 1)
  const rooms = data.rooms.filter(r => r.is_active !== false).sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }))
  const all = segments(data, peopleOf, loose).filter(s => s.from < end && s.to > first)
  const byRoom = new Map(rooms.map(r => [r.id, all.filter(s => s.itemId === r.id)]))
  // Per night: free beds; free if the requests book; requests whose bed is taken (they'd lose it)
  const free = days.map(n => rooms.filter(r => !(byRoom.get(r.id) ?? []).some(s => holds(s.kind) && on(s, n))).length)
  const freeIfAsked = days.map(n => rooms.filter(r => !(byRoom.get(r.id) ?? []).some(s => on(s, n))).length)
  const losing = all.filter(s => s.kind === 'request' && all.some(o => o !== s && o.itemId === s.itemId && holds(o.kind) && o.from < s.to && s.from < o.to))
  const col = (d: string) => Math.max(0, Math.min(days.length, Math.round((Date.parse(`${d}T00:00:00Z`) - Date.parse(`${first}T00:00:00Z`)) / 86400000)))
  const roomName = new Map(rooms.map(r => [r.id, r.name]))

  return (
    <div className="mg">
      <div className="mg-nav">
        <Link className="ct-chip" href={`/admin/stays?view=calendar&month=${prevMonth(month)}`}>← {monthName(prevMonth(month)).split(' ')[0]}</Link>
        <h2 className="sty-h2">{monthName(month)}</h2>
        <Link className="ct-chip" href={`/admin/stays?view=calendar&month=${nextMonth(month)}`}>{monthName(nextMonth(month)).split(' ')[0]} →</Link>
      </div>
      <p className="sty-quiet"><span className="mg-key mg-key--booked" /> booked · <span className="mg-key mg-key--hold" /> confirmed, held until paid · <span className="mg-key mg-key--request" /> ?request (holds nothing). One row per bed, like the Availability and Occupancy sheet.</p>
      {rooms.length === 0 ? <EmptyState icon="bed" title="No rooms yet" text="Add the places to stay in Rooms." /> : (
        <div className="sh-scroll">
          <div className="mg-grid" style={{ ['--days' as string]: days.length }}>
            <div className="mg-row mg-row--head">
              <span className="mg-room" />
              {days.map((d, i) => {
                const w = new Date(`${d}T12:00:00Z`).getUTCDay()
                return <span key={d} className={`mg-day${w === 0 || w === 6 ? ' we' : ''}${d === today ? ' now' : ''}`} style={{ gridColumn: i + 2 }}><small>{'SMTWTFS'[w]}</small>{Number(d.slice(8))}</span>
              })}
            </div>
            {rooms.map(r => (
              <div key={r.id} className="mg-row">
                <span className="mg-room" title={r.name}>{r.name}</span>
                {(byRoom.get(r.id) ?? []).sort((a, b) => Number(holds(b.kind)) - Number(holds(a.kind)) || a.from.localeCompare(b.from)).map(s => {
                  const a = col(s.from), b = Math.max(a + 1, col(s.to))
                  const label = `${s.kind === 'request' ? '?' : ''}${s.name}`
                  const cls = `mg-bar mg-bar--${s.kind}${s.from < first ? ' cut-l' : ''}${s.to > end ? ' cut-r' : ''}`
                  const style = { gridColumn: `${a + 2} / ${b + 2}` }
                  return s.href
                    ? <Link key={s.key} href={s.href} className={cls} style={style} title={s.title}>{label}</Link>
                    : <span key={s.key} className={cls} style={style} title={s.title}>{label}</span>
                })}
              </div>
            ))}
            <div className="mg-row mg-row--sum">
              <span className="mg-room">Free beds</span>
              {free.map((n, i) => <span key={i} className="mg-n" style={{ gridColumn: i + 2 }}>{n}</span>)}
            </div>
            <div className="mg-row mg-row--sum">
              <span className="mg-room">Free if requests book</span>
              {freeIfAsked.map((n, i) => <span key={i} className="mg-n" style={{ gridColumn: i + 2 }}>{n}</span>)}
            </div>
          </div>
        </div>
      )}
      <section className="ct-sec mg-lose">
        <h3 className="sty-h2">Requests that would lose their bed <span className="sty-n">{losing.length}</span></h3>
        {losing.length === 0 ? <p className="sty-quiet">None this month: every request&apos;s bed is still free on its nights.</p> : (
          <ul>{losing.map(s => (
            <li key={s.key}>{s.href ? <Link href={s.href}>{s.name}</Link> : s.name} · {dates(s.from, s.to)} · {roomName.get(s.itemId)}: the bed is booked on some of those nights. Offer another bed, or other dates.</li>
          ))}</ul>
        )}
      </section>
    </div>
  )
}

/** His Monthly Arrivals and Monthly Totals, from three months back to six ahead */
export function MonthsTable({ data, peopleOf, loose, today }: { data: StaysData; peopleOf: Map<string, StayPersonRow[]>; loose: LooseBooking[]; today: string }) {
  let m = monthKey(today)
  for (let i = 0; i < 3; i++) m = prevMonth(m)
  const months: string[] = []
  for (let i = 0; i < 10; i++) { months.push(m); m = nextMonth(m) }
  const rooms = data.rooms.filter(r => r.is_active !== false)
  const segs = segments(data, peopleOf, loose).filter(s => holds(s.kind))
  const currency = data.stays.find(s => s.currency)?.currency ?? 'USD'
  const checked = (stayId: string) => data.payments.filter(p => p.stay_id === stayId && p.checked_at).reduce((n, p) => n + Number(p.amount ?? 0), 0)
  const rows = months.map(mo => {
    const days = daysIn(mo), first = days[0], end = addDays(days[days.length - 1], 1)
    const nights = segs.reduce((n, s) => n + days.filter(d => on(s, d)).length, 0)
    const arriving = data.stays.filter(s => s.check_in && monthKey(s.check_in) === mo && (kindOf(s) === 'booked' || kindOf(s) === 'hold'))
    const total = arriving.reduce((n, s) => n + Number(s.total_amount ?? 0), 0)
    const paid = arriving.reduce((n, s) => n + checked(s.id), 0)
    const looseArriving = loose.filter(b => b.status === 'confirmed' && monthKey(b.starts_at) === mo && b.starts_at.slice(0, 10) >= first && b.starts_at.slice(0, 10) < end)
    return {
      mo, nights, total, paid, due: Math.max(0, total - paid),
      occupancy: rooms.length ? Math.round((nights / (rooms.length * days.length)) * 100) : 0,
      who: [...arriving.map(s => ({ key: s.id, name: (peopleOf.get(s.id) ?? []).find(p => p.is_booker)?.first_name ?? s.ref, href: `/admin/stays/${s.id}`, on: s.check_in! })),
        ...looseArriving.map(b => ({ key: b.id, name: b.name, href: null as string | null, on: b.starts_at.slice(0, 10) }))].sort((a, b) => a.on.localeCompare(b.on)),
    }
  })
  return (
    <div className="mt">
      <p className="sty-quiet">Like the Monthly Arrivals and Monthly Totals tabs: booked and confirmed stays (requests hold nothing). Nights sold count every bed-night; the money is for stays arriving that month; occupancy is nights sold over {rooms.length} beds × the days.</p>
      <div className="sh-scroll">
        <table className="sh-table mt-table">
          <thead><tr><th>Month</th><th>Arrivals</th><th className="num">Nights sold</th><th className="num">Total</th><th className="num">Paid</th><th className="num">To be paid</th><th className="num">Occupancy</th></tr></thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.mo} className={r.mo === monthKey(today) ? 'now' : undefined}>
                <th scope="row"><Link href={`/admin/stays?view=calendar&month=${r.mo}`}>{monthName(r.mo)}</Link></th>
                <td className="mt-who">{r.who.length ? r.who.map((w, i) => <span key={w.key}>{i ? ', ' : ''}{w.href ? <Link href={w.href}>{w.name}</Link> : w.name} <small>{Number(w.on.slice(8))}</small></span>) : <span className="sh-none">–</span>}</td>
                <td className="num">{r.nights}</td>
                <td className="num">{r.total ? money(r.total, currency) : '–'}</td>
                <td className="num">{r.paid ? money(r.paid, currency) : '–'}</td>
                <td className="num">{r.due ? money(r.due, currency) : '–'}</td>
                <td className="num">{r.occupancy}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
