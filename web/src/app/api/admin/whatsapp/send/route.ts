import { NextRequest, NextResponse } from 'next/server'
import { sendMessage, WhatsAppError, type Outgoing } from '@/modules/whatsapp/api'
import { whatsappAdmin, noStore } from '@/modules/whatsapp/gate'

/**
 * POST /api/admin/whatsapp/send { phone, text } or { phone, template: { name, language, params, preview } }: sends a
 * real WhatsApp message from the business number (admins only). A free-form text only within 24 hours of the person's
 * last message; the server checks that itself.
 */
export async function POST(req: NextRequest) {
  const gate = await whatsappAdmin()
  if (gate instanceof NextResponse) return gate
  const body = await req.json().catch(() => ({})) as { phone?: string; text?: string; template?: { name?: string; language?: string; params?: string[]; preview?: string } }
  const phone = String(body.phone ?? '').trim()
  if (!/^\+?\d{6,20}$/.test(phone)) return NextResponse.json({ error: 'No valid phone number.' }, { status: 400 })
  let out: Outgoing
  if (body.template) {
    const t = body.template
    if (!t.name || !t.language) return NextResponse.json({ error: 'Choose a template.' }, { status: 400 })
    out = { kind: 'template', name: t.name, language: t.language, params: (t.params ?? []).map(String), preview: t.preview?.slice(0, 4096) }
  } else {
    out = { kind: 'text', text: String(body.text ?? '') }
  }
  try {
    const sent = await sendMessage(gate.db, phone, out, 'portal')
    return NextResponse.json(sent, { headers: noStore })
  } catch (e) {
    const status = e instanceof WhatsAppError ? e.status : 500
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Could not send.' }, { status })
  }
}
