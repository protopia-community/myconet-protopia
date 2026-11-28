'use client'

/**
 * Booking a stay (proposal module A): one question or one small group per phone screen, one line of help, one main
 * button. Two ways in, one flow: the public booking link (no account) and Plan a stay (signed in: what's known is
 * skipped). The same screens change a request from the private link (mode "edit").
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Icon } from '@/core/components/v4'
import { StayCalendar } from '@/modules/m15-bookings/StayCalendar'
import { estimateStay, fmtMoney, fromPrice, ratesFor } from '@/modules/m15-bookings/lib/pricing'
import { localDateInput } from '@/modules/m15-bookings/lib/inventory'
import { COMMUNITY_NAME } from '@/core/lib/instance'
import { dates as showDates } from '../lib/show'
import type { BookData, BookRoom } from './book-server'
import '../book.css'

export interface Person { firstName: string; lastName: string; email: string; isChild: boolean; age: string }
export interface BookValues {
  checkIn: string; checkOut: string; itemId: string; nothingFree: boolean; wish: string
  booker: Person; others: Person[]; phone: string
  contribute: boolean | null; hoursPerWeek: number | null; skills: string[]; exchange: '' | 'yes' | 'no'; dailyWork: '' | 'no' | 'part_time' | 'full_time'
  about: string; whatBrings: string; heardFrom: string; showProfile: boolean
}
type StepKey = 'dates' | 'room' | 'who' | 'time' | 'help' | 'contact' | 'about' | 'check'

const blankPerson = (isChild = false): Person => ({ firstName: '', lastName: '', email: '', isChild, age: '' })
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE = /^\+[1-9]\d{6,14}$/
const cleanPhone = (v: string) => v.replace(/[\s().-]/g, '').replace(/^00/, '+')
const HOURS = [5, 10, 15, 20, 30]

/** The nights a room is held, as local YYYY-MM-DD keys */
function nightsOf(taken: BookRoom['taken']) {
  const s = new Set<string>()
  for (const t of taken) {
    const d = new Date(t.starts_at); d.setHours(0, 0, 0, 0)
    const end = new Date(t.ends_at)
    for (let i = 0; d < end && i < 3660; i++) { s.add(localDateInput(d)); d.setDate(d.getDate() + 1) }
  }
  return s
}
function freeFor(room: BookRoom, checkIn: string, checkOut: string) {
  if (!checkIn || !checkOut) return true
  const taken = nightsOf(room.taken)
  const d = new Date(`${checkIn}T00:00`)
  while (localDateInput(d) < checkOut) { if (taken.has(localDateInput(d))) return false; d.setDate(d.getDate() + 1) }
  return true
}

export function emptyValues(data: BookData): BookValues {
  return {
    checkIn: data.prefill.checkIn ?? '', checkOut: data.prefill.checkOut ?? '', itemId: data.prefill.room ?? '', nothingFree: false, wish: '',
    booker: { ...blankPerson(), firstName: data.known?.firstName ?? '', lastName: data.known?.lastName ?? '', email: data.known?.email ?? '' },
    others: [], phone: data.known?.phone ?? '',
    contribute: null, hoursPerWeek: null, skills: [], exchange: '', dailyWork: '',
    about: data.known?.about ?? '', whatBrings: data.known?.whatBrings ?? '', heardFrom: '', showProfile: false,
  }
}

export function BookFlow({ data, siteKey, mode = 'new', initial, token, onDone }: {
  data: BookData
  siteKey: string
  mode?: 'new' | 'edit'
  initial?: BookValues
  /** The private link's token, to save changes (mode "edit") */
  token?: string
  onDone?: () => void
}) {
  const router = useRouter()
  const signedIn = !!data.known
  const [v, setV] = useState<BookValues>(() => initial ?? emptyValues(data))
  const set = <K extends keyof BookValues>(k: K, val: BookValues[K]) => setV(o => ({ ...o, [k]: val }))
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState<{ email: string; link: string | null; waiting: boolean } | null>(null)
  const [turnstile, setTurnstile] = useState('')

  // What's known is skipped: signed in, the details screen asks only for a missing WhatsApp
  const steps: StepKey[] = useMemo(() => {
    const s: StepKey[] = ['dates', 'room', 'who', 'time']
    if (v.contribute) s.push('help')
    if (!signedIn || !data.known?.phone || mode === 'edit') s.push('contact')
    if (!signedIn || !data.known?.about || !data.known?.whatBrings || mode === 'edit') s.push('about')
    s.push('check')
    return s
  }, [signedIn, data.known, mode, v.contribute])
  const [i, setI] = useState(mode === 'edit' ? steps.length - 1 : 0)
  const step = steps[i]
  const top = useRef<HTMLDivElement>(null)
  useEffect(() => { top.current?.scrollTo({ top: 0 }) }, [i])

  const room = data.rooms.find(r => r.id === v.itemId) ?? null
  const calendarStays = useMemo(() => (data.prefill.room && room ? room.taken : []), [data.prefill.room, room])
  const adults = 1 + v.others.filter(p => !p.isChild).length

  function problem(k: StepKey): string {
    if (k === 'dates' && !(v.checkIn && v.checkOut)) return 'Tap the day you arrive, then the day you leave.'
    if (k === 'room' && !v.itemId && !v.nothingFree) return 'Pick a room, or tick "Nothing I want is free".'
    if (k === 'room' && v.nothingFree && !v.wish.trim()) return 'Tell us in one line what you would like.'
    if (k === 'who') {
      for (const p of v.others) {
        if (!p.firstName.trim()) return p.isChild ? 'Each child needs a first name.' : 'Each person needs a first name.'
        if (p.isChild && !(Number(p.age) >= 0 && Number(p.age) <= 17 && p.age !== '')) return `How old is ${p.firstName}?`
        if (!p.isChild && !EMAIL.test(p.email.trim())) return `${p.firstName} needs an email for their invite.`
      }
    }
    if (k === 'time' && v.contribute === null) return 'Choose yes or no.'
    if (k === 'time' && v.contribute && !v.hoursPerWeek) return 'How many hours a week?'
    if (k === 'contact') {
      if (!v.booker.firstName.trim()) return 'Tell us your first name.'
      if (!signedIn && !EMAIL.test(v.booker.email.trim())) return 'We need your email to send your private link.'
      if (!PHONE.test(cleanPhone(v.phone))) return 'Your WhatsApp number, with its country code (+506…).'
    }
    if (k === 'check' && siteKey && mode === 'new' && !turnstile) return 'One moment: checking you are not a robot.'
    return ''
  }

  async function next() {
    const p = problem(step)
    if (p) return setError(p)
    setError('')
    if (step !== 'check') return setI(i + 1)
    setBusy(true)
    const body = {
      checkIn: v.checkIn, checkOut: v.checkOut, itemId: v.nothingFree ? null : v.itemId, nothingFree: v.nothingFree, wish: v.wish,
      people: [{ ...v.booker, isChild: false, age: null }, ...v.others.map(p => ({ ...p, age: p.isChild ? Number(p.age) : null, email: p.isChild ? '' : p.email }))],
      phone: cleanPhone(v.phone), contribute: !!v.contribute, hoursPerWeek: v.contribute ? v.hoursPerWeek : null, skills: v.contribute ? v.skills : [],
      answers: {
        about: v.about, what_brings_you: v.whatBrings, daily_work: v.contribute ? v.dailyWork : '', exchange_experience: v.contribute && v.exchange ? (v.exchange === 'yes' ? 'Yes' : 'No') : '',
        heard_from: v.heardFrom, ...(signedIn ? {} : { show_profile: v.showProfile }),
      },
      via: data.via.note, turnstile,
    }
    const res = await fetch(mode === 'edit' ? `/api/stays/link/${token}/update` : '/api/stays/request', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
    })
    const out = await res.json().catch(() => ({})) as { error?: string; link?: string | null; email?: string; waiting?: boolean }
    setBusy(false)
    if (!res.ok) {
      setError(out.error ?? 'Something went wrong. Please try again.')
      if (siteKey) (window as unknown as { turnstile?: { reset: () => void } }).turnstile?.reset()
      return
    }
    if (mode === 'edit') { onDone?.(); router.refresh(); return }
    setSent({ email: out.email ?? v.booker.email, link: out.link ?? null, waiting: !!out.waiting })
  }

  if (sent) return <Sent sent={sent} />

  const title: Record<StepKey, string> = {
    dates: 'When would you like to come?',
    room: 'Where would you like to stay?',
    who: "Who's coming?",
    time: 'Would you like to contribute time to community operations?',
    help: 'Where would you like to help?',
    contact: signedIn ? 'Your WhatsApp' : 'Your details',
    about: 'Tell us about yourself',
    check: mode === 'edit' ? 'Check your changes' : 'Check and send',
  }
  const help: Record<StepKey, string> = {
    dates: 'Tap the day you arrive, then the day you leave.',
    room: v.checkIn ? `Free from ${showDates(v.checkIn, v.checkOut)}. Prices are an estimate.` : 'Prices are an estimate.',
    who: 'Someone with different dates books on their own.',
    time: 'Discounts or a full exchange depend on the hours.',
    help: 'Pick any that fit. We\'ll talk it through.',
    contact: "We'll write to you on WhatsApp within 48 hours.",
    about: 'A few lines are plenty.',
    check: "A request, not a commitment: you'll read and accept the agreements before paying.",
  }

  return (
    <div className="sb">
      <div className="sb-progress" aria-hidden="true"><span style={{ width: `${((i + 1) / steps.length) * 100}%` }} /></div>
      <div className="sb-body" ref={top}>
        <h1 className="sb-title">{title[step]}</h1>
        <p className="sb-help">{help[step]}</p>

        {step === 'dates' && (
          <StayCalendar stays={calendarStays} today={new Date(`${data.today}T00:00`)} checkIn={v.checkIn} checkOut={v.checkOut}
            onChange={(a, b) => setV(o => ({ ...o, checkIn: a, checkOut: b, itemId: o.itemId && b && room && !freeFor(room, a, b) ? '' : o.itemId }))} />
        )}

        {step === 'room' && (
          <div className="sb-rooms">
            {data.rooms.filter(r => freeFor(r, v.checkIn, v.checkOut)).map(r => {
              const est = v.checkIn && v.checkOut ? estimateStay(ratesFor(r.prices, adults), new Date(`${v.checkIn}T00:00`), new Date(`${v.checkOut}T00:00`)) : null
              const on = v.itemId === r.id && !v.nothingFree
              return (
                <button key={r.id} type="button" className={`sb-room${on ? ' on' : ''}`} aria-pressed={on} onClick={() => setV(o => ({ ...o, itemId: r.id, nothingFree: false }))}>
                  {r.photo ? <img src={r.photo} alt="" /> : <span className="sb-room__ph"><Icon name="bed" size={20} /></span>}
                  <span className="sb-room__txt"><b>{r.name}</b><small>{est ? `About ${fmtMoney(est.total)} in all` : fromPrice(r.prices) ?? 'Price on request'}</small></span>
                  {on && <Icon name="check" size={18} />}
                </button>
              )
            })}
            {data.rooms.filter(r => freeFor(r, v.checkIn, v.checkOut)).length === 0 && <p className="sb-note">Nothing is free on all those nights.</p>}
            <label className="sb-tick"><input type="checkbox" checked={v.nothingFree} onChange={e => setV(o => ({ ...o, nothingFree: e.target.checked, itemId: e.target.checked ? '' : o.itemId }))} /> Nothing I want is free</label>
            {v.nothingFree && <input className="v4-input" value={v.wish} onChange={e => set('wish', e.target.value)} maxLength={500} placeholder="What would you like? Kind of room, budget, flexible dates" aria-label="What would you like?" />}
          </div>
        )}

        {step === 'who' && (
          <div className="sb-who">
            <div className="sb-person sb-person--you"><Icon name="user" size={18} /> You</div>
            {v.others.map((p, j) => (
              <div key={j} className="sb-person">
                <input className="v4-input" value={p.firstName} onChange={e => set('others', v.others.map((x, k) => (k === j ? { ...x, firstName: e.target.value } : x)))} placeholder={p.isChild ? "Child's first name" : 'First name'} aria-label="First name" />
                {p.isChild
                  ? <input className="v4-input sb-age" inputMode="numeric" value={p.age} onChange={e => set('others', v.others.map((x, k) => (k === j ? { ...x, age: e.target.value.replace(/\D/g, '').slice(0, 2) } : x)))} placeholder="Age" aria-label="Age" />
                  : <input className="v4-input" type="email" value={p.email} onChange={e => set('others', v.others.map((x, k) => (k === j ? { ...x, email: e.target.value } : x)))} placeholder="Email, for their invite" aria-label="Email" />}
                <button type="button" className="sb-x" aria-label="Remove" onClick={() => set('others', v.others.filter((_, k) => k !== j))}><Icon name="x" size={16} /></button>
              </div>
            ))}
            <div className="sb-row">
              <button type="button" className="sb-chip" onClick={() => set('others', [...v.others, blankPerson()])}><Icon name="plus" size={14} /> Another adult</button>
              <button type="button" className="sb-chip" onClick={() => set('others', [...v.others, blankPerson(true)])}><Icon name="plus" size={14} /> A child</button>
            </div>
            {v.others.some(p => !p.isChild) && <p className="sb-note">They get their own invite once you've opened your private link.</p>}
          </div>
        )}

        {step === 'time' && (
          <div className="sb-time">
            <div className="sb-row">
              {[true, false].map(b => <button key={String(b)} type="button" className={`sb-chip${v.contribute === b ? ' on' : ''}`} aria-pressed={v.contribute === b} onClick={() => set('contribute', b)}>{b ? 'Yes' : 'No'}</button>)}
            </div>
            {v.contribute && <>
              <p className="sb-label">Hours a week</p>
              <div className="sb-row">{HOURS.map(h => <button key={h} type="button" className={`sb-chip${v.hoursPerWeek === h ? ' on' : ''}`} aria-pressed={v.hoursPerWeek === h} onClick={() => set('hoursPerWeek', h)}>{h === 30 ? '30+' : h}</button>)}</div>
              <p className="sb-label">Daily work for your own projects?</p>
              <div className="sb-row">{([['no', 'No'], ['part_time', 'Part-time'], ['full_time', 'Full-time']] as const).map(([k, l]) => <button key={k} type="button" className={`sb-chip${v.dailyWork === k ? ' on' : ''}`} aria-pressed={v.dailyWork === k} onClick={() => set('dailyWork', k)}>{l}</button>)}</div>
            </>}
          </div>
        )}

        {step === 'help' && (
          <div className="sb-time">
            <div className="sb-row">{data.skills.map(s => {
              const on = v.skills.includes(s)
              return <button key={s} type="button" className={`sb-chip${on ? ' on' : ''}`} aria-pressed={on} onClick={() => setV(o => ({ ...o, skills: o.skills.includes(s) ? o.skills.filter(x => x !== s) : [...o.skills, s] }))}>{s}</button>
            })}</div>
            <p className="sb-label">Work exchange or volunteering before?</p>
            <div className="sb-row">{(['yes', 'no'] as const).map(x => <button key={x} type="button" className={`sb-chip${v.exchange === x ? ' on' : ''}`} aria-pressed={v.exchange === x} onClick={() => set('exchange', x)}>{x === 'yes' ? 'Yes' : 'No'}</button>)}</div>
          </div>
        )}

        {step === 'contact' && (
          <div className="sb-fields">
            {!signedIn && <>
              <div className="sb-two">
                <input className="v4-input" value={v.booker.firstName} onChange={e => set('booker', { ...v.booker, firstName: e.target.value })} placeholder="First name" aria-label="First name" autoComplete="given-name" />
                <input className="v4-input" value={v.booker.lastName} onChange={e => set('booker', { ...v.booker, lastName: e.target.value })} placeholder="Last name" aria-label="Last name" autoComplete="family-name" />
              </div>
              <input className="v4-input" type="email" value={v.booker.email} disabled={mode === 'edit'} onChange={e => set('booker', { ...v.booker, email: e.target.value })} placeholder="Email" aria-label="Email" autoComplete="email" />
            </>}
            <input className="v4-input" type="tel" value={v.phone} onChange={e => set('phone', e.target.value)} placeholder="WhatsApp, e.g. +506 8888 7777" aria-label="WhatsApp, with country code" autoComplete="tel" />
          </div>
        )}

        {step === 'about' && (
          <div className="sb-fields">
            <textarea className="v4-input" rows={2} value={v.about} onChange={e => set('about', e.target.value)} maxLength={1000} placeholder="What you're doing in this life, what you're exploring" aria-label="Tell us about yourself" />
            <textarea className="v4-input" rows={2} value={v.whatBrings} onChange={e => set('whatBrings', e.target.value)} maxLength={1000} placeholder={`What brings you to ${COMMUNITY_NAME}?`} aria-label={`What brings you to ${COMMUNITY_NAME}?`} />
            {!signedIn && !data.via.channel && <input className="v4-input" value={v.heardFrom} onChange={e => set('heardFrom', e.target.value)} maxLength={200} placeholder="How did you hear about us?" aria-label="How did you hear about us?" />}
            {!signedIn && (
              <label className="sb-tick"><input type="checkbox" checked={v.showProfile} onChange={e => set('showProfile', e.target.checked)} /> Show my profile to other members</label>
            )}
          </div>
        )}

        {step === 'check' && (
          <div className="sb-check">
            <Line label="Dates" value={showDates(v.checkIn, v.checkOut)} onEdit={() => setI(steps.indexOf('dates'))} />
            <Line label="Room" value={v.nothingFree ? `Nothing free: ${v.wish}` : room?.name ?? ''} onEdit={() => setI(steps.indexOf('room'))} />
            <Line label="Coming" value={['You', ...v.others.map(p => (p.isChild ? `${p.firstName} (${p.age})` : p.firstName))].join(', ')} onEdit={() => setI(steps.indexOf('who'))} />
            <Line label="Time" value={v.contribute ? [`${v.hoursPerWeek === 30 ? '30+' : v.hoursPerWeek} hours a week`, v.skills.join(', ')].filter(Boolean).join(': ') : 'Not this time'} onEdit={() => setI(steps.indexOf('time'))} />
            {steps.includes('contact') && <Line label="You" value={[[v.booker.firstName, v.booker.lastName].filter(Boolean).join(' '), signedIn ? null : v.booker.email, cleanPhone(v.phone)].filter(Boolean).join(' · ')} onEdit={() => setI(steps.indexOf('contact'))} />}
            {steps.includes('about') && <Line label="About you" value={[v.about, v.whatBrings].filter(Boolean).join(' · ') || 'Nothing yet'} onEdit={() => setI(steps.indexOf('about'))} />}
            {siteKey && mode === 'new' && <Turnstile siteKey={siteKey} onToken={setTurnstile} />}
          </div>
        )}
      </div>

      {error && <p className="sb-error" role="alert">{error}</p>}
      <div className="sb-bar">
        {i > 0 && mode === 'new' ? <button type="button" className="sb-back" onClick={() => { setError(''); setI(i - 1) }}>Back</button>
          : mode === 'edit' && step !== 'check' ? <button type="button" className="sb-back" onClick={() => { setError(''); setI(steps.length - 1) }}>Back</button>
          : mode === 'edit' ? <button type="button" className="sb-back" onClick={() => onDone?.()}>Cancel</button> : <span />}
        <button type="button" className="sb-go" disabled={busy} onClick={next}>
          {busy ? 'Sending…' : step === 'check' ? (mode === 'edit' ? 'Save changes' : 'Send request') : mode === 'edit' ? 'Done' : 'Continue'}
        </button>
      </div>
    </div>
  )
}

function Line({ label, value, onEdit }: { label: string; value: string; onEdit: () => void }) {
  return (
    <div className="sb-line">
      <span><small>{label}</small><b>{value}</b></span>
      <button type="button" onClick={onEdit}>Change</button>
    </div>
  )
}

function Sent({ sent }: { sent: { email: string; link: string | null; waiting: boolean } }) {
  return (
    <div className="sb">
      <div className="sb-body sb-done">
        <span className="sb-done__mark"><Icon name="check" size={28} /></span>
        <h1 className="sb-title">{sent.waiting ? "You're on our waiting list" : 'We got your request'}</h1>
        {sent.link
          ? <p className="sb-help">It's on your private page, where you can change it until we answer.</p>
          : <p className="sb-help">We sent a private link to <b>{sent.email}</b>. Open it to confirm your email and see your request.</p>}
        <p className="sb-note">We'll reach out on WhatsApp within 48 hours.</p>
      </div>
      <div className="sb-bar">
        <span />
        {sent.link ? <a className="sb-go" href={sent.link}>See your request</a> : <a className="sb-go" href="/about">About {COMMUNITY_NAME}</a>}
      </div>
    </div>
  )
}

/** Cloudflare Turnstile, rendered explicitly (developers.cloudflare.com/turnstile/get-started/client-side-rendering/) */
function Turnstile({ siteKey, onToken }: { siteKey: string; onToken: (t: string) => void }) {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    type TS = { render: (el: HTMLElement, o: Record<string, unknown>) => string; remove: (id: string) => void }
    const w = window as unknown as { turnstile?: TS }
    let id: string | null = null
    const draw = () => {
      if (!box.current || !w.turnstile || id) return
      id = w.turnstile.render(box.current, {
        sitekey: siteKey, size: 'flexible', appearance: 'interaction-only',
        callback: (t: string) => onToken(t), 'expired-callback': () => onToken(''), 'error-callback': () => onToken(''),
      })
    }
    if (w.turnstile) draw()
    else {
      const s = document.createElement('script')
      s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
      s.async = true
      s.onload = draw
      document.head.appendChild(s)
    }
    return () => { if (id && w.turnstile) w.turnstile.remove(id) }
  }, [siteKey, onToken])
  return <div ref={box} className="sb-turnstile" />
}
