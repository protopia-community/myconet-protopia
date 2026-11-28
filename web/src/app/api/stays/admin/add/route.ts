import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/core/lib/supabase/service'
import { staysTeamApi } from '@/modules/m20-stays/admin/api-auth'
import { createStay } from '@/modules/m20-stays/lib/create'
import { parseStayInput } from '@/modules/m20-stays/lib/input'

/**
 * Add a stay by hand (admins): for a request from the old website form or WhatsApp, with the same fields as the
 * booking. The admin vouches for the emails, so everyone gets a placeholder profile at once. Nothing is emailed:
 * the admin decides when to send the private link (the stay's page).
 */
export async function POST(req: NextRequest) {
  const gate = await staysTeamApi({ admin: true })
  if (gate instanceof NextResponse) return gate
  const body = await req.json().catch(() => ({})) as Record<string, unknown>
  const parsed = parseStayInput(body, { needEmail: true })
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 })
  const channel = typeof body.source === 'string' && body.source.trim() ? body.source.trim().toLowerCase().slice(0, 40) : 'website-form'
  try {
    const stay = await createStay(createServiceClient(), parsed.value, {
      enteredVia: 'hand', createdBy: gate.userId, vouched: true,
      source: { channel, by: null, note: typeof body.sourceNote === 'string' ? body.sourceNote.slice(0, 200) : null },
    })
    return NextResponse.json({ ok: true, id: stay.id, ref: stay.ref })
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : String(e) }, { status: 500 })
  }
}
