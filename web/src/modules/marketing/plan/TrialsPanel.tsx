'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ModalShell } from '@/core/components/ModalShell'
import { Button, Icon, Result } from '@/core/components/v4'
import { fmtDate } from '@/core/lib/format'
import { kindOf } from '../assets'
import { posting } from '../PostingPlan'
import { UNSURE } from '../postiz'
import { tileIcon } from '../files'
import { api, Liked } from './PlanView'
import { freeDays, hm, library, plus, takes, type Ctx } from './lib'
import { best, LETTERS, toSend, trialStand, versions, type Trial, type TrialStand, type Version } from './trials'

const SAYS: Record<TrialStand, { label: string; tone: 'neutral' | 'good' | 'attention' | 'bad' }> = {
  words: { label: 'Needs words', tone: 'attention' }, people: { label: 'Ask who’s in it', tone: 'attention' }, ask: { label: 'Needs a yes', tone: 'attention' }, yes: { label: 'Approved', tone: 'good' },
  late: { label: 'Needs a new day', tone: 'attention' }, out: { label: 'Being tried', tone: 'good' }, compare: { label: 'Choose the best', tone: 'attention' }, picked: { label: 'Chosen', tone: 'neutral' }, stopped: { label: 'Stopped', tone: 'neutral' },
}
type Url = (path: string | null) => string | null
type Me = { ctx: Ctx; now: string; team: boolean; admin: boolean; /** Posting is on and connected */ goes: boolean; url: Url }

/** A few versions of one video on Instagram, and the best one becomes the post */
export default function Trials(me: Me & { onOpen: (asset: string) => void }) {
  const [making, setMaking] = useState<Trial | true | null>(null)
  const { ctx, team } = me
  if (!ctx.trials || (!team && !ctx.trials.length)) return null
  const live = ctx.trials.filter(t => t.state === 'open' || t.state === 'yes'), done = ctx.trials.filter(t => !live.includes(t))
  return (
    <section className="pln-trials" aria-label="Versions on trial">
      <h2 className="pln-lib__h">Versions on trial</h2>
      {live.map(t => <One key={t.id} t={t} {...me} onEdit={() => setMaking(t)} />)}
      {team && !live.length && <p className="mkt-hint">Made a video in two to six versions? Instagram shows them to people who don’t follow us yet, one a day. After three days you see which one works.</p>}
      {team && <div className="mkt-do"><Button variant="secondary" icon="plus" onClick={() => setMaking(true)}>Try versions of a video</Button></div>}
      {done.length > 0 && <details className="pln-lib__out"><summary>Earlier trials ({done.length})</summary>{done.map(t => <One key={t.id} t={t} {...me} onEdit={() => setMaking(t)} />)}</details>}
      {making && <Make t={making === true ? null : making} {...me} onClose={() => setMaking(null)} />}
    </section>
  )
}

function One({ t, ctx, now, team, admin, goes, url, onOpen, onEdit }: Me & { t: Trial; onOpen: (asset: string) => void; onEdit: () => void }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [pick, setPick] = useState<Version | null>(null)
  const vs = versions(t, ctx.assets, ctx.posts), at = trialStand(t, vs, now), top = best(vs), send = toSend(t, vs, now)
  const waits = vs.flatMap(v => (v.post && ['scheduled', 'held'].includes(v.post.state) ? [v.post] : [])), started = vs.some(v => v.post && v.post.state !== 'error')

  async function act(f: () => Promise<string | null>) {
    setBusy(true); setError('')
    const no = await f().catch(() => 'The connection dropped. Look again before you try once more.')
    setBusy(false); setError(no ?? '')
    router.refresh()
  }
  const rpc = async (name: string, p: Record<string, unknown>) => (await api().rpc(name, p)).error?.message ?? null
  const yes = () => act(async () => await rpc('marketing_trial_yes', { p_id: t.id, p_items: vs.map(v => ({ id: v.id, caption: v.asset?.caption ?? '', words: v.asset?.words ?? {} })) }) ?? (goes ? posting({ action: 'trial', id: t.id }) : null))
  const stop = () => {
    if (!window.confirm(started ? 'Stop this trial? What hasn’t gone out yet is taken off the schedule.' : 'Remove this trial? The videos stay in the library.')) return
    void act(async () => {
      for (const p of waits) { const no = await posting({ action: 'cancel', id: p.id }); if (no) return no }
      return rpc('marketing_trial_drop', { p_id: t.id })
    })
  }
  return (
    <div className="v4-card pln-trial">
      <p className="pln-trial__top"><b>{t.name}</b><Result tone={SAYS[at].tone} icon={null}>{SAYS[at].label}</Result></p>
      <ol>{vs.map(v => { const s = url(v.asset?.small_path ?? null), live = ctx.results.find(r => r.id === v.post?.id); return (
        <li key={v.id} className={t.picked === v.id || (at === 'compare' && top?.version.id === v.id) ? 'is-best' : undefined}>
          <button type="button" className="mkt-tile" disabled={!v.asset} onClick={() => onOpen(v.id)}>
            <span className="mkt-pic">{s ? <img src={s} alt="" loading="lazy" /> : <Icon name={tileIcon(v.asset?.path ?? '')} size={24} />}<i>{v.letter}</i></span>
            <b>{v.asset?.name ?? 'Removed'}</b>
          </button>
          <small>{v.post?.state === 'error' ? (v.post.error === UNSURE ? <>Not sure it went</> : <>Didn’t go</>) : v.post?.state === 'published' ? (v.first ? <Liked r={{ ...v.first, comments: null }} /> : <>Out since {fmtDate(v.day, 'day')} <Liked r={live} /></>) : fmtDate(v.day, 'weekday')}</small>
          {v.post?.state === 'error' && v.post.error && <small>{v.post.error}</small>}
          {team && v.asset && (at === 'compare' || at === 'stopped') && v.post?.state === 'published' && <Button size="sm" variant={top?.version.id === v.id ? 'primary' : 'secondary'} disabled={busy} onClick={() => setPick(v)}>Use this one</Button>}
        </li>) })}</ol>
      <p className="mkt-hint">{at === 'compare' ? (top ? (top.close ? <>{top.version.letter} was seen most in its first three days, but it’s close. Go with the one you like.</> : <>{top.version.letter} was seen most in its first three days.</>) : <>Instagram doesn’t tell how often they were seen. Choose the one you like.</>)
        : at === 'out' ? <>Each is compared three days after it went out.</> : at === 'late' ? <>Its first day passed before it could go out.</> : at === 'yes' && !goes ? <>They go out once automated posting is on.</>
        : at === 'picked' ? <>{vs.find(v => v.id === t.picked)?.letter ?? 'One'} became the post.</> : at === 'stopped' ? null : <>One a day at {hm(t.at)}, on Instagram, only to people who don’t follow us.</>}</p>
      {team && at !== 'picked' && <div className="mkt-do">
        {admin && at === 'ask' && <Button icon="check" disabled={busy} onClick={() => void yes()}>{busy ? 'Saving…' : <>Say yes to all {vs.length}</>}</Button>}
        {goes && send.length > 0 && <Button icon="calendar" disabled={busy} onClick={() => void act(() => posting({ action: 'trial', id: t.id }))}>{busy ? 'Sending to Postiz…' : 'Put it in the schedule'}</Button>}
        {!started && at !== 'stopped' && <Button variant="secondary" disabled={busy} onClick={onEdit}>Change it</Button>}
        {at !== 'stopped' && at !== 'compare' && <Button variant="quiet" disabled={busy} onClick={stop}>{started ? <>Stop the trial</> : <>Remove it</>}</Button>}
      </div>}
      {error && <p className="v4-error-box" role="alert">{error}</p>}
      {pick && <Pick t={t} v={pick} ctx={ctx} now={now} onClose={() => setPick(null)} />}
    </div>
  )
}

/** The best one becomes a post of the plan, for every channel, on a free day */
function Pick({ t, v, ctx, now, onClose }: { t: Trial; v: Version; ctx: Ctx; now: string; onClose: () => void }) {
  const router = useRouter()
  const slots = ctx.slots.filter(s => s.is_on && v.asset && s.platforms.some(p => takes(p, v.asset!) === null)).sort((a, b) => Number(b.id === 'film') - Number(a.id === 'film') || a.sort - b.sort)
  const slot = slots[0], free = slot ? freeDays(ctx, slot, now).slice(0, 7) : []
  const [day, setDay] = useState(free[0] ?? '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function save() {
    setBusy(true); setError('')
    const { error: e } = await api().rpc('marketing_trial_pick', { p_id: t.id, p_asset: v.id, p_day: day, p_slot: slot!.id })
    setBusy(false)
    if (e) { setError(e.message); return }
    router.refresh(); onClose()
  }
  return (
    <ModalShell title={<>Use version {v.letter}</>} onClose={onClose} maxWidth={520}>
      {slot && free.length ? <>
        <p className="mkt-hint">It goes in the plan as “{slot.name}”, for every channel, and needs a yes there. The other versions stay in the library.</p>
        <div className="v4-chiprow pln-who" role="group" aria-label="Free days">{free.map(d => <button key={d} type="button" aria-pressed={day === d} disabled={busy} className={`v4-chip${day === d ? ' v4-chip--on' : ''}`} onClick={() => setDay(d)}>{fmtDate(d, 'weekday')}</button>)}</div>
        <div className="mkt-do"><Button icon="calendar" disabled={busy || !day} onClick={() => void save()}>{busy ? 'Saving…' : 'Plan it'}</Button></div>
      </> : <p className="mkt-hint">There’s no free day in the next four weeks.</p>}
      {error && <p className="v4-error-box" role="alert">{error}</p>}
    </ModalShell>
  )
}

function Make({ t, ctx, now, url, onClose }: Me & { t: Trial | null; onClose: () => void }) {
  const router = useRouter()
  const all = library(ctx, now), list = [...new Set([...(t ? ctx.assets.filter(a => t.assets.includes(a.id)) : []), ...all.ready.map(f => f.asset)])].filter(a => kindOf(a.path) === 'video' && takes('instagram', { ...a, caption: null, words: undefined }) === null)
  const today = now.slice(0, 10)
  const [name, setName] = useState(t?.name ?? '')
  const [ids, setIds] = useState<string[]>(t?.assets ?? [])
  const [day, setDay] = useState(t && t.day > today ? t.day : plus(today, 1))
  const [at, setAt] = useState(hm(t?.at ?? '15:00'))
  const [people, setPeople] = useState(t?.people_ok ?? false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const asks = ids.some(id => !ctx.assets.find(a => a.id === id)?.nobody)
  async function save() {
    setBusy(true); setError('')
    const { error: e } = await api().rpc('marketing_trial_set', { p_id: t?.id ?? null, p_name: name, p_assets: ids, p_day: day, p_at: at, p_people_ok: asks && people })
    setBusy(false)
    if (e) { setError(e.message); return }
    router.refresh(); onClose()
  }
  return (
    <ModalShell title="Try versions of a video" onClose={onClose} maxWidth={640}>
      <form className="v4-form v4-modal" onSubmit={e => { e.preventDefault(); void save() }}>
        <label className="v4-field"><span>What it’s about</span><input className="v4-input" required maxLength={80} value={name} onChange={e => setName(e.target.value)} /></label>
        <div className="v4-field"><span>The versions <small>two to six, in the order they go out</small></span>
          {list.length > 1 ? <ul className="mkt-grid pln-versions">{list.map(a => { const s = url(a.small_path), n = ids.indexOf(a.id); return (
            <li key={a.id}><button type="button" className={`mkt-tile${n >= 0 ? ' is-on' : ''}`} aria-pressed={n >= 0} disabled={busy || (n < 0 && ids.length >= LETTERS.length)} onClick={() => setIds(n >= 0 ? ids.filter(x => x !== a.id) : [...ids, a.id])}>
              <span className="mkt-pic">{s ? <img src={s} alt="" loading="lazy" /> : <Icon name={tileIcon(a.path)} size={24} />}{n >= 0 && <i>{LETTERS[n]}</i>}</span><b>{a.name}</b></button></li>) })}</ul>
            : <p className="mkt-hint">Add the versions to the library first. Two videos or more.</p>}</div>
        <div className="pln-when">
          <label className="v4-field"><span>First day</span><input className="v4-input" type="date" required min={today} value={day} onChange={e => setDay(e.target.value)} /></label>
          <label className="v4-field"><span>What time</span><input className="v4-input" type="time" required value={at} onChange={e => setAt(e.target.value)} /></label>
        </div>
        {ids.length > 1 && day && <p className="mkt-hint">One a day, the last on {fmtDate(plus(day, ids.length - 1), 'weekday')}. To compare fairly, change one thing per version, like the first seconds.</p>}
        {ids.length > 0 && asks && <label className="mkt-check"><input type="checkbox" disabled={busy} checked={people} onChange={e => setPeople(e.target.checked)} /><span>Everyone who can be recognised said yes</span></label>}
        {error && <p className="v4-error-box" role="alert">{error}</p>}
        <div className="v4-modal__foot"><Button type="submit" disabled={busy || ids.length < 2 || !name.trim()}>{busy ? 'Saving…' : 'Save'}</Button></div>
      </form>
    </ModalShell>
  )
}
