'use client'

/**
 * Admin › Stays › Contacts: everyone who asked for or booked a stay, one row each, with the actions in the row (no
 * page change). The database decides who may do what (notes, next step, the early stages: the team; confirm,
 * decline, checked: admins); the row only offers what the person may do. On a phone each row is a card and the
 * actions sit behind one "Actions" button; the table never scrolls sideways.
 */
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useMemo, useState } from 'react'
import { Icon, Result, Tag } from '@/core/components/v4'
import { createClient } from '@/core/lib/supabase/client'
import { defaultDeposit } from '../lib/deal'
import { canMoveStage, STAGES, STAGE_LABEL, type Stage } from '../lib/stages'
import { dates, day, money, whatsappLink } from '../lib/show'
import type { StayAccess } from '../lib/types'
import type { Account, ContactRow, Needs } from './contacts-server'
import '../contacts.css'

const NEEDS: Record<Needs, string> = { new: 'New request', payment: 'Payment to check', overdue: 'Next step overdue', link: 'Link not opened' }
const ACCOUNT: Record<Account, string> = { none: 'Link not opened', guest: 'Guest', account: 'Has an account', shown: 'Shown to members' }
type Panel = '' | 'note' | 'next' | 'stage' | 'confirm' | 'decline' | 'check' | 'meet'
type Sort = 'next' | 'touch' | 'name'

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
        <p className="ct-empty">{needsOnly ? <>Nothing needs action. <button type="button" onClick={() => setNeedsOnly(false)}>Show everyone</button></> : 'Nobody here yet.'}</p>
      ) : (
        <div className="ct-table" role="table" aria-label="Contacts">
          <div className="ct-head" role="row">
            {['Name', 'Where they are', 'Stay', 'Next step', 'Money', 'Came from', 'Account', 'Last touch', ''].map((h, i) => <span key={i} role="columnheader">{h}</span>)}
          </div>
          {shown.map(r => <Row key={r.key} r={r} access={access} today={today} meetLink={meetLink} holdDays={holdDays} />)}
        </div>
      )}
    </div>
  )
}

function Row({ r, access, today, meetLink, holdDays }: { r: ContactRow; access: StayAccess; today: string; meetLink: string; holdDays: number }) {
  const router = useRouter()
  const supabase = createClient()
  const [panel, setPanel] = useState<Panel>('')
  const [actionsOpen, setActionsOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState('')
  const s = r.stay
  const late = !!r.nextStepOn && r.nextStepOn < today

  async function go(label: string, fn: () => Promise<{ error: { message: string } | null } | Response>) {
    setBusy(true); setError('')
    try {
      const res = await fn()
      if (res instanceof Response) { if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? `Failed (${res.status})`) }
      else if (res.error) throw new Error(res.error.message)
      setPanel(''); setDone(label); router.refresh()
      setTimeout(() => setDone(''), 2500)
    } catch (e) { setError(e instanceof Error ? e.message : String(e)) } finally { setBusy(false) }
  }
  const log = (kind: 'whatsapp' | 'call' | 'note', body: string) => s ? void supabase.from('stay_events').insert({ stay_id: s.id, kind, body }) : undefined
  const toggle = (p: Panel) => { setError(''); setPanel(panel === p ? '' : p) }
  const wa = whatsappLink(r.phone)
  const stages = s ? STAGES.filter(x => x !== s.stage && canMoveStage(s.stage, x, access)) : []

  return (
    <div className={`ct-row${r.needs.length ? ' ct-row--needs' : ''}`} role="row">
      <span className="ct-name" role="cell">
        {r.avatar ? <img src={r.avatar} alt="" /> : <i aria-hidden="true">{(r.name[0] ?? '?').toUpperCase()}</i>}
        <span><b>{r.name}</b>
          {r.email || r.phone ? <>{r.email && <small className="ct-mail">{r.email}</small>}{r.phone && <small>{r.phone}</small>}</> : <small>No contact details</small>}
          {r.needs.length > 0 && <small className="ct-needs">{r.needs.map(n => NEEDS[n]).join(' · ')}</small>}
        </span>
      </span>
      <span role="cell" className="ct-c ct-stage" data-label="Where they are"><Tag>{s ? STAGE_LABEL[s.stage] : 'No stay'}</Tag>{r.stays > 1 && <small>{r.stays} stays</small>}</span>
      <span role="cell" className="ct-c" data-label="Stay">{s ? <>{dates(s.checkIn, s.checkOut)}<small>{s.room ?? (s.nothingFree ? 'Nothing free' : 'No room yet')}{s.people > 1 ? ` · ${s.people} people` : ''}</small></> : ''}</span>
      <span role="cell" className="ct-c" data-label="Next step">{r.nextStep ? <>{r.nextStep}{r.nextStepOn && <small className={late ? 'ct-late' : undefined}>{late ? 'Late · ' : ''}{day(r.nextStepOn)}</small>}</> : ''}</span>
      <span role="cell" className="ct-c" data-label="Money">{r.money && <Result tone={r.money.tone} icon={r.money.tone === 'neutral' ? null : undefined}>{r.money.label}</Result>}</span>
      <span role="cell" className="ct-c" data-label="Came from">{r.cameFrom ?? ''}</span>
      <span role="cell" className="ct-c" data-label="Account">{ACCOUNT[r.account]}</span>
      <span role="cell" className="ct-c" data-label="Last touch">{r.lastTouch ? <>{r.lastTouch.what}<small>{day(r.lastTouch.at.slice(0, 10))}</small></> : ''}</span>

      <span role="cell" className="ct-act">
        <button type="button" className="ct-more" aria-expanded={actionsOpen} onClick={() => setActionsOpen(v => !v)}>Actions</button>
        <span className={`ct-btns${actionsOpen ? ' open' : ''}`}>
          {wa && <a className="ct-btn" href={wa} target="_blank" rel="noopener" title="WhatsApp" onClick={() => log('whatsapp', 'Opened WhatsApp')}><Icon name="chat" size={16} /><em>WhatsApp</em></a>}
          {r.email && <a className="ct-btn" href={`mailto:${r.email}`} title="Email"><Icon name="mail" size={16} /><em>Email</em></a>}
          {s && meetLink && (wa || r.email) && <button type="button" className="ct-btn" title="Send the Meet link" onClick={() => toggle('meet')}><Icon name="calendar" size={16} /><em>Meet link</em></button>}
          {s && <button type="button" className="ct-btn" title="Add a note" onClick={() => toggle('note')}><Icon name="pencil" size={16} /><em>Note</em></button>}
          {s && <button type="button" className="ct-btn" title="Set the next step" onClick={() => toggle('next')}><Icon name="clock" size={16} /><em>Next step</em></button>}
          {s && stages.length > 0 && <button type="button" className="ct-btn" title="Move the stage" onClick={() => toggle('stage')}><Icon name="board" size={16} /><em>Stage</em></button>}
          {s && access.admin && s.canConfirm && <button type="button" className="ct-btn" title="Confirm" onClick={() => toggle('confirm')}><Icon name="check" size={16} /><em>Confirm</em></button>}
          {s && access.admin && ['new', 'talking', 'call_booked', 'waiting_list'].includes(s.stage) && <button type="button" className="ct-btn" title="Decline" onClick={() => toggle('decline')}><Icon name="x" size={16} /><em>Decline</em></button>}
          {access.admin && r.toCheck && s && <button type="button" className="ct-btn ct-btn--go" title="Checked" onClick={() => toggle('check')}><Icon name="check-circle" size={16} /><em>Checked</em></button>}
          {s && <Link className="ct-btn" href={`/admin/stays/${s.id}`} title="Open the stay"><Icon name="right" size={16} /><em>Open</em></Link>}
        </span>
        {done && <small className="ct-done" role="status">{done}</small>}
      </span>

      {panel && s && (
        <div className="ct-panel">
          {panel === 'meet' && <MeetPanel r={r} meetLink={meetLink} onSent={how => { log('call', `Sent the Meet booking link by ${how}`); setPanel(''); setDone('Meet link sent') }} />}
          {panel === 'note' && <NotePanel busy={busy} onSave={(kind, body) => go('Note added', async () => await supabase.from('stay_events').insert({ stay_id: s.id, kind, body }))} />}
          {panel === 'next' && <NextPanel r={r} busy={busy} onSave={(text, on) => go('Next step set', async () => {
            const res = await supabase.from('stay_staff').upsert({ stay_id: s.id, next_step: text || null, next_step_on: on || null })
            if (!res.error && text) await supabase.from('stay_events').insert({ stay_id: s.id, kind: 'next_step', body: `${text}${on ? ` · by ${day(on)}` : ''}` })
            return res
          })} />}
          {panel === 'stage' && (
            <div className="ct-form">
              <span>Move from <b>{STAGE_LABEL[s.stage]}</b> to</span>
              <div className="ct-choices">{stages.map(x => <button key={x} type="button" className="ct-chip" disabled={busy} onClick={() => go(`Moved to ${STAGE_LABEL[x]}`, async () => await supabase.from('stays').update({ stage: x }).eq('id', s.id))}>{STAGE_LABEL[x]}</button>)}</div>
            </div>
          )}
          {panel === 'confirm' && <ConfirmPanel r={r} busy={busy} holdDays={holdDays} onConfirm={body => go('Confirmed', () => fetch(`/api/stays/admin/${s.id}/confirm`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }))} />}
          {panel === 'decline' && <DeclinePanel busy={busy} onDecline={reason => go('Declined', () => fetch(`/api/stays/admin/${s.id}/decline`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ reason }) }))} />}
          {panel === 'check' && r.toCheck && (
            <div className="ct-form">
              <span>Mark <b>{money(r.toCheck.amount, r.toCheck.currency)}</b> as checked? Only once you&apos;ve seen it in Wise. The guest is told they&apos;re coming.</span>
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
