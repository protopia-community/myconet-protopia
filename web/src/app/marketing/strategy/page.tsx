import { redirect } from 'next/navigation'
import { EmptyState, PageHeader } from '@/core/components/v4'
import { createClient } from '@/core/lib/supabase/server'
import { isMarketingTeam } from '@/modules/marketing/assets'
import PlanTabs from '@/modules/marketing/plan/PlanTabs'
import { loadStrategy } from '@/modules/strategy/server'
import StrategyText from '@/modules/strategy/StrategyText'
import '@/modules/marketing/marketing.css'
import '@/modules/marketing/plan/plan.css'

export const metadata = { title: 'Marketing strategy' }
export const dynamic = 'force-dynamic'

/** What we say, why and when, with its earlier versions: everyone here reads it, the team changes it */
export default async function Page() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login?next=/marketing/strategy')
  const [{ data: me }, accepted, texts] = await Promise.all([supabase.from('user_profiles').select('role').eq('id', user.id).maybeSingle(), supabase.rpc('can_add_finds'), loadStrategy(supabase, 'marketing')])
  const ok = accepted.data === true
  return (
    <div className="v4-page v4-page--wide mkt">
      <PageHeader title="Marketing strategy" subtitle="What we talk about, why, on which day, and how we sound." />
      {ok && texts ? <><PlanTabs at="strategy" /><StrategyText which="marketing" texts={texts} may={isMarketingTeam(me?.role ?? '')} /></>
        : <EmptyState icon="file" title={ok ? 'Not ready yet' : 'For the community'} text={ok ? 'Try again in a few minutes.' : 'It opens once you have a stay, a role or a task here.'} />}
    </div>
  )
}
