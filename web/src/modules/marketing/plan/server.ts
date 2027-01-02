import type { SupabaseClient } from '@supabase/supabase-js'
import { CHECK_COLUMNS, path, type Check, type Measure, type PathStep, type Step } from '@/modules/brain/lib'
import { closedByEvent } from '@/modules/m20-stays/lib/closed-days'
import { COMMUNITY_TZ } from '@/modules/m14-events/lib/calendar'
import { COLUMNS as SESSION_COLUMNS } from '@/modules/regular/lib'
import { ASSET_SELECT, FOLDER_SELECT, type Asset, type Folder } from '../assets'
import { type Post } from '../postiz'
import type { Trial } from './trials'
import { plus, type Ctx, type Idea, type Missed, type PlanEvent, type PlanRow, type PlanSession, type PlanStep, type PlanYear, type Result, type Slot, type Turned } from './lib'

const parts = new Intl.DateTimeFormat('en-CA', { timeZone: COMMUNITY_TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
/** An instant on the community's clock: "2027-01-04T08:00" */
export function onOurClock(at: string | number | Date): string {
  const p = Object.fromEntries(parts.formatToParts(new Date(at)).map(x => [x.type, x.value]))
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`
}

/**
 * Everything the plan is made of, in one go. Each read is the viewer's own: who isn't on the team gets no steps, year or
 * results, and sees what was planned all the same. `order`: the steps, when the page has them already. Null before its database file is run.
 */
export async function loadPlan(client: unknown, from: string, to: string, team: boolean, order?: Promise<{ steps: PathStep[] }>): Promise<Ctx | null> {
  const db = client as SupabaseClient
  const none = Promise.resolve({ data: null, error: null })
  const clock = onOurClock(Date.now()), today = clock.slice(0, 10)
  const [slots, rows, assets, folders, posts, events, closing, sessions, years, steps, checks, now, results, missed, turned, ideas, trials] = await Promise.all([
    db.from('marketing_slots').select('*'),
    // A week more before it, so nothing is suggested that was just there, and the two weeks of which the page shows what didn't go
    // out. Everything after it: a post next month about the same counts too
    db.from('marketing_plan').select('*').gte('day', [plus(from, -8), plus(today, -15)].sort()[0]).order('day').limit(1000),
    db.from('marketing_assets').select(ASSET_SELECT).order('name').limit(1000),
    db.from('marketing_folders').select(FOLDER_SELECT).limit(500),
    db.from('marketing_posts').select('*').neq('state', 'cancelled').order('post_at', { ascending: false }).limit(1000),
    // Only what anyone may see: a post is for everyone
    db.from('events').select('id, title, starts_at, ends_at, all_day').eq('is_public', true).neq('kind', 'task').gte('starts_at', `${from <= today && today <= to ? plus(today, -15) : plus(from, -1)}T00:00:00Z`).lt('starts_at', `${plus(to, 6)}T00:00:00Z`).order('starts_at').limit(1000),
    db.from('events').select('starts_at, ends_at').eq('closes_stays', true),
    db.from('regular_sessions').select(SESSION_COLUMNS).eq('status', 'regular').eq('is_public', true),
    // whole_place of somebody else's retreat only closes the day; its name is never suggested for a post
    team ? db.from('year_items').select('id, title, status, layer, starts_on, ends_on, whole_place').in('status', ['held', 'confirmed']).gte('ends_on', from).lte('starts_on', plus(to, 60)) : none,
    team ? db.from('brain_steps').select('id, sort, layer, effort, title, why, unlocks, lead_id, initiative_id, parked, post_reason') : none,
    team && !order ? db.from('brain_checks').select(CHECK_COLUMNS) : none,
    team && !order ? db.rpc('brain_now') : none,
    team ? db.rpc('marketing_results') : none,
    // Not there before its database file is run
    db.from('marketing_missed').select('plan_id, what, url, to:moved_to(day, at)').order('decided_at', { ascending: false }).limit(1000),
    db.from('marketing_posting').select('at, is_on').order('at', { ascending: false }).limit(200),
    db.from('marketing_ideas').select('*').order('sort').order('created_at').limit(300),
    db.from('marketing_trials').select('*').order('created_at', { ascending: false }).limit(50),
  ])
  if (slots.error || rows.error || !slots.data?.length) return null
  const measures = new Map(((now.data ?? []) as Measure[]).map(m => [m.key, { ...m, value: m.value == null ? null : Number(m.value) }]))
  const reasonOf = new Map(((steps.data ?? []) as unknown as PlanStep[]).map(s => [s.id, s.post_reason]))
  const inOrder = order ? (await order).steps : path((steps.data ?? []) as Step[], ((checks.data ?? []) as Check[]).map(c => ({ ...c, target: c.target == null ? null : Number(c.target) })), measures)
  return {
    slots: slots.data as Slot[], rows: rows.data as PlanRow[], assets: (assets.data ?? []) as unknown as Asset[], folders: (folders.data ?? []) as Folder[],
    posts: (posts.data ?? []) as unknown as (Post & { plan_id: string | null })[], results: (results.data ?? []) as Result[], missed: (missed.data ?? []) as unknown as Missed[], now: clock,
    posting: ((turned.data ?? []) as Turned[]).map(t => ({ ...t, at: onOurClock(t.at) })).reverse(), ideas: (ideas.data ?? []) as Idea[], trials: trials.error ? undefined : (trials.data ?? []) as Trial[],
    program: {
      events: (events.data ?? []).map((e): PlanEvent => {
        const at = onOurClock(e.starts_at), end = e.ends_at ? onOurClock(e.ends_at) : null
        return { id: e.id, title: e.title, day: at.slice(0, 10), at: e.all_day ? null : at.slice(11), to: e.all_day ? null : end?.slice(11) ?? null }
      }),
      sessions: (sessions.data ?? []) as unknown as PlanSession[],
      years: ((years.data ?? []) as { id: string; title: string; status: string; layer: string; starts_on: string; ends_on: string; whole_place: boolean | null }[])
        // Dates that are only held aren't announced
        .map((y): PlanYear => ({ id: y.id, title: y.title, status: y.status, starts_on: y.starts_on, ends_on: y.ends_on, ours: y.layer === 'flagship' && y.status === 'confirmed',
          // A group from outside where nobody has decided yet: until then nobody is invited on its days
          whole: y.whole_place === true || (y.layer === 'outside' && y.whole_place === null) })),
      shut: (closing.data ?? []).map(e => closedByEvent(e, COMMUNITY_TZ)),
      noYears: !team,
      steps: inOrder.filter(s => s.layer !== 'goal').map((s): PlanStep => ({ id: s.id, title: s.title, state: s.state, post_reason: reasonOf.get(s.id) ?? null })),
    },
  }
}
