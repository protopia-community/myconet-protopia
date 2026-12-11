import type { SupabaseClient } from '@supabase/supabase-js'
import { windowFrom } from './rules'

/**
 * Sending on WhatsApp, on the server only, through Protopia's website (the Lovable app that holds the WhatsApp Business
 * connection): its /api/public/whatsapp/* endpoints send through Lovable's connector gateway, so the portal needs no
 * Meta token. Settings: WHATSAPP_SITE_URL (default https://protopia-community-hub.lovable.app) and
 * WHATSAPP_PORTAL_SECRET (the same value as the website's WHATSAPP_PORTAL_SECRET). The website writes each message it
 * sends to whatsapp_messages itself (source 'portal'), so it shows in the chat and its status updates arrive.
 */

export class WhatsAppError extends Error {
  constructor(message: string, public status = 502) { super(message) }
}

const DEFAULT_SITE = 'https://protopia-community-hub.lovable.app'

function config() {
  const secret = process.env.WHATSAPP_PORTAL_SECRET ?? ''
  if (!secret) throw new WhatsAppError('Set WHATSAPP_PORTAL_SECRET (the same value as on the website) to send WhatsApp messages.', 503)
  return { site: (process.env.WHATSAPP_SITE_URL || DEFAULT_SITE).replace(/\/$/, ''), secret }
}

/** A call to the website's WhatsApp endpoints, with the shared secret */
export async function site(path: string, init?: RequestInit): Promise<Response> {
  const { site: base, secret } = config()
  try {
    return await fetch(`${base}/api/public/whatsapp${path}`, {
      ...init,
      headers: { Authorization: `Bearer ${secret}`, ...(init?.body ? { 'Content-Type': 'application/json' } : {}), ...(init?.headers ?? {}) },
      cache: 'no-store',
    })
  } catch {
    throw new WhatsAppError('Could not reach the website to send on WhatsApp.')
  }
}

async function errorOf(res: Response, what: string): Promise<WhatsAppError> {
  const body = await res.json().catch(() => ({})) as { error?: string; message?: string }
  if (res.status === 401 || res.status === 403) return new WhatsAppError('The website refused the portal: WHATSAPP_PORTAL_SECRET doesn’t match the website’s.', 502)
  return new WhatsAppError(`${what}: ${body.error ?? body.message ?? `the website answered ${res.status}`}`)
}

export interface Template {
  name: string
  language: string
  category: string
  body: string
  /** How many {{n}} values the body needs */
  params: number
}

/** The approved templates of the business account, as the website lists them */
export async function listTemplates(): Promise<Template[]> {
  const res = await site('/templates')
  if (res.status === 404) throw new WhatsAppError('Template list not available yet.', 404)
  if (!res.ok) throw await errorOf(res, 'Could not list the templates')
  type Raw = { name: string; language?: string | { code?: string }; category?: string; status?: string; body?: string; components?: { type: string; text?: string }[] }
  const body = await res.json().catch(() => ({})) as { templates?: Raw[]; data?: Raw[] }
  const out: Template[] = []
  for (const t of body.templates ?? body.data ?? []) {
    if (t.status && t.status.toUpperCase() !== 'APPROVED') continue
    const text = t.body ?? t.components?.find(c => c.type?.toUpperCase() === 'BODY')?.text ?? ''
    const language = typeof t.language === 'string' ? t.language : t.language?.code ?? ''
    out.push({ name: t.name, language, category: (t.category ?? '').toUpperCase(), body: text, params: new Set(text.match(/\{\{\s*\w+\s*\}\}/g) ?? []).size })
  }
  return out.sort((a, b) => a.name.localeCompare(b.name) || a.language.localeCompare(b.language))
}

/** A voice note, photo, video, sticker or file, by WhatsApp's media id */
export async function fetchMedia(mediaId: string): Promise<{ bytes: ArrayBuffer; mime: string }> {
  const res = await site(`/media/${encodeURIComponent(mediaId)}`)
  if (res.status === 404) throw new WhatsAppError('This file isn’t available (the website can’t fetch media yet, or WhatsApp no longer has it).', 404)
  if (!res.ok) throw await errorOf(res, 'Could not fetch the file')
  return { bytes: await res.arrayBuffer(), mime: res.headers.get('content-type') ?? '' }
}

export type Outgoing =
  | { kind: 'text'; text: string }
  | { kind: 'template'; name: string; language: string; params: string[] }

/** When the person last wrote to the business number, or null */
export async function lastInboundAt(db: SupabaseClient, phone: string): Promise<string | null> {
  const { data } = await db.from('whatsapp_messages').select('provider_timestamp, created_at')
    .eq('contact_phone', phone).in('direction', ['inbound', 'incoming', 'in', 'received']).neq('message_type', 'reaction')
    .order('created_at', { ascending: false }).limit(1).maybeSingle()
  return data ? (data.provider_timestamp ?? data.created_at) : null
}

/**
 * Sends one message through the website. A free-form text is refused outside the 24-hour window (checked here, whatever
 * the page thought). `clientRef` makes it safe to retry: the website sends each reference once.
 */
export async function sendMessage(db: SupabaseClient, phone: string, out: Outgoing, clientRef: string):
  Promise<{ id: string | null; waMessageId: string | null; status: string }> {
  const to = phone.replace(/[^\d]/g, '')
  if (!to) throw new WhatsAppError('No phone number.', 400)
  if (out.kind === 'text') {
    if (!out.text.trim()) throw new WhatsAppError('The message is empty.', 400)
    if (out.text.length > 4096) throw new WhatsAppError('WhatsApp messages are at most 4,096 characters.', 400)
    if (!windowFrom(await lastInboundAt(db, phone)).open) {
      throw new WhatsAppError('More than 24 hours since their last message: only an approved template can be sent.', 409)
    }
  }
  const payload = out.kind === 'text'
    ? { to, text: out.text, client_ref: clientRef }
    : {
        to,
        client_ref: clientRef,
        template: {
          name: out.name,
          language: out.language,
          ...(out.params.length ? { components: [{ type: 'body', parameters: out.params.map(text => ({ type: 'text', text })) }] } : {}),
        },
      }
  const res = await site('/send', { method: 'POST', body: JSON.stringify(payload) })
  if (!res.ok) throw await errorOf(res, 'Not sent')
  const r = await res.json().catch(() => ({})) as { id?: string; status?: string; wa_message_id?: string; error?: string | { message?: string } }
  if (r.error || r.status === 'failed') {
    const msg = typeof r.error === 'string' ? r.error : r.error?.message
    throw new WhatsAppError(`Not sent: ${msg ?? 'WhatsApp refused the message.'}`)
  }
  return { id: r.id ?? null, waMessageId: r.wa_message_id ?? null, status: r.status ?? 'sent' }
}
