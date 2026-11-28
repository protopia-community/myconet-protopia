'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Button, Result, Tag } from '@/core/components/v4'
import { createClient } from '@/core/lib/supabase/client'
import { balanceDue, defaultDeposit, nights } from '../lib/deal'
import { paymentReady } from '../lib/config'
import { canMoveStage, EARLY, STAGES, STAGE_LABEL, type Stage } from '../lib/stages'
import { dates, day, fullName, money, sourceLabel, whatsappLink, dayAt, when } from '../lib/show'
import type { StayAccess, StayEventRow } from '../lib/types'
import type { StayDetail } from './admin-server'

const EVENT_WORDS: Record<string, string> = {
  created: 'Request came in', stage: 'Stage', note: 'Note', whatsapp: 'WhatsApp', call: 'Call', next_step: 'Next step',
  email: 'Email sent', email_not_sent: 'Email not sent', link_sent: 'Private link sent', link_opened: 'Private link opened',
  changed: 'Changed', confirmed: 'Confirmed', declined: 'Declined', cancelled: 'Cancelled', deal: 'Deal', agreed: 'Agreed',
  paid: 'Says they paid', wise: 'Wise reported', checked: 'Payment checked', matched: 'Matched', warning: 'Warning',
}
const ANSWER_WORDS: Record<string, string> = {
  about: 'About them', what_brings_you: 'What brings them', daily_work: 'Daily work', exchange_experience: 'Work exchange before',
  heard_from: 'How they heard', show_profile: 'Show their profile to members',
}
const DAILY: Record<string, string> = { no: 'No', part_time: 'Yes, part-time', full_time: 'Yes, full-time' }

function eventLine(e: StayEventRow): string {
  if (e.kind === 'stage') return `${STAGE_LABEL[e.data.from as Stage] ?? e.data.from} → ${STAGE_LABEL[e.data.to as Stage] ?? e.data.to}`
  if (e.kind === 'confirmed') return `Total ${money(Number(e.data.total))}, deposit ${money(Number(e.data.deposit))}, held until ${dayAt(String(e.data.hold_until ?? ''))}`
  if (e.kind === 'checked') return `${money(Number(e.data.amount))} · ${money(Number(e.data.paid))} paid in all`
  return e.body ?? ''
}

export function StayPage({ d, access, meetLink, holdDays }: { d: StayDetail; access: StayAccess; meetLink: string; holdDays: number }) {
  const router = useRouter()
  const supabase = createClient()
  const { stay } = d
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const booker = d.people.find(p => p.is_booker) ?? d.people[0]
  const phone = booker ? d.contacts.find(c => c.person_id === booker.id)?.phone ?? null : null
  const room = d.rooms.find(r => r.id === stay.item_id)?.name
  const n = nights(stay.check_in, stay.check_out)
  const clash = d.sameRoom.filter(s => [...EARLY, 'waiting_list', 'confirmed', 'deposit_paid', 'fully_paid', 'arriving', 'on_site'].includes(s.stage))
  const due = balanceDue(stay.total_amount, d.payments)

  async function run(label: string, fn: () => Promise<{ error: { message: string } | null } | Response>) {
    setBusy(label); setError('')
    try {
      const res = await fn()
      if (res instanceof Response) {
        if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? `Failed (${res.status})`)
      } else if (res.error) throw new Error(res.error.message)
      // Confirm and Decline change the whole page (the status, the deal, the forms): load it again so nothing stale
      // stays on screen (the live test, PROTO-5656: after Confirm it still showed Applied until a reload)
      if (label === 'confirm' || label === 'decline') { window.location.reload(); return }
      router.refresh()
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy('')
    }
  }

  const stages = STAGES.filter(s => s === stay.stage || canMoveStage(stay.stage, s, access))

  return (
    <div className="v4-page sty sty-stay">
      <header className="sty-head">
        <h1 className="v4-ph__title">{booker ? fullName(booker) : 'A stay'}{d.people.length > 1 ? ` + ${d.people.length - 1}` : ''}</h1>
        <p className="sty-sub">
          <Tag>{STAGE_LABEL[stay.stage]}</Tag> <span>{dates(stay.check_in, stay.check_out)}{n ? ` · ${n} nights` : ''}</span> <span className="sty-ref">{stay.ref}</span>
        </p>
        <div className="sty-actions">
          {phone && <Button size="sm" icon="chat" href={whatsappLink(phone) ?? undefined} onClick={() => void supabase.from('stay_events').insert({ stay_id: stay.id, kind: 'whatsapp', body: 'Opened WhatsApp' })}>WhatsApp</Button>}
          {booker?.email && !booker.link_opened_at && <Button size="sm" variant="secondary" icon="mail" disabled={!!busy} onClick={() => run('link', () => fetch(`/api/stays/admin/${stay.id}/send-link`, { method: 'POST' }))}>{booker.link_sent_at ? 'Send the link again' : 'Send the private link'}</Button>}
          {meetLink && <Button size="sm" variant="secondary" icon="calendar" onClick={() => { void navigator.clipboard?.writeText(meetLink); void supabase.from('stay_events').insert({ stay_id: stay.id, kind: 'call', body: 'Copied the Meet booking link' }) }}>Copy Meet link</Button>}
          {stages.length > 1 && (
            <label className="sty-stage">
              <span className="sr-only">Move to</span>
              <select className="v4-select" value={stay.stage} disabled={!!busy} onChange={e => run('stage', async () => await supabase.from('stays').update({ stage: e.target.value }).eq('id', stay.id))}>
                {stages.map(s => <option key={s} value={s}>{s === stay.stage ? `Stage: ${STAGE_LABEL[s]}` : `Move to ${STAGE_LABEL[s]}`}</option>)}
              </select>
            </label>
          )}
        </div>
        {error && <p className="sty-error" role="alert">{error}</p>}
      </header>

      <div className="sty-grid">
        <div className="sty-main">
          {access.admin && ['new', 'talking', 'call_booked', 'waiting_list', 'confirmed'].includes(stay.stage) && (
            <Decide d={d} holdDays={holdDays} busy={busy} run={run} />
          )}

          <section className="v4-card sty-block">
            <h2 className="sty-h2">Room and dates</h2>
            <p>{room ?? (stay.nothing_free ? 'Nothing they wanted was free' : 'No room yet')}{stay.wish ? <><br /><span className="sty-quiet">They'd like: {stay.wish}</span></> : null}</p>
            {clash.length > 0 && <p><Result tone="attention">Same room and nights as {clash.map(c => c.ref).join(', ')}</Result></p>}
            {stay.booking_id && <p className="sty-quiet">Booked in the calendar{stay.hold_until ? `, held until ${dayAt(stay.hold_until)}` : ''}. <Link href="/admin/bookings">Who stays where</Link></p>}
            {access.admin && <RoomEditor d={d} busy={busy} run={run} />}
          </section>

          <section className="v4-card sty-block">
            <h2 className="sty-h2">Who's coming</h2>
            <ul className="sty-people">
              {d.people.map(p => {
                const c = d.contacts.find(x => x.person_id === p.id)
                const em = d.emergency.find(x => x.person_id === p.id)
                const prof = d.profiles.find(x => x.id === p.profile_id)
                return (
                  <li key={p.id}>
                    <b>{fullName(p)}{p.is_child ? `, ${p.age}` : ''}</b>{p.is_booker && <Tag>Booked</Tag>}
                    <small>
                      {[p.email, c?.phone, p.is_child ? null : p.link_opened_at ? `opened their link ${dayAt(p.link_opened_at)}` : p.link_sent_at ? 'link not opened' : null,
                        prof ? (prof.approved ? 'in Members' : 'guest profile') : null].filter(Boolean).join(' · ')}
                    </small>
                    {prof?.username && <Link href={`/u/${prof.username}`} className="sty-quiet">Profile</Link>}
                    {em && <small>Emergency: {[em.name, em.relation, em.phone].filter(Boolean).join(' · ')}</small>}
                  </li>
                )
              })}
            </ul>
            {d.otherStays.length > 0 && (
              <p className="sty-quiet">Stayed before: {d.otherStays.map(o => <Link key={o.id} href={`/admin/stays/${o.id}`}>{dates(o.check_in, o.check_out)} ({STAGE_LABEL[o.stage]})</Link>).reduce<React.ReactNode[]>((a, x, i) => (i ? [...a, ', ', x] : [x]), [])}</p>
            )}
          </section>

          <section className="v4-card sty-block">
            <h2 className="sty-h2">Their answers</h2>
            <dl className="sty-dl">
              <dt>Time a week</dt><dd>{stay.hours_per_week ? `${stay.hours_per_week} hours` : 'Not contributing time'}{stay.skills.length ? ` · ${stay.skills.join(', ')}` : ''}</dd>
              {Object.entries(stay.answers ?? {}).filter(([, v]) => v !== '' && v !== null && v !== undefined).map(([k, v]) => (
                <div key={k} className="sty-dl__row"><dt>{ANSWER_WORDS[k] ?? k}</dt><dd>{typeof v === 'boolean' ? (v ? 'Yes' : 'No') : k === 'daily_work' ? DAILY[String(v)] ?? String(v) : String(v)}</dd></div>
              ))}
              <dt>Came from</dt><dd>{sourceLabel(stay.source_channel, stay.source_note)}{stay.entered_via === 'hand' ? ' (added by hand)' : stay.entered_via === 'portal' ? ' (Stay with us, from the portal)' : ''}</dd>
            </dl>
          </section>
        </div>

        <aside className="sty-side">
          <section className="v4-card sty-block">
            <h2 className="sty-h2">The deal</h2>
            {stay.total_amount === null ? <p className="sty-quiet">Set when an admin confirms.</p> : (
              <dl className="sty-dl">
                <dt>Total</dt><dd>{money(stay.total_amount, stay.currency)}</dd>
                <dt>Deposit</dt><dd>{money(stay.deposit_amount, stay.currency)}</dd>
                <dt>Still to pay</dt><dd>{money(due, stay.currency)}</dd>
                {stay.deal_note && <><dt>Note</dt><dd>{stay.deal_note}</dd></>}
                <dt>Agreements</dt><dd>{stay.agreed_at ? `Agreed ${dayAt(stay.agreed_at)} (version ${stay.agreements_version})` : 'Not yet'}</dd>
              </dl>
            )}
          </section>

          <Payments d={d} access={access} busy={busy} run={run} />
          <NextStep d={d} busy={busy} run={run} />
          <Log d={d} busy={busy} run={run} />
        </aside>
      </div>
    </div>
  )
}

type Run = (label: string, fn: () => Promise<{ error: { message: string } | null } | Response>) => Promise<void>

/* Admins only: say yes (with the total, the deposit and how long the room is held) or no */
function Decide({ d, holdDays, busy, run }: { d: StayDetail; holdDays: number; busy: string; run: Run }) {
  const s = d.stay
  const [total, setTotal] = useState(s.total_amount?.toString() ?? '')
  const [deposit, setDeposit] = useState(s.deposit_amount?.toString() ?? '')
  const [hold, setHold] = useState(String(holdDays))
  const [note, setNote] = useState(s.deal_note ?? '')
  const [payLink, setPayLink] = useState(s.pay_link ?? '')
  const [balanceLink, setBalanceLink] = useState(s.balance_link ?? '')
  const [reason, setReason] = useState('')
  const [declining, setDeclining] = useState(false)
  const ready = !!s.item_id && !!s.check_in && !!s.check_out
  const t = Number(total)
  const confirm = () => run('confirm', () => fetch(`/api/stays/admin/${s.id}/confirm`, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ total: t, deposit: deposit === '' ? defaultDeposit(t) : Number(deposit), holdDays: Number(hold) || holdDays, note: note || null, payLink, balanceLink }),
  }))
  return (
    <section className="v4-card sty-block sty-decide">
      <h2 className="sty-h2">{s.stage === 'confirmed' ? 'Change the deal' : 'Confirm or decline'}</h2>
      {!ready && <p className="sty-quiet">Pick a room and dates below first.</p>}
      <div className="sty-form">
        <label>Total<input className="v4-input" inputMode="decimal" value={total} onChange={e => { setTotal(e.target.value); setDeposit('') }} placeholder="e.g. 1400" /></label>
        <label>Deposit<input className="v4-input" inputMode="decimal" value={deposit} onChange={e => setDeposit(e.target.value)} placeholder={t > 0 ? String(defaultDeposit(t)) : ''} /></label>
        <label>Hold, days<input className="v4-input" inputMode="numeric" value={hold} onChange={e => setHold(e.target.value)} /></label>
        <label className="sty-wide">Note on the deal (the guest sees it)<input className="v4-input" value={note} onChange={e => setNote(e.target.value)} placeholder="e.g. 10% off for 5 hours a week" /></label>
        <label className="sty-wide">Wise payment link for the deposit<input className="v4-input" type="url" value={payLink} onChange={e => setPayLink(e.target.value)} placeholder="https://wise.com/pay/…" /></label>
        <label className="sty-wide">Wise link for the balance (optional)<input className="v4-input" type="url" value={balanceLink} onChange={e => setBalanceLink(e.target.value)} placeholder="https://wise.com/pay/…" /></label>
        <p className="sty-quiet sty-wide">In Wise, put <b>{s.ref}</b> in each link&apos;s name, so the payment is easy to find. {paymentReady()
          ? 'Without a link the guest sees the account details.'
          : 'Not set up yet: the config has no Wise account details, so without a link the guest is told you\'ll send them on WhatsApp.'}</p>
      </div>
      <div className="sty-row">
        <Button disabled={!ready || !(t >= 0) || total === '' || !!busy} onClick={confirm}>{busy === 'confirm' ? 'Confirming…' : s.stage === 'confirmed' ? 'Save the deal' : 'Confirm'}</Button>
        {s.stage !== 'confirmed' && !declining && <Button variant="secondary" onClick={() => setDeclining(true)}>Decline</Button>}
      </div>
      {declining && (
        <div className="sty-form">
          <label className="sty-wide">Why (for the team only)<input className="v4-input" value={reason} onChange={e => setReason(e.target.value)} /></label>
          <div className="sty-row">
            <Button variant="danger" disabled={!!busy} onClick={() => run('decline', () => fetch(`/api/stays/admin/${s.id}/decline`, {
              method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ reason }),
            }))}>Decline this stay</Button>
            <Button variant="quiet" onClick={() => setDeclining(false)}>Cancel</Button>
          </div>
        </div>
      )}
    </section>
  )
}

/* Admins: the room and dates (before the guest pays; confirming again moves the booking) */
function RoomEditor({ d, busy, run }: { d: StayDetail; busy: string; run: Run }) {
  const s = d.stay
  const supabase = createClient()
  const [open, setOpen] = useState(false)
  const [item, setItem] = useState(s.item_id ?? '')
  const [inD, setIn] = useState(s.check_in ?? '')
  const [outD, setOut] = useState(s.check_out ?? '')
  if (!['new', 'talking', 'call_booked', 'waiting_list', 'confirmed'].includes(s.stage)) return null
  if (!open) return <Button size="sm" variant="quiet" onClick={() => setOpen(true)}>Change room or dates</Button>
  return (
    <div className="sty-form">
      <label className="sty-wide">Room<select className="v4-select" value={item} onChange={e => setItem(e.target.value)}><option value="">No room yet</option>{d.rooms.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}</select></label>
      <label>Arrives<input className="v4-input" type="date" value={inD} onChange={e => setIn(e.target.value)} /></label>
      <label>Leaves<input className="v4-input" type="date" value={outD} onChange={e => setOut(e.target.value)} /></label>
      <div className="sty-row">
        <Button size="sm" disabled={!!busy || (!!inD && !!outD && inD >= outD)} onClick={() => run('room', async () => {
          const r = await supabase.from('stays').update({ item_id: item || null, check_in: inD || null, check_out: outD || null, nothing_free: item ? false : s.nothing_free }).eq('id', s.id)
          if (!r.error) await supabase.from('stay_events').insert({ stay_id: s.id, kind: 'note', body: `Room and dates changed${s.stage === 'confirmed' ? ': confirm again to move the booking' : ''}` })
          setOpen(false)
          return r
        })}>Save</Button>
        <Button size="sm" variant="quiet" onClick={() => setOpen(false)}>Cancel</Button>
      </div>
    </div>
  )
}

function Payments({ d, access, busy, run }: { d: StayDetail; access: StayAccess; busy: string; run: Run }) {
  const supabase = createClient()
  const [amount, setAmount] = useState('')
  const open = async (path: string) => {
    const { data } = await supabase.storage.from('stay-payments').createSignedUrl(path, 300)
    if (data?.signedUrl) window.open(data.signedUrl, '_blank', 'noopener')
  }
  return (
    <section className="v4-card sty-block">
      <h2 className="sty-h2">Payments</h2>
      {d.payments.length === 0 && <p className="sty-quiet">Nothing paid yet.</p>}
      <ul className="sty-pays">
        {d.payments.map(p => (
          <li key={p.id}>
            <b>{money(p.amount, p.currency)} {p.kind === 'balance' ? 'balance' : p.kind === 'full' ? 'whole stay' : 'deposit'}</b>
            <small>{[p.source === 'manual' ? 'recorded by the team' : p.source === 'wise-email' ? 'from a Wise email' : null, p.claimed_at && `says paid ${dayAt(p.claimed_at)}`, p.wise_seen ? `Wise: ${money(Number(p.wise_seen.amount), String(p.wise_seen.currency ?? p.currency))} ${p.wise_seen.reference ?? ''}` : null].filter(Boolean).join(' · ')}</small>
            {p.screenshot_path && <Button size="sm" variant="quiet" onClick={() => open(p.screenshot_path!)}>Screenshot</Button>}
            {p.checked_at ? <Result tone="good">Checked {dayAt(p.checked_at)}</Result>
              : access.admin ? <Button size="sm" disabled={!!busy} onClick={() => run('check', () => fetch(`/api/stays/admin/${d.stay.id}/check`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ payment: p.id }) }))}>Checked</Button>
              : <Result tone="attention">To check</Result>}
          </li>
        ))}
      </ul>
      {access.admin && d.stay.total_amount !== null && (
        <div className="sty-row">
          <input className="v4-input sty-input" inputMode="decimal" value={amount} onChange={e => setAmount(e.target.value)} placeholder="Amount received" aria-label="Amount received" />
          <Button size="sm" variant="secondary" disabled={!!busy || !(Number(amount) > 0)} onClick={() => run('pay', async () => {
            const r = await fetch(`/api/stays/admin/${d.stay.id}/check`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ record: Number(amount) }) })
            if (r.ok) setAmount('')
            return r
          })}>Record and check</Button>
        </div>
      )}
    </section>
  )
}

function NextStep({ d, busy, run }: { d: StayDetail; busy: string; run: Run }) {
  const supabase = createClient()
  const [text, setText] = useState(d.staff?.next_step ?? '')
  const [on, setOn] = useState(d.staff?.next_step_on ?? '')
  const changed = text !== (d.staff?.next_step ?? '') || on !== (d.staff?.next_step_on ?? '')
  return (
    <section className="v4-card sty-block">
      <h2 className="sty-h2">Next step</h2>
      <div className="sty-form">
        <label className="sty-wide">What<input className="v4-input" value={text} onChange={e => setText(e.target.value)} placeholder="e.g. Send the Meet link" /></label>
        <label>By<input className="v4-input" type="date" value={on} onChange={e => setOn(e.target.value)} /></label>
      </div>
      {changed && <Button size="sm" disabled={!!busy} onClick={() => run('next', async () => {
        const r = await supabase.from('stay_staff').upsert({ stay_id: d.stay.id, next_step: text || null, next_step_on: on || null })
        if (!r.error && text) await supabase.from('stay_events').insert({ stay_id: d.stay.id, kind: 'next_step', body: `${text}${on ? ` · by ${day(on)}` : ''}` })
        return r
      })}>Save</Button>}
    </section>
  )
}

function Log({ d, busy, run }: { d: StayDetail; busy: string; run: Run }) {
  const supabase = createClient()
  const [note, setNote] = useState('')
  const [kind, setKind] = useState<'note' | 'whatsapp' | 'call'>('note')
  return (
    <section className="v4-card sty-block">
      <h2 className="sty-h2">Log</h2>
      <div className="sty-row">
        <select className="v4-select sty-input sty-input--kind" value={kind} onChange={e => setKind(e.target.value as typeof kind)} aria-label="Kind">
          <option value="note">Note</option><option value="whatsapp">WhatsApp</option><option value="call">Call</option>
        </select>
        <input className="v4-input sty-input" value={note} onChange={e => setNote(e.target.value)} placeholder="What happened (the team only)" aria-label="Note" />
        <Button size="sm" disabled={!!busy || !note.trim()} onClick={() => run('note', async () => {
          const r = await supabase.from('stay_events').insert({ stay_id: d.stay.id, kind, body: note.trim() })
          if (!r.error) setNote('')
          return r
        })}>Add</Button>
      </div>
      <ol className="sty-log">
        {d.events.map(e => (
          <li key={e.id}>
            <small>{when(e.at)}{e.by ? ` · ${d.authors[e.by] ?? ''}` : ''}</small>
            <span><b>{EVENT_WORDS[e.kind] ?? e.kind}</b> {eventLine(e)}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}
