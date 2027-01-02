import { redirect } from 'next/navigation'
import { EmptyState, PageHeader } from '@/core/components/v4'
import { isMarketingTeam } from '@/modules/marketing/assets'
import { createClient } from '@/core/lib/supabase/server'
import GrowthPage from '@/modules/growth/GrowthPage'
import { loadGrowth } from '@/modules/growth/server'
import type { SupabaseClient } from '@supabase/supabase-js'
import { isAdmin } from '@/core/lib/roles'
import { readMoney } from '@/modules/money/lib'
import { readCounts } from '@/modules/sales/lib'
import type { Result } from '@/modules/marketing/plan/lib'

export const metadata = { title: 'Performance' }
export const dynamic = 'force-dynamic'

/** How marketing and sales are going, who comes in, who leaves, where they came from and which link brought them (admins and circle leads) */
export default async function Page() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login?next=/performance')
  const db = supabase as unknown as SupabaseClient, me = await supabase.from('user_profiles').select('role').eq('id', user.id).maybeSingle(), admin = isAdmin(me.data?.role ?? '')
  if (!isMarketingTeam(me.data?.role ?? '')) redirect('/dashboard')
  // Money is asked for only for admins; the database answers nobody else either
  const [growth, posts, deals, money] = await Promise.all([loadGrowth(supabase), db.rpc('marketing_results'), db.rpc('performance_now'), admin ? db.rpc('money_now') : null])
  if (!growth) {
    return (
      <div className="v4-page">
        <PageHeader title="Performance" />
        <EmptyState icon="sprout" title="The numbers can’t be read right now" text="If this page is new here, its database file still has to be run: 20270509900000_protopia_growth.sql." />
      </div>
    )
  }
  return <GrowthPage growth={growth} posts={posts.error ? null : (posts.data ?? []) as Result[]} deals={deals.error ? null : readCounts(deals.data)} money={money && !money.error ? readMoney(money.data) : null} admin={admin} app={(process.env.NEXT_PUBLIC_APP_URL || '').replace(/\/$/, '')} />
}
