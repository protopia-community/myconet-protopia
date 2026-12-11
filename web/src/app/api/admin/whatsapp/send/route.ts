import { NextRequest, NextResponse } from 'next/server'
import { sendMessage, WhatsAppError, type Outgoing } from '@/modules/whatsapp/api'
import { whatsappAdmin, noStore } from '@/modules/whatsapp/gate'

/**
 * POST /api/admin/whatsapp/send { phone, client_ref, text } or { phone, client_ref, template: { name, language, params } }:
 * sends a real WhatsApp message from the business number, through the website (admins only). A free-form text only
 * within 24 hours of the person's last message; the server checks that itself. The page makes one client_ref per
 * message, so a retry never sends it twice.
 */
export async function POST(req: NextRequest) {
  const gate = await whatsappAdmin()
  if (gate instanceof NextResponse) return gate
  const body = await req.json().catch(() => ({})) as { phone?: string; client_ref?: string; text?: string; template?: { name?: string; language?: string; params?: string[] } }
  const phone = String(body.phone ?? '').trim()
  if (!/^\+?\d{6,20}$/.test(phone)) return NextResponse.json({ error: 'No valid phone number.' }, { status: 400 })
  let out: Outgoing
  if (body.template) {
    const t = body.template
    if (!t.name || !t.language) return NextResponse.json({ error: 'Choose a template.' }, { status: 400 })
    out = { kind: 'template', name: t.name, language: t.language, params: (t.params ?? []).map(String) }
  } else {
    out = { kind: 'text', text: String(body.text ?? '') }
  }
  try {
    const ref = /^[\w-]{8,80}$/.test(body.client_ref ?? '') ? `portal-${body.client_ref}` : `portal-${crypto.randomUUID()}`
    const sent = await sendMessage(gate.db, phone, out, ref)
    return NextResponse.json(sent, { headers: noStore })
  } catch (e) {
    const status = e instanceof WhatsAppError ? e.status : 500
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Could not send.' }, { status })
  }
}
