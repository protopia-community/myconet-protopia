'use client'

/**
 * Admin › Stays, the CRM (Sonia, 28 Nov: "a beautiful rich CRM with immediate actions outlined"). Every person who asked
 * for or booked a stay, one row each. Each row shows its **one next action** as a clear button (Reply on WhatsApp,
 * Check payment, Confirm, Send the Finish booking link, Follow up: link not opened…) and the rest under More, all done
 * in the row. The database decides who may do what (notes, next step, the early stages: the team; confirm, decline,
 * checked: admins); a row offers only what the person may do.
 *
 * `ContactsTable` is the Contacts view (filters, a dense table on computers, cards on phones); `ActionList` is the same
 * rows as a short list of cards, for Today and Payments.
 */
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useMemo, useState } from 'react'
import { EmptyState, Icon, Result, type IconName } from '@/core/components/v4'
import { createClient } from '@/core/lib/supabase/client'
import { defaultDeposit } from '../lib/deal'
import { canMoveStage, STAGES, STAGE_LABEL, type Stage } from '../lib/stages'
import { dates, day, money, whatsappLink } from '../lib/show'
import type { StayAccess } from '../lib/types'
import type { Account, ContactRow, Needs } from './contacts-server'
import '../contacts.css'

const NEEDS: Record<Needs, string> = { new: 'New request', payment: 'Payment to check', overdue: 'Next step late', link: 'Link not opened' }
const ACCOUNT: Record<Account, string> = { none: 'Link not opened', guest: 'Guest', account: 'Has an account', shown: 'Shown to members' }
/** Pastel stage tags: new (blue), talking (yellow), booked (green), here (violet), over (grey), not coming (red) */
const TONE: Record<Stage, string> = {
  new: 'new', talking: 'talk', call_booked: 'talk', waiting_list: 'wait', confirmed: 'book', deposit_paid: 'book', fully_paid: 'book',
  arriving: 'here', on_site: 'here', left: 'over', not_coming: 'no',
}

type ActionKey = 'wa' | 'email' | 'meet' | 'note' | 'next' | 'stage' | 'confirm' | 'decline' | 'check' | 'link' | 'open'
type Panel = '' | 'note' | 'next' | 'stage' | 'confirm' | 'decline' | 'check' | 'meet' | 'link'
type Sort = 'next' | 'touch' | 'name'
interface Ctx { access: StayAccess; today: string; meetLink: string; holdDays: number }

/** The one thing to do next for this person, in words a busy host acts on */
export function nextAction(r: ContactRow, c: Pick<Ctx, 'access'>): { key: ActionKey; label: string } {
  const s = r.stay
  if (!s) return r.email ? { key: 'email', label: 'Email' } : { key: 'open', label: 'Open' }
  if (r.toCheck) return c.access.admin ? { key: 'check', label: 'Check payment' } : { key: 'open', label: 'See the payment' }
  if (s.stage === 'new') return r.phone ? { key: 'wa', label: 'Reply on WhatsApp' } : r.email ? { key: 'email', label: 'Reply by email' } : { key: 'open', label: 'Open' }
  if (r.needs.includes('link') && r.email) return { key: 'link', label: 'Follow up: link not opened' }
  if (r.needs.includes('overdue')) return { key: 'next', label: `Next step: ${r.nextStep}` }
  if (['talking', 'call_booked', 'waiting_list'].includes(s.stage) && c.access.admin && s.canConfirm) return { key: 'confirm', label: 'Confirm' }
  if (s.stage === 'confirmed' && r.email && s.isBooker) return { key: 'link', label: 'Send the Finish booking link' }
  if (['deposit_paid', 'arriving'].includes(s.stage) && (s.due ?? 0) > 0 && r.email && s.isBooker) return { key: 'link', label: 'Remind about the balance' }
  if (r.nextStep) return { key: 'next', label: `Next step: ${r.nextStep}` }
  if (s.stage === 'talking' && r.phone) return { key: 'wa', label: 'Message on WhatsApp' }
  return { key: 'open', label: 'Open' }
}
/** How soon an action matters, for Today's order */
const URGENCY: Record<ActionKey, number> = { check: 0, wa: 1, email: 2, link: 3, confirm: 4, next: 5, meet: 6, note: 7, stage: 7, decline: 8, open: 9 }

export function ContactsTable({ rows, access, today, everyone, meetLink, holdDays }: {
  rows: ContactRow[]; access: StayAccess; today: string; everyone: boolean; meetLink: string; holdDays: number
}) {
  const [q, setQ] = useState('')
  const [stage, setStage] = useState<Stage | 'none' | ''>('')
  const [needsOnly, setNeedsOnly] = useState(rows.some(r => r.needs.length > 0))
  const [sort, setSort] = useState<Sort>('next')

  const counts = useMemo(() => {
    const c = new Map<string, number>()
    for (const r of rows) { const k = r.stay?.stage ?? 'none'; c.set(k, (c.get(k) ?? 0) + 1) }
    return c
  }, [rows])
  const needing = rows.filter(r => r.needs.length > 0).length

  const shown = useMemo(() => {
    const words = q.trim().toLowerCase()
    const list = rows.filter(r =>
      (!needsOnly || r.needs.length > 0)
      && (!stage || (stage === 'none' ? !r.stay : r.stay?.stage === stage))
      && (!words || [r.name, r.email, r.phone, r.stay?.ref, r.stay?.room, r.cameFrom].some(v => v?.toLowerCase().includes(words))))
    const by: Record<Sort, (a: ContactRow, b: ContactRow) => number> = {
      next: (a, b) => (a.nextStepOn ?? '9999').localeCompare(b.nextStepOn ?? '9999') || b.needs.length - a.needs.length || a.name.localeCompare(b.name),
      touch: (a, b) => (b.lastTouch?.at ?? '').localeCompare(a.lastTouch?.at ?? ''),
      name: (a, b) => a.name.localeCompare(b.name),
    }
    return [...list].sort(by[sort])
  }, [rows, q, stage, needsOnly, sort])

  const stageChips = [...STAGES.filter(s => counts.get(s)), ...(counts.get('none') ? ['none' as const] : [])]
  const ctx: Ctx = { access, today, meetLink, holdDays }

  if (!rows.length) return <EmptyState icon="users" title="Nobody has asked for a stay yet" text="Share the booking link (/book), or add a stay by hand for a request that came by WhatsApp." action={{ href: '/admin/stays/new', label: '+ Add a stay' }} />

  return (
    <div className="ct">
      <div className="ct-tools">
        <label className="ct-search"><Icon name="search" size={16} /><input className="v4-input" value={q} onChange={e => setQ(e.target.value)} placeholder="Search name, email, reference" aria-label="Search contacts" /></label>
        <button type="button" className={`ct-chip${needsOnly ? ' on' : ''}`} aria-pressed={needsOnly} onClick={() => setNeedsOnly(v => !v)}>Needs action <span>{needing}</span></button>
        <Link className={`ct-chip${everyone ? ' on' : ''}`} href={everyone ? '/admin/stays' : '/admin/stays?everyone=1'} aria-pressed={everyone}>Everyone</Link>
        <label className="ct-sort">Sort
          <select className="v4-select" value={sort} onChange={e => setSort(e.target.value as Sort)}>
            <option value="next">Next step date</option><option value="touch">Last touch</option><option value="name">Name</option>
          </select>
        </label>
      </div>
      <div className="ct-stages" role="group" aria-label="Stage">
        <button type="button" className={`ct-chip${!stage ? ' on' : ''}`} onClick={() => setStage('')}>All <span>{rows.length}</span></button>
        {stageChips.map(s => (
          <button key={s} type="button" className={`ct-chip${stage === s ? ' on' : ''}`} aria-pressed={stage === s} onClick={() => setStage(stage === s ? '' : s)}>
            {s === 'none' ? 'No stay' : STAGE_LABEL[s]} <span>{counts.get(s)}</span>
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        needsOnly ? <EmptyState icon="check" title="Nothing needs action" text="New requests, payments to check, late next steps and unopened links show here." />
          : <p className="ct-empty">Nobody matches. <button type="button" onClick={() => { setQ(''); setStage('') }}>Clear the search</button></p>
      ) : (
        <div className="ct-table" role="table" aria-label="Contacts">
          <div className="ct-head" role="row">
            {['Name', 'Where they are', 'Stay', 'Next step', 'Money', 'Came from', 'Account', 'Last touch'].map((h, i) => <span key={i} role="columnheader">{h}</span>)}
          </div>
          {shown.map(r => <Row key={r.key} r={r} ctx={ctx} />)}
        </div>
      )}
      {needsOnly && <p className="ct-empty"><button type="button" onClick={() => setNeedsOnly(false)}>Show everyone with a stay</button></p>}
    </div>
  )
}

/** The same rows as a short list of cards, most urgent first (Today, Payments) */
export function ActionList({ rows, access, today, meetLink, holdDays, title, empty, sortByUrgency = true }: {
  rows: ContactRow[]; access: StayAccess; today: string; meetLink: string; holdDays: number
  title?: string; empty?: { title: string; text: string }; sortByUrgency?: boolean
}) {
  const ctx: Ctx = { access, today, meetLink, holdDays }
  const list = sortByUrgency ? [...rows].sort((a, b) => URGENCY[nextAction(a, ctx).key] - URGENCY[nextAction(b, ctx).key] || (a.nextStepOn ?? '9999').localeCompare(b.nextStepOn ?? '9999')) : rows
  if (!list.length) return empty ? <section className="ct-sec">{title && <h2 className="sty-h2">{title}</h2>}<EmptyState icon="check" title={empty.title} text={empty.text} /></section> : null
  return (
    <section className="ct-sec">
      {title && <h2 className="sty-h2">{title} <span className="sty-n">{list.length}</span></h2>}
      <div className="ct-table ct-table--list">{list.map(r => <Row key={r.key} r={r} ctx={ctx} />)}</div>
    </section>
  )
}

function Row({ r, ctx }: { r: ContactRow; ctx: Ctx }) {
  const router = useRouter()
  const supabase = createClient()
  const { access, today, meetLink, holdDays } = ctx
  const [panel, setPanel] = useState<Panel>('')
  const [more, setMore] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState('')
  const s = r.stay
  const late = !!r.nextStepOn && r.nextStepOn < today
  const primary = nextAction(r, ctx)

  async function go(label: string, fn: () => Promise<{ error: { message: string } | null } | Response>) {
    setBusy(true); setError('')
    try {
      const res = await fn()
      if (res instanceof Response) { if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? `Failed (${res.status})`) }
      else if (res.error) throw new Error(res.error.message)
      setPanel(''); setMore(false); setDone(label); router.refresh()
      setTimeout(() => setDone(''), 3000)
    } catch (e) { setError(e instanceof Error ? e.message : String(e)) } finally { setBusy(false) }
  }
  const log = (kind: 'whatsapp' | 'call', body: string) => s ? void supabase.from('stay_events').insert({ stay_id: s.id, kind, body }) : undefined
  const toggle = (p: Panel) => { setError(''); setPanel(panel === p ? '' : p) }
  const wa = whatsappLink(r.phone)
  const stages = s ? STAGES.filter(x => x !== s.stage && canMoveStage(s.stage, x, access)) : []

  // Every action this row offers; the next one is drawn as the main button, the others sit under More
  const actions: { key: ActionKey; label: string; icon: IconName; href?: string; external?: boolean; onClick?: () => void }[] = []
  if (wa) actions.push({ key: 'wa', label: 'WhatsApp', icon: 'chat', href: wa, external: true, onClick: () => log('whatsapp', 'Opened WhatsApp') })
  if (r.email) actions.push({ key: 'email', label: 'Email', icon: 'mail', href: `mailto:${r.email}` })
  if (s && meetLink && (wa || r.email)) actions.push({ key: 'meet', label: 'Send the Meet link', icon: 'calendar', onClick: () => toggle('meet') })
  if (s && !['left', 'not_coming'].includes(s.stage) && r.email && s.isBooker) actions.push({ key: 'link', label: s.stage === 'confirmed' ? 'Send the Finish booking link' : 'Send their link', icon: 'link', onClick: () => toggle('link') })
  if (s) actions.push({ key: 'note', label: 'Add a note', icon: 'pencil', onClick: () => toggle('note') })
  if (s) actions.push({ key: 'next', label: 'Set the next step', icon: 'clock', onClick: () => toggle('next') })
  if (s && stages.length) actions.push({ key: 'stage', label: 'Move the stage', icon: 'board', onClick: () => toggle('stage') })
  if (s && access.admin && s.canConfirm) actions.push({ key: 'confirm', label: 'Confirm', icon: 'check', onClick: () => toggle('confirm') })
  if (s && access.admin && ['new', 'talking', 'call_booked', 'waiting_list'].includes(s.stage)) actions.push({ key: 'decline', label: 'Decline', icon: 'x', onClick: () => toggle('decline') })
  if (s && access.admin && r.toCheck) actions.push({ key: 'check', label: 'Check payment', icon: 'check-circle', onClick: () => toggle('check') })
  if (s) actions.push({ key: 'open', label: 'Open the stay', icon: 'right', href: `/admin/stays/${s.id}` })
  const main = actions.find(a => a.key === primary.key) ?? actions.find(a => a.key === 'open')
  const rest = actions.filter(a => a !== main)

  const btn = (a: (typeof actions)[number], cls: string, label = a.label) => a.href
    ? (a.external
      ? <a key={a.key} className={cls} href={a.href} target="_blank" rel="noopener" onClick={a.onClick}><Icon name={a.icon} size={15} /><em>{label}</em></a>
      : <Link key={a.key} className={cls} href={a.href} onClick={a.onClick}><Icon name={a.icon} size={15} /><em>{label}</em></Link>)
    : <button key={a.key} type="button" className={cls} onClick={a.onClick}><Icon name={a.icon} size={15} /><em>{label}</em></button>

  return (
    <div className={`ct-row${r.needs.length ? ' ct-row--needs' : ''}`} role="row">
      <span className="ct-name" role="cell">
        {r.avatar ? <img src={r.avatar} alt="" /> : <i aria-hidden="true">{(r.name[0] ?? '?').toUpperCase()}</i>}
        <span><b>{r.name}</b>
          {r.email || r.phone ? <>{r.email && <small className="ct-mail">{r.email}</small>}{r.phone && <small>{r.phone}</small>}</> : <small>No contact details</small>}
          {r.needs.length > 0 && <small className="ct-needs">{r.needs.map(n => NEEDS[n]).join(' · ')}</small>}
        </span>
      </span>
      <span role="cell" className="ct-c ct-stage" data-label="Where they are">
        <span className={`ct-st ct-st--${s ? TONE[s.stage] : 'none'}`}>{s ? STAGE_LABEL[s.stage] : 'No stay'}</span>{r.stays > 1 && <small>{r.stays} stays</small>}
      </span>
      <span role="cell" className="ct-c" data-label="Stay">{s ? <>{dates(s.checkIn, s.checkOut)}<small>{s.room ?? (s.nothingFree ? 'Nothing free' : 'No room yet')}{s.people > 1 ? ` · ${s.people} people` : ''}{s.stage === 'confirmed' && s.holdUntil ? ` · held to ${day(s.holdUntil)}` : ''}</small></> : ''}</span>
      <span role="cell" className="ct-c" data-label="Next step">{r.nextStep ? <>{r.nextStep}{r.nextStepOn && <small className={late ? 'ct-late' : undefined}>{late ? 'Late · ' : ''}{day(r.nextStepOn)}</small>}</> : ''}</span>
      <span role="cell" className="ct-c" data-label="Money">{r.money && <Result tone={r.money.tone} icon={r.money.tone === 'neutral' ? null : undefined}>{r.money.label}</Result>}</span>
      <span role="cell" className="ct-c ct-wide-only" data-label="Came from">{r.cameFrom ?? ''}</span>
      <span role="cell" className="ct-c ct-wide-only" data-label="Account">{ACCOUNT[r.account]}</span>
      <span role="cell" className="ct-c" data-label="Last touch">{r.lastTouch ? <>{r.lastTouch.what}<small>{day(r.lastTouch.at.slice(0, 10))}</small></> : ''}</span>

      <span role="cell" className="ct-act">
        {main && btn(main, `ct-main${main.key === 'open' ? ' ct-main--quiet' : ''}`, main.key === primary.key ? primary.label : main.label)}
        {rest.length > 0 && <button type="button" className="ct-more" aria-expanded={more} onClick={() => setMore(v => !v)}>More <Icon name="down" size={14} /></button>}
        {done && <small className="ct-done" role="status"><Icon name="check" size={14} /> {done}</small>}
        {more && <span className="ct-btns">{rest.map(a => btn(a, 'ct-btn'))}</span>}
      </span>

      {panel && s && (
        <div className="ct-panel">
          {panel === 'meet' && <MeetPanel r={r} meetLink={meetLink} onSent={how => { log('call', `Sent the Meet booking link by ${how}`); setPanel(''); setMore(false); setDone('Meet link sent') }} />}
          {panel === 'link' && (
            <div className="ct-form">
              <span>Email {r.name.split(' ')[0]} {s.stage === 'confirmed' ? <>their link to <b>finish booking</b>{s.holdUntil ? ` (room held to ${day(s.holdUntil)})` : ''}</> : ['deposit_paid', 'arriving'].includes(s.stage) && (s.due ?? 0) > 0 ? <>a reminder of the <b>{money(s.due, s.currency)}</b> still to pay</> : <>their <b>private link</b> to the request</>}?</span>
              <div className="ct-choices">
                <button type="button" className="ct-chip ct-chip--go" disabled={busy} onClick={() => go('Email sent', () => fetch(`/api/stays/admin/${s.id}/send-link`, { method: 'POST' }))}>Send the email</button>
                <button type="button" className="ct-chip" onClick={() => setPanel('')}>Not now</button>
              </div>
            </div>
          )}
          {panel === 'note' && <NotePanel busy={busy} onSave={(kind, body) => go('Note added', async () => await supabase.from('stay_events').insert({ stay_id: s.id, kind, body }))} />}
          {panel === 'next' && <NextPanel r={r} busy={busy} onSave={(text, on) => go(text ? 'Next step set' : 'Next step done', async () => {
            const res = await supabase.from('stay_staff').upsert({ stay_id: s.id, next_step: text || null, next_step_on: on || null })
            if (!res.error) await supabase.from('stay_events').insert({ stay_id: s.id, kind: 'next_step', body: text ? `${text}${on ? ` · by ${day(on)}` : ''}` : `Done: ${r.nextStep ?? ''}` })
            return res
          })} />}
          {panel === 'stage' && (
            <div className="ct-form">
              <span>Move from <b>{STAGE_LABEL[s.stage]}</b> to</span>
              <div className="ct-choices">{stages.map(x => <button key={x} type="button" className="ct-chip" disabled={busy} onClick={() => go(`Moved to ${STAGE_LABEL[x]}`, async () => await supabase.from('stays').update({ stage: x }).eq('id', s.id))}>{STAGE_LABEL[x]}</button>)}</div>
            </div>
          )}
          {panel === 'confirm' && <ConfirmPanel r={r} busy={busy} holdDays={holdDays} onConfirm={body => go('Confirmed: Finish booking link sent', () => fetch(`/api/stays/admin/${s.id}/confirm`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }))} />}
          {panel === 'decline' && <DeclinePanel busy={busy} onDecline={reason => go('Declined', () => fetch(`/api/stays/admin/${s.id}/decline`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ reason }) }))} />}
          {panel === 'check' && r.toCheck && (
            <div className="ct-form">
              <span>Mark <b>{money(r.toCheck.amount, r.toCheck.currency)}</b> as checked? Only once you&apos;ve seen it in Wise. {r.name.split(' ')[0]} is told they&apos;re coming.</span>
              <div className="ct-choices">
                <button type="button" className="ct-chip ct-chip--go" disabled={busy} onClick={() => go('Payment checked', () => fetch(`/api/stays/admin/${s.id}/check`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ payment: r.toCheck!.id }) }))}>Yes, it&apos;s in</button>
                <button type="button" className="ct-chip" onClick={() => setPanel('')}>Not yet</button>
              </div>
            </div>
          )}
          {error && <p className="ct-error" role="alert">{error}</p>}
        </div>
      )}
    </div>
  )
}

function MeetPanel({ r, meetLink, onSent }: { r: ContactRow; meetLink: string; onSent: (how: string) => void }) {
  const text = `Hi ${r.name.split(' ')[0]}, here's a link to book a call with us: ${meetLink}`
  const wa = whatsappLink(r.phone, text)
  return (
    <div className="ct-form">
      <span>Send the link to book a call</span>
      <div className="ct-choices">
        {wa && <a className="ct-chip ct-chip--go" href={wa} target="_blank" rel="noopener" onClick={() => onSent('WhatsApp')}>On WhatsApp</a>}
        {r.email && <a className="ct-chip" href={`mailto:${r.email}?subject=${encodeURIComponent('A call about your stay')}&body=${encodeURIComponent(text)}`} onClick={() => onSent('email')}>By email</a>}
        <button type="button" className="ct-chip" onClick={() => { void navigator.clipboard?.writeText(meetLink); onSent('copying it') }}>Copy the link</button>
      </div>
    </div>
  )
}

function NotePanel({ busy, onSave }: { busy: boolean; onSave: (kind: 'note' | 'whatsapp' | 'call', body: string) => void }) {
  const [kind, setKind] = useState<'note' | 'whatsapp' | 'call'>('note')
  const [body, setBody] = useState('')
  return (
    <div className="ct-form">
      <div className="ct-line">
        <select className="v4-select" value={kind} onChange={e => setKind(e.target.value as typeof kind)} aria-label="Kind"><option value="note">Note</option><option value="whatsapp">WhatsApp</option><option value="call">Call</option></select>
        <input className="v4-input" value={body} onChange={e => setBody(e.target.value)} placeholder="What happened (the team only)" aria-label="Note" autoFocus />
        <button type="button" className="ct-chip ct-chip--go" disabled={busy || !body.trim()} onClick={() => onSave(kind, body.trim())}>Add</button>
      </div>
    </div>
  )
}

function NextPanel({ r, busy, onSave }: { r: ContactRow; busy: boolean; onSave: (text: string, on: string) => void }) {
  const [text, setText] = useState(r.nextStep ?? '')
  const [on, setOn] = useState(r.nextStepOn ?? '')
  return (
    <div className="ct-form">
      <div className="ct-line">
        <input className="v4-input" value={text} onChange={e => setText(e.target.value)} placeholder="e.g. Send the Meet link" aria-label="Next step" autoFocus />
        <input className="v4-input ct-date" type="date" value={on} onChange={e => setOn(e.target.value)} aria-label="By" />
        <button type="button" className="ct-chip ct-chip--go" disabled={busy} onClick={() => onSave(text.trim(), on)}>Save</button>
        {r.nextStep && <button type="button" className="ct-chip" disabled={busy} onClick={() => onSave('', '')}>Done</button>}
      </div>
    </div>
  )
}

function ConfirmPanel({ r, busy, holdDays, onConfirm }: { r: ContactRow; busy: boolean; holdDays: number; onConfirm: (body: Record<string, unknown>) => void }) {
  const s = r.stay!
  const [total, setTotal] = useState(s.total?.toString() ?? '')
  const [deposit, setDeposit] = useState(s.deposit?.toString() ?? '')
  const [link, setLink] = useState('')
  const t = Number(total)
  return (
    <div className="ct-form">
      <span>Confirm {s.ref}: {s.room}, {dates(s.checkIn, s.checkOut)}. The room is held {holdDays} days and {r.name.split(' ')[0]} is emailed to finish booking.</span>
      <div className="ct-line">
        <input className="v4-input" inputMode="decimal" value={total} onChange={e => { setTotal(e.target.value); setDeposit('') }} placeholder="Total" aria-label="Total" />
        <input className="v4-input" inputMode="decimal" value={deposit} onChange={e => setDeposit(e.target.value)} placeholder={t > 0 ? `Deposit ${defaultDeposit(t)}` : 'Deposit'} aria-label="Deposit" />
        <input className="v4-input" type="url" value={link} onChange={e => setLink(e.target.value)} placeholder={`Wise link (name it ${s.ref})`} aria-label="Wise payment link" />
        <button type="button" className="ct-chip ct-chip--go" disabled={busy || total === '' || !(t >= 0)}
          onClick={() => onConfirm({ total: t, deposit: deposit === '' ? defaultDeposit(t) : Number(deposit), holdDays, note: null, payLink: link })}>Confirm the stay</button>
      </div>
    </div>
  )
}

function DeclinePanel({ busy, onDecline }: { busy: boolean; onDecline: (reason: string) => void }) {
  const [reason, setReason] = useState('')
  return (
    <div className="ct-form">
      <span>Decline this stay? They&apos;re emailed that we can&apos;t host it. This can&apos;t be undone here.</span>
      <div className="ct-line">
        <input className="v4-input" value={reason} onChange={e => setReason(e.target.value)} placeholder="Why (the team only)" aria-label="Why" />
        <button type="button" className="ct-chip ct-chip--bad" disabled={busy} onClick={() => onDecline(reason)}>Decline</button>
      </div>
    </div>
  )
}
