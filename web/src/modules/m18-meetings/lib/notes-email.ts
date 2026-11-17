/**
 * The meeting notes email — server only. On when the community sets meetings.notesEmail in
 * instance/config.jsonc (→ MEETINGS_EMAIL_FROM, MEETINGS_EMAIL_ALWAYS_TO, MEETINGS_SMTP_HOST,
 * MEETINGS_SMTP_PORT) and the MEETINGS_SMTP_PASSWORD secret exists. Sent over SMTP (e.g. a Gmail
 * account with an app password) from the Worker with worker-mailer (cloudflare:sockets); the SMTP
 * login is the `from` address. Goes to: the fixed list (portal usernames), the leads of the
 * meeting's circle, and, for online meetings, everyone who joined (emails from Fireflies).
 * One email per person, so nobody sees anyone else's address.
 */
import type { SupabaseClient } from '@supabase/supabase-js'
import { isCircleLead } from '@/core/lib/roles'
import { formatDeadline } from '@/core/lib/format'
import type { ActionItem } from '../types'

const MAX_RECIPIENTS = 50

export function notesEmailOn(): boolean {
  return Boolean(process.env.MEETINGS_EMAIL_FROM && process.env.MEETINGS_SMTP_HOST && process.env.MEETINGS_SMTP_PASSWORD)
}

const alwaysToUsernames = () =>
  (process.env.MEETINGS_EMAIL_ALWAYS_TO ?? '').split(',').map(s => s.trim()).filter(Boolean)

async function emailsForUserIds(admin: SupabaseClient, ids: string[]): Promise<string[]> {
  const found = await Promise.all(ids.map(async id => {
    const { data } = await admin.auth.admin.getUserById(id)
    return data.user?.email?.toLowerCase() ?? null
  }))
  return found.filter((e): e is string => Boolean(e))
}

/** Who gets this meeting's notes: fixed list + leads of its circle + (online) attendees */
export async function notesRecipients(admin: SupabaseClient, meeting: { id: string; circle: string | null }): Promise<string[]> {
  const ids = new Set<string>()
  const usernames = alwaysToUsernames()
  if (usernames.length) {
    const { data } = await admin.from('user_profiles').select('id').in('username', usernames)
    for (const p of data ?? []) ids.add(p.id)
  }
  if (meeting.circle) {
    const { data } = await admin.from('user_profiles').select('id, role').contains('lead_circles', [meeting.circle])
    for (const p of data ?? []) if (isCircleLead(p.role)) ids.add(p.id)
  }
  const emails = new Set(await emailsForUserIds(admin, [...ids]))
  const { data: att } = await admin.from('meeting_attendee_emails').select('emails').eq('meeting_id', meeting.id).maybeSingle()
  for (const e of (att?.emails ?? []) as string[]) emails.add(e.toLowerCase())
  return [...emails].slice(0, MAX_RECIPIENTS)
}

const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!))

/** Action items grouped by person, in Fireflies' order */
export function groupActionItems(items: ActionItem[]): [string, { text: string; index: number }[]][] {
  const groups = new Map<string, { text: string; index: number }[]>()
  items.forEach((it, index) => {
    const key = it.speaker || 'Unassigned'
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key)!.push({ text: it.text, index })
  })
  return [...groups.entries()]
}

interface NotesMeeting {
  id: string; title: string; meeting_date: string | null; created_at: string
  summary: string | null; action_items: ActionItem[]
}

export function buildNotesEmail(m: NotesMeeting, appUrl: string) {
  const link = `${appUrl}/meetings/${m.id}`
  const when = formatDeadline(m.meeting_date ?? m.created_at)
  const groups = groupActionItems(m.action_items ?? [])
  const subject = `Meeting notes: ${m.title}`.slice(0, 200)

  const html = `<div style="font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;max-width:640px;color:#18181b;line-height:1.55">
<h2 style="margin:0 0 4px">${esc(m.title)}</h2>
<div style="color:#71717a;font-size:13px;margin-bottom:20px">${esc(when)}</div>
${m.summary ? `<h3 style="font-size:13px;text-transform:uppercase;letter-spacing:.04em;color:#71717a">Summary</h3><div style="white-space:pre-wrap;font-size:15px">${esc(m.summary)}</div>` : ''}
${groups.length ? `<h3 style="font-size:13px;text-transform:uppercase;letter-spacing:.04em;color:#71717a;margin-top:24px">Action items</h3>
${groups.map(([person, items]) => `<div style="font-weight:600;margin-top:10px">${esc(person)}</div><ul style="margin:4px 0 0;padding-left:20px">${items.map(i => `<li>${esc(i.text)}</li>`).join('')}</ul>`).join('\n')}` : ''}
<p style="margin-top:28px"><a href="${esc(link)}" style="display:inline-block;padding:10px 16px;border-radius:8px;background:#0f766e;color:#fff;text-decoration:none;font-weight:600">Open the meeting · add action items to the board</a></p>
<p style="color:#a1a1aa;font-size:12px">You're getting this because you were in the meeting, lead its circle, or always get meeting notes.</p>
</div>`

  const text = [
    m.title, when, '',
    ...(m.summary ? ['SUMMARY', m.summary, ''] : []),
    ...(groups.length ? ['ACTION ITEMS', ...groups.flatMap(([p, items]) => [p, ...items.map(i => `  - ${i.text}`)]), ''] : []),
    `Open the meeting and add action items to the board: ${link}`,
  ].join('\n')

  return { subject, html, text }
}

type Mail = { subject: string; html: string; text: string }

/**
 * Sends one email per recipient over a single SMTP connection. Returns one error (or null) per
 * recipient. worker-mailer imports cloudflare:sockets, so it's loaded only here, at send time
 * (next.config.ts keeps it out of Next's bundle; it only runs on Cloudflare).
 */
async function smtpSend(recipients: string[], mail: Mail): Promise<(string | null)[]> {
  const { WorkerMailer } = await import('worker-mailer')
  const from = process.env.MEETINGS_EMAIL_FROM!
  const port = Number(process.env.MEETINGS_SMTP_PORT || 465)
  const name = (process.env.NEXT_PUBLIC_COMMUNITY_NAME || 'MyCoNet').replace(/["<>]/g, '')
  let mailer: Awaited<ReturnType<typeof WorkerMailer.connect>>
  try {
    mailer = await WorkerMailer.connect({
      host: process.env.MEETINGS_SMTP_HOST!, port,
      secure: port === 465, startTls: port !== 465,
      credentials: { username: from, password: process.env.MEETINGS_SMTP_PASSWORD! },
      authType: ['plain', 'login'],
    })
  } catch (e) {
    const message = `SMTP connect failed: ${e instanceof Error ? e.message : String(e)}`.slice(0, 300)
    return recipients.map(() => message)
  }
  const results: (string | null)[] = []
  for (const to of recipients) {
    try {
      await mailer.send({ from: { name: `${name} meetings`, email: from }, to, ...mail })
      results.push(null)
    } catch (e) {
      results.push((e instanceof Error ? e.message : String(e)).slice(0, 300))
    }
  }
  await mailer.close().catch(() => {})
  return results
}

/**
 * Sends the notes and records it on the meeting. `auto` (webhook): only if not sent before — the
 * row is claimed first, so a repeated webhook can't send twice. Manual sends always go.
 */
export async function sendMeetingNotes(
  admin: SupabaseClient, meetingId: string, opts: { auto: boolean },
): Promise<{ sent: number; skipped?: string; error?: string }> {
  if (!notesEmailOn()) return { sent: 0, skipped: 'notes email is off' }
  const sentAt = new Date().toISOString()
  if (opts.auto) {
    const { data: claimed } = await admin.from('meeting_transcripts')
      .update({ notes_emailed_at: sentAt }).eq('id', meetingId).is('notes_emailed_at', null).eq('status', 'done')
      .select('id')
    if (!claimed?.length) return { sent: 0, skipped: 'already sent or not ready' }
  }
  const { data: m } = await admin.from('meeting_transcripts')
    .select('id, title, meeting_date, created_at, summary, action_items, circle, status').eq('id', meetingId).maybeSingle()
  if (!m || m.status !== 'done') return { sent: 0, error: 'Notes are not ready' }

  const recipients = await notesRecipients(admin, m)
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || ''
  const mail = buildNotesEmail(m as NotesMeeting, appUrl)
  const results = recipients.length ? await smtpSend(recipients, mail) : []
  const sent = results.filter(r => r === null).length
  const errors = results.filter((r): r is string => r !== null)
  const error = recipients.length === 0 ? 'No recipients found' : errors.length ? `${errors.length} failed: ${errors[0]}` : null
  await admin.from('meeting_transcripts').update({
    // A failed auto send frees the claim; a failed manual send keeps the last good date
    ...(sent > 0 ? { notes_emailed_at: sentAt } : opts.auto ? { notes_emailed_at: null } : {}),
    notes_email_count: sent, notes_email_error: error,
  }).eq('id', meetingId)
  return { sent, ...(error ? { error } : {}) }
}
