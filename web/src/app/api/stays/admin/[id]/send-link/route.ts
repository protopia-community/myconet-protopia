import { NextResponse } from 'next/server'
import { createServiceClient } from '@/core/lib/supabase/service'
import { staysTeamApi } from '@/modules/m20-stays/admin/api-auth'
import { toGuest } from '@/modules/m20-stays/lib/messages'
import { tellBooker } from '@/modules/m20-stays/lib/notify'

/** The team sends the booker their private link again (a stay added by hand, or a link never opened) */
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const gate = await staysTeamApi()
  if (gate instanceof NextResponse) return gate
  const { id } = await params
  const { data: stay } = await gate.mine.from('stays').select('id, check_in, check_out, nothing_free, item_id').eq('id', id).maybeSingle()
  if (!stay) return NextResponse.json({ error: 'No such stay.' }, { status: 404 })
  await tellBooker(createServiceClient(), id, link => (stay.nothing_free && !stay.item_id ? toGuest.waitingList(stay, link) : toGuest.requestSent(stay, link)))
  return NextResponse.json({ ok: true })
}
