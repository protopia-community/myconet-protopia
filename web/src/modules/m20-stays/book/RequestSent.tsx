'use client'

/**
 * The private page while a request waits for an answer (Sonia, 28 Nov: "after clicking 'send your request' it takes me
 * here - it should be uniform to the more nice visual design to confirm info"): the wizard's look, with the summary card
 * of Check and send (SummaryCard), the reference with Copy, what happens next, and Change or Cancel. Only the
 * Request sent and waiting list states; Finish booking and after keep their own page (PrivateStay, FinishFlow).
 */
import { useState } from 'react'
import { Icon, type IconName } from '@/core/components/v4'
import { COMMUNITY_NAME } from '@/core/lib/instance'
import { estimateStay, fmtMoney, ratesFor } from '@/modules/m15-bookings/lib/pricing'
import { dates, fullName } from '../lib/show'
import type { BookData } from './book-server'
import { cardOf, chosenLabel, kindInfos } from './kinds'
import { showPhone } from './PhoneField'
import type { PrivateView } from './private-server'
import { SummaryCard, type SummaryRow } from './SummaryCard'

export function RequestSent({ v, book, waiting, canChange, canCancel, onChange, onCancel, error, viewer = 'visitor' }: {
  v: PrivateView; book: BookData; waiting: boolean
  canChange: boolean; canCancel: boolean; onChange: () => void; onCancel: () => void; error: string
  /** Who's looking: the next step under the summary depends on it */
  viewer?: 'visitor' | 'mine' | 'signed-in'
}) {
  const s = v.stay
  const [copied, setCopied] = useState(false)
  const [asking, setAsking] = useState(false)
  const noWa = s.answers.no_whatsapp === true
  const room = book.rooms.find(r => r.id === s.item_id) ?? null
  const card = room ? cardOf(kindInfos(book.rooms), room.id) : undefined
  const photo = (card as { photo?: string | null } | undefined)?.photo ?? room?.photo ?? null
  const adults = v.people.filter(p => !p.is_child).length || 1
  const est = room && s.check_in && s.check_out ? estimateStay(ratesFor(room.prices, adults), new Date(`${s.check_in}T00:00`), new Date(`${s.check_out}T00:00`)) : null
  const nights = s.check_in && s.check_out ? Math.round((Date.parse(`${s.check_out}T00:00Z`) - Date.parse(`${s.check_in}T00:00Z`)) / 86400000) : 0
  const reply = noWa ? 'We call or text you' : 'We reply on WhatsApp'

  const rows: SummaryRow[] = [
    { icon: 'calendar', label: 'Dates', value: `${dates(s.check_in, s.check_out)}${nights ? ` · ${nights} ${nights === 1 ? 'night' : 'nights'}` : ''}` },
    { icon: 'users', label: 'Coming', value: v.people.map(p => (p.is_child ? `${p.first_name} (${p.age})` : fullName(p))).join(', ') },
    { icon: 'hand', label: 'Time', value: s.hours_per_week ? `${s.hours_per_week} hours a week${s.skills.length ? `: ${s.skills.join(', ')}` : ''}` : 'Not this time' },
    ...(v.me.is_booker && v.phone ? [{ icon: 'phone' as IconName, label: noWa ? 'Phone (no WhatsApp)' : 'WhatsApp', value: showPhone(v.phone) }] : []),
    ...(v.me.is_booker && (s.answers.about || s.answers.what_brings_you) ? [{ icon: 'chat' as IconName, label: 'About you', value: [s.answers.about, s.answers.what_brings_you].filter(Boolean).join(' · ') }] : []),
  ]
  const steps = [
    { label: 'Request sent', done: true },
    { label: waiting ? 'We write when a place fits' : reply, done: false },
    { label: 'We confirm your stay', done: false },
    { label: 'You finish booking', done: false },
  ]

  return (
    <div className="sb sb--flow sb--split rs">
      <div className="sb-progress sb-progress--steps" aria-hidden="true">{steps.map((x, i) => <i key={i} className={x.done ? 'on' : undefined} />)}</div>
      <div className="sb-body">
        <div className="sb-intro">
          <div className="sb-head">
            <span className="sb-badge sb-badge--green"><Icon name="check" size={20} /></span>
            <span className="sb-step">{waiting ? 'On the waiting list' : 'Request sent'}</span>
          </div>
          <h1 className="sb-title">{v.me.is_booker ? 'Your stay at ' : `Your stay with ${v.people.find(p => p.is_booker)?.first_name ?? 'friends'} at `}{COMMUNITY_NAME}</h1>
          <p className="sb-help">{waiting ? 'We\'ll write when something that fits comes free.' : `We're reading it and will ${noWa ? 'call or text you' : 'reach out on WhatsApp'} within 48 hours. You can change it until we answer.`}</p>
          <div className="rs-ref">
            <span><small>Your reference</small><b>{s.ref}</b></span>
            <button type="button" onClick={() => { void navigator.clipboard?.writeText(s.ref); setCopied(true); setTimeout(() => setCopied(false), 1800) }}>
              <Icon name={copied ? 'check' : 'file'} size={16} /> {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <ol className="rs-next" aria-label="What happens next">
            {steps.map((x, i) => <li key={i} className={x.done ? 'done' : i === 1 ? 'now' : undefined}><i>{x.done ? <Icon name="check" size={14} /> : i + 1}</i>{x.label}</li>)}
          </ol>
        </div>
        <div className="sb-content">
          <SummaryCard photo={photo} eyebrow={s.nothing_free && !room ? 'What you would like' : 'Your place'}
            title={room ? chosenLabel(room, book.rooms) : s.nothing_free ? `Nothing free: ${s.wish ?? ''}` : 'To be agreed'}
            sub={est ? `About ${fmtMoney(Math.round(est.total))} for ${nights} ${nights === 1 ? 'night' : 'nights'} · an estimate` : null}
            rows={rows} />
          {/* Nothing to do while we read it: where to go next (Sonia, 28 Nov: "how do i explore the portal") */}
          {viewer === 'visitor' ? (
            <div className="rs-go">
              <div className="rs-go__btns">
                <a className="sb-go" href="/about" target="_blank" rel="noopener"><Icon name="compass" size={16} /> Explore the portal</a>
                <a className="rs-go__soft" href="/join" target="_blank" rel="noopener"><Icon name="users" size={16} /> Join the portal</a>
              </div>
              <p className="rs-go__line"><Icon name="link" size={14} /> Keep this link: it&apos;s how you come back to your stay.</p>
            </div>
          ) : (
            <div className="rs-go">
              <div className="rs-go__btns"><a className="sb-go" href="/dashboard"><Icon name="home" size={16} /> Go back to the portal</a></div>
              {viewer === 'mine' && <p className="rs-go__line">You can review your booking in your Dashboard, under Your stay.</p>}
            </div>
          )}
        </div>
      </div>
      {error && <p className="sb-error" role="alert">{error}</p>}
      {(canChange || canCancel) && (
        <div className="sb-bar">
          {asking
            ? <span className="rs-ask">Cancel your request? <button type="button" className="sb-back" onClick={onCancel}>Yes, cancel</button> <button type="button" className="sb-back" onClick={() => setAsking(false)}>Keep it</button></span>
            : canCancel ? <button type="button" className="sb-back" onClick={() => setAsking(true)}>Cancel<span className="rs-long"> this request</span></button> : <span />}
          {canChange && <button type="button" className="sb-go" onClick={onChange}><Icon name="pencil" size={16} /> Change<span className="rs-long"> your request</span></button>}
        </div>
      )}
    </div>
  )
}
