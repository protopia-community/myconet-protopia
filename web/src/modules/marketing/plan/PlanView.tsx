'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button, Icon, PageHeader, Result as Badge } from '@/core/components/v4'
import { createClient } from '@/core/lib/supabase/client'
import { fmtDate, fmtDateRange, plural } from '@/core/lib/format'
import type { SupabaseClient } from '@supabase/supabase-js'
import { posting } from '../PostingPlan'
import { dueCheck } from '../postiz'
import { tileIcon, useSigned } from '../files'
import { reasons } from '../assets'
import PlanTabs from './PlanTabs'
import { LostList } from './Missed'
import PostingSwitch from './PostingSwitch'
import PostDialog from './PostDialog'
import SlotsDialog from './SlotsDialog'
import { fitsText } from './words'
import { dayProgram, goesTo, helps, isOpen, isReady, sumOf, fits, PLATFORM_NAMES, plus, STAND, stand, sums, yesTo, type Ctx, type Item, type lostOnes, type Result, type Stand, type Why } from './lib'
import '../marketing.css'
import { monthAt, purposeLabel, type Entry } from '../calendar/lib'
import './plan.css'

export const api = () => createClient() as unknown as SupabaseClient

export interface Viewer { team: boolean; admin: boolean; userId: string
  /** Our channels are connected */
  postiz: boolean
  /** …and the automated posting is on */
  posting: boolean }
export interface Person { id: string; name: string }

/** Why a post is about this, in words */
export function WhyLine({ why }: { why: Why }) {
  if (why.k === 'starts') return why.n === 0 ? <>It starts today</> : why.n === 1 ? <>It starts tomorrow</> : <>It starts in {why.n} days</>
  if (why.k === 'on') return <>It’s going on now</>
  if (why.k === 'today') return <>It’s on today</>
  if (why.k === 'soon') return why.n === 1 ? <>It’s on tomorrow</> : <>It’s on in {why.n} days</>
  if (why.k === 'weekly') return <>It happens that day</>
  if (why.k === 'step') return why.now ? <>Helps what we do now</> : <>Helps what comes next</>
  return null
}

/** What someone wrote beside a post, such as what it has to wait for: read before it goes */
const noted = (list: Item[]) => list.filter(i => i.row?.note).map(i => `${fmtDate(i.day, 'weekday')}, ${i.topic?.title ?? i.slot.name}: ${i.row!.note}`)

/** Likes and views, where the app tells */
export function Liked({ r }: { r: Pick<Result, 'views' | 'likes' | 'comments'> | undefined }) {
  if (!r || (r.views == null && r.likes == null && r.comments == null)) return null
  return <>{r.views != null && <span>{r.views === 1 ? <>Seen once</> : <>Seen {r.views} times</>}</span>}{r.likes != null && <span>{plural(r.likes, 'like')}</span>}{r.comments != null && r.comments > 0 && <span>{plural(r.comments, 'comment')}</span>}</>
}
/** All the places one post went to, together */
function together(ctx: Ctx, i: Item) {
  const rs = ctx.results.filter(r => i.posts.some(p => p.id === r.id)), sum = (k: 'views' | 'likes' | 'comments') => sumOf(rs.map(r => r[k]))
  return { views: sum('views'), likes: sum('likes'), comments: sum('comments') }
}

/** These don't count as posts to get ready */
const QUIET: Stand[] = ['skipped', 'before', 'moved', 'let_go', 'off', 'unmade']

/** One after the other: each is a file to hand over and a post per place */
async function send(ids: string[]): Promise<string> {
  const wrong = new Set<string>()
  for (const id of ids) { const e = await posting({ action: 'plan', id }); if (e) wrong.add(e) }
  return [...wrong].join(' ')
}

export default function PlanView({ monday, now, items, lost, ctx, people, openPost, meant, ...me }: { meant: Entry[]; openPost: string | null; lost: ReturnType<typeof lostOnes> | null; monday: string; now: string; items: Item[]; ctx: Ctx; people: Person[] } & Viewer) {
  const router = useRouter()
  const [open, setOpen] = useState<string | null>(openPost)
  const [slots, setSlots] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const today = now.slice(0, 10), sunday = plus(monday, 6)
  const keyOf = (i: Item) => `${i.day}/${i.slot.id}`
  const at = new Map(items.map(i => [keyOf(i), stand(i, now)]))
  const is = (i: Item) => at.get(keyOf(i))!
  // Who makes posts sees their own first; anyone can look at one person's or at all of them
  const makers = people.filter(p => ctx.slots.some(s => s.is_on && s.maker_id === p.id))
  const [only, setOnly] = useState(() => (!me.team && makers.some(p => p.id === me.userId) ? me.userId : ''))
  const shown = only ? items.filter(i => i.slot.maker_id === only) : items
  const counted = shown.filter(i => !QUIET.includes(is(i)) && !isOpen(is(i))), ready = counted.filter(i => isReady(is(i)))
  const asks = items.filter(i => is(i) === 'ask'), waiting = items.filter(i => is(i) === 'yes')
  const url = useSigned(items.flatMap(i => i.asset?.small_path ?? []))
  const chosen = [...items, ...(lost ? [...lost.loud, ...lost.gaps].map(x => x.item) : [])].find(i => keyOf(i) === open) ?? null

  // What became of what waits in Postiz: asked when someone looks, a few times an hour at most
  const due = me.postiz && dueCheck(ctx.posts, Date.now())
  useEffect(() => { if (due) void posting({ action: 'check' }).then(() => router.refresh()) }, [due, router])

  async function yes(list: Item[]) {
    setBusy(true); setError('')
    const { data, error: e } = await api().rpc('marketing_plan_yes', { p_items: list.map(yesTo) })
    let why = e ? e.message : ''
    if (!e && me.posting) why = await send(data as string[])
    setBusy(false); setError(why)
    router.refresh()
    return !why
  }
  async function run(act: () => Promise<string>) {
    setBusy(true); setError('')
    setError(await act())
    setBusy(false)
    router.refresh()
  }
  const hand = (list: Item[]) => run(() => send(list.map(i => i.row!.id)))
  const film = ctx.slots.find(s => s.id === 'film' && s.is_on)
  const week = (d: string) => `/marketing/plan?week=${d}`

  return (
    <div className="v4-page v4-page--wide mkt pln">
      <PageHeader title="Posting plan" subtitle="What goes out each day, in step with the calendar and the order of events. Nothing goes out without a yes."
        actions={me.team ? <Button size="sm" variant="secondary" icon="clock" onClick={() => setSlots(true)}>Times and places</Button> : undefined} />
      <PlanTabs at="plan" />

      <div className="pln-bar">
        <span className="pln-week">
          <Link href={week(plus(monday, -7))} prefetch={false} aria-label="The week before"><Icon name="left" size={20} /></Link>
          <b>{fmtDateRange(monday, sunday, { year: false })}</b>
          <Link href={week(plus(monday, 7))} prefetch={false} aria-label="The week after"><Icon name="right" size={20} /></Link>
          {(today < monday || today > sunday) && <Link className="pln-now" href="/marketing/plan" prefetch={false}>This week</Link>}
        </span>
        <span className="pln-count" role="status"><b>{ready.length} of {counted.length}</b> posts ready</span>
        {film && <a className="v4-btn v4-btn--secondary" href={`/api/marketing/videos?week=${monday}`} target="_blank" rel="noopener"><Icon name="file" size={16} /><span>{makers.find(p => p.id === film.maker_id) ? `${makers.find(p => p.id === film.maker_id)!.name}’s videos as PDF` : 'Videos as PDF'}</span></a>}
        {me.admin && asks.length > 0 && <Button icon="check" disabled={busy} onClick={() => { if (window.confirm(`Say yes to ${plural(asks.length, 'post')}, as they are here?${me.posting ? ' They go into the schedule at their times.' : ''}${noted(asks).map(n => `\n\n${n}`).join('')}`)) void yes(asks) }}>{busy ? 'Saving…' : `Say yes to ${plural(asks.length, 'post')}`}</Button>}
        {me.team && me.posting && waiting.length > 0 && <Button variant="secondary" icon="calendar" disabled={busy} onClick={() => { if (window.confirm([`Put ${plural(waiting.length, 'approved post')} in the schedule?`, ...noted(waiting)].join('\n\n'))) void hand(waiting) }}>{busy ? 'Sending to Postiz…' : `Put ${plural(waiting.length, 'approved post')} in the schedule`}</Button>}
      </div>
      {error && <p className="v4-error-box" role="alert">{error}</p>}
      {me.team && <PostingSwitch ctx={ctx} now={now} {...me} disabled={busy} onSend={ids => run(() => send(ids))} />}
      {makers.length > 0 && <div className="v4-chiprow pln-who" role="group" aria-label="Whose posts">{[{ id: '', name: '' }, ...makers].map(p => <button key={p.id} type="button" aria-pressed={only === p.id} className={`v4-chip${only === p.id ? ' v4-chip--on' : ''}`} onClick={() => setOnly(p.id)}>{p.id ? <>Only {p.name}’s</> : <>All posts</>}</button>)}</div>}
      {me.team && !only && lost && <LostList lost={lost} postiz={me.postiz} onOpen={i => setOpen(keyOf(i))} />}
      {me.team && !only && <Serves ctx={ctx} items={items} />}

      <ol className="pln-days">
        {Array.from({ length: 7 }, (_, n) => plus(monday, n)).map(day => {
          const on = dayProgram(ctx.program, day)
          if (only && !shown.some(i => i.day === day)) return null
          return (
            <li key={day} className={day === today ? 'is-today' : day < today ? 'is-past' : undefined}>
              <div className="pln-day"><h2>{fmtDate(day, 'weekday')}{day === today && <small>Today</small>}</h2>
                {on.map(o => <span key={o.id}><Icon name={o.kind === 'year' ? 'flag' : 'calendar'} size={16} />{o.at && <>{o.at} </>}{o.title}</span>)}
                {meant.filter(e => e.day === day).map(e => <Link key={e.id} href={`/marketing/calendar?month=${monthAt(day)}`} prefetch={false}><Icon name="info" size={16} /><span>Content calendar: {purposeLabel(e.purpose)}{e.topic ? <>, <span translate="no">{e.topic}</span></> : <>, open</>}</span></Link>)}</div>
              {items.some(i => i.day === day) && items.every(i => i.day !== day || is(i) === 'before') && <p className="mkt-hint">The plan hadn’t started yet.</p>}
              <ul>{shown.filter(i => i.day === day && is(i) !== 'before').map(i => (
                <li key={i.slot.id}><PostTile i={i} at={is(i)} src={url(i.asset?.small_path ?? null)} maker={people.find(p => p.id === i.slot.maker_id)?.name ?? null} why={fitsText(fits(i, ctx.program))} liked={me.team && i.posts.length > 0 ? together(ctx, i) : null} onOpen={() => setOpen(keyOf(i))} /></li>
              ))}</ul>
            </li>
          )
        })}
      </ol>
      {only && !shown.length && <p className="v4-card pln-none">Nothing of theirs this week.</p>}

      {me.team && !only && <Came ctx={ctx} />}
      {chosen && <PostDialog key={open} item={chosen} at={stand(chosen, now)} ctx={ctx} people={people} now={now} {...me} saving={busy} failed={error} onYes={() => yes([chosen])} onHand={() => hand([chosen])} onClose={() => { setOpen(null); setError('') }} />}
      {slots && <SlotsDialog slots={ctx.slots} people={people} onClose={() => setSlots(false)} />}
    </div>
  )
}

function PostTile({ i, at, src, maker, why, liked, onOpen }: { liked: Pick<Result, 'views' | 'likes' | 'comments'> | null; i: Item; at: Stand; src: string | null; maker: string | null; why: string; onOpen: () => void }) {
  const skipped = at === 'skipped'
  return (
    <button type="button" className={`v4-card pln-post${skipped ? ' is-off' : ''}`} onClick={onOpen}>
      <span className="pln-post__top"><b>{i.at}</b><span>{i.slot.name}{maker && <>, {maker}</>}</span></span>
      {!skipped && <span className="pln-post__body">
        <span className="pln-pic">{src ? <img src={src} alt="" loading="lazy" /> : <Icon name={i.asset ? tileIcon(i.asset.path) : i.slot.id === 'film' ? 'eye' : 'image'} size={24} />}</span>
        <span className="pln-what">
          <b>{i.topic?.title ?? i.asset?.name ?? (i.slot.id === 'people' ? 'A moment from the day' : 'Nothing chosen yet')}</b>
          {i.suggested && i.topic && <small>{i.slot.id === 'auto' || !i.topic.from ? <WhyLine why={i.topic.why} /> : <>To capture at {i.topic.from}</>}</small>}
          {i.idea?.what && !i.asset && <small>{i.idea.what}</small>}
          {i.asset?.caption && <small className="pln-words" translate="no">{i.asset.caption}</small>}
          {i.row?.note && at !== 'posted' && <small className="pln-step pln-tip"><Icon name="info" size={16} />{i.row.note}</small>}
          {liked && <small className="pln-liked"><Liked r={liked} /></small>}
          <small className="pln-step"><Icon name="flag" size={16} /><span>{why}</span></small>
        </span>
      </span>}
      <span className="pln-post__foot"><Badge tone={STAND[at].tone} icon={null}>{STAND[at].label}</Badge><small>{goesTo(i).map(p => PLATFORM_NAMES[p]).join(', ')}</small></span>
    </button>
  )
}

/** The steps of the order of events we are on, and which posts help each: what is suggested follows them */
function Serves({ ctx, items }: { ctx: Ctx; items: Item[] }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const live = ctx.program.steps.filter(s => s.state === 'now' || s.state === 'next' || s.state === 'running')
  if (!live.length) return null
  async function set(id: string, reason: string) {
    setBusy(true)
    const { data, error: e } = await api().from('brain_steps').update({ post_reason: reason || null }).eq('id', id).select('id')
    setBusy(false); setError(e?.message ?? (data?.length ? '' : 'That can’t be changed.'))
    router.refresh()
  }
  return (
    <details className="v4-card pln-serves">
      <summary><b>What the posts help with</b><span>{live.filter(s => s.post_reason).map(s => s.title).join(' · ') || 'Choose which posts help each step of the order of events'}</span></summary>
      <ul>{live.map(s => {
        const n = items.filter(i => helps(i, ctx.program.steps)?.id === s.id).length
        return (
          <li key={s.id}>
            <span><b>{s.title}</b><small>{s.state === 'next' ? 'Next' : 'Now'}{s.post_reason && <> · {plural(n, 'post')} this week</>}</small></span>
            <select className="v4-input" aria-label={`Posts that help: ${s.title}`} disabled={busy} value={s.post_reason ?? ''} onChange={e => void set(s.id, e.target.value)}>
              <option value="">No posts</option>{reasons([...ctx.assets, { reason: s.post_reason }], true).map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </li>
        )
      })}</ul>
      {error && <p className="v4-error-box" role="alert">{error}</p>}
      <p className="mkt-hint">When a step is done in the <Link href="/order">order of events</Link>, the suggestions move on to the next one.</p>
    </details>
  )
}

function Came({ ctx }: { ctx: Ctx }) {
  const rs = ctx.results, by = sums(rs, 'reason'), kinds = sums(rs, 'slot')
  return (
    <section className="pln-came" aria-labelledby="pln-came">
      <h2 id="pln-came">What came of it</h2>
      {!rs.length ? <p className="v4-card pln-none">Nothing has gone out from here yet. Once posts do, you see here how often each link was opened and who got in touch, and posts people act on are suggested more.</p> : (
        <div className="v4-card pln-sums">
          <div className="pln-sums__top"><span>Last 120 days</span><span>Posts</span><span>Views</span><span>Likes</span><span>Opened</span><span>Contacts</span></div>
          {[...by, ...kinds.map(k => ({ ...k, key: ctx.slots.find(s => s.id === k.key)?.name ?? k.key }))].map(r => <div key={r.key}><span>{r.key}</span><b>{r.posts}</b><span>{r.views ?? '–'}</span><span>{r.likes ?? '–'}</span><span>{r.opened}</span><span>{r.contacts}</span></div>)}
          <p className="mkt-hint">Opened and contacts came by a post’s own link. Views and likes come from Postiz a few times a day; – means the app doesn’t tell. What people open counts in what’s suggested, likes don’t.</p>
        </div>
      )}
    </section>
  )
}
