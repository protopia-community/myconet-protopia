import { createClient } from '@/core/lib/supabase/server'
import { redirect } from 'next/navigation'
import { isAdmin, isCircleAdmin } from '@/core/lib/roles'
import UsersAdminClient from '@/modules/admin/UsersAdminClient'
import { loadUsersAdmin } from '@/modules/admin/users-server'

/** Admin › People: everyone's role and the circles they lead or belong to, with the assistant's questions as a tab (was Admin ›
 *  Permissions, which redirects here with the v4 look). Circle leads can look; only admins change it */
export default async function AdminPeoplePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase.from('user_profiles').select('role').eq('id', user.id).maybeSingle()
  const role = profile?.role ?? 'explorer'
  if (!isCircleAdmin(role)) redirect('/dashboard')

  return <UsersAdminClient {...await loadUsersAdmin(supabase)} title="People" readOnly={!isAdmin(role)} />
}
