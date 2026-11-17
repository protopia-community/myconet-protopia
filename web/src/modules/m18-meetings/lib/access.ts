import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/core/lib/supabase/server'
import { isJoiningOrAbove, isOpsAdmin } from '@/core/lib/roles'
import { moduleOn } from '@/core/lib/modules'

/** Meetings pages: the module must be on, and the person a joining member or above */
export async function requireMeetingsAccess() {
  if (!moduleOn('meetings')) notFound()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')
  const { data: profile } = await supabase.from('user_profiles').select('role').eq('id', user.id).maybeSingle()
  const role = profile?.role ?? 'explorer'
  if (!isJoiningOrAbove(role)) redirect('/dashboard')
  return { supabase, user, role }
}

/**
 * Who may put action items on the board, set a meeting's circle and send its notes: circle leads,
 * project leads and admins (the same people the database lets create tasks on any project).
 */
export const canManageMeetingActions = (role: string): boolean => isOpsAdmin(role)

/** API routes: signed in + module on + allowed to manage meeting actions. Returns an error response or the person. */
export async function meetingManagerFromRequest() {
  const supabase = await createClient()
  if (!moduleOn('meetings')) return { error: { message: 'Not found', status: 404 } } as const
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: { message: 'Not signed in', status: 401 } } as const
  const { data: profile } = await supabase.from('user_profiles').select('role').eq('id', user.id).maybeSingle()
  if (!canManageMeetingActions(profile?.role ?? 'explorer')) {
    return { error: { message: 'Only circle leads, project leads and admins can do this.', status: 403 } } as const
  }
  return { supabase, user } as const
}
