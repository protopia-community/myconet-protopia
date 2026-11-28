/**
 * What Wise says came in (step 7), server only: the payments reader (payments-reader/wise-reader.gs) posts each
 * "you received" email's facts; this keeps each email once, finds the stay by its reference (PROTO-4821) and records
 * the money on it. Nothing here marks a payment checked: an admin's Checked decides. An email with no stay waits as
 * "money with no stay found" until an admin matches it (matchIncoming) or sets it aside.
 */
import type { SupabaseClient } from '@supabase/supabase-js'
import { appUrl, sendStayMessage, teamEmails } from './mail'
import type { StayMessage } from './messages'
import { logStay } from './server'
import { money, partyName } from './show'
import type { StayPaymentRow, StayPersonRow, StayRow } from './types'

export interface IncomingFacts {
  messageId: string
  receivedAt: string | null
  amount: number | null
  currency: string | null
  sender: string | null
  reference: string | null
  subject: string | null
}

const str = (v: unknown, max: number) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : null)

/** One email's facts as the reader sends them, cleaned; null when there's no message id to keep it by */
export function parseIncoming(raw: unknown): IncomingFacts | null {
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  const messageId = str(o.messageId, 200)
  if (!messageId) return null
  const amount = typeof o.amount === 'number' ? o.amount : typeof o.amount === 'string' ? Number(o.amount.replace(/[^\d.]/g, '')) : NaN
  const currency = str(o.currency, 10)?.toUpperCase() ?? null
  const at = str(o.receivedAt, 40)
  return {
    messageId,
    receivedAt: at && !Number.isNaN(Date.parse(at)) ? new Date(at).toISOString() : null,
    amount: Number.isFinite(amount) && amount >= 0 && amount < 1e10 ? Math.round(amount * 100) / 100 : null,
    currency: currency && /^[A-Z]{3}$/.test(currency) ? currency : null,
    sender: str(o.sender, 200),
    reference: str(o.reference, 200),
    subject: str(o.subject, 300),
  }
}

/** The stay's reference in what the payer wrote, or in the subject: PROTO-4821, proto 4821, PROTO4821 */
export function findRef(prefix: string, ...texts: (string | null)[]): string | null {
  const re = new RegExp(`\\b${prefix.replace(/[^A-Za-z0-9]/g, '')}[\\s_-]?(\\d{4,6})\\b`, 'i')
  for (const t of texts) {
    const m = t?.match(re)
    if (m) return `${prefix.toUpperCase()}-${m[1]}`
  }
  return null
}

const wiseTeam = (name: string, amount: string, ref: string, url: string): StayMessage => ({
  subject: `Wise received ${amount} for ${ref} (${name})`,
  lines: ['It matches the stay\'s reference. Look at it, then tap Checked.'],
  button: { label: 'Open the stay', url },
})

/**
 * Records the money on the stay: a guest's "I paid" that Wise hasn't confirmed yet gets what Wise saw; otherwise a
 * new payment with source "wise-email". Never checked. Returns the payment's id.
 */
async function recordOnStay(service: SupabaseClient, f: IncomingFacts, stay: StayRow, by: string | null): Promise<string | null> {
  const seen = { amount: f.amount, currency: f.currency, sender: f.sender, reference: f.reference, received_at: f.receivedAt, message_id: f.messageId }
  const { data: pays } = await service.from('stay_payments').select('*').eq('stay_id', stay.id).order('created_at')
  const list = (pays ?? []) as StayPaymentRow[]
  // A guest's "I paid" for about this amount, not yet seen in Wise
  const claim = list.find(p => p.claimed_at && !p.checked_at && !p.wise_seen && (f.amount === null || p.amount === null || Math.abs(Number(p.amount) - f.amount) < 1))
  let paymentId: string | null = null
  if (claim) {
    await service.from('stay_payments').update({ wise_seen: seen, wise_seen_at: new Date().toISOString() }).eq('id', claim.id)
    paymentId = claim.id
  } else {
    const checked = list.filter(p => p.checked_at).reduce((n, p) => n + Number(p.amount ?? 0), 0)
    const kind = checked > 0 ? 'balance' : stay.total_amount !== null && f.amount !== null && f.amount >= Number(stay.total_amount) ? 'full' : 'deposit'
    const { data } = await service.from('stay_payments').insert({
      stay_id: stay.id, kind, source: 'wise-email', amount: f.amount, currency: f.currency ?? stay.currency,
      wise_seen: seen, wise_seen_at: new Date().toISOString(),
    }).select('id').single()
    paymentId = data?.id ?? null
  }
  await logStay(service, stay.id, 'wise', {
    by, body: `Wise received ${money(f.amount, f.currency ?? stay.currency)}${f.sender ? ` from ${f.sender}` : ''}${by ? ' (matched by hand)' : ''}`,
    data: { message_id: f.messageId, payment: paymentId },
  })
  const { data: people } = await service.from('stay_people').select('*').eq('stay_id', stay.id).order('sort_order')
  await sendStayMessage(service, stay.id, await teamEmails(service),
    wiseTeam(partyName((people ?? []) as StayPersonRow[]), money(f.amount, f.currency ?? stay.currency), stay.ref, `${appUrl()}/admin/stays/${stay.id}`), 'team')
  return paymentId
}

export type IncomingResult = 'matched' | 'unmatched' | 'duplicate' | 'error'

/** One email from the reader: kept once, matched by reference when it names a stay */
export async function takeIncoming(service: SupabaseClient, f: IncomingFacts, prefix: string): Promise<IncomingResult> {
  const { data: row, error } = await service.from('stay_incoming_payments').insert({
    message_id: f.messageId, received_at: f.receivedAt, amount: f.amount, currency: f.currency, sender: f.sender, reference: f.reference, subject: f.subject,
  }).select('id').single()
  if (error) return error.code === '23505' ? 'duplicate' : 'error'
  const ref = findRef(prefix, f.reference, f.subject)
  if (!ref) return 'unmatched'
  const { data: stay } = await service.from('stays').select('*').eq('ref', ref).maybeSingle()
  if (!stay) return 'unmatched'
  const paymentId = await recordOnStay(service, f, stay as StayRow, null)
  await service.from('stay_incoming_payments').update({ stay_id: stay.id, payment_id: paymentId }).eq('id', row.id)
  return 'matched'
}

/** An admin matches money with no stay found to a stay (by its reference) */
export async function matchIncoming(service: SupabaseClient, incomingId: string, ref: string, adminId: string): Promise<string | null> {
  const { data: row } = await service.from('stay_incoming_payments').select('*').eq('id', incomingId).maybeSingle()
  if (!row) return 'No such payment.'
  if (row.stay_id) return 'It is matched already.'
  const { data: stay } = await service.from('stays').select('*').eq('ref', ref.trim().toUpperCase()).maybeSingle()
  if (!stay) return `No stay has the reference ${ref.trim().toUpperCase()}.`
  const f: IncomingFacts = { messageId: row.message_id, receivedAt: row.received_at, amount: row.amount === null ? null : Number(row.amount), currency: row.currency, sender: row.sender, reference: row.reference, subject: row.subject }
  const paymentId = await recordOnStay(service, f, stay as StayRow, adminId)
  await service.from('stay_incoming_payments').update({ stay_id: stay.id, payment_id: paymentId, matched_by: adminId, set_aside_at: null, set_aside_by: null }).eq('id', incomingId)
  return null
}
