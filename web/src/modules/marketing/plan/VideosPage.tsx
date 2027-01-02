import Link from 'next/link'
import { createClient } from '@/core/lib/supabase/server'
import { EmptyState, PageHeader } from '@/core/components/v4'
import { isMarketingTeam } from '../assets'
import { plus } from './lib'
import { loadPlan, onOurClock } from './server'
import Videos from './Videos'

/** The films to make next, one under the other, each with a short brief (Roux, 2 Jan 2027) */
export default async function VideosPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const title = <PageHeader title="Next videos" />
  if (!user) return <div className="v4-page">{title}<p className="v4-hint"><Link href="/auth/login?next=/marketing/videos">Sign in</Link> to see it.</p></div>
  const now = onOurClock(Date.now()), today = now.slice(0, 10)
  const [{ data: me }, accepted] = await Promise.all([supabase.from('user_profiles').select('role').eq('id', user.id).maybeSingle(), supabase.rpc('can_add_finds')])
  const team = isMarketingTeam(me?.role ?? 'explorer')
  if (accepted.data !== true) return <div className="v4-page">{title}<EmptyState icon="calendar" title="For the community" text="It opens once you have a stay, a role or a task here." /></div>
  const ctx = await loadPlan(supabase, today, plus(today, 34), team)
  const slot = ctx?.slots.find(s => s.id === 'film')
  if (!ctx || !slot) return <div className="v4-page">{title}<EmptyState icon="calendar" title="Not ready yet" text="Try again in a few minutes." /></div>
  const { data: maker } = slot.maker_id ? await supabase.from('user_profiles').select('first_name').eq('id', slot.maker_id).maybeSingle() : { data: null }
  return <Videos ctx={ctx} today={today} maker={maker?.first_name ?? null} team={team} mine={team || slot.maker_id === user.id} />
}
