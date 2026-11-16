import { createClient } from '@/core/lib/supabase/server'
import { redirect } from 'next/navigation'
import { isJoiningOrAbove } from '@/core/lib/roles'
import UploadClient from '@/modules/m18-meetings/UploadClient'

export default async function UploadMeetingPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase
    .from('user_profiles').select('role').eq('id', user.id).maybeSingle()
  const role = profile?.role ?? 'explorer'
  if (!isJoiningOrAbove(role)) redirect('/dashboard')

  return <UploadClient userId={user.id} />
}
