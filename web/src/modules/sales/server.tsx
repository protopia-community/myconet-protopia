import type { SupabaseClient } from '@supabase/supabase-js'
import { redirect } from 'next/navigation'
import { EmptyState, PageHeader } from '@/core/components/v4'
import { isAdmin } from '@/core/lib/roles'
import { createClient } from '@/core/lib/supabase/server'
import { readSales } from './lib'

/** The viewer, when they're an admin; anyone else goes elsewhere. The database checks it again on every read */
export async function salesAdmin(next: string): Promise<SupabaseClient> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect(`/auth/login?next=${next}`)
  const { data: me } = await supabase.from('user_profiles').select('role').eq('id', user.id).maybeSingle()
  if (!isAdmin(me?.role ?? '')) redirect('/dashboard')
  return supabase as unknown as SupabaseClient
}
export async function loadSales(db: SupabaseClient) {
  const { data, error } = await db.rpc('sales_now')
  return error ? null : readSales(data)
}
export const NotYet = ({ title = 'Sales' }: { title?: string }) => (
  <div className="v4-page">
    <PageHeader title={title} />
    <EmptyState icon="coins" title="The numbers can’t be read right now" text="Try again in a minute. If this page is new here, its database file still has to be run." />
  </div>
)
