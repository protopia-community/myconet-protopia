/**
 * Sending a stay's messages, server only. Uses the community's outgoing email (the meeting notes' SMTP settings:
 * instance config meetings.notesEmail + the MEETINGS_SMTP_PASSWORD secret), from the community's own address so
 * replies reach its inbox. When no sender is set up, or sending fails, nothing breaks: the message (subject and
 * recipient count, never the link) goes into the stay's log as "email not sent", so the team can send it by hand.
 */
import type { SupabaseClient } from '@supabase/supabase-js'
import { smtpSendAll } from '@/modules/m18-meetings/lib/smtp'
import { PORTAL, renderEmail, type StayMessage } from './messages'
import { logStay } from './server'

export const mailOn = () => Boolean(process.env.MEETINGS_EMAIL_FROM && process.env.MEETINGS_SMTP_HOST && process.env.MEETINGS_SMTP_PASSWORD)

/** Sends one message to each address (nobody sees the others) and logs it on the stay. Never throws */
export async function sendStayMessage(service: SupabaseClient, stayId: string, to: string[], msg: StayMessage, who: 'guest' | 'team') {
  const list = [...new Set(to.map(t => t.trim().toLowerCase()).filter(Boolean))]
  if (!list.length) return
  const mail = renderEmail(msg)
  if (!mailOn()) {
    await logStay(service, stayId, 'email_not_sent', { body: `${msg.subject} (to the ${who}: no email sender is set up)`, data: { to: who, count: list.length } })
    return
  }
  let errors: (string | null)[]
  try {
    const from = process.env.MEETINGS_EMAIL_FROM!
    errors = await smtpSendAll({
      host: process.env.MEETINGS_SMTP_HOST!, port: Number(process.env.MEETINGS_SMTP_PORT || 465),
      username: from, password: process.env.MEETINGS_SMTP_PASSWORD!, from, fromName: PORTAL,
    }, list.map(t => ({ to: t, ...mail })))
  } catch (e) {
    errors = list.map(() => (e instanceof Error ? e.message : String(e)))
  }
  const failed = errors.filter(Boolean).length
  await logStay(service, stayId, failed ? 'email_not_sent' : 'email', {
    body: failed ? `${msg.subject} (to the ${who}: ${errors.find(Boolean)?.slice(0, 200)})` : `${msg.subject} (to the ${who})`,
    data: { to: who, count: list.length, failed },
  })
}

/** Admins and the hospitality lead(s): their account emails */
export async function teamEmails(service: SupabaseClient): Promise<string[]> {
  const { data: s } = await service.from('stay_settings').select('hospitality_circle').maybeSingle()
  const { data: admins } = await service.from('user_profiles').select('id').eq('role', 'admin')
  const { data: leads } = s?.hospitality_circle
    ? await service.from('user_profiles').select('id').eq('role', 'circle_lead').contains('lead_circles', [s.hospitality_circle])
    : { data: [] }
  const ids = [...new Set([...(admins ?? []), ...(leads ?? [])].map(p => p.id as string))].slice(0, 20)
  const emails = await Promise.all(ids.map(async id => (await service.auth.admin.getUserById(id)).data.user?.email ?? null))
  return emails.filter((e): e is string => !!e)
}

export const appUrl = () => (process.env.NEXT_PUBLIC_APP_URL || '').replace(/\/$/, '')
