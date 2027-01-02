/**
 * The posting plan (/marketing/plan; Roux, 1 Jan 2027): which post goes out when, in step with the calendar, the year and
 * the order of events. Pure functions: days are "YYYY-MM-DD" and hours "HH:MM" on the community's own clock.
 * Tables: marketing_slots, marketing_plan (instance/migrations/20270519900000). What nobody chose yet is worked out here
 * each time the page opens, so it follows the program by itself.
 */
import { endingOf, type Asset, type Folder } from '../assets.ts'
import { whyNot, type Post } from '../postiz.ts'
import type { Trial } from './trials.ts'

export type SlotId = 'auto' | 'film' | 'people'
export type TopicKind = 'event' | 'session' | 'year' | 'step' | 'own'
export interface Slot { id: SlotId; sort: number; name: string; at: string; platforms: string[]; maker_id: string | null; is_on: boolean
  /** How many a week; empty: every day */
  per_week?: number | null }
export interface PlanRow {
  id: string; day: string; slot: SlotId; at: string | null; platforms: string[] | null
  topic_kind: TopicKind | null; topic_id: string | null; topic: string | null; topic_mark: string | null
  asset_id: string | null; note: string | null; people_ok: boolean; state: 'open' | 'yes' | 'skipped'; yes_at: string | null
  /** How it fits the bigger picture, in someone's own words */
  why?: string | null
}
/** A film to make next, with its brief (marketing_ideas, instance migration 20270531900000) */
export interface Idea { id: string; slot: SlotId; title: string; what: string | null; shots: string[]; why: string | null; needs: string | null; ask_by: string | null; make: string | null; day: string | null; state: 'next' | 'waiting'; reason: string | null; sort: number
  /** Words written ahead for it */
  caption?: string | null }
export const PLATFORM_NAMES: Record<string, string> = { instagram: 'Instagram', facebook: 'Facebook', tiktok: 'TikTok', youtube: 'YouTube', linkedin: 'LinkedIn', threads: 'Threads' }
/** Postiz has two kinds of Instagram and LinkedIn; here each is one place */
export const placeOf = (platform: string) => platform.split('-')[0]

// ── What is going on ─────────────────────────────────────────────────────────

/** An event of the calendar anyone may see, on the community's clock */
export interface PlanEvent { id: string; title: string; day: string; at: string | null; to: string | null }
export interface PlanSession { id: string; name: string; kind: string; days: number[]; starts_at: string; ends_at: string | null; starts_on: string | null; ends_on: string | null; every_weeks: number; calendar_names: string[] }
/** A program of our own with its dates, or one that has the whole place */
export interface PlanYear { id: string; title: string; status: string; starts_on: string; ends_on: string; ours: boolean; whole: boolean }
export interface PlanStep { id: string; title: string; state: string; post_reason: string | null }
export interface Program { events: PlanEvent[]; sessions: PlanSession[]; years: PlanYear[]; steps: PlanStep[]
  /** Days a calendar event keeps for itself ("No other guests on these days"): the first, and the first one free again */
  shut?: { from: string; to: string }[]
  /** Who isn't on the team can't read the year: a program missing from it says nothing then */
  noYears?: boolean }

export interface Topic {
  kind: TopicKind; id: string; title: string
  /** Its days and times now: kept with what was planned, to see when they change */
  mark: string
  /** Why this, on this day */
  why: Why
  /** The hour it can be filmed or seen */
  from?: string
}
export type Why = { k: 'starts'; n: number } | { k: 'on' } | { k: 'today' } | { k: 'soon'; n: number } | { k: 'weekly' } | { k: 'step'; now: boolean } | { k: 'chosen' }

const DAY = 86_400_000
const ms = (d: string) => Date.parse(`${d}T00:00:00Z`)
export const plus = (d: string, n: number) => new Date(ms(d) + n * DAY).toISOString().slice(0, 10)
export const between = (a: string, b: string) => Math.round((ms(b) - ms(a)) / DAY)
/** 1 Monday … 7 Sunday */
export const weekday = (d: string) => ((new Date(ms(d)).getUTCDay() + 6) % 7) + 1
export const mondayOf = (d: string) => plus(d, 1 - weekday(d))
export const weekOf = (monday: string) => Array.from({ length: 7 }, (_, i) => plus(monday, i))
export const hm = (t: string) => t.slice(0, 5)

const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()

export const markOf = {
  event: (e: PlanEvent) => `${e.day}|${e.at ?? ''}|${e.to ?? ''}`,
  session: (s: PlanSession) => `${[...s.days].sort((a, b) => a - b).join(',')}|${hm(s.starts_at)}|${s.ends_at ? hm(s.ends_at) : ''}`,
  year: (y: PlanYear) => `${y.starts_on}|${y.ends_on}`,
}

/** The whole place is someone else's that day: nobody is asked to come by */
export const closed = (p: Program, day: string) => p.years.some(y => y.whole && y.starts_on <= day && y.ends_on >= day) || !!p.shut?.some(s => s.from <= day && s.to > day)
/** Ours to sit in, not to tell everyone about */
const INSIDE = /\bmeetings?\b|\bsync\b|circle leads?\b/i
/** A session of two weeks or more can't be told apart from here, so it is never promised for a day */
const runs = (s: PlanSession, day: string) => s.every_weeks === 1 && s.days.includes(weekday(day)) && (!s.starts_on || s.starts_on <= day) && (!s.ends_on || s.ends_on >= day)

/** Our own programs the day is part of or looks forward to, and the events that aren't every week's: shown over each day */
export function dayProgram(p: Program, day: string): { id: string; title: string; at: string | null; kind: 'event' | 'year' }[] {
  const years = p.years.filter(y => y.starts_on === day || y.ends_on === day || (y.whole && y.starts_on <= day && y.ends_on >= day))
  // A program is often on the calendar too
  const named = new Set(years.map(y => plain(y.title)))
  return [
    ...years.map(y => ({ id: y.id, title: y.title, at: null, kind: 'year' as const })),
    ...special(p).filter(e => e.day === day && !named.has(plain(e.title))).map(e => ({ id: e.id, title: e.title, at: e.at, kind: 'event' as const })),
  ]
}

/** What's on the calendar and isn't part of every week: not one of the standing sessions, and not there on three days or more */
export function special(p: Program): PlanEvent[] {
  const known = new Set(p.sessions.flatMap(s => [s.name, ...s.calendar_names]).map(plain))
  const days = new Map<string, Set<string>>()
  for (const e of p.events) days.set(plain(e.title), (days.get(plain(e.title)) ?? new Set()).add(e.day))
  return p.events.filter(e => !known.has(plain(e.title)) && days.get(plain(e.title))!.size < 3)
}

// ── What could be posted ─────────────────────────────────────────────────────

/** Days before a program starts that are worth a post of their own */
const MILESTONES = [30, 21, 14, 7, 3, 1, 0]

/** Everything that day could be about, the most pressing first */
export function topics(p: Program, day: string): (Topic & { score: number; reason?: string })[] {
  const out: (Topic & { score: number; reason?: string })[] = []
  const shut = closed(p, day)
  // Someone else's retreat is often on the calendar too, and stays unnamed there as well
  const theirs = new Set(p.years.filter(y => !y.ours).map(y => plain(y.title)))
  for (const y of p.years) {
    if (!y.ours) continue
    const n = between(day, y.starts_on)
    if (n >= 0 && n <= 60) out.push({ kind: 'year', id: y.id, title: y.title, mark: markOf.year(y), why: { k: 'starts', n }, score: MILESTONES.includes(n) ? 90 : 42 + Math.round((60 - n) / 4) })
    else if (n < 0 && y.ends_on >= day) out.push({ kind: 'year', id: y.id, title: y.title, mark: markOf.year(y), why: { k: 'on' }, score: 45 })
  }
  if (!shut) {
    for (const e of special(p)) {
      const n = between(day, e.day)
      if (n < 0 || n > 3 || INSIDE.test(e.title) || theirs.has(plain(e.title)) || closed(p, e.day)) continue
      out.push({ kind: 'event', id: e.id, title: e.title, mark: markOf.event(e), why: n ? { k: 'soon', n } : { k: 'today' }, score: [70, 78, 80, 60][n], ...(n === 0 && e.at ? { from: e.at } : {}) })
    }
    for (const s of p.sessions) if (s.kind !== 'food' && !INSIDE.test(s.name) && runs(s, day)) {
      // What happens once or twice a week says more about a day than what is there every day
      out.push({ kind: 'session', id: s.id, title: s.name, mark: markOf.session(s), why: { k: 'weekly' }, score: 36 - s.days.length * 2, from: hm(s.starts_at) })
    }
  }
  for (const s of p.steps) if (s.post_reason && (s.state === 'now' || s.state === 'next' || s.state === 'running')) {
    out.push({ kind: 'step', id: s.id, title: s.post_reason, reason: s.post_reason, mark: '', why: { k: 'step', now: s.state !== 'next' }, score: s.state === 'next' ? 28 : 40 })
  }
  return out.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title))
}

/** Small words say nothing about what a file shows */
const words = (s: string) => plain(s).split(' ').filter(w => w.length > 3 && !['with', 'from', 'week', 'this', 'that', 'protopia', 'session', 'hour', 'open', 'workshop'].includes(w))
/** "building" and "build" are the same thing; "work" and "workshop" aren't */
const same = (a: string, b: string) => a === b || (Math.min(a.length, b.length) >= 5 && a.slice(0, 5) === b.slice(0, 5))

/** How well a file fits what the post is about: 0 not at all */
export function fit(a: Asset, t: { title: string; reason?: string }, folders: Folder[]): number {
  if (t.reason) return a.reason?.toLowerCase() === t.reason.toLowerCase() ? 1 : 0
  const f = folders.find(x => x.id === a.folder_id), up = f?.parent_id ? folders.find(x => x.id === f.parent_id) : null
  const near = words(`${a.name} ${f?.name ?? ''} ${up?.name ?? ''}`), far = words(a.caption ?? '')
  // "Co-work" and "Town hall" are often written as one word in a file's name
  const one = plain(t.title).split(' ').length === 2 ? plain(t.title).replace(' ', '') : ''
  const mine = [...new Set([...words(t.title), ...(one.length > 5 ? [one] : [])])]
  const joined = plain(a.name).replace(/ /g, '')
  return mine.reduce((n, w) => n + (near.some(x => same(x, w)) || (w.length > 5 && joined.includes(w)) ? 2 : far.some(x => same(x, w)) ? 1 : 0), 0)
}

export const canPost = (a: Asset) => ['jpg', 'png', 'webp', 'mp4'].includes(endingOf(a.path)) && (!a.uses.length || a.uses.includes('post') || a.uses.includes('reel'))

/** Results per reason against all posts, as points: posts people act on come sooner. Nothing under three posts */
export function learned(results: Result[]): Map<string, number> {
  const counted = results.filter(r => r.reason)
  const all = mean(counted), out = new Map<string, number>()
  if (!all) return out
  for (const reason of new Set(counted.map(r => r.reason!.toLowerCase()))) {
    const mine = counted.filter(r => r.reason!.toLowerCase() === reason)
    if (mine.length >= 3) out.set(reason, Math.max(-12, Math.min(12, Math.round((mean(mine) / all - 1) * 12))))
  }
  return out
}
/** Someone who wrote or booked counts for more than someone who looked */
const worth = (r: Pick<Result, 'opened' | 'visits' | 'contacts'>) => r.opened + r.contacts * 10
const mean = (rs: Result[]) => (rs.length ? rs.reduce((n, r) => n + worth(r), 0) / rs.length : 0)

export interface Item {
  day: string; slot: Slot; at: string; platforms: string[]
  row: PlanRow | null
  topic: Topic | null
  asset: Asset | null
  /** Nobody chose this: it's worked out from the program, and changes with it */
  suggested: boolean
  posts: Post[]
  /** What it is about was moved, called off or is over since it was planned */
  changed: 'moved' | 'gone' | null
  /** What was decided about it after it didn't go out */
  missed?: Missed | null
  /** The film someone planned for it, with its brief */
  idea?: Idea | null
  /** Automated posting was off when its time came: nothing was meant to go out */
  off?: boolean
}
/** marketing_missed (instance migration 20270529900000), with where a moved one is now */
export interface Missed { plan_id: string; what: 'moved' | 'by_hand' | 'let_go'; url: string | null; to: { day: string; at: string | null } | null }
/** The plan went live during 1 January 2027: what it would have suggested before that was never missed */
export const PLAN_SINCE = '2027-01-02'

/** marketing_posting (instance migration 20270530900000) */
export interface Turned { at: string; is_on: boolean }
/** Was the automated posting on at that hour? */
export const wasOn = (turned: Turned[] | undefined, at: string) => !turned || !!turned.filter(t => t.at <= at).at(-1)?.is_on

export interface Ctx { slots: Slot[]; rows: PlanRow[]; assets: Asset[]; folders: Folder[]; posts: (Post & { plan_id: string | null; trial_id?: string | null })[]; program: Program; results: Result[]; missed?: Missed[]
  /** When the automated posting was turned on and off, on the community's clock, oldest first. Empty: always off. Left out: on */
  posting?: Turned[]
  ideas?: Idea[]
  /** Left out before its database file is run */
  trials?: Trial[]
  /** The community's day and hour, "2027-01-04T08:00": what passed without going out is free to be suggested again */
  now?: string }

/** What a planned post is about, as it is now, and whether that changed */
function topicOf(r: PlanRow, p: Program): { topic: Topic | null; changed: Item['changed'] } {
  if (!r.topic) return { topic: null, changed: null }
  const topic: Topic = { kind: r.topic_kind ?? 'own', id: r.topic_id ?? '', title: r.topic, mark: r.topic_mark ?? '', why: { k: 'chosen' } }
  if (!r.topic_id || r.topic_kind === 'own' || r.topic_kind === 'step' || !r.topic_kind) return { topic, changed: null }
  const now = r.topic_kind === 'event' ? p.events.find(e => e.id === r.topic_id) : r.topic_kind === 'session' ? p.sessions.find(s => s.id === r.topic_id) : p.years.find(y => y.id === r.topic_id)
  if (!now) return { topic, changed: r.topic_kind === 'year' && p.noYears ? null : 'gone' }
  const mark = r.topic_kind === 'event' ? markOf.event(now as PlanEvent) : r.topic_kind === 'session' ? markOf.session(now as PlanSession) : markOf.year(now as PlanYear)
  const from = r.topic_kind === 'event' ? (now as PlanEvent).at ?? undefined : r.topic_kind === 'session' ? hm((now as PlanSession).starts_at) : undefined
  // A session planned for a day it no longer runs on is as gone as one that was removed
  const over = r.topic_kind === 'session' && (now as PlanSession).ends_on !== null && (now as PlanSession).ends_on! < r.day
  return { topic: { ...topic, ...(from ? { from } : {}) }, changed: over ? 'gone' : r.topic_mark && r.topic_mark !== mark ? 'moved' : null }
}

/**
 * The plan for these days: what was chosen, and a suggestion for the rest. The post from our assets gets what is most
 * pressing that day and a file that fits. The third takes a finished one from the library nobody has to be asked about. The film,
 * and the third when there is none, get something that happens that day to film or tell about.
 * Nothing comes back within a week, and no file twice.
 */
export function plan(days: string[], c: Ctx): Item[] {
  const slots = c.slots.filter(s => s.is_on).sort((a, b) => a.sort - b.sort)
  // What goes out around these days counts too, so the next week doesn't repeat this one
  const told: { day: string; key: string; made: boolean; lost: boolean }[] = [], used = new Map<string, string>(), lostFiles = new Map<string, string>()
  const key = (t: Pick<Topic, 'kind' | 'id' | 'title'>) => `${t.kind}:${t.id || plain(t.title)}`
  const lost = new Set(c.rows.filter(r => isLost(r, c)).map(r => r.id))
  const over = (day: string, at: string) => !!c.now && `${day}T${at}` < c.now
  for (const r of c.rows) if (r.state !== 'skipped') {
    if (r.topic) told.push({ lost: lost.has(r.id), day: r.day, made: r.slot !== 'auto', key: key({ kind: r.topic_kind ?? 'own', id: r.topic_id ?? '', title: r.topic }) })
    if (r.asset_id) (lost.has(r.id) ? lostFiles : used).set(r.asset_id, r.day)
  }
  for (const p of c.posts) if (p.state !== 'cancelled' && p.state !== 'error') used.set(p.asset_id, p.post_at.slice(0, 10))
  // What is being tried isn't suggested as well
  for (const t of c.trials ?? []) if (t.state === 'open' || t.state === 'yes') for (const a of t.assets) used.set(a, t.day)
  const likes = learned(c.results)
  // A poster about something and a film of it happening go together, so each kind only looks at its own
  // What didn't go out only counts for the days that are over too: from now on it still has to be told
  const near = (k: string, day: string, made: boolean, past: boolean) => Math.min(99, ...told.filter(t => t.key === k && t.made === made && (past || !t.lost)).map(t => Math.abs(between(t.day, day))))

  const today = c.now?.slice(0, 10) ?? '', fills = new Map<string, string[]>()
  /** A post that isn't there every day: what is chosen counts, and the plan suggests the rest, spread over what is left of the week */
  const fill = (slot: Slot, day: string) => {
    const monday = mondayOf(day), k = `${slot.id}${monday}`, got = fills.get(k)
    if (got) return got
    const week = weekOf(monday)
    const has = week.filter(d => c.rows.some(r => r.day === d && r.slot === slot.id && r.state !== 'skipped' && (r.topic || r.asset_id)) || ideaOn(c, slot.id, d))
    const shut = new Set(c.rows.filter(r => r.slot === slot.id && r.state === 'skipped').map(r => r.day)), add: string[] = [], n = slot.per_week!
    const wish = Array.from({ length: n }, (_, x) => week[Math.round(((x + 1) * 7) / (n + 1)) - 1]), gap = n > 3 ? 1 : 2
    for (const d of [...wish, ...week]) {
      if (has.length + add.length >= n) break
      if (d < today || shut.has(d) || [...has, ...add].some(x => Math.abs(between(x, d)) < gap)) continue
      add.push(d)
    }
    fills.set(k, add)
    return add
  }

  const out: Item[] = []
  for (const day of days) for (const slot of slots) {
    const row = c.rows.find(r => r.day === day && r.slot === slot.id) ?? null
    const base = { day, slot, row, at: hm(row?.at ?? slot.at), platforms: row?.platforms ?? slot.platforms, posts: row ? c.posts.filter(p => p.plan_id === row.id && p.state !== 'cancelled') : [], missed: row ? c.missed?.find(m => m.plan_id === row.id) ?? null : null }
    if (!wasOn(c.posting, `${day}T${base.at}`)) Object.assign(base, { off: true })
    const asset = row?.asset_id ? c.assets.find(a => a.id === row.asset_id) ?? null : null
    const idea = row?.state === 'skipped' ? null : ideaOn(c, slot.id, day)
    if (row && (row.topic || asset || row.state === 'skipped') || idea) {
      const mine = row ? topicOf(row, c.program) : { topic: null, changed: null }
      out.push({ ...base, ...mine, topic: mine.topic ?? (idea && ideaTopic(idea)), idea, asset, suggested: false })
      continue
    }
    if (slot.per_week && !fill(slot, day).includes(day)) continue
    const past = over(day, base.at), taken = past ? new Map([...used, ...lostFiles]) : used
    const all = topics(c.program, day).map(t => ({ t, score: t.score - again(near(key(t), day, slot.id !== 'auto', past)) }))
    let topic: Topic | null = null, file: Asset | null = null
    if (slot.id === 'auto') {
      let best = -Infinity
      for (const { t, score } of all) {
        const found = bestFile(t, c, taken, day, likes, base.platforms)
        // Something to show now beats something better without a picture, unless that is really pressing
        const s = score + (found ? 25 + (likes.get(found.reason?.toLowerCase() ?? '') ?? 0) : 0)
        if (s > best) { best = s; topic = t; file = found }
      }
    } else if (slot.id === 'people' && !past && (file = spareFile(c, taken, base.platforms))) {
      // Finished already, so nobody has to make one that day: what the file is about says enough
    } else {
      // Something that has happened by the time it goes out, with an hour to make it ready; a program that hasn't started can't be filmed
      const seen = all.filter(({ t }) => t.from && !QUIET.test(t.title) && t.from <= minus(base.at, 60)).sort((a, b) => b.score - a.score || a.t.title.localeCompare(b.t.title))
      topic = seen[0]?.t ?? null
    }
    if (topic) told.push({ day, key: key(topic), made: slot.id !== 'auto', lost: past })
    if (file) (past ? lostFiles : used).set((file as Asset).id, day)
    out.push({ ...base, topic, asset: file, suggested: true, changed: null })
  }
  return out
}
export const ideaTopic = (i: Idea): Topic => ({ kind: 'own', id: `idea:${i.id}`, title: i.title, mark: '', why: { k: 'chosen' } })
/** The day a film is planned for: where the plan has it by now, or the day it was given. Null: a spare one, or something else took its day */
export function ideaDay(i: Idea, c: Pick<Ctx, 'rows' | 'missed'>): string | null {
  if (i.state !== 'next') return null
  const at = c.rows.filter(r => r.topic_id === `idea:${i.id}` && r.state !== 'skipped' && c.missed?.find(m => m.plan_id === r.id)?.what !== 'moved').at(-1)
  if (at) return at.day
  const other = i.day && c.rows.find(r => r.day === i.day && r.slot === i.slot)
  return other && (other.topic || other.state === 'skipped') ? null : i.day
}
const ideaOn = (c: Ctx, slot: SlotId, day: string) => c.ideas?.find(i => i.slot === slot && ideaDay(i, c) === day) ?? null

export interface Video { idea: Idea; day: string | null; item: Item | null }
/** What someone films next: planned ahead and not there yet, what wasn't made in time, the spare ones, and those that wait for something */
export function videos(c: Ctx, today: string): { next: Video[]; unmade: Video[]; spare: Video[]; waiting: Idea[] } {
  const all = (c.ideas ?? []).map(idea => {
    const day = ideaDay(idea, c)
    return { idea, day, item: day ? plan([day], c).find(i => i.slot.id === idea.slot) ?? null : null }
  })
  const open = all.filter(v => v.idea.state === 'next' && !v.item?.asset).sort((a, b) => (a.day ?? '').localeCompare(b.day ?? '') || a.idea.sort - b.idea.sort)
  return { next: open.filter(v => v.day && v.day >= today), unmade: open.filter(v => v.day && v.day < today), spare: open.filter(v => !v.day), waiting: all.filter(v => v.idea.state === 'waiting').map(v => v.idea) }
}

/** Its time passed and it didn't go anywhere: what it was about still has to be told */
function isLost(r: PlanRow, c: Ctx): boolean {
  if (!c.now || `${r.day}T${hm(r.at ?? c.slots.find(s => s.id === r.slot)?.at ?? '00:00')}` >= c.now) return false
  return c.missed?.find(m => m.plan_id === r.id)?.what !== 'by_hand' && !c.posts.some(p => p.plan_id === r.id && p.state !== 'cancelled' && p.state !== 'error')
}
/** The same again counts against it: that day most, then the days around it, then the week */
const again = (days: number) => days === 0 ? 200 : days <= 2 ? 100 : days <= 6 ? 30 : 0
/** Nobody films people sitting in silence */
const QUIET = /silen|meditat/i
const minus = (at: string, min: number) => { const t = Math.max(0, +at.slice(0, 2) * 60 + +at.slice(3, 5) - min); return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}` }

function bestFile(t: Topic & { reason?: string }, c: Ctx, used: Map<string, string>, day: string, likes: Map<string, number>, platforms: string[]): Asset | null {
  let best: Asset | null = null, top = 0
  for (const a of c.assets) {
    if (!canPost(a) || a.status === 'posted' || used.has(a.id) || !platforms.some(p => takes(p, a) === null)) continue
    const f = fit(a, t, c.folders)
    if (!f) continue
    // Approved before drafts, with words before without, then what people act on, then the newest
    const score = f * 100 + (a.status === 'approved' ? 60 : 0) + (a.caption ? 30 : 0) + (likes.get(a.reason?.toLowerCase() ?? '') ?? 0) + Date.parse(a.created_at) / 1e13
    if (score > top) { top = score; best = a }
  }
  return best
}

/** A finished one nobody has to be asked about: approved first, then with words, clips before pictures, then what waits longest */
function spareFile(c: Ctx, used: Map<string, string>, platforms: string[]): Asset | null {
  const score = (a: Asset) => (a.status === 'approved' ? 4 : 0) + (a.caption?.trim() ? 2 : 0) + (endingOf(a.path) === 'mp4' ? 1 : 0)
  return c.assets.filter(a => a.ready_at && a.nobody && canPost(a) && a.status !== 'posted' && !used.has(a.id) && platforms.some(p => takes(p, a) === null))
    .sort((a, b) => score(b) - score(a) || a.ready_at!.localeCompare(b.ready_at!) || a.name.localeCompare(b.name))[0] ?? null
}

/** Why a file can't go to one of the places, or null */
export const takes = (place: string, a: Pick<Asset, 'path' | 'bytes' | 'caption' | 'words'>) => whyNot(place, { ending: endingOf(a.path), bytes: a.bytes, caption: a.caption, words: a.words }, false)
/** The places this post really goes to: a picture can't go to YouTube */
export const goesTo = (i: Pick<Item, 'platforms' | 'asset'>) => i.asset ? i.platforms.filter(p => takes(p, i.asset!) === null) : i.platforms

// ── Where each one stands ────────────────────────────────────────────────────

export type Stand = 'posted' | 'problem' | 'scheduled' | 'changed' | 'yes' | 'ask' | 'people' | 'words' | 'file' | 'skipped' | 'missed' | 'gap' | 'late' | 'moved' | 'let_go' | 'before' | 'off' | 'unmade'
export const STAND: Record<Stand, { label: string; tone: 'neutral' | 'good' | 'attention' | 'bad' }> = {
  posted: { label: 'Posted', tone: 'neutral' }, problem: { label: 'Didn’t go', tone: 'bad' }, scheduled: { label: 'Scheduled', tone: 'good' },
  changed: { label: 'The plan changed', tone: 'bad' }, yes: { label: 'Approved', tone: 'good' }, ask: { label: 'Needs a yes', tone: 'attention' },
  people: { label: 'Ask who’s in it', tone: 'attention' }, words: { label: 'Needs words', tone: 'attention' }, file: { label: 'Still to make', tone: 'neutral' },
  skipped: { label: 'No post', tone: 'neutral' }, missed: { label: 'Didn’t go out', tone: 'bad' },
  gap: { label: 'Not chosen in time', tone: 'neutral' }, late: { label: 'Not sure it went', tone: 'attention' }, moved: { label: 'Moved', tone: 'neutral' }, let_go: { label: 'Let go', tone: 'neutral' },
  before: { label: 'Before the plan', tone: 'neutral' }, off: { label: 'Posting was off', tone: 'neutral' }, unmade: { label: 'Not made', tone: 'neutral' },
}

/** Someone may be recognised in it, and nobody said yet that they agreed */
export const asks = (i: Pick<Item, 'slot' | 'row' | 'asset'>) => i.slot.id !== 'auto' && !i.asset?.nobody && !i.row?.people_ok

/** `now`: the community's day and hour, "2027-01-04T08:00" */
export function stand(i: Item, now: string): Stand {
  if (i.missed) return i.missed.what === 'by_hand' ? 'posted' : i.missed.what
  if (i.posts.some(p => p.state === 'error')) return 'problem'
  if (i.posts.length && i.posts.every(p => p.state === 'published')) return 'posted'
  // Postiz says so within minutes. An hour later something is wrong there, or with the channel
  if (i.posts.length && minutes(now) - minutes(`${i.day}T${i.at}`) > 60) return 'late'
  if (i.posts.length) return i.changed ? 'changed' : 'scheduled'
  if (i.row?.state === 'skipped') return 'skipped'
  // Two a week is an aim: a film that wasn't made is no alarm
  if (`${i.day}T${i.at}` < now && i.idea && !i.asset) return 'unmade'
  if (`${i.day}T${i.at}` < now) return i.suggested && i.day < PLAN_SINCE ? 'before' : i.off ? 'off' : i.suggested ? 'gap' : 'missed'
  if (i.changed && i.row) return 'changed'
  if (!i.asset) return 'file'
  if (!goesTo(i).length) return 'file'
  if (!i.asset.caption?.trim()) return 'words'
  if (asks(i)) return 'people'
  return i.row?.state === 'yes' ? 'yes' : 'ask'
}
const minutes = (t: string) => Date.parse(`${t}:00Z`) / 60_000
/** Didn't go out, and nobody decided yet what to do about it */
export const isOpen = (s: Stand) => s === 'missed' || s === 'problem' || s === 'gap' || s === 'late'
/** Ready: nobody has to do anything any more */
export const isReady = (s: Stand) => s === 'posted' || s === 'scheduled' || s === 'yes'

/** Approved, still ahead and not in the schedule yet, the next one first: what goes in when automated posting is turned on. What's over never does */
export function ahead(c: Ctx, now: string): (PlanRow & { at: string })[] {
  return c.rows.filter(r => r.state === 'yes' && !c.posts.some(p => p.plan_id === r.id && p.state !== 'cancelled'))
    .map(r => ({ ...r, at: hm(r.at ?? c.slots.find(s => s.id === r.slot)?.at ?? '00:00') }))
    .filter(r => minutes(`${r.day}T${r.at}`) - minutes(now) > 5).sort((a, b) => `${a.day}${a.at}`.localeCompare(`${b.day}${b.at}`))
}

/** What the yes is about: the post exactly as it is on the page */
export const yesTo = (i: Item) => ({
  day: i.day, slot: i.slot.id, asset_id: i.asset!.id, caption: i.asset!.caption ?? '', words: i.asset!.words ?? {},
  ...keep(i),
})
/** What nobody wrote into the plan yet: a suggestion, or the film planned for that day */
export const keep = (i: Item) => (i.topic && (i.suggested || (i.idea && !i.row?.topic)) ? topicFields(i.topic) : {})
export const topicFields = (t: Topic) => ({ topic_kind: t.kind, topic_id: t.id, topic: t.title.slice(0, 120), topic_mark: t.mark })

/** Words to start with when the file goes in: what was written ahead for it, or its brief. Someone reads them before the yes */
export function firstWords(i: Pick<Item, 'idea' | 'topic'>, community: string): string | null {
  const d = i.idea
  if (d) return d.caption || [d.title.replace(/[.!]?$/, '.'), d.what, d.why].filter(Boolean).join('\n\n').slice(0, 2000)
  return i.topic ? `${i.topic.title.replace(/[.!]$/, '')}${i.topic.title.toLowerCase().includes(community.toLowerCase()) ? '' : ` at ${community}`}.` : null
}

/** The step of the order of events a post helps, if any: by what it is about, or by its file's reason */
export function helps(i: Item, steps: PlanStep[]): PlanStep | null {
  const live = steps.filter(s => s.post_reason && ['now', 'next', 'running'].includes(s.state))
  return live.find(s => i.topic?.kind === 'step' && i.topic.id === s.id) ?? live.find(s => i.asset?.reason?.toLowerCase() === s.post_reason!.toLowerCase()) ?? null
}

/** How a post fits the bigger picture, the strongest reason first: someone's own words, the step it helps, the program, the event, our week */
export type Fits = { k: 'said'; text: string } | { k: 'step'; title: string; now: boolean } | { k: 'year'; title: string; from: string; to: string; on: boolean } | { k: 'event'; title: string; day: string; same: boolean } | { k: 'week'; days: number } | { k: 'reason'; reason: string } | { k: 'life' }
export function fits(i: Item, p: Program): Fits {
  const said = i.row?.why ?? i.idea?.why
  if (said) return { k: 'said', text: said }
  const step = helps(i, p.steps)
  if (step) return { k: 'step', title: step.title, now: step.state !== 'next' }
  const t = i.topic, d = t ? dates(t, p) : null
  if (t?.kind === 'year' && d) return { k: 'year', title: t.title, ...d, on: d.from <= i.day }
  if (t?.kind === 'event' && d) return { k: 'event', title: t.title, day: d.from, same: d.from === i.day }
  const s = t?.kind === 'session' ? p.sessions.find(x => x.id === t.id) : undefined
  if (s) return { k: 'week', days: s.days.length }
  return i.asset?.reason && i.slot.id === 'auto' ? { k: 'reason', reason: i.asset.reason } : { k: 'life' }
}

// ── What didn't go out ───────────────────────────────────────────────────────

export type Cause = 'off' | 'refused' | 'late' | 'changed' | 'file' | 'words' | 'people' | 'yes' | 'channels' | 'schedule' | 'chosen'
/** What stood in the way: the first thing that was still missing when its time came */
export function causeOf(i: Item, at: Stand, postiz: boolean): Cause {
  if (at === 'off') return 'off'
  if (at === 'problem') return 'refused'
  if (at === 'late') return 'late'
  if (at === 'gap') return 'chosen'
  if (i.changed) return 'changed'
  if (!i.asset || !goesTo(i).length) return 'file'
  if (!i.asset.caption?.trim()) return 'words'
  if (asks(i)) return 'people'
  return i.row?.state !== 'yes' ? 'yes' : postiz ? 'schedule' : 'channels'
}

/** What it was for. `left`: days until that; `on`: it has begun; `over`: too late to tell anyone; `next`: the next post planned for the same */
export interface Effect { kind: 'event' | 'year' | 'step'; title: string; left: number; on: boolean; over: boolean; next: { day: string; at: string } | null }

/** The day a topic is about, also when it's too long ago to be read here: that was kept with the plan */
function dates(t: Topic, p: Program): { from: string; to: string } | null {
  if (t.kind !== 'event' && t.kind !== 'year') return null
  const e = t.kind === 'event' ? p.events.find(x => x.id === t.id) : undefined, y = t.kind === 'year' ? p.years.find(x => x.id === t.id) : undefined
  if (e) return { from: e.day, to: e.day }
  if (y) return { from: y.starts_on, to: y.ends_on }
  const [a, b] = t.mark.split('|')
  return /^\d{4}-\d\d-\d\d$/.test(a) ? { from: a, to: t.kind === 'year' && b ? b : a } : null
}

/**
 * What a post that didn't go out means for the rest: the event or program it was about and the step of the order of events it
 * helps, each with the days left and the next post for the same. It never moves a date: what's planned goes on without it
 */
export function effects(i: Item, c: Ctx, now: string): Effect[] {
  const today = now.slice(0, 10), out: Effect[] = []
  const ahead = c.rows.filter(r => r.id !== i.row?.id && r.state !== 'skipped' && `${r.day}T${hm(r.at ?? c.slots.find(s => s.id === r.slot)?.at ?? '00:00')}` >= now)
    .map(r => ({ r, day: r.day, at: hm(r.at ?? c.slots.find(s => s.id === r.slot)?.at ?? '00:00') })).sort((a, b) => `${a.day}${a.at}`.localeCompare(`${b.day}${b.at}`))
  const nextOf = (is: (r: PlanRow) => boolean) => { const n = ahead.find(x => is(x.r)); return n ? { day: n.day, at: n.at } : null }
  const t = i.topic, d = t ? dates(t, c.program) : null
  if (t && d && (t.kind === 'event' || t.kind === 'year')) {
    const over = d.to < today || i.changed === 'gone'
    out.push({ kind: t.kind, title: t.title, left: between(today, d.from), on: d.from <= today && !over, over, next: over ? null : nextOf(r => r.topic_kind === t.kind && r.topic_id === t.id && r.day <= d.to) })
  }
  const step = helps(i, c.program.steps)
  if (step) out.push({ kind: 'step', title: step.title, left: 0, on: step.state !== 'next', over: false, next: nextOf(r => (r.topic_kind === 'step' && r.topic_id === step.id) || c.assets.find(a => a.id === r.asset_id)?.reason?.toLowerCase() === step.post_reason!.toLowerCase()) })
  return out
}
/** Something still ahead hangs on it, and no other post tells about that yet */
export const matters = (es: Effect[]) => es.some(e => !e.over && !e.next)

export interface Lost { item: Item; at: Stand; effects: Effect[] }
/**
 * What didn't go out and nobody decided about, most telling first. What someone chose or approved is always there by itself. A
 * suggestion that passed only when a program, an event or a step has nothing else coming, once for each of those with how many
 * there were; the rest is a number
 */
export function lostOnes(items: Item[], c: Ctx, now: string): { loud: Lost[]; gaps: (Lost & { n: number; about: Effect })[]; rest: number } {
  const loud: Lost[] = [], gaps = new Map<string, Lost & { n: number; about: Effect }>()
  let rest = 0
  for (const item of items) {
    const at = stand(item, now)
    if (!isOpen(at)) continue
    const es = effects(item, c, now)
    if (at !== 'gap') { loud.push({ item, at, effects: es }); continue }
    const about = es.find(e => !e.over && !e.next)
    if (!about) { rest++; continue }
    const key = `${about.kind}:${about.title}`
    // The newest one, which has the best chance to still be worth moving
    gaps.set(key, { item, at, effects: es, about, n: (gaps.get(key)?.n ?? 0) + 1 })
  }
  const soon = (es: Effect[]) => Math.min(999, ...es.filter(e => !e.over && !e.next).map(e => e.kind === 'step' ? 400 : Math.max(0, e.left)))
  return { loud: loud.sort((a, b) => soon(a.effects) - soon(b.effects) || b.item.day.localeCompare(a.item.day)), gaps: [...gaps.values()].sort((a, b) => soon(a.effects) - soon(b.effects)), rest }
}
/** The last two weeks: further back nobody makes up for a post any more */
export const lately = (today: string) => Array.from({ length: 15 }, (_, n) => plus(today, n - 14)).filter(d => d >= PLAN_SINCE)

// ── Finished posts ───────────────────────────────────────────────────────────

export interface Finished { asset: Asset; /** Where it stands in the plan: still ahead, or the last time it was there */ at: { day: string; slot: SlotId } | null; /** The trial it is a version of, until that is over */ trial?: string }
/** The library: what is finished and has no day, what has one, and what went out. The newest first, and by day */
export function library(c: Ctx, now: string): { ready: Finished[]; planned: Finished[]; out: Finished[] } {
  const ready: Finished[] = [], planned: Finished[] = [], out: Finished[] = []
  const at = (r: PlanRow) => `${r.day}T${hm(r.at ?? c.slots.find(s => s.id === r.slot)?.at ?? '00:00')}`
  for (const asset of [...c.assets].sort((a, b) => b.created_at.localeCompare(a.created_at))) {
    if (!asset.ready_at) continue
    const rows = c.rows.filter(r => r.asset_id === asset.id && r.state !== 'skipped'), next = rows.find(r => at(r) >= now), last = next ?? rows.at(-1)
    const trial = c.trials?.find(t => (t.state === 'open' || t.state === 'yes') && t.assets.includes(asset.id))
    const f = { asset, at: last ? { day: last.day, slot: last.slot } : null, ...(trial && !next ? { trial: trial.name } : {}) }
    if (next || trial || c.posts.some(p => p.asset_id === asset.id && ['sending', 'scheduled', 'held'].includes(p.state))) planned.push(f)
    else if (asset.status === 'posted' || c.posts.some(p => p.asset_id === asset.id && !p.trial_id && p.state === 'published')) out.push(f)
    else ready.push(f)
  }
  return { ready, planned: planned.sort((a, b) => (a.at?.day ?? '').localeCompare(b.at?.day ?? '')), out }
}
/** The days nobody filled for this standing post, from now on */
export function freeDays(c: Ctx, slot: Slot, now: string, days = 28): string[] {
  const today = now.slice(0, 10)
  return Array.from({ length: days }, (_, n) => plus(today, n)).filter(d => {
    const r = c.rows.find(x => x.day === d && x.slot === slot.id)
    return `${d}T${hm(slot.at)}` > now && !(r && (r.topic || r.asset_id || r.state !== 'open')) && !c.ideas?.some(i => i.slot === slot.id && i.day === d)
  })
}

/** The next day it would still do its work: the same kind of post, a day nobody filled, while what it is about is still ahead. Null: too late */
export function nextDay(i: Item, c: Ctx, now: string): { day: string; at: string } | null {
  const today = now.slice(0, 10), t = i.topic, d = t ? dates(t, c.program) : null, at = hm(i.slot.at)
  if (i.changed === 'gone') return null
  const session = t?.kind === 'session' ? c.program.sessions.find(s => s.id === t.id) : undefined
  const free: string[] = []
  for (let n = 0; n <= 21; n++) {
    const day = plus(today, n), row = c.rows.find(r => r.day === day && r.slot === i.slot.id)
    if (day === i.day || `${day}T${at}` <= now || (row && (row.topic || row.asset_id || row.state !== 'open'))) continue
    // The day itself still counts, as long as it goes out before it begins
    if (d && (day > d.to || (t!.kind === 'event' && day === d.from && at >= (c.program.events.find(e => e.id === t!.id)?.at ?? '24:00')))) break
    if ((session || t?.kind === 'event') && closed(c.program, day)) continue
    free.push(day)
  }
  const day = (session && free.find(x => runs(session, x))) ?? free[0]
  return day ? { day, at } : null
}

// ── What came of it ──────────────────────────────────────────────────────────

export interface Result {
  id: string; asset_id: string; name: string; reason: string | null; slot: SlotId | null; topic: string | null
  platform: string; post_at: string; url: string | null; opened: number; visits: number; contacts: number
  /** From Postiz. Empty: the platform doesn't tell, or not yet */
  views?: number | null; likes?: number | null; comments?: number | null; shares?: number | null
}
/** One line per reason or kind of post, the ones people act on first */
/** Together, leaving out what isn't known. Nothing known: null */
export const sumOf = (ns: (number | null | undefined)[]): number | null => { const k = ns.filter(n => n != null); return k.length ? k.reduce((a, b) => a + b, 0) : null }
export interface Sum { key: string; posts: number; views: number | null; likes: number | null; opened: number; contacts: number }
export function sums(results: Result[], by: 'reason' | 'slot'): Sum[] {
  const m = new Map<string, Result[]>()
  for (const r of results) { const k = r[by]; if (k) m.set(k, [...(m.get(k) ?? []), r]) }
  return [...m].map(([k, rs]) => ({ key: k, posts: rs.length, views: sumOf(rs.map(r => r.views)), likes: sumOf(rs.map(r => r.likes)), opened: rs.reduce((n, r) => n + r.opened, 0), contacts: rs.reduce((n, r) => n + r.contacts, 0), each: mean(rs) }))
    .sort((a, b) => b.each - a.each).map(({ key, posts, views, likes, opened, contacts }) => ({ key, posts, views, likes, opened, contacts }))
}
