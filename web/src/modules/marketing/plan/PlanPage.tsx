import Link from 'next/link'
import { createClient } from '@/core/lib/supabase/server'
import { isAdmin } from '@/core/lib/roles'
import { EmptyState, PageHeader } from '@/core/components/v4'
import { isMarketingTeam } from '../assets'
import { postizOn } from '../postiz-server'
import { lately, lostOnes, wasOn, mondayOf, plan, plus, weekOf } from './lib'
import { loadPlan, onOurClock } from './server'
import PlanView from './PlanView'
import { COLUMNS, type Entry } from '../calendar/lib'
import type { SupabaseClient } from '@supabase/supabase-js'

/** Which post goes out when, a week at a time (Roux, 1 Jan 2027). Nothing leaves without a yes */
export default async function PlanPage({ searchParams }: { searchParams: Promise<{ week?: string; post?: string }> }) {
  const sp = await searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const title = <PageHeader title="Posting plan" />
  if (!user) return <div className="v4-page">{title}<p className="v4-hint"><Link href="/auth/login?next=/marketing/plan">Sign in</Link> to see it.</p></div>
  const now = onOurClock(Date.now()), today = now.slice(0, 10), asked = sp.week && /^\d{4}-\d{2}-\d{2}$/.test(sp.week) && !Number.isNaN(Date.parse(sp.week)) ? sp.week : today
  const first = mondayOf(today)
  const monday = [plus(first, -7 * 8), [mondayOf(asked), plus(first, 7 * 26)].sort()[0]].sort()[1]
  const [{ data: me }, accepted] = await Promise.all([supabase.from('user_profiles').select('role').eq('id', user.id).maybeSingle(), supabase.rpc('can_add_finds')])
  const role = me?.role ?? 'explorer', team = isMarketingTeam(role)
  if (accepted.data !== true) return <div className="v4-page">{title}<EmptyState icon="calendar" title="For the community" text="It opens once you have a stay, a role or a task here." /></div>
  const [ctx, people, meant] = await Promise.all([loadPlan(supabase, monday, plus(monday, 6), team), supabase.from('user_profiles').select('id, first_name, username').eq('approved', true).order('first_name'),
    // What the content calendar says for these days; not there before its database file is run
    (supabase as unknown as SupabaseClient).from('marketing_calendar').select(COLUMNS).gte('day', monday).lte('day', plus(monday, 6)).neq('state', 'skipped')])
  if (!ctx) return <div className="v4-page">{title}<EmptyState icon="calendar" title="Not ready yet" text="Try again in a few minutes." /></div>
  return (
    <PlanView key={monday} meant={(meant.data ?? []) as unknown as Entry[]} monday={monday} now={now} items={plan(weekOf(monday), ctx)} lost={team && monday === first ? lostOnes(plan(lately(today), ctx), ctx, now) : null} ctx={ctx} team={team} admin={isAdmin(role)} userId={user.id} postiz={postizOn()} posting={postizOn() && wasOn(ctx.posting, now)}
      openPost={sp.post ?? null}
      people={(people.data ?? []).map(p => ({ id: p.id, name: p.first_name || p.username || '' })).filter(p => p.name)} />
  )
}
