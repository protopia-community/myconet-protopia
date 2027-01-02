'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button, Icon, Result } from '@/core/components/v4'
import { fmtDate, plural } from '@/core/lib/format'
import { posting } from '../PostingPlan'
import { api, type Viewer } from './PlanView'
import { causeOf, effects, hm, nextDay, STAND, topicFields, type Cause, type Ctx, type Effect, type Item, type lostOnes, type Stand } from './lib'

/** What stood in the way, in words */
export function CauseLine({ cause }: { cause: Cause }) {
  switch (cause) {
    case 'off': return <>Automated posting was off, so nothing went out.</>
    case 'refused': return <>Postiz or the channel refused it.</>
    case 'late': return <>Postiz hasn’t said that it went out. Look at the channel itself first, so it doesn’t go twice.</>
    case 'chosen': return <>The plan suggested it, and nobody chose it in time.</>
    case 'changed': return <>What it’s about changed, and nobody looked at it again.</>
    case 'file': return <>There was no photo or clip for it yet.</>
    case 'words': return <>It had no words yet.</>
    case 'people': return <>Nobody had ticked that everyone in it said yes.</>
    case 'yes': return <>It was ready, but no admin said yes in time.</>
    case 'channels': return <>It was approved, but our channels aren’t connected to the portal.</>
    case 'schedule': return <>It was approved, but nobody put it in the schedule.</>
  }
}

/** What that means for a program, an event or a step: how long there still is, and whether another post tells about it */
export function EffectLine({ e, bare }: { e: Effect; bare?: boolean }) {
  return (
    <span className="pln-effect">
      {!bare && <><b>{e.title}</b>{' '}</>}
      {e.over ? <>That’s over, so there’s nothing to catch up.</> : <>
        {e.kind === 'step' ? (e.on ? <>We’re on this step now.</> : <>This step comes next.</>) : e.left === 0 ? <>It’s today.</> : e.on ? <>It’s going on now.</> : e.left === 1 ? <>It’s tomorrow.</> : <>It’s in {e.left} days.</>}{' '}
        {e.next ? <>The next post for it is on {fmtDate(e.next.day, 'weekday')}, {e.next.at}.</> : <em>No other post for it is planned.</em>}
      </>}
    </span>
  )
}

/** Over the week: what didn't go out lately, the ones something hangs on by themselves, the rest as a number */
export function LostList({ lost, postiz, onOpen }: { lost: ReturnType<typeof lostOnes>; postiz: boolean; onOpen: (i: Item) => void }) {
  if (!lost.loud.length && !lost.gaps.length) return null
  return (
    <section className="v4-card pln-lost" aria-label="Didn’t go out">
      <h2>Didn’t go out</h2>
      <ul>
        {lost.loud.map(({ item: i, at, effects: es }) => (
          <li key={`${i.day}/${i.slot.id}`}><button type="button" onClick={() => onOpen(i)}>
            <span><b>{i.topic?.title ?? i.asset?.name ?? i.slot.name}</b><small>{fmtDate(i.day, 'weekday')}, {i.at} · <CauseLine cause={causeOf(i, at, postiz)} /></small>{es.filter(e => !e.over && !e.next).slice(0, 1).map(e => <small key={e.kind}><EffectLine e={e} bare={e.title === i.topic?.title} /></small>)}</span>
            <Result tone={STAND[at].tone} icon={null}>{STAND[at].label}</Result><Icon name="right" size={20} /></button></li>
        ))}
        {lost.gaps.map(({ item: i, at, about, n }) => (
          <li key={`${about.kind}:${about.title}`}><button type="button" onClick={() => onOpen(i)}>
            <span><small><EffectLine e={about} /></small></span>
            <Result tone={STAND[at].tone} icon={null}>{plural(n, 'post')} not chosen in time</Result><Icon name="right" size={20} /></button></li>
        ))}
      </ul>
      {lost.rest > 0 && <p className="mkt-hint">{lost.rest === 1 ? <>One more suggestion passed. Nothing hangs on it.</> : <>{lost.rest} more suggestions passed. Nothing hangs on them.</>}</p>}
    </section>
  )
}

/** In the post itself: why, what it means, and what to do now */
export function Lost({ i, at, ctx, now, team, admin, postiz, posting: goes }: { i: Item; at: Stand; ctx: Ctx; now: string } & Viewer) {
  const router = useRouter()
  const best = nextDay(i, ctx, now), es = effects(i, ctx, now), today = now.slice(0, 10)
  const [day, setDay] = useState(best?.day ?? ''), [time, setTime] = useState(best?.at ?? hm(i.slot.at))
  const [hand, setHand] = useState(false), [url, setUrl] = useState('')
  const [busy, setBusy] = useState(false), [error, setError] = useState('')
  // An admin had said yes to exactly this, and sees it here: saying yes to the new time is one tap
  const again = admin && i.row?.state === 'yes' && !i.changed && !!i.asset
  const over = es.length > 0 && es.every(e => e.over)

  async function decide(p: Record<string, unknown>) {
    setBusy(true); setError('')
    const { data, error: e } = await api().rpc('marketing_plan_missed', { p_day: i.day, p_slot: i.slot.id, p: { ...(i.topic ? topicFields(i.topic) : {}), asset_id: i.asset?.id ?? '', ...p } })
    let why = e?.message ?? ''
    if (!e && p.what === 'move' && again) {
      const yes = await api().rpc('marketing_plan_yes', { p_items: [{ day, slot: i.slot.id, asset_id: i.asset!.id, caption: i.asset!.caption ?? '', words: i.asset!.words ?? {} }] })
      why = yes.error?.message ?? (goes ? await posting({ action: 'plan', id: data as string }) ?? '' : '')
    }
    setBusy(false); setError(why)
    router.refresh()
  }

  return (
    <div className="pln-miss">
      <p><CauseLine cause={causeOf(i, at, postiz)} /></p>
      {es.map(e => <p key={e.kind}><EffectLine e={e} /></p>)}
      <p className="mkt-hint">{es.length ? <>No date moves because of it.</> : <>No program, event or step hangs on it.</>}</p>
      {team && at !== 'late' && <>
        {best && best.day !== today && <p className="mkt-hint">The next good day without a post is {fmtDate(best.day, 'weekday')}.</p>}
        {!best && <p className="mkt-hint">{over ? <>Moving it makes no sense any more.</> : <>There’s no free day for it before then. Choose a time yourself, or let it go.</>}</p>}
        {!over && <div className="pln-when">
          <label className="v4-field"><span>New day</span><input className="v4-input" type="date" min={today} disabled={busy} value={day} onChange={e => setDay(e.target.value)} /></label>
          <label className="v4-field"><span>What time</span><input className="v4-input" type="time" disabled={busy} value={time} onChange={e => setTime(e.target.value)} /></label>
          <Button icon="calendar" disabled={busy || !day || !time} onClick={() => void decide({ what: 'move', to_day: day, to_at: time })}>{busy ? 'Saving…' : again ? 'Move it and say yes' : 'Move it'}</Button>
        </div>}
        <div className="mkt-do">
          <Button variant="secondary" disabled={busy} onClick={() => setHand(!hand)}>It was posted by hand</Button>
          <Button variant={over ? 'secondary' : 'quiet'} disabled={busy} onClick={() => void decide({ what: 'let_go' })}>Let it go</Button>
        </div>
        {hand && <div className="pln-own"><input className="v4-input" type="url" aria-label="Link to the post" placeholder="Link to the post, if you have it" value={url} onChange={e => setUrl(e.target.value)} /><Button variant="secondary" disabled={busy || (!!url.trim() && !/^https?:\/\//.test(url.trim()))} onClick={() => void decide({ what: 'by_hand', url })}>Save</Button></div>}
      </>}
      {error && <p className="v4-error-box" role="alert">{error}</p>}
    </div>
  )
}

/** What was decided about it */
export function Decided({ i, team }: { i: Item; team: boolean }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false), [error, setError] = useState('')
  const m = i.missed!
  async function open() {
    setBusy(true)
    const { error: e } = await api().rpc('marketing_plan_missed', { p_day: i.day, p_slot: i.slot.id, p: { what: 'open' } })
    setBusy(false); setError(e?.message ?? '')
    router.refresh()
  }
  return (
    <div className="pln-miss">
      <p>{m.what === 'moved' ? (m.to ? <>It didn’t go out then. It’s now planned for <Link className="pln-link" href={`/marketing/plan?week=${m.to.day}`} prefetch={false}>{fmtDate(m.to.day, 'weekday')}, {hm(m.to.at ?? i.slot.at)}</Link>.</> : <>It didn’t go out then, and was moved.</>)
        : m.what === 'by_hand' ? <>Someone posted it by hand. {m.url && <a href={m.url} target="_blank" rel="noopener noreferrer">See it</a>}</> : <>It didn’t go out, and we let it go.</>}</p>
      {team && m.what !== 'moved' && <div className="mkt-do"><Button size="sm" variant="quiet" disabled={busy} onClick={() => void open()}>Decide again</Button></div>}
      {error && <p className="v4-error-box" role="alert">{error}</p>}
    </div>
  )
}
