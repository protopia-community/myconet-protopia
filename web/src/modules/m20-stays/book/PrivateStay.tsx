'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { COMMUNITY_NAME } from '@/core/lib/instance'
import { dates, day, fullName, money } from '../lib/show'
import { EARLY } from '../lib/stages'
import { BookFlow } from './BookFlow'
import type { BookData } from './book-server'
import type { PrivateView } from './private-server'

/** Where the stay is, in the guest's words */
export function guestState(v: PrivateView): { label: string; tone?: 'good' | 'bad'; line: string } {
  const s = v.stay
  switch (s.stage) {
    case 'new': case 'talking': case 'call_booked':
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

export function PrivateStay({ v, token, book, children }: { v: PrivateView; token: string; book: BookData; children?: React.ReactNode }) {
  const router = useRouter()
  const [editing, setEditing] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const [error, setError] = useState('')
  const s = v.stay
  const st = guestState(v)
  const canChange = v.me.is_booker && (EARLY.includes(s.stage) || s.stage === 'waiting_list')
  const canCancel = v.me.is_booker && !['on_site', 'left', 'not_coming'].includes(s.stage)

  if (editing) return <BookFlow data={book} siteKey="" mode="edit" initial={v.values} token={token} onDone={() => setEditing(false)} />

  async function cancel() {
    setError('')
    const res = await fetch(`/api/stays/link/${token}/cancel`, { method: 'POST' })
    if (!res.ok) return setError((await res.json().catch(() => ({}))).error ?? 'Could not cancel it.')
    setCancelling(false)
    router.refresh()
  }

  return (
    <div className="sp">
      <section className="sp-card">
        <span className={`sp-state${st.tone ? ` sp-state--${st.tone}` : ''}`}>{st.label}</span>
        <h1>{v.me.is_booker ? 'Your stay at ' : `Your stay with ${v.people.find(p => p.is_booker)?.first_name ?? 'friends'} at `}{COMMUNITY_NAME}</h1>
        <p>{st.line}</p>
      </section>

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
