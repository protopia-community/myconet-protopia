'use client'

/**
 * One person in a side panel, without leaving the table (Sonia, 28 Nov: "the database should also look much nicer like
 * airtable"): who they are, their stay, where they are (the team's word over the bookings), every action, and the
 * stay's log. "Open full page" goes to the stay's own page. Opened from a Contacts row, an Applications to review card
 * or a Calendar bar. On a phone it fills the screen.
 */
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Icon, Result } from '@/core/components/v4'
import { createClient } from '@/core/lib/supabase/client'
import { day, money } from '../lib/show'
import type { ContactRow } from './contacts-server'
import { Row, type Ctx } from './ContactsTable'
import { StatusPill } from './StatusPill'
import '../panel.css'

import { PRESENCE, PresenceBadge } from './PresenceBadge'
import { EVENT_LABEL } from '../lib/event-words'
import { COL_LABEL, cell, type Col } from './SheetTable'
import { rowStatus } from './status-ui'
const EVENT = EVENT_LABEL

export function PersonPanel({ r, ctx, stayId, onClose }: { r: ContactRow; ctx: Ctx; stayId?: string; onClose: () => void }) {
  const s = r.stay
  const openId = stayId ?? s?.id
  const [log, setLog] = useState<{ id: number; at: string; kind: string; body: string | null }[] | null>(null)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  useEffect(() => {
    if (!openId) return
    let live = true
    void createClient().from('stay_events').select('id, at, kind, body').eq('stay_id', openId).order('at', { ascending: false }).limit(40)
      .then(({ data }) => { if (live) setLog((data ?? []) as never) })
    return () => { live = false }
  }, [openId])

  return (
    <div className="pp" role="dialog" aria-modal="true" aria-label={r.name}>
      <button type="button" className="pp-scrim" aria-label="Close" onClick={onClose} />
      <aside className="pp-sheet">
        <header className="pp-head">
          {r.avatar ? <img src={r.avatar} alt="" /> : <i aria-hidden="true">{(r.name[0] ?? '?').toUpperCase()}</i>}
          <span className="pp-who"><b>{r.name}</b><span className="pp-tags"><StatusPill status={rowStatus(r)} missing={s?.missing} /><PresenceBadge p={r.presence} /></span></span>
          <button type="button" className="pp-x" onClick={onClose} aria-label="Close"><Icon name="x" size={18} /></button>
        </header>
        <div className="pp-body">
          {s && <Facts r={r} />}
          {!s && <p className="sty-quiet">{r.email ?? 'No email'}{r.phone ? ` · ${r.phone}` : ''}. No stay yet.</p>}

          <section className="pp-sec"><h3>Actions</h3><Row r={r} ctx={ctx} actionsOnly /></section>
          {r.profileId && (ctx.access.admin || ctx.access.host) && <Presence r={r} />}

          {openId && (
            <section className="pp-sec">
              <h3>Log</h3>
              {log === null ? <p className="sty-quiet">Loading…</p> : log.length === 0 ? <p className="sty-quiet">Nothing logged yet.</p> : (
                <ol className="pp-log">
                  {log.map(e => (
                    <li key={e.id}><small>{new Date(e.at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })} · {EVENT[e.kind] ?? e.kind}</small>{e.body && <span>{e.body}</span>}</li>
                  ))}
                </ol>
              )}
            </section>
          )}
        </div>
        {openId && <footer className="pp-foot"><Link className="v4-btn v4-btn--secondary v4-btn--sm" href={`/admin/stays/${openId}`}><span>Open full page</span></Link></footer>}
      </aside>
    </div>
  )
}

/**
 * Every field of the row, grouped (Sonia, 28 Nov: "the table view doesn't show all fields when the side panel opens
 * up - some fields are not readable at all"): the stay, work-trade and money, contact. A value nobody recorded says so.
 */
function Facts({ r }: { r: ContactRow }) {
  const s = r.stay!, x = r.sheet
  const v = (c: Col) => cell(r, c) || null
  const unknown = <span className="pp-unknown">not recorded</span>
  const row = (label: string, value: React.ReactNode) => <><dt>{label}</dt><dd>{value ?? <span className="sty-quiet">–</span>}</dd></>
  const usd = (n: number | null | undefined) => (n === null || n === undefined ? null : money(n, s.currency))
  return (
    <>
      <dl className="pp-facts">
        {row('Code', s.ref)}
        {row('Arrival', s.checkIn ? day(s.checkIn) : 'No dates yet')}
        {row('Departure', s.checkOut ? day(s.checkOut) : null)}
        {row('Nights', x?.nights ?? null)}
        {row('Room', <>{s.room ?? (s.nothingFree ? 'Nothing free (Waitlist)' : 'No room yet')}{x?.roomType && s.room !== x.roomType ? <span className="sty-quiet"> · {x.roomType}</span> : null}{s.people > 1 ? ` · ${s.people} people` : ''}</>)}
        {row('Type', x ? <>{x.guestTypeLabel}{x.guestTypeSet ? '' : <span className="sty-quiet"> · worked out from nights and hours</span>}</> : null)}
        {x?.gender && row('Gender', x.gender)}
        {r.nextStep && row('Next step', <>{r.nextStep}{r.nextStepOn ? ` · ${day(r.nextStepOn)}` : ''}</>)}
      </dl>
      <h3 className="pp-sub">Work-trade and money</h3>
      <dl className="pp-facts">
        {row(COL_LABEL.hours, x?.hours ? `${x.hours}` : unknown)}
        {row('Bed and food', x?.covered ? `Bed covered by their hours · food ${usd(x.food) ?? '$20 a day'}` : x?.hours ? 'Pays for the room' : null)}
        {row(COL_LABEL.total, s.total !== null ? usd(s.total) : x?.noAmount ? unknown : 'Set when an admin approves')}
        {row(COL_LABEL.paid, x?.noAmount ? unknown : usd(x?.paid))}
        {row(COL_LABEL.toBePaid, x?.noAmount ? unknown : x?.toBePaid !== null && x?.toBePaid !== undefined ? <>{usd(x.toBePaid)}{x.toBePaidIsFood ? <span className="sty-quiet"> · food only</span> : null}</> : null)}
        {r.money && row('Money', <Result tone={r.money.tone} icon={r.money.tone === 'neutral' ? null : undefined}>{r.money.label}</Result>)}
        {row(COL_LABEL.payMethod, v('payMethod'))}
      </dl>
      <h3 className="pp-sub">Contact</h3>
      <dl className="pp-facts">
        {row(COL_LABEL.email, r.email)}
        {row(COL_LABEL.phone, r.phone ? <>{r.phone}{r.noWhatsapp ? <span className="sty-quiet"> · no WhatsApp</span> : null}</> : null)}
        {row(COL_LABEL.source, r.cameFrom)}
        {r.lastTouch && row('Last touch', `${r.lastTouch.what} · ${day(r.lastTouch.at.slice(0, 10))}`)}
      </dl>
    </>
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
