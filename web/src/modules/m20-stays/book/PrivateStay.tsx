'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { COMMUNITY_NAME } from '@/core/lib/instance'
import { dates, day, fullName, money } from '../lib/show'
import { EARLY } from '../lib/stages'
import { BookFlow } from './BookFlow'
import type { BookData } from './book-server'
import type { PrivateView } from './private-server'
import { AccountBox, KeepPosted } from './AccountBox'
import { FinishFlow, type FinishExtras } from './FinishFlow'
import { RequestSent } from './RequestSent'

/** Where the stay is, in the guest's words */
export function guestState(v: PrivateView): { label: string; tone?: 'good' | 'bad'; line: string } {
  const s = v.stay
  switch (s.stage) {
    case 'lead': case 'new': case 'talking': case 'call_booked':
      return { label: 'Request sent', line: `We're reading it and will reach out on WhatsApp. You can change it until we answer.` }
    case 'waiting_list': return { label: 'On the waiting list', line: `We'll write when something that fits comes free.` }
    case 'confirmed': return { label: 'Confirmed', tone: 'good', line: `Your room is held until ${day(s.hold_until)}. Finish booking to keep it.` }
    case 'deposit_paid': case 'fully_paid': case 'arriving': return { label: "You're coming!", tone: 'good', line: `We can't wait to have you, ${dates(s.check_in, s.check_out)}.` }
    case 'on_site': return { label: "You're here", tone: 'good', line: 'Welcome. Ask the team if you need anything.' }
    case 'left': return { label: 'Thank you for staying', line: 'We hope to see you again.' }
    case 'not_coming': return s.closed_as === 'declined'
      ? { label: "We can't host this stay", tone: 'bad', line: 'You can ask again for other dates any time.' }
      : { label: 'Cancelled', tone: 'bad', line: 'This stay was cancelled.' }
  }
}

export function PrivateStay({ v, token, book, x, viewer = 'visitor', children }: { v: PrivateView; token: string; book: BookData; x: FinishExtras; viewer?: 'visitor' | 'mine' | 'signed-in'; children?: React.ReactNode }) {
  const router = useRouter()
  const [editing, setEditing] = useState(false)
  const [finishing, setFinishing] = useState<'' | 'all' | 'balance'>('')
  const [cancelling, setCancelling] = useState(false)
  const [error, setError] = useState('')
  const s = v.stay
  const st = guestState(v)
  const canChange = v.me.is_booker && (EARLY.includes(s.stage) || s.stage === 'waiting_list')
  const canCancel = v.me.is_booker && !['on_site', 'left', 'not_coming'].includes(s.stage)

  if (editing) return <BookFlow data={book} siteKey="" mode="edit" initial={v.values} token={token} onDone={() => setEditing(false)} />
  if (finishing) return <FinishFlow v={v} token={token} x={x} balance={finishing === 'balance'} onClose={() => setFinishing('')} />
  const booked = ['deposit_paid', 'fully_paid', 'arriving', 'on_site'].includes(s.stage)

  async function cancel() {
    setError('')
    const res = await fetch(`/api/stays/link/${token}/cancel`, { method: 'POST' })
    if (!res.ok) return setError((await res.json().catch(() => ({}))).error ?? 'Could not cancel it.')
    setCancelling(false)
    router.refresh()
  }

  // While it waits for an answer: the wizard's look, with the summary card (RequestSent; decision #119)
  if ([...EARLY, 'waiting_list'].includes(s.stage)) {
    return <>{children}<RequestSent v={v} book={book} waiting={s.stage === 'waiting_list'} canChange={canChange} canCancel={canCancel} onChange={() => setEditing(true)} onCancel={cancel} error={error} viewer={viewer} /></>
  }

  return (
    <div className="sp">
      <section className="sp-card">
        <span className={`sp-state${st.tone ? ` sp-state--${st.tone}` : ''}`}>{st.label}</span>
        <h1>{v.me.is_booker ? 'Your stay at ' : `Your stay with ${v.people.find(p => p.is_booker)?.first_name ?? 'friends'} at `}{COMMUNITY_NAME}</h1>
        <p>{st.line}</p>
      </section>

      {s.stage === 'confirmed' && v.me.is_booker && (
        <section className="sp-card">
          {x.waiting ? <>
            <h2 className="sp-h2">Almost booked!</h2>
            <p>We&apos;ll confirm as soon as we see your payment. We&apos;re excited to have you.</p>
          </> : <>
            <h2 className="sp-h2">Finish booking</h2>
            <p>Check your answers, agree to our agreements and pay {s.agreed_at ? 'the deposit' : ''} by {day(s.hold_until)}. A few minutes.</p>
            <div className="sp-actions"><button type="button" className="sb-go" onClick={() => setFinishing('all')}>{s.agreed_at ? 'Go on with payment' : 'Finish booking'}</button></div>
          </>}
        </section>
      )}
      {booked && v.me.is_booker && x.due > 0 && !x.waiting && (
        <section className="sp-card">
          <h2 className="sp-h2">{money(x.due, s.currency)} still to pay</h2>
          <p>Due before you arrive. Use the reference {s.ref}.</p>
          <div className="sp-actions"><button type="button" className="sb-go" onClick={() => setFinishing('balance')}>Pay the rest</button></div>
        </section>
      )}
      {(booked || (s.stage === 'confirmed' && x.waiting)) && (
        <section className="sp-card">
          {v.me.is_booker && <KeepPosted token={token} initial={!!s.answers.keep_posted} />}
          {!x.hasAccount && v.me.email && <AccountBox token={token} email={v.me.email} open={!!s.answers.want_account && v.me.is_booker} />}
        </section>
      )}

      {children}

      <section className="sp-card">
        <dl>
          <dt>Dates</dt><dd>{dates(s.check_in, s.check_out)}</dd>
          <dt>Room</dt><dd>{v.roomName ?? (s.nothing_free ? `Nothing free: ${s.wish ?? ''}` : 'To be agreed')}</dd>
          <dt>Coming</dt><dd>{v.people.map(p => (p.is_child ? `${p.first_name} (${p.age})` : fullName(p))).join(', ')}</dd>
          {s.hours_per_week ? <><dt>Time</dt><dd>{s.hours_per_week} hours a week{s.skills.length ? `: ${s.skills.join(', ')}` : ''}</dd></> : null}
          {v.me.is_booker && v.phone && <><dt>WhatsApp</dt><dd>{v.phone}</dd></>}
          {v.me.is_booker && s.answers.about && <><dt>About you</dt><dd>{s.answers.about}</dd></>}
          {v.me.is_booker && s.answers.what_brings_you && <><dt>What brings you</dt><dd>{s.answers.what_brings_you}</dd></>}
          {s.total_amount !== null && <><dt>Total</dt><dd>{money(s.total_amount, s.currency)}{s.deal_note ? ` · ${s.deal_note}` : ''}</dd></>}
          <dt>Reference</dt><dd>{s.ref}</dd>
        </dl>
        {(canChange || canCancel) && (
          <div className="sp-actions">
            {canChange && <button type="button" className="sb-go" onClick={() => setEditing(true)}>Change your request</button>}
            {canCancel && !cancelling && <button type="button" className="sp-quiet" onClick={() => setCancelling(true)}>Cancel this {EARLY.includes(s.stage) || s.stage === 'waiting_list' ? 'request' : 'stay'}</button>}
          </div>
        )}
        {cancelling && (
          <div className="sp-actions">
            <p>{EARLY.includes(s.stage) || s.stage === 'waiting_list' ? 'Cancel your request?' : 'Cancel your stay? The team will write to you about any payment.'}</p>
            <button type="button" className="sb-go" onClick={cancel}>Yes, cancel</button>
            <button type="button" className="sp-quiet" onClick={() => setCancelling(false)}>Keep it</button>
          </div>
        )}
        {error && <p className="sb-error" role="alert">{error}</p>}
      </section>
    </div>
  )
}
