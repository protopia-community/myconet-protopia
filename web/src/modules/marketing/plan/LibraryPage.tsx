import Link from 'next/link'
import { isAdmin } from '@/core/lib/roles'
import { createClient } from '@/core/lib/supabase/server'
import { EmptyState, PageHeader } from '@/core/components/v4'
import { isMarketingTeam } from '../assets'
import { postizOn } from '../postiz-server'
import { plus, wasOn } from './lib'
import { loadPlan, onOurClock } from './server'
import Library from './Library'

/** Finished posts that wait for a day (Roux, 2 Jan 2027). The files themselves are the marketing assets */
export default async function LibraryPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const title = <PageHeader title="Library" />
  if (!user) return <div className="v4-page">{title}<p className="v4-hint"><Link href="/auth/login?next=/marketing/library">Sign in</Link> to see it.</p></div>
  const now = onOurClock(Date.now()), today = now.slice(0, 10)
  const [{ data: me }, accepted] = await Promise.all([supabase.from('user_profiles').select('role').eq('id', user.id).maybeSingle(), supabase.rpc('can_add_finds')])
  const team = isMarketingTeam(me?.role ?? 'explorer')
  if (accepted.data !== true) return <div className="v4-page">{title}<EmptyState icon="image" title="For the community" text="It opens once you have a stay, a role or a task here." /></div>
  const ctx = await loadPlan(supabase, today, plus(today, 27), team)
  if (!ctx) return <div className="v4-page">{title}<EmptyState icon="image" title="Not ready yet" text="Try again in a few minutes." /></div>
  return <Library ctx={ctx} now={now} team={team} admin={isAdmin(me?.role ?? 'explorer')} goes={postizOn() && wasOn(ctx.posting, now)} userId={user.id} />
}
