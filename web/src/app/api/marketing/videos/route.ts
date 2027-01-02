import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/core/lib/supabase/server'
import { isMarketingTeam } from '@/modules/marketing/assets'
import { weekBrief } from '@/modules/marketing/plan/brief'
import { mondayOf, plan, plus, weekOf } from '@/modules/marketing/plan/lib'
import { onePage } from '@/modules/marketing/plan/pdf'
import { loadPlan } from '@/modules/marketing/plan/server'

/** GET ?week=2027-01-04: that week's films on one page, for whoever makes them. Read as the person who asks */
export async function GET(req: NextRequest) {
  const week = req.nextUrl.searchParams.get('week') ?? ''
  if (!/^\d{4}-\d{2}-\d{2}$/.test(week) || Number.isNaN(Date.parse(week))) return NextResponse.json({ error: 'Which week?' }, { status: 400 })
  const db = await createClient()
  const { data: { user } } = await db.auth.getUser()
  if (!user) return NextResponse.redirect(new URL('/auth/login?next=/marketing/plan', req.url))
  const [{ data: me }, accepted] = await Promise.all([db.from('user_profiles').select('role').eq('id', user.id).maybeSingle(), db.rpc('can_add_finds')])
  if (accepted.data !== true) return NextResponse.json({ error: 'This is for the community.' }, { status: 403 })
  const monday = mondayOf(week), ctx = await loadPlan(db, monday, plus(monday, 6), isMarketingTeam(me?.role ?? ''))
  if (!ctx) return NextResponse.json({ error: 'Not ready yet.' }, { status: 503 })
  const maker = ctx.slots.find(s => s.id === 'film')?.maker_id
  const { data: who } = maker ? await db.from('user_profiles').select('first_name').eq('id', maker).maybeSingle() : { data: null }
  const { title, lines } = weekBrief(plan(weekOf(monday), ctx).filter(i => i.slot.id === 'film'), ctx.program, who?.first_name ?? null, monday)
  return new NextResponse(onePage(lines, title), { headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `inline; filename="videos-${monday}.pdf"`, 'Cache-Control': 'no-store' } })
}
