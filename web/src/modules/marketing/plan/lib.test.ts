// Run: cd web && npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import type { Asset, Folder } from '../assets.ts'
import type { Post } from '../postiz.ts'
import { ahead, firstWords, freeDays, library, causeOf, closed, dayProgram, effects, fit, fits, ideaDay, lately, lostOnes, matters, nextDay, goesTo, helps, learned, markOf, mondayOf, plan, special, stand, sums, topics, weekday, videos, wasOn, weekOf, yesTo, type Ctx, type Idea, type PlanEvent, type PlanRow, type PlanSession, type PlanYear, type Program, type Result, type Slot } from './lib.ts'

// Monday 4 January 2027
const MON = '2027-01-04', NOW = '2027-01-04T06:00'
const slots: Slot[] = [
  { id: 'people', sort: 3, name: 'From someone here', at: '18:00:00', platforms: ['instagram', 'facebook'], maker_id: null, is_on: true },
  { id: 'auto', sort: 1, name: 'From our assets', at: '08:00:00', platforms: ['instagram', 'youtube'], maker_id: null, is_on: true },
  { id: 'film', sort: 2, name: 'A film', at: '12:30:00', platforms: ['tiktok'], maker_id: 'm', is_on: true },
]
const folders: Folder[] = [{ id: 'f', name: 'Weekly', parent_id: null, created_by: null }, { id: 'g', name: 'Maker month', parent_id: null, created_by: null }]
const asset = (id: string, name: string, over: Partial<Asset> = {}): Asset => ({ id, folder_id: 'f', name, path: `u/${id}.png`, small_path: null, bytes: 1000, width: 1, height: 1, caption: 'Words', status: 'approved', posted_where: null, posted_on: null, public_link: false, reason: null, uses: ['post'], created_by: null, created_at: '2026-12-29T00:00:00Z', by: null, ...over })
const session = (id: string, name: string, days: number[], from: string, over: Partial<PlanSession> = {}): PlanSession => ({ id, name, kind: 'work', days, starts_at: `${from}:00`, ends_at: null, starts_on: null, ends_on: null, every_weeks: 1, calendar_names: [], ...over })
const event = (id: string, title: string, day: string, at = '15:00'): PlanEvent => ({ id, title, day, at, to: null })
const year = (id: string, title: string, a: string, b: string, over: Partial<PlanYear> = {}): PlanYear => ({ id, title, status: 'confirmed', starts_on: a, ends_on: b, ours: true, whole: false, ...over })
const program = (over: Partial<Program> = {}): Program => ({ events: [], sessions: [session('b', 'Natural building', [1, 4], '09:00'), session('c', 'Co-work', [1, 2, 3, 4, 5, 6, 7], '09:00'), session('d', 'Dinner', [1, 2, 3, 4, 5, 6, 7], '18:00', { kind: 'food' })], years: [], steps: [], ...over })
const ctx = (over: Partial<Ctx> = {}): Ctx => ({ slots, rows: [], assets: [asset('a1', 'thu build'), asset('a2', 'fri cowork'), asset('a3', '1 half an idea', { folder_id: 'g', status: 'draft', caption: null })], folders, posts: [], program: program(), results: [], ...over })
const row = (over: Partial<PlanRow> = {}): PlanRow => ({ id: 'r', day: MON, slot: 'auto', at: null, platforms: null, topic_kind: 'session', topic_id: 'b', topic: 'Natural building', topic_mark: markOf.session(program().sessions[0]), asset_id: 'a1', note: null, people_ok: false, state: 'yes', yes_at: null, ...over })
const of = (c: Ctx, day = MON) => Object.fromEntries(plan([day], c).map(i => [i.slot.id, i]))

test('weeks run Monday to Sunday', () => {
  assert.equal(weekday('2027-01-10'), 7)
  assert.equal(mondayOf('2027-01-10'), MON)
  assert.equal(weekOf(MON)[6], '2027-01-10')
})
test('three posts a day in the order of the day, filled from what goes on', () => {
  const items = plan([MON], ctx())
  assert.deepEqual(items.map(i => [i.slot.id, i.at]), [['auto', '08:00'], ['film', '12:30'], ['people', '18:00']])
  assert.equal(items[0].topic?.title, 'Natural building'); assert.equal(items[0].asset?.id, 'a1')
  // The film shows what the poster was about; two films aren't about the same, and a meal is never the subject
  assert.equal(items[1].topic?.title, 'Natural building'); assert.equal(items[1].asset, null)
  assert.equal(items[2].topic?.title, 'Co-work')
  assert.equal(stand(items[0], NOW), 'ask'); assert.equal(stand(items[1], NOW), 'file')
})
test('the two made by people are never about the same that day, when there is something else', () => {
  for (const d of weekOf(MON)) { const i = of(ctx(), d); assert.ok(i.film.topic?.id !== i.people.topic?.id || topics(program(), d).length < 2, d) }
})
test('silence isn’t filmed', () => {
  assert.equal(of(ctx({ program: program({ sessions: [session('m', 'Silent meditation', [1], '06:00')] }) })).film.topic, null)
})
test('no file goes out twice, nor one that was posted', () => {
  const items = plan(weekOf(MON), ctx()).filter(i => i.asset)
  assert.equal(new Set(items.map(i => i.asset!.id)).size, items.length)
  const again = of(ctx({ posts: [{ id: 'p', asset_id: 'a1', channel_id: 'x', channel_name: 'x', platform: 'instagram', post_at: '2026-12-20T14:00:00Z', state: 'published', error: null, url: null, checked_at: '', plan_id: null }] }))
  assert.notEqual(again.auto.asset?.id, 'a1')
})
test('a program coming up goes first, and moves with its dates', () => {
  const soon = of(ctx({ program: program({ years: [year('y', 'Maker month', '2027-01-11', '2027-02-10')] }) }))
  assert.equal(soon.auto.topic?.title, 'Maker month'); assert.deepEqual(soon.auto.topic?.why, { k: 'starts', n: 7 }); assert.equal(soon.auto.asset?.id, 'a3')
  assert.equal(stand(soon.auto, NOW), 'words')
  const later = of(ctx({ program: program({ years: [year('y', 'Maker month', '2027-05-01', '2027-05-30')] }) }))
  assert.equal(later.auto.topic?.title, 'Natural building')
  // Someone else's retreat is never named
  assert.ok(!topics(program({ years: [year('z', 'Quiet retreat', '2027-01-06', '2027-01-09', { ours: false })] }), MON).some(t => t.kind === 'year'))
})
test('while the whole place is taken nobody is asked to come by', () => {
  const p = program({ events: [event('e', 'Open fire', MON)], years: [year('z', 'Retreat', MON, '2027-01-10', { ours: false, whole: true })] })
  assert.ok(closed(p, MON)); assert.deepEqual(topics(p, MON), [])
  assert.equal(of(ctx({ program: p })).auto.topic, null)
})
test('days a calendar event keeps for itself are closed too, and its name isn’t used the days before', () => {
  const p = program({ events: [event('e', 'Quiet group', '2027-01-06')], shut: [{ from: '2027-01-06', to: '2027-01-08' }] })
  assert.deepEqual(['2027-01-05', '2027-01-06', '2027-01-07', '2027-01-08'].map(d => closed(p, d)), [false, true, true, false])
  assert.ok(!topics(p, MON).some(t => t.kind === 'event'))
  const beside = program({ events: [event('e', 'Quiet group', '2027-01-06')], years: [year('z', 'Quiet group', '2027-01-06', '2027-01-07', { ours: false })] })
  assert.ok(!topics(beside, MON).some(t => t.title === 'Quiet group'))
})
test('our own meetings aren’t for everyone', () => {
  const p = program({ sessions: [session('m', 'Daily meeting', [1], '08:45'), session('s', 'Morning sync', [1], '08:45')], events: [event('e', 'Lunch w. Circle Leads', MON)] })
  assert.deepEqual(topics(p, MON), [])
})
test('an event is special when it isn’t every week’s', () => {
  const p = program({ events: [event('1', 'NATURAL BUILDING', MON), event('2', 'Cacao walk', '2027-01-06'), ...[4, 5, 6].map(n => event(`s${n}`, 'Sync', `2027-01-0${n}`))] })
  assert.deepEqual(special(p).map(e => e.id), ['2'])
  assert.deepEqual(dayProgram(p, '2027-01-06').map(x => x.title), ['Cacao walk'])
  // A program that is on the calendar too is there once
  assert.deepEqual(dayProgram({ ...p, years: [year('y', 'Cacao walk', '2027-01-06', '2027-01-08')] }, '2027-01-06').map(x => x.kind), ['year'])
  assert.deepEqual(topics(p, MON)[0].why, { k: 'soon', n: 2 })
})
test('the steps of the order of events bring their posts, and hand over to the next', () => {
  const step = (state: string) => program({ sessions: [], steps: [{ id: 's', title: 'Fill the beds', state, post_reason: 'Invite people' }] })
  const assets = [asset('i', 'free beds', { reason: 'Invite people' })]
  const now = of(ctx({ program: step('now'), assets }))
  assert.equal(now.auto.asset?.id, 'i'); assert.equal(helps(now.auto, step('now').steps)?.title, 'Fill the beds')
  assert.equal(of(ctx({ program: step('done'), assets })).auto.topic, null)
  assert.equal(helps(now.auto, step('done').steps), null)
})
test('a file fits by its name, its folder and its words', () => {
  assert.ok(fit(asset('x', 'thu build'), { title: 'Natural building' }, folders) > 0)
  assert.ok(fit(asset('x', 'fri cowork'), { title: 'Co-work' }, folders) > 0)
  assert.ok(fit(asset('x', '1 idea', { folder_id: 'g' }), { title: 'Maker month' }, folders) > 0)
  assert.equal(fit(asset('x', 'sunday kitchen', { caption: 'Bananas' }), { title: 'Natural building' }, folders), 0)
})
test('what was chosen stays, and says when the program changed under it', () => {
  const ok = of(ctx({ rows: [row()] })).auto
  assert.equal(ok.changed, null); assert.equal(stand(ok, NOW), 'yes'); assert.equal(ok.suggested, false)
  const moved = of(ctx({ rows: [row()], program: program({ sessions: [session('b', 'Natural building', [2, 5], '09:00')] }) })).auto
  assert.equal(moved.changed, 'moved'); assert.equal(stand(moved, NOW), 'changed')
  const gone = of(ctx({ rows: [row()], program: program({ sessions: [] }) })).auto
  assert.equal(gone.changed, 'gone')
  // Who can't read the year isn't told that a program is gone
  const hidden = (noYears: boolean) => of(ctx({ rows: [row({ topic_kind: 'year', topic_id: 'y', topic_mark: 'x' })], program: program({ noYears }) })).auto.changed
  assert.equal(hidden(true), null); assert.equal(hidden(false), 'gone')
  const over = of(ctx({ rows: [row()], program: program({ sessions: [session('b', 'Natural building', [1, 4], '09:00', { ends_on: '2027-01-03' })] }) })).auto
  assert.equal(over.changed, 'gone')
  assert.equal(stand(of(ctx({ rows: [row({ state: 'skipped', asset_id: null })] })).auto, NOW), 'skipped')
  assert.equal(stand(ok, '2027-01-04T08:01'), 'missed')
})
test('a film or a photo of people waits until they said yes', () => {
  const r = row({ slot: 'people', asset_id: 'a2', state: 'open' })
  assert.equal(stand(of(ctx({ rows: [r] })).people, NOW), 'people')
  assert.equal(stand(of(ctx({ rows: [{ ...r, people_ok: true }] })).people, NOW), 'ask')
})
test('once in the schedule, its posts say how it stands', () => {
  const post = (state: Post['state'], id = 'p') => ({ id, asset_id: 'a1', channel_id: id, channel_name: 'x', platform: 'instagram', post_at: '2027-01-04T14:00:00Z', state, error: null, url: null, checked_at: '', plan_id: 'r' })
  const at = (...posts: ReturnType<typeof post>[]) => stand(of(ctx({ rows: [row()], posts })).auto, NOW)
  assert.equal(at(post('scheduled')), 'scheduled'); assert.equal(at(post('published')), 'posted'); assert.equal(at(post('published'), post('error', 'q')), 'problem')
})
test('a picture goes only where pictures go', () => {
  assert.deepEqual(goesTo(of(ctx()).auto), ['instagram'])
})
test('the yes carries what was on the page', () => {
  assert.deepEqual(yesTo(of(ctx()).auto), { day: MON, slot: 'auto', asset_id: 'a1', caption: 'Words', words: {}, topic_kind: 'session', topic_id: 'b', topic: 'Natural building', topic_mark: '1,4|09:00|' })
  assert.deepEqual(yesTo(of(ctx({ rows: [row()] })).auto), { day: MON, slot: 'auto', asset_id: 'a1', caption: 'Words', words: {} })
})
test('what people act on comes sooner, once there are three posts to go by', () => {
  const r = (reason: string, opened: number, contacts = 0): Result => ({ id: '', asset_id: '', name: '', reason, slot: 'auto', topic: null, platform: 'instagram', post_at: '', url: null, opened, visits: 0, contacts })
  const rs = [r('Launch', 10), r('Launch', 12), r('Launch', 14), r('Our look', 1), r('Our look', 0), r('Our look', 2), r('New', 90)]
  const l = learned(rs)
  assert.ok(l.get('launch')! > l.get('our look')!); assert.equal(l.has('new'), false); assert.equal(learned([]).size, 0)
  assert.deepEqual(sums([r('A', 1), r('B', 0, 1)], 'reason').map(s => s.key), ['B', 'A'])
  assert.deepEqual(sums([{ ...r('A', 1), views: 10, likes: null }, { ...r('A', 1), views: null }, { ...r('A', 0), views: 5 }], 'reason').map(s => [s.views, s.likes]), [[15, null]])
})

// ── What didn't go out ──
const LATER = '2027-01-05T09:00'
const TUE = '2027-01-05'
const fair = event('e', 'Seed fair', '2027-01-08')
const step = (over = {}) => ({ id: 's', title: 'Fill the month', state: 'now', post_reason: 'Launch', ...over })
test('a post someone chose was missed, a suggestion wasn’t chosen in time, and before the plan nothing was', () => {
  const was = (c: Ctx, day = MON) => stand(of(c, day).auto, LATER)
  assert.equal(was(ctx({ rows: [row()], now: LATER })), 'missed')
  assert.equal(was(ctx({ now: LATER })), 'gap')
  assert.equal(was(ctx({ now: LATER }), '2027-01-01'), 'before')
  assert.equal(was(ctx({ rows: [row({ day: '2027-01-01' })], now: LATER }), '2027-01-01'), 'missed')
  for (const [what, is] of [['moved', 'moved'], ['let_go', 'let_go'], ['by_hand', 'posted']] as const) assert.equal(was(ctx({ rows: [row()], missed: [{ plan_id: 'r', what, url: null, to: null }], now: LATER })), is)
})
test('in Postiz and an hour past its time without a word: not sure it went', () => {
  const c = ctx({ rows: [row()], posts: [{ id: 'p', asset_id: 'a1', channel_id: 'x', channel_name: 'x', platform: 'instagram', post_at: `${MON}T14:00:00Z`, state: 'scheduled', error: null, url: null, checked_at: '', plan_id: 'r' }] })
  assert.equal(stand(of(c).auto, `${MON}T08:40`), 'scheduled'); assert.equal(stand(of(c).auto, `${MON}T09:30`), 'late')
})
test('why: the first thing that was still missing', () => {
  const why = (r: Partial<PlanRow>, over: Partial<Ctx> = {}, postiz = false) => { const i = of(ctx({ rows: [row(r)], now: LATER, ...over })).auto; return causeOf(i, stand(i, LATER), postiz) }
  assert.equal(why({}), 'channels'); assert.equal(why({}, {}, true), 'schedule'); assert.equal(why({ state: 'open' }), 'yes')
  assert.equal(why({ state: 'open', asset_id: null }), 'file'); assert.equal(why({ state: 'open', asset_id: 'a3' }), 'words'); assert.equal(why({ topic_mark: '2|09:00|' }), 'changed')
  const gap = of(ctx({ now: LATER })).auto; assert.equal(causeOf(gap, stand(gap, LATER), true), 'chosen')
})
test('what hangs on it: days left, and whether another post tells about the same', () => {
  const about = { topic_kind: 'event', topic_id: 'e', topic: 'Seed fair', topic_mark: markOf.event(fair) } as const
  const c = (rows: PlanRow[], now = LATER) => ctx({ rows, program: program({ events: [fair], steps: [step()] }), assets: [asset('a1', 'fair', { reason: 'Launch' }), asset('a9', 'x', { reason: 'launch' })], now })
  const at = (x: Ctx, now = LATER) => effects(of(x).auto, x, now)
  const alone = at(c([row(about)]))
  assert.deepEqual(alone.map(e => [e.kind, e.left, e.over, e.next]), [['event', 3, false, null], ['step', 0, false, null]]); assert.ok(matters(alone))
  // Another one for the event helps the event, one with the same reason helps the step
  const both = at(c([row(about), row({ id: 'r2', day: '2027-01-07', ...about, asset_id: 'a9' })]))
  assert.deepEqual(both.map(e => e.next?.day), ['2027-01-07', '2027-01-07']); assert.ok(!matters(both))
  // After it there is nothing to catch up, also when it's too long ago to be read
  assert.equal(at(c([row(about)]), '2027-01-09T09:00')[0].over, true)
  assert.equal(effects({ ...of(c([row(about)])).auto }, { ...c([]), program: program() }, '2027-01-12T09:00')[0].over, true)
  // A standing session is on again next week by itself
  assert.deepEqual(at(ctx({ rows: [row()], now: LATER })), [])
})
test('the next good day: free, in time, and for a session a day it runs', () => {
  const about = { topic_kind: 'event', topic_id: 'e', topic: 'Seed fair', topic_mark: markOf.event(fair) } as const
  const next = (rows: PlanRow[], p = program({ events: [fair] }), now = LATER) => { const c = ctx({ rows, program: p, now }); return nextDay(of(c).auto, c, now)?.day ?? null }
  assert.equal(next([row(about)]), '2027-01-06')
  assert.equal(next([row(about), row({ id: 'x', day: '2027-01-06' }), row({ id: 'y', day: '2027-01-07', asset_id: null, topic: null, state: 'skipped' })]), '2027-01-08')
  assert.equal(next([row(about)], program({ events: [fair] }), '2027-01-08T09:00'), null)
  assert.equal(next([row()]), '2027-01-07')
  assert.equal(next([row(about)], program({ events: [fair], years: [year('z', 'Retreat', TUE, '2027-01-09', { ours: false, whole: true })] })), null)
})
test('what passed is suggested again, and was not there twice before', () => {
  const c = ctx({ rows: [row()], now: LATER })
  // Thursday is the next day it happens, and the file is free again
  assert.equal(of(c, '2027-01-07').auto.topic?.title, 'Natural building'); assert.equal(of(c, '2027-01-07').auto.asset?.id, 'a1')
  const posted = ctx({ rows: [row()], now: LATER, missed: [{ plan_id: 'r', what: 'by_hand', url: null, to: null }] })
  assert.notEqual(of(posted, '2027-01-07').auto.asset?.id, 'a1')
})
test('what matters comes by itself, the rest is a number', () => {
  const p = program({ years: [year('y', 'Maker month', '2027-02-01', '2027-02-10')] }), now = '2027-01-08T09:00'
  const c = ctx({ rows: [row()], program: p, now }), l = lostOnes(plan(lately(now.slice(0, 10)), c), c, now)
  assert.deepEqual(l.loud.map(x => x.item.day), [MON])
  assert.deepEqual(l.gaps.map(x => x.about.title), ['Maker month'])
  assert.ok(l.gaps[0].n >= 1 && l.rest > 5)
  // Once something is planned for it, the month is looked after
  const ok = { ...c, rows: [row(), row({ id: 'r2', day: '2027-01-12', topic_kind: 'year', topic_id: 'y', topic: 'Maker month', topic_mark: markOf.year(p.years[0]), asset_id: 'a3' })] }
  assert.equal(lostOnes(plan(lately(now.slice(0, 10)), ok), ok, now).gaps.length, 0)
  assert.equal(lately('2027-01-04')[0], '2027-01-02')
})

test('while automated posting is off nothing is missed', () => {
  const off = ctx({ rows: [row({ state: 'yes' })], now: LATER, posting: [] }), i = of(off).auto
  assert.equal(stand(i, LATER), 'off'); assert.equal(causeOf(i, 'off', true), 'off')
  assert.deepEqual(lostOnes(plan(lately(TUE), off), off, LATER), { loud: [], gaps: [], rest: 0 })
  // Turned on after its time: still not missed. Turned on before it: missed
  const at = (posting: Ctx['posting']) => stand(of({ ...off, posting }).auto, LATER)
  assert.equal(at([{ at: `${MON}T08:01`, is_on: true }]), 'off')
  assert.equal(at([{ at: `${MON}T07:00`, is_on: true }]), 'missed')
  assert.equal(at([{ at: `${MON}T06:00`, is_on: true }, { at: `${MON}T07:00`, is_on: false }]), 'off')
  assert.ok(!wasOn([], NOW) && wasOn(undefined, NOW))
  // What is ahead looks as it always does
  assert.equal(stand(of({ ...off, now: NOW }).auto, NOW), 'yes')
})
test('turning it on never sends what is over', () => {
  const r = (id: string, day: string, over: Partial<PlanRow> = {}) => row({ id, day, state: 'yes', ...over })
  const c = ctx({ rows: [r('b', '2027-01-07'), r('old', MON), r('a', TUE, { at: '18:00' }), r('open', '2027-01-08', { state: 'open' }), r('now', TUE, { at: LATER.slice(11) }), r('in', '2027-01-09')], posts: [{ plan_id: 'in', state: 'scheduled' } as Ctx['posts'][number]] })
  assert.deepEqual(ahead(c, LATER).map(x => x.id), ['a', 'b'])
})

const two = slots.map(s => (s.id === 'film' ? { ...s, per_week: 2 } : s))
const idea = (id: string, day: string | null, over: Partial<Idea> = {}): Idea => ({ id, slot: 'film', title: `Film ${id}`, what: null, shots: [], why: null, needs: null, ask_by: null, make: null, day, state: 'next', reason: null, sort: 0, ...over })
const filmDays = (c: Ctx) => plan(weekOf(MON), c).filter(i => i.slot.id === 'film').map(i => i.day)
test('two films a week, not one a day', () => {
  const c = ctx({ slots: two, now: NOW })
  assert.deepEqual(filmDays(c), ['2027-01-05', '2027-01-08'])
  // The other posts stay every day, and one day at a time gives the same answer
  assert.equal(plan(weekOf(MON), c).filter(i => i.slot.id === 'auto').length, 7)
  assert.equal(plan(['2027-01-06'], c).some(i => i.slot.id === 'film'), false)
  // What's planned counts, and the other one isn't right beside it
  assert.deepEqual(filmDays({ ...c, ideas: [idea('a', '2027-01-08')] }), ['2027-01-05', '2027-01-08'])
  assert.deepEqual(filmDays({ ...c, ideas: [idea('a', '2027-01-06'), idea('b', '2027-01-10')] }), ['2027-01-06', '2027-01-10'])
  // A third one someone wants is there too; days that are over get no suggestion, and a day without a post stays without
  assert.equal(filmDays({ ...c, ideas: [idea('a', '2027-01-06'), idea('b', '2027-01-10'), idea('c', '2027-01-08')] }).length, 3)
  assert.deepEqual(filmDays({ ...c, now: '2027-01-08T09:00' }), ['2027-01-08', '2027-01-10'])
  const none = plan(weekOf(MON), { ...c, rows: [row({ slot: 'film', day: '2027-01-05', topic: null, topic_id: null, topic_kind: null, asset_id: null, state: 'skipped' })] }).filter(i => i.slot.id === 'film')
  assert.ok(none.filter(i => i.suggested).length === 2 && !none.some(i => i.suggested && i.day === '2027-01-05'))
})
test('a planned film keeps its name when the clip comes, and is no alarm when it does not', () => {
  const c = ctx({ slots: two, now: LATER, ideas: [idea('a', MON, { why: 'It opens the story.' }), idea('b', '2027-01-08')], rows: [row({ id: 'x', slot: 'film', day: '2027-01-08', topic: null, topic_id: null, topic_kind: null, topic_mark: null, asset_id: 'a1' })] })
  const all = plan(weekOf(MON), c).filter(i => i.slot.id === 'film')
  assert.deepEqual(all.map(i => [i.topic?.title, i.suggested]), [['Film a', false], ['Film b', false]])
  assert.equal(stand(all[0], LATER), 'unmade'); assert.deepEqual(fits(all[0], c.program), { k: 'said', text: 'It opens the story.' })
  // The yes writes down what it is about
  assert.equal((yesTo(all[1]) as { topic_id?: string }).topic_id, 'idea:b')
})
test('the next films: ahead and not there yet; moved, spare and waiting ones apart', () => {
  const moved = row({ id: 'm', slot: 'film', day: '2027-01-12', topic_kind: 'own', topic_id: 'idea:m', topic: 'Film m', topic_mark: null, asset_id: null })
  const other = row({ id: 'o', slot: 'film', day: '2027-01-09', topic_kind: 'own', topic_id: '', topic: 'Something else', topic_mark: null, asset_id: null })
  const c = ctx({ slots: two, now: LATER, rows: [moved, other], ideas: [idea('old', MON), idea('m', '2027-01-06'), idea('n', '2027-01-07'), idea('pushed', '2027-01-09'), idea('s', null), idea('w', null, { state: 'waiting', reason: 'No pods' })] })
  const v = videos(c, TUE), ids = (x: { idea: Idea }[]) => x.map(y => y.idea.id)
  assert.deepEqual([ids(v.next), ids(v.unmade), ids(v.spare), v.waiting.map(i => i.id)], [['n', 'm'], ['old'], ['pushed', 's'], ['w']])
  assert.equal(ideaDay(c.ideas![1], c), '2027-01-12')
})
test('every post says how it fits', () => {
  const s = step(), c = ctx({ program: program({ steps: [s], years: [year('y', 'Maker month', '2027-02-01', '2027-02-10')] }) }), i = of(c).auto
  assert.equal(fits({ ...i, topic: { kind: 'session', id: 'b', title: 'Natural building', mark: '', why: { k: 'weekly' } }, asset: null }, c.program).k, 'week')
  assert.equal(fits({ ...i, topic: { kind: 'step', id: s.id, title: 'Launch', mark: '', why: { k: 'chosen' } } }, c.program).k, 'step')
  assert.deepEqual(fits({ ...i, asset: null, topic: { kind: 'year', id: 'y', title: 'Maker month', mark: '', why: { k: 'chosen' } } }, c.program), { k: 'year', title: 'Maker month', from: '2027-02-01', to: '2027-02-10', on: false })
  assert.equal(fits({ ...i, topic: null, asset: null }, c.program).k, 'life')
})

test('the library: what is finished and has no day, has one, or went out', () => {
  const on = { ready_at: '2027-01-02T00:00:00Z' }
  const c = ctx({
    assets: [asset('new', 'New', on), asset('lost', 'Lost', on), asset('day', 'Has a day', on), asset('sent', 'Sent', on), asset('hand', 'By hand', { ...on, status: 'posted' }), asset('not', 'Not finished')],
    rows: [row({ id: '1', day: '2027-01-02', asset_id: 'lost' }), row({ id: '2', day: '2027-01-02', asset_id: 'day' }), row({ id: '3', day: '2027-01-08', asset_id: 'day', state: 'open' }), row({ id: '4', day: '2027-01-09', asset_id: 'new', state: 'skipped' })],
    posts: [{ id: 'p', asset_id: 'sent', channel_id: 'c', channel_name: 'c', platform: 'tiktok', post_at: '2027-01-02T10:00:00Z', state: 'published', error: null, url: null, checked_at: '', plan_id: null }],
  })
  const l = library(c, NOW), ids = (k: keyof typeof l) => l[k].map(f => f.asset.id).sort()
  assert.deepEqual([ids('ready'), ids('planned'), ids('out')], [['lost', 'new'], ['day'], ['hand', 'sent']])
  assert.equal(l.planned[0].at?.day, '2027-01-08')
  assert.equal(l.ready.find(f => f.asset.id === 'lost')!.at?.day, '2027-01-02')
})
test('the third post takes a finished one nobody is in, once, and what someone chose stays', () => {
  const on = { ready_at: '2027-01-02T00:00:00Z', nobody: true }
  const c = ctx({ assets: [asset('pic', 'Sunset', on), asset('cow', 'The cow', { ...on, path: 'u/cow.mp4' }), asset('wait', 'No words', { ...on, caption: null }), asset('who', 'The team', { ready_at: on.ready_at }), asset('not', 'Not finished', { nobody: true })] })
  const got = plan(weekOf(MON), c).filter(i => i.slot.id === 'people')
  assert.deepEqual(got.slice(0, 4).map(i => i.asset?.id), ['cow', 'pic', 'wait', undefined])
  assert.deepEqual([stand(got[0], NOW), stand(got[2], NOW), stand(got[3], NOW)], ['ask', 'words', 'file'])
  assert.equal(got[3].topic?.kind, 'session')
  const own = of({ ...c, rows: [row({ slot: 'people', asset_id: 'who', state: 'open' })] }).people
  assert.equal(own.asset?.id, 'who'); assert.equal(stand(own, NOW), 'people')
})
test('free days: from now on, where nothing is chosen, planned to film or called off', () => {
  const film = slots[2], c = ctx({ rows: [row({ slot: 'film', day: '2027-01-05' }), row({ slot: 'film', day: '2027-01-06', topic: null, asset_id: null, state: 'skipped' }), row({ slot: 'auto', day: '2027-01-07' })], ideas: [idea('a', '2027-01-08')] })
  assert.deepEqual(freeDays(c, film, NOW, 6), [MON, '2027-01-07', '2027-01-09'])
  assert.equal(freeDays(c, film, `${MON}T12:30`, 6)[0], '2027-01-07')
})
test('words to start with: those written ahead, the brief, or what it is about', () => {
  assert.equal(firstWords({ idea: idea('a', null, { caption: 'Ready words', what: 'x' }), topic: null }, 'Ours'), 'Ready words')
  assert.equal(firstWords({ idea: idea('a', null, { title: 'Cocoa', what: 'Pod to cup.' }), topic: null }, 'Ours'), 'Cocoa.\n\nPod to cup.')
  assert.equal(firstWords({ idea: null, topic: topics(program(), MON)[0] }, 'Ours'), 'Natural building at Ours.')
  assert.equal(firstWords({ idea: null, topic: null }, 'Ours'), null)
})
