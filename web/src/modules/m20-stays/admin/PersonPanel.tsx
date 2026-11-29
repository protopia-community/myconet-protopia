'use client'

/**
 * One person in a side panel, without leaving the table (Sonia, 28 Nov: "the database should also look much nicer like
 * airtable"). **Open stay page** first, then the stay's answers "intuitively divided by the sections", in the stay
 * page's order and names (About them · Contact · Accommodation · Volunteering · Deal and payment · Next step), compact;
 * then every action, where they are (the team's word over the bookings) and the log. The stay is read from
 * `/api/stays/admin/<id>` when the panel opens; until then (or if that fails) the row's short facts show. Opened from
 * a Contacts row, an Applications to review card or a Calendar bar. On a phone it fills the screen.
 */
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Icon, Result } from '@/core/components/v4'
import { createClient } from '@/core/lib/supabase/client'
import { dates, day, dayAt, fullName, money, sourceLabel, telLink, whatsappLink } from '../lib/show'
import { balanceDue, chargesTotal, nights } from '../lib/deal'
import { STAGE_LABEL } from '../lib/stages'
import type { StayDetail } from './admin-server'
import type { ContactRow } from './contacts-server'
import { Row, type Ctx } from './ContactsTable'
import { StatusPill } from './StatusPill'
import '../panel.css'

import { PRESENCE, PresenceBadge } from './PresenceBadge'

const DAILY: Record<string, string> = { no: 'No', part_time: 'Yes, part-time', full_time: 'Yes, full-time' }
const EVENT: Record<string, string> = {
  created: 'Request', stage: 'Status', note: 'Note', whatsapp: 'WhatsApp', call: 'Call', next_step: 'Next step', email: 'Email',
  email_not_sent: 'Email not sent', link_sent: 'Link sent', link_opened: 'Opened their link', changed: 'Changed', confirmed: 'Approved',
  declined: 'Declined', cancelled: 'Cancelled', agreed: 'Agreed', paid: 'Says they paid', wise: 'Wise', checked: 'Payment checked', deal: 'Deal', warning: 'Warning',
}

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

  return (
    <div className="pp" role="dialog" aria-modal="true" aria-label={r.name}>
      <button type="button" className="pp-scrim" aria-label="Close" onClick={onClose} />
      <aside className="pp-sheet">
        <header className="pp-head">
          {r.avatar ? <img src={r.avatar} alt="" /> : <i aria-hidden="true">{(r.name[0] ?? '?').toUpperCase()}</i>}
          <span className="pp-who"><b>{r.name}</b><span className="pp-tags"><StatusPill status={s?.status ?? null} missing={s?.missing} /><PresenceBadge p={r.presence} /></span></span>
          <button type="button" className="pp-x" onClick={onClose} aria-label="Close"><Icon name="x" size={18} /></button>
        </header>
        {openId && (
          <div className="pp-open">
            <Link className="v4-btn v4-btn--primary v4-btn--sm" href={`/admin/stays/${openId}`}><span>Open stay page</span><Icon name="right" size={14} /></Link>
          </div>
        )}
        <div className="pp-body">
          {s && d ? <StaySections d={d} r={r} /> : s && (
            <dl className="pp-facts">
              <dt>Stay</dt><dd>{s.ref} · {s.checkIn ? dates(s.checkIn, s.checkOut) : 'No dates yet'}</dd>
              <dt>Room</dt><dd>{s.room ?? (s.nothingFree ? 'Nothing available (waitlist)' : 'No room yet')}{s.people > 1 ? ` · ${s.people} people` : ''}</dd>
              {r.money && <><dt>Money</dt><dd><Result tone={r.money.tone} icon={r.money.tone === 'neutral' ? null : undefined}>{r.money.label}</Result></dd></>}
              {r.nextStep && <><dt>Next step</dt><dd>{r.nextStep}{r.nextStepOn ? ` · ${day(r.nextStepOn)}` : ''}</dd></>}
              <dt>Contact</dt><dd>{[r.email, r.phone].filter(Boolean).join(' · ') || 'No contact details'}</dd>
              {d === null && openId && <><dt /><dd className="sty-quiet">Loading the stay…</dd></>}
            </dl>
          )}
          {!s && <p className="sty-quiet">{r.email ?? 'No email'}{r.phone ? ` · ${r.phone}` : ''}. No stay yet.</p>}

          <section className="pp-sec"><h3>Actions</h3><Row r={r} ctx={ctx} actionsOnly /></section>
          {r.profileId && (ctx.access.admin || ctx.access.host) && <Presence r={r} />}

          {openId && (
            <section className="pp-sec">
              <h3>Log</h3>
              {log === null ? <p className="sty-quiet">{d === false ? 'Open the stay page for the log.' : 'Loading…'}</p> : log.length === 0 ? <p className="sty-quiet">Nothing logged yet.</p> : (
                <ol className="pp-log">
                  {log.map(e => (
                    <li key={e.id}><small>{new Date(e.at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })} · {EVENT[e.kind] ?? e.kind}</small>{e.body && <span>{e.body}</span>}</li>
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
      <h3>Where they are</h3>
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

/** The stay page's sections, compact: a heading and a short list each (the stay page has the long forms and buttons) */
function StaySections({ d, r }: { d: StayDetail; r: ContactRow }) {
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
  const quiet = (t: string) => <span className="sty-quiet">{t}</span>
  return (
    <>
      <Sec icon="user" title="About them">
        <dt>Doing in life</dt><dd>{a.about || quiet('Not said')}</dd>
        <dt>What brings them</dt><dd>{a.what_brings_you || quiet('Not said')}</dd>
        <dt>Heard from</dt><dd>{sourceLabel(stay.source_channel, stay.source_note, null, a.heard_from)}</dd>
        {d.otherStays.length > 0 && <><dt>Stayed before</dt><dd>{d.otherStays.map(o => `${dates(o.check_in, o.check_out)} (${STAGE_LABEL[o.stage]})`).join(', ')}</dd></>}
      </Sec>
      <Sec icon="chat" title="Contact">
        <dt>Email</dt><dd>{booker?.email ? <a href={`mailto:${booker.email}`}>{booker.email}</a> : quiet('No email')}</dd>
        <dt>{noWa ? 'Phone' : 'WhatsApp'}</dt><dd>{phone ? <a href={(noWa ? telLink(phone) : whatsappLink(phone)) ?? undefined} target={noWa ? undefined : '_blank'} rel="noopener">{phone}</a> : quiet('No number')}{noWa && phone ? quiet(' · no WhatsApp') : null}</dd>
        <dt>Account</dt><dd>{prof ? (prof.approved ? 'Has an account' : 'Guest profile') : 'No account yet'}</dd>
        {booker && <><dt>Private link</dt><dd>{booker.link_opened_at ? `Opened ${dayAt(booker.link_opened_at)}` : booker.link_sent_at ? 'Sent, not opened yet' : 'Not sent'}</dd></>}
      </Sec>
      <Sec icon="bed" title="Accommodation">
        <dt>Room</dt><dd>{room ?? (stay.nothing_free ? 'Nothing they wanted was free' : 'No room yet')}{stay.wish ? quiet(` · they'd like: ${stay.wish}`) : null}</dd>
        <dt>Dates</dt><dd>{dates(stay.check_in, stay.check_out)}{n ? ` · ${n} nights` : ''}</dd>
        <dt>Who&apos;s coming</dt><dd>{d.people.map(p => `${fullName(p)}${p.is_child ? ` (${p.age})` : ''}`).join(', ')}</dd>
        {stay.hold_until && stay.stage === 'confirmed' && <><dt>Held until</dt><dd>{dayAt(stay.hold_until)}</dd></>}
      </Sec>
      <Sec icon="handshake" title="Volunteering">
        {stay.hours_per_week ? <>
          <dt>Hours a week</dt><dd>{stay.hours_per_week}{r.sheet ? quiet(` · ${r.sheet.guestTypeLabel}`) : null}</dd>
          <dt>Would help with</dt><dd>{stay.skills.length ? stay.skills.join(', ') : quiet('Not said')}</dd>
          {a.daily_work && <><dt>Own daily work</dt><dd>{DAILY[String(a.daily_work)] ?? String(a.daily_work)}</dd></>}
          {a.exchange_experience && <><dt>Done it before</dt><dd>{a.exchange_experience}</dd></>}
        </> : <><dt>Hours</dt><dd>{quiet('Not contributing time this stay')}</dd></>}
      </Sec>
      <Sec icon="briefcase" title="Deal and payment">
        {stay.total_amount === null ? <><dt>Total</dt><dd>{quiet('Set when an admin confirms')}</dd></> : <>
          <dt>Total</dt><dd>{money(stay.total_amount, stay.currency)}{stay.deposit_amount !== null ? quiet(` · deposit ${money(stay.deposit_amount, stay.currency)}`) : null}</dd>
          {extras > 0 && <><dt>Extras</dt><dd>{money(extras, stay.currency)}</dd></>}
          <dt>Still to pay</dt><dd>{due ? money(due, stay.currency) : <Result tone="good">Paid</Result>}{toCheck ? <> <Result tone="attention">{toCheck} to check</Result></> : null}</dd>
          {stay.deal_note && <><dt>Note</dt><dd>{stay.deal_note}</dd></>}
          <dt>Agreements</dt><dd>{stay.agreed_at ? `Agreed ${dayAt(stay.agreed_at)}` : quiet('Not yet')}</dd>
        </>}
      </Sec>
      <Sec icon="clock" title="Next step">
        <dt>What</dt><dd>{d.staff?.next_step ? <>{d.staff.next_step}{d.staff.next_step_on ? ` · by ${day(d.staff.next_step_on)}` : ''}</> : quiet('None set')}</dd>
      </Sec>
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
