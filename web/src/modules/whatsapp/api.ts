import type { SupabaseClient } from '@supabase/supabase-js'
import { windowFrom } from './rules'

/**
 * Sending on WhatsApp's Cloud API, on the server only. Needs WHATSAPP_ACCESS_TOKEN (the token the main website's
 * webhook uses), WHATSAPP_PHONE_NUMBER_ID (the business number's id in Meta, not the number itself) and, for the
 * template list, WHATSAPP_BUSINESS_ACCOUNT_ID. Every message sent from the portal is also written to whatsapp_messages
 * (source 'portal' or 'auto'), so it shows in the chat; the webhook then updates its delivered/read status.
 */

const GRAPH = () => `https://graph.facebook.com/${process.env.WHATSAPP_GRAPH_VERSION || 'v21.0'}`

export class WhatsAppError extends Error {
  constructor(message: string, public status = 502) { super(message) }
}

function config(...need: ('token' | 'phone' | 'waba')[]) {
  const c = {
    token: process.env.WHATSAPP_ACCESS_TOKEN ?? '',
    phone: process.env.WHATSAPP_PHONE_NUMBER_ID ?? '',
    waba: process.env.WHATSAPP_BUSINESS_ACCOUNT_ID ?? '',
  }
  const names = { token: 'WHATSAPP_ACCESS_TOKEN', phone: 'WHATSAPP_PHONE_NUMBER_ID', waba: 'WHATSAPP_BUSINESS_ACCOUNT_ID' }
  const missing = need.filter(n => !c[n]).map(n => names[n])
  if (missing.length) throw new WhatsAppError(`Set ${missing.join(' and ')} to ${need.includes('waba') ? 'list templates' : 'send WhatsApp messages'}.`, 503)
  return c
}

async function graph<T>(path: string, init?: RequestInit): Promise<T> {
  const { token } = config('token')
  const res = await fetch(`${GRAPH()}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
    cache: 'no-store',
  })
  const body = await res.json().catch(() => ({})) as { error?: { message?: string; error_user_msg?: string; code?: number } }
  if (!res.ok) {
    const e = body.error
    // 131047: outside the 24-hour window
    const msg = e?.code === 131047 ? 'More than 24 hours since their last message: only an approved template can be sent.' : e?.error_user_msg || e?.message
    throw new WhatsAppError(`WhatsApp said: ${msg ?? res.status}`)
  }
  return body as T
}

export interface Template {
  name: string
  language: string
  category: string
  body: string
  /** How many {{n}} values the body needs */
  params: number
}

/** The approved templates of the business account */
export async function listTemplates(): Promise<Template[]> {
  const { waba } = config('token', 'waba')
  const out: Template[] = []
  type Page = { data: { name: string; language: string; category: string; status: string; components?: { type: string; text?: string }[] }[]; paging?: { next?: string; cursors?: { after?: string } } }
  let after = ''
  for (let i = 0; i < 5; i++) {
    const page = await graph<Page>(`/${waba}/message_templates?status=APPROVED&limit=100&fields=name,language,category,status,components${after ? `&after=${after}` : ''}`)
    for (const t of page.data) {
      if (t.status !== 'APPROVED') continue
      const body = t.components?.find(c => c.type === 'BODY')?.text ?? ''
      const params = new Set(body.match(/\{\{\s*\w+\s*\}\}/g) ?? []).size
      out.push({ name: t.name, language: t.language, category: t.category, body, params })
    }
    after = page.paging?.next ? page.paging.cursors?.after ?? '' : ''
    if (!after) break
  }
  return out.sort((a, b) => a.name.localeCompare(b.name) || a.language.localeCompare(b.language))
}

export type Outgoing =
  | { kind: 'text'; text: string }
  | { kind: 'template'; name: string; language: string; params: string[]; preview?: string }

/** When the person last wrote to the business number, or null */
export async function lastInboundAt(db: SupabaseClient, phone: string): Promise<string | null> {
  const { data } = await db.from('whatsapp_messages').select('provider_timestamp, created_at')
    .eq('contact_phone', phone).in('direction', ['inbound', 'incoming', 'in', 'received']).neq('message_type', 'reaction')
    .order('created_at', { ascending: false }).limit(1).maybeSingle()
  return data ? (data.provider_timestamp ?? data.created_at) : null
}

/**
 * Sends one message and writes it to whatsapp_messages. A free-form text is refused outside the 24-hour window
 * (checked here, whatever the page thought). Returns WhatsApp's message id and a warning if the row couldn't be saved.
 */
export async function sendMessage(db: SupabaseClient, phone: string, out: Outgoing, source: 'portal' | 'auto'):
  Promise<{ waMessageId: string; warning?: string }> {
  const to = phone.replace(/[^\d]/g, '')
  if (!to) throw new WhatsAppError('No phone number.', 400)
  if (out.kind === 'text') {
    if (!out.text.trim()) throw new WhatsAppError('The message is empty.', 400)
    if (out.text.length > 4096) throw new WhatsAppError('WhatsApp messages are at most 4,096 characters.', 400)
    if (!windowFrom(await lastInboundAt(db, phone)).open) {
      throw new WhatsAppError('More than 24 hours since their last message: only an approved template can be sent.', 409)
    }
  }
  const { phone: phoneId } = config('token', 'phone')
  const payload = out.kind === 'text'
    ? { type: 'text', text: { body: out.text, preview_url: /https?:\/\//.test(out.text) } }
    : {
        type: 'template',
        template: {
          name: out.name,
          language: { code: out.language },
          ...(out.params.length ? { components: [{ type: 'body', parameters: out.params.map(text => ({ type: 'text', text })) }] } : {}),
        },
      }
  const res = await graph<{ messages?: { id: string }[] }>(`/${phoneId}/messages`, {
    method: 'POST',
    body: JSON.stringify({ messaging_product: 'whatsapp', recipient_type: 'individual', to, ...payload }),
  })
  const waMessageId = res.messages?.[0]?.id ?? ''
  const now = new Date().toISOString()
  const { error } = await db.from('whatsapp_messages').insert({
    direction: 'outbound',
    source,
    wa_message_id: waMessageId || null,
    contact_phone: phone,
    message_type: out.kind,
    body: out.kind === 'text' ? out.text : out.preview ?? null,
    template_name: out.kind === 'template' ? out.name : null,
    template_language: out.kind === 'template' ? out.language : null,
    status: 'sent',
    provider_timestamp: now,
    sent_at: now,
    raw: { to, ...payload, sent_by: source },
  })
  return { waMessageId, warning: error ? `Sent, but not saved to the chat: ${error.message}` : undefined }
}
