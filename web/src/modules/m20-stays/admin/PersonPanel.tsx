'use client'

/**
 * One person in a side panel, without leaving the table (Sonia, 28 Nov: "the database should also look much nicer like
 * airtable"). **Open stay page** first, then the stay's answers "intuitively divided by the sections", in the stay
 * page's order and names (About them · Contact · Accommodation · Work-trade · Deal and payment · Next step, with every
 * action there, so an application is decided without leaving People), compact; then where they are (the team's word
 * over the bookings) and the log. A room clash (another request on the same nights) shows on top. The stay is read from
 * `/api/stays/admin/<id>` when the panel opens; until then (or if that fails) the row's short facts show. Opened from
 * a Contacts row, an Applications to review card or a Calendar bar. On a phone it fills the screen.
 */
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Icon, Result } from '@/core/components/v4'
import { createClient } from '@/core/lib/supabase/client'
import { dates, dayAt, dayY, fullName, money, sourceLabel, telLink, whatsappLink } from '../lib/show'
import { balanceDue, chargesTotal, nights } from '../lib/deal'
import { STAGE_LABEL } from '../lib/stages'
import type { StayDetail } from './admin-server'
import type { ContactRow } from './contacts-server'
import { Row, type Ctx } from './ContactsTable'
import { StatusPill } from './StatusPill'
import '../panel.css'

import { PRESENCE, PresenceBadge } from './PresenceBadge'
import { EVENT_LABEL, eventBody } from '../lib/event-words'
import { foodPerDay, workTradeOf } from '../lib/work-trade'
import { COL_LABEL, cell, type Col } from './SheetTable'
import { rowStatus } from './status-ui'

const DAILY: Record<string, string> = { no: 'No', part_time: 'Yes, part-time', full_time: 'Yes, full-time' }
const EVENT = EVENT_LABEL

export function PersonPanel({ r, ctx, stayId, onClose }: { r: ContactRow; ctx: Ctx; stayId?: string; onClose: () => void }) {
  const s = r.stay
  const openId = stayId ?? s?.id
  // The whole stay, as its page reads it; null while loading, false if it couldn't be read (the row's facts show)
  const [d, setD] = useState<StayDetail | null | false>(null)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  useEffect(() => {
    if (!openId) return
    let live = true
    fetch(`/api/stays/admin/${openId}`, { cache: 'no-store' })
      .then(async (res): Promise<StayDetail | false> => (res.ok ? await res.json() as StayDetail : false))
      .then(x => { if (live) setD(x) }, () => { if (live) setD(false) })
    return () => { live = false }
  }, [openId])
  const log = d ? d.events.slice(0, 10) : null
  const actions = s ? <Row r={r} ctx={ctx} actionsOnly /> : null

  return (
    <div className="pp" role="dialog" aria-modal="true" aria-label={r.name}>
      <button type="button" className="pp-scrim" aria-label="Close" onClick={onClose} />
      <aside className="pp-sheet">
        <header className="pp-head">
          {r.avatar ? <img src={r.avatar} alt="" /> : <i aria-hidden="true">{(r.name[0] ?? '?').toUpperCase()}</i>}
          <span className="pp-who"><b>{r.name}</b><span className="pp-tags"><StatusPill status={rowStatus(r)} missing={s?.missing} /><PresenceBadge p={r.presence} /></span></span>
          <button type="button" className="pp-x" onClick={onClose} aria-label="Close"><Icon name="x" size={18} /></button>
        </header>
        {openId && (
          <div className="pp-open">
            <Link className="v4-btn v4-btn--primary v4-btn--sm" href={`/admin/stays/${openId}`}><span>Open stay page</span><Icon name="right" size={14} /></Link>
          </div>
        )}
        <div className="pp-body">
          {/* A room another request or stay wants on the same nights: before anything is decided */}
          {s && <PanelClash d={d || null} rowClash={s.clash} />}
          {/* The stay page's sections, in its order: About them · Contact · Accommodation · Work-trade · Deal and
              payment · Next step (with the actions) · then Where they are and the Log */}
          {s && d ? <StaySections d={d} r={r} actions={actions} /> : s ? <Facts r={r} loading={d === null} actions={actions} /> : (
            <Sec icon="chat" title="Contact">
              <dt>Email</dt><dd>{r.email ?? <span className="sty-quiet">No email</span>}</dd>
              <dt>Phone</dt><dd>{r.phone ?? <span className="sty-quiet">No number</span>}</dd>
              <dt>Stay</dt><dd><span className="sty-quiet">No stay yet</span></dd>
            </Sec>
          )}
          {r.profileId && (ctx.access.admin || ctx.access.host) && <Presence r={r} />}

          {openId && (
            <section className="pp-sec">
              <h3><Icon name="list" size={14} /> Log</h3>
              {log === null ? <p className="sty-quiet">{d === false ? 'Open the stay page for the log.' : 'Loading…'}</p> : log.length === 0 ? <p className="sty-quiet">Nothing logged yet.</p> : (
                <ol className="pp-log">
                  {log.map(e => (
                    <li key={e.id}><small>{logWhen(e.at)} · {EVENT[e.kind] ?? e.kind}</small>{e.body && <span>{eventBody(e.body)}</span>}</li>
                  ))}
                </ol>
              )}
              {d && log && d.events.length > log.length && <Link className="pp-more" href={`/admin/stays/${openId}`}>All {d.events.length} on the stay page</Link>}
            </section>
          )}
        </div>
      </aside>
    </div>
  )
}

/** "8 Mar, 14:05", with the year when it isn't this year ("8 Mar 2025, 14:05") */
function logWhen(iso: string): string {
  const t = new Date(iso)
  const other = t.getFullYear() !== new Date().getFullYear()
  return t.toLocaleString('en-GB', { day: 'numeric', month: 'short', ...(other ? { year: 'numeric' } : {}), hour: '2-digit', minute: '2-digit' })
}

/** Another open request wants this room on some of the same nights (the row: lib/overlaps.ts); with `taken`, the room
 *  is already booked on some of them (the stay page's own check, admin-server.ts › bedTaken), so Approve would fail */
export function ClashLine({ refs, taken }: { refs: string[]; taken?: string[] | null }) {
  return (
    <p className="pp-clash" role="note"><Icon name="alert" size={14} />
      <span>{taken ? <>Room already booked on some of these nights{taken.length ? ` (${taken.join(', ')})` : ' (in Bookings)'}: Approve would be refused. </> : null}
        {refs.length ? <>Same room, same nights as {refs.join(', ')}: only one can be approved.</> : null}</span>
    </p>
  )
}

/** The panel's clash line: the stay page's checks once the stay has loaded, the row's until then */
function PanelClash({ d, rowClash }: { d: StayDetail | null; rowClash?: string[] }) {
  const open = (st: string) => ['lead', 'new', 'talking', 'call_booked', 'waiting_list'].includes(st)
  const refs = d ? d.sameRoom.filter(o => open(o.stage) && open(d.stay.stage)).map(o => o.ref) : rowClash ?? []
  const taken = d && open(d.stay.stage) ? d.bedTaken?.refs ?? null : null
  if (!refs.length && !taken) return null
  return <ClashLine refs={refs} taken={taken} />
}

/**
 * The row's facts in the same sections, while the stay loads (or if it couldn't be read): every field of the row
 * (Sonia, 28 Nov: "the table view doesn't show all fields when the side panel opens up"). A value nobody recorded says so.
 */
function Facts({ r, loading, actions }: { r: ContactRow; loading: boolean; actions: React.ReactNode }) {
  const s = r.stay!, x = r.sheet
  const v = (c: Col) => cell(r, c) || null
  const unknown = <span className="pp-unknown">not recorded</span>
  const quiet = (t: string) => <span className="sty-quiet">{t}</span>
  const row = (label: string, value: React.ReactNode) => <><dt>{label}</dt><dd>{value ?? quiet('–')}</dd></>
  const usd = (n: number | null | undefined) => (n === null || n === undefined ? null : money(n, s.currency))
  return (
    <>
      <Sec icon="user" title="About them">
        {row(COL_LABEL.source, r.cameFrom)}
        {loading && <><dt>Their answers</dt><dd>{quiet('Loading…')}</dd></>}
      </Sec>
      <Sec icon="chat" title="Contact">
        {row(COL_LABEL.email, r.email)}
        {row(COL_LABEL.phone, r.phone ? <>{r.phone}{r.noWhatsapp ? quiet(' · no WhatsApp') : null}</> : null)}
        {r.lastTouch && row('Last touch', `${r.lastTouch.what} · ${dayY(r.lastTouch.at.slice(0, 10))}`)}
      </Sec>
      <Sec icon="bed" title="Accommodation">
        {row('Code', s.ref)}
        {row('Dates', s.checkIn ? <>{dates(s.checkIn, s.checkOut)}{x?.nights ? ` · ${x.nights} nights` : ''}</> : 'No dates yet')}
        {row('Room', <>{s.room ?? (s.nothingFree ? 'Nothing available (Waitlist)' : 'No room yet')}{x?.roomType && s.room !== x.roomType ? quiet(` · ${x.roomType}`) : null}{s.people > 1 ? ` · ${s.people} people` : ''}</>)}
        {x?.gender && row('Gender', x.gender)}
      </Sec>
      <Sec icon="handshake" title="Work-trade">
        {row(COL_LABEL.type, x ? <>{x.guestTypeLabel}{x.guestTypeSet ? '' : quiet(' · worked out from nights and hours')}</> : null)}
        {row(COL_LABEL.hours, x?.hours ? `${x.hours}` : unknown)}
        {row('Bed and food', x?.covered ? `Their hours pay for a dorm bed · food ${usd(x.food) ?? `${usd(foodPerDay())} a day`}${x.owedNote === 'difference + food' ? ' · this place costs the difference' : ''}` : x?.hours ? 'Pays for the room' : null)}
      </Sec>
      <Sec icon="briefcase" title="Deal and payment">
        {row(COL_LABEL.total, s.total !== null ? usd(s.total) : x?.noAmount ? unknown : 'Set when an admin approves')}
        {row(COL_LABEL.paid, x?.noAmount ? unknown : usd(x?.paid))}
        {row(COL_LABEL.toBePaid, x?.noAmount ? unknown : x?.toBePaid !== null && x?.toBePaid !== undefined ? <>{usd(x.toBePaid)}{x.owedNote ? quiet(` · ${x.owedNote}`) : null}</> : null)}
        {r.money && row('Money', <Result tone={r.money.tone} icon={r.money.tone === 'neutral' ? null : undefined}>{r.money.label}</Result>)}
        {row(COL_LABEL.payMethod, v('payMethod'))}
      </Sec>
      <NextStep text={r.nextStep} on={r.nextStepOn} actions={actions} />
    </>
  )
}

/** Next step, then the actions you can take now: the place to decide without leaving People */
function NextStep({ text, on, actions }: { text: string | null; on: string | null; actions: React.ReactNode }) {
  return (
    <section className="pp-sec pp-sec--facts">
      <h3><Icon name="clock" size={14} /> Next step</h3>
      <dl className="pp-dl"><dt>What</dt><dd>{text ? <>{text}{on ? ` · by ${dayY(on)}` : ''}</> : <span className="sty-quiet">None set</span>}</dd></dl>
      {actions}
    </section>
  )
}

/** Where they are, by the team's word: from the bookings (no override), on site, away, or a test account; with a note */
function Presence({ r }: { r: ContactRow }) {
  const router = useRouter()
  const [pick, setPick] = useState<'' | 'on_site' | 'away' | 'test'>(r.presence?.kind ?? '')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const changed = pick !== (r.presence?.kind ?? '')
  async function save() {
    setBusy(true); setMsg('')
    const { error } = await createClient().rpc('set_presence', { p_profile: r.profileId, p_presence: pick || null, p_note: note.trim() || null })
    setBusy(false)
    if (error) return setMsg(error.message)
    setNote(''); setMsg('Saved'); router.refresh()
  }
  return (
    <section className="pp-sec">
      <h3><Icon name="pin" size={14} /> Where they are</h3>
      {r.presence && <p className="sty-quiet">{PRESENCE[r.presence.kind]}: {r.presence.note}</p>}
      <div className="ct-choices" role="radiogroup" aria-label="Where they are">
        {([['', 'From bookings'], ['on_site', 'On site'], ['away', 'Away'], ['test', 'Test account']] as const).map(([k, label]) => (
          <button key={k} type="button" role="radio" aria-checked={pick === k} className={`ct-chip${pick === k ? ' on' : ''}`} onClick={() => setPick(k)}>{label}</button>
        ))}
      </div>
      {changed && (
        <div className="ct-line">
          <input className="v4-input" value={note} onChange={e => setNote(e.target.value)} maxLength={300} placeholder={pick ? 'Why, in a few words (required)' : 'Why (optional)'} aria-label="Why" />
          <button type="button" className="ct-chip ct-chip--go" disabled={busy || (!!pick && !note.trim())} onClick={() => void save()}>Save</button>
        </div>
      )}
      {msg && <p className={msg === 'Saved' ? 'sty-quiet' : 'ct-error'} role="status">{msg}</p>}
      <p className="sty-quiet">Test accounts are left out of every list and count; the change is logged.</p>
    </section>
  )
}

/** The stay page's sections, compact, with its labels: a heading and a short list each (the stay page has the long forms) */
function StaySections({ d, r, actions }: { d: StayDetail; r: ContactRow; actions: React.ReactNode }) {
  const { stay } = d
  const a = stay.answers ?? {}
  const booker = d.people.find(p => p.is_booker) ?? d.people[0]
  const phone = booker ? d.contacts.find(c => c.person_id === booker.id)?.phone ?? null : null
  const noWa = a.no_whatsapp === true
  const prof = booker ? d.profiles.find(x => x.id === booker.profile_id) : undefined
  const room = d.rooms.find(x => x.id === stay.item_id)?.name
  const n = nights(stay.check_in, stay.check_out)
  const due = balanceDue(stay.total_amount, d.payments, d.charges ?? [])
  const extras = chargesTotal(d.charges ?? [])
  const toCheck = d.payments.filter(p => !p.checked_at && (p.claimed_at || p.wise_seen)).length
  const wt = workTradeOf(stay.hours_per_week, n)
  const quiet = (t: string) => <span className="sty-quiet">{t}</span>
  return (
    <>
      <Sec icon="user" title="About them">
        <dt>What they&apos;re doing in life</dt><dd>{a.about || quiet('Not said')}</dd>
        <dt>What brings them</dt><dd>{a.what_brings_you || quiet('Not said')}</dd>
        <dt>Work exchange before</dt><dd>{a.exchange_experience || quiet('Not said')}</dd>
        <dt>How they heard</dt><dd>{sourceLabel(stay.source_channel, stay.source_note, null, a.heard_from)}</dd>
        {d.otherStays.length > 0 && <><dt>Stayed before</dt><dd>{d.otherStays.map(o => `${dates(o.check_in, o.check_out)} (${STAGE_LABEL[o.stage]})`).join(', ')}</dd></>}
      </Sec>
      <Sec icon="chat" title="Contact">
        <dt>Email</dt><dd>{booker?.email ? <a href={`mailto:${booker.email}`}>{booker.email}</a> : quiet('No email')}</dd>
        <dt>{noWa ? 'Phone' : 'WhatsApp'}</dt><dd>{phone ? <a href={(noWa ? telLink(phone) : whatsappLink(phone)) ?? undefined} target={noWa ? undefined : '_blank'} rel="noopener">{phone}</a> : quiet('No number')}{noWa && phone ? quiet(' · no WhatsApp') : null}</dd>
        <dt>Account</dt><dd>{prof ? (prof.approved ? 'Has an account' : 'Placeholder profile (no account yet)') : 'No account yet'}</dd>
        {booker && <><dt>Private link</dt><dd>{booker.link_opened_at ? `Opened ${dayAt(booker.link_opened_at)}` : booker.link_sent_at ? 'Sent, not opened yet' : 'Not sent'}</dd></>}
      </Sec>
      <Sec icon="bed" title="Accommodation">
        <dt>Room</dt><dd>{room ?? (stay.nothing_free ? 'Nothing they wanted was available' : 'No room yet')}{room && r.sheet?.roomType && r.sheet.roomType !== room ? quiet(` · ${r.sheet.roomType}`) : null}{stay.wish ? quiet(` · they'd like: ${stay.wish}`) : null}</dd>
        <dt>Dates</dt><dd>{dates(stay.check_in, stay.check_out)}{n ? ` · ${n} nights` : ''}</dd>
        <dt>Who&apos;s coming</dt><dd>{d.people.map(p => `${fullName(p)}${p.is_child ? ` (${p.age})` : ''}`).join(', ')}</dd>
        {stay.hold_until && stay.stage === 'confirmed' && <><dt>Held until</dt><dd>{dayAt(stay.hold_until)}</dd></>}
      </Sec>
      <Sec icon="handshake" title="Work-trade">
        {r.sheet && <><dt>Type</dt><dd>{r.sheet.guestTypeLabel}{r.sheet.guestTypeSet ? null : quiet(' · worked out from nights and hours')}</dd></>}
        {stay.hours_per_week ? <>
          <dt>Hours a week</dt><dd>{stay.hours_per_week}</dd>
          <dt>Bed and food</dt><dd>{wt.covered ? <>Their hours pay for a dorm bed · food {money(wt.perDay, stay.currency)} a day{wt.food !== null ? ` (${money(wt.food, stay.currency)})` : ''}{r.sheet?.owedNote === 'difference + food' || r.sheet?.owedNote === 'difference' ? quiet(' · this place costs the difference') : null}{r.sheet?.foodCharged ? quiet(' · food is in the extra charges instead') : null}</> : `Pays for the room (${wt.fromHours}+ hours a week cover a dorm bed)`}</dd>
          <dt>Would help with</dt><dd>{stay.skills.length ? stay.skills.join(', ') : quiet('Not said')}</dd>
          {a.daily_work && <><dt>Daily work for their own projects</dt><dd>{DAILY[String(a.daily_work)] ?? String(a.daily_work)}</dd></>}
        </> : <><dt>Hours a week</dt><dd>{stay.entered_via === 'hand' ? <span className="pp-unknown">not recorded</span> : quiet('No work-trade this stay')}</dd></>}
      </Sec>
      <Sec icon="briefcase" title="Deal and payment">
        {stay.total_amount === null ? <>
          <dt>Total</dt><dd>{r.sheet?.noAmount ? <span className="pp-unknown">not recorded</span> : quiet('Set when an admin approves')}</dd>
          {r.sheet?.owedNote && r.sheet.toBePaid !== null && <><dt>Still to pay</dt><dd>{money(r.sheet.toBePaid, stay.currency)}{quiet(` · ${r.sheet.owedNote}`)}</dd></>}
        </> : <>
          <dt>Total</dt><dd>{money(stay.total_amount, stay.currency)}{stay.deposit_amount !== null ? quiet(` · deposit ${money(stay.deposit_amount, stay.currency)}`) : null}</dd>
          {extras > 0 && <><dt>Extras</dt><dd>{money(extras, stay.currency)}</dd></>}
          <dt>Still to pay</dt><dd>{due ? money(due, stay.currency) : <Result tone="good">Paid</Result>}{toCheck ? <> <Result tone="attention">{toCheck} to check</Result></> : null}</dd>
          {stay.deal_note && <><dt>Note</dt><dd>{stay.deal_note}</dd></>}
          <dt>Agreements</dt><dd>{stay.agreed_at ? `Agreed ${dayAt(stay.agreed_at)}` : quiet('Not yet')}</dd>
        </>}
      </Sec>
      <NextStep text={d.staff?.next_step ?? null} on={d.staff?.next_step_on ?? null} actions={actions} />
    </>
  )
}

function Sec({ icon, title, children }: { icon: 'user' | 'chat' | 'bed' | 'handshake' | 'briefcase' | 'clock'; title: string; children: React.ReactNode }) {
  return (
    <section className="pp-sec pp-sec--facts">
      <h3><Icon name={icon} size={14} /> {title}</h3>
      <dl className="pp-dl">{children}</dl>
    </section>
  )
}
