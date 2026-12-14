import { NextResponse } from 'next/server'
import { staysTeamApi } from '@/modules/m20-stays/admin/api-auth'
import { loadStay } from '@/modules/m20-stays/admin/admin-server'

/**
 * One stay as its page shows it, read again after an action on the page (Save, Confirm, a payment checked), so the
 * page shows the new state without a reload and keeps what's typed in its forms (a live test).
 */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const gate = await staysTeamApi()
  if (gate instanceof NextResponse) return gate
  const { id } = await params
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: 'No such stay.' }, { status: 404 })
  const d = await loadStay(gate.mine, id)
  if (!d) return NextResponse.json({ error: 'No such stay.' }, { status: 404 })
  return NextResponse.json(d, { headers: { 'cache-control': 'no-store' } })
}

/** An admin deletes a stay (a test, a duplicate, a mistake): out of the portal, kept in public.stays_deleted, which only
 *  the server reads. The database does it in one step and decides who may (public.stay_delete) */
export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const gate = await staysTeamApi({ admin: true })
  if (gate instanceof NextResponse) return gate
  const { id } = await params
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: 'No such stay.' }, { status: 404 })
  const { error } = await gate.mine.rpc('stay_delete', { p_stay: id })
  if (error) return NextResponse.json({ error: error.message }, { status: error.code === 'P0002' ? 404 : error.code === '42501' ? 403 : 400 })
  return NextResponse.json({ ok: true })
}
