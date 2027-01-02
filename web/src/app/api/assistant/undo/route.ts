import { NextRequest, NextResponse } from 'next/server'
import type { SupabaseClient } from '@supabase/supabase-js'
import { createClient } from '@/core/lib/supabase/server'
import { createServiceClient } from '@/core/lib/supabase/service'

/** POST /api/assistant/undo { id }: take back one of your own changes the assistant made. The database checks whose it is */
export async function POST(req: NextRequest) {
  const { id } = await req.json().catch(() => ({})) as { id?: unknown }
  const { data: { user } } = await (await createClient()).auth.getUser()
  if (!user) return NextResponse.json({ error: 'Sign in first.' }, { status: 401 })
  if (typeof id !== 'string') return NextResponse.json({ error: 'Which change?' }, { status: 400 })
  const db = createServiceClient() as unknown as SupabaseClient
  const { data: c } = await db.from('hub_calls').select('tool').eq('id', id).eq('user_id', user.id).maybeSingle()
  if (c?.tool !== 'change') return NextResponse.json({ error: 'That isn\u2019t something to undo here.' }, { status: 400 })
  const { data, error } = await db.rpc('hub_call', { p_user: user.id, p_surface: 'portal', p_tool: 'undo', p_args: { id } })
  const wrong = error?.message ?? (data as { error?: string } | null)?.error
  return wrong ? NextResponse.json({ error: wrong }, { status: 400 }) : NextResponse.json({ ok: true, after: (data as { after?: string }).after ?? null })
}
