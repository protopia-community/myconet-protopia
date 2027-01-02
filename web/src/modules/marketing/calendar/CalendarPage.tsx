import Link from 'next/link'
import type { SupabaseClient } from '@supabase/supabase-js'
import { EmptyState, PageHeader } from '@/core/components/v4'
import { createClient } from '@/core/lib/supabase/server'
import { isMarketingTeam } from '../assets'
import { onOurClock } from '../plan/server'
import CalendarView from './CalendarView'
import { COLUMNS, nextMonth, reach, themesOf, type Entry, type Planned } from './lib'

/** The content calendar, a month at a time, beside what the posting plan has on those days (the sales lead, 2 Jan 2027) */
export default async function CalendarPage({ searchParams }: { searchParams: Promise<{ month?: string }> }) {
  const sp = await searchParams, supabase = await createClient(), db = supabase as unknown as SupabaseClient
  const { data: { user } } = await supabase.auth.getUser()
  const title = <PageHeader title="Content calendar" />
  if (!user) return <div className="v4-page">{title}<p className="v4-hint"><Link href="/auth/login?next=/marketing/calendar">Sign in</Link> to see it.</p></div>
  const today = onOurClock(Date.now()).slice(0, 10), month = sp.month && /^20\d\d-(0[1-9]|1[0-2])$/.test(sp.month) ? `${sp.month}-01` : `${today.slice(0, 7)}-01`, [from, to] = reach(month)
  const [me, accepted, entries, before, plan] = await Promise.all([
    supabase.from('user_profiles').select('role').eq('id', user.id).maybeSingle(), supabase.rpc('can_add_finds'),
    db.from('marketing_calendar').select(COLUMNS).gte('day', from).lte('day', to).order('day'),
    db.from('marketing_calendar').select('day, theme').lt('day', from).order('day', { ascending: false }).limit(40),
    db.from('marketing_plan').select('day, slot, topic, state, asset:marketing_assets(name)').gte('day', from).lte('day', to),
  ])
  if (accepted.data !== true) return <div className="v4-page">{title}<EmptyState icon="calendar" title="For the community" text="It opens once you have a stay, a role or a task here." /></div>
  if (entries.error) return <div className="v4-page">{title}<EmptyState icon="calendar" title="Not ready yet" text="Try again in a few minutes." /></div>
  // The themes of the newest month before this one that has any
  const old = (before.data ?? []) as Pick<Entry, 'day' | 'theme'>[], last = old[0] && [0, -1].map(n => nextMonth(`${old[0].day.slice(0, 7)}-01`, n)).find(m => { const [a, b] = reach(m); return old[0].day >= a && old[0].day <= b })
  return <CalendarView key={month} month={month} today={today} entries={entries.data as unknown as Entry[]} themes={last ? themesOf(old, last) : []} team={isMarketingTeam(me.data?.role ?? '')}
    plan={((plan.data ?? []) as unknown as (Omit<Planned, 'asset'> & { asset: { name: string } | null })[]).map(p => ({ ...p, asset: p.asset?.name ?? null }))} />
}
