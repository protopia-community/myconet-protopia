/**
 * Every message a stay sends (proposal "Coming to Protopia" › Every message): the subject says what happened and to
 * whom, three lines at most, one button, always to the portal. Guests land on their private link; the team on the
 * stay's page. Plain words, the community's name, "Protopia Portal" (never MyCoNet).
 */
import { COMMUNITY_NAME } from '@/core/lib/instance'
import { dates, day, money } from './show'

export interface StayMessage { subject: string; lines: string[]; button: { label: string; url: string } }

export const PORTAL = `${COMMUNITY_NAME} Portal`

const range = (s: { check_in: string | null; check_out: string | null }) => dates(s.check_in, s.check_out)
const month = (d: string | null) => (d ? new Date(`${d}T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', timeZone: 'UTC' }) : 'the dates you asked for')

type S = { check_in: string | null; check_out: string | null }

/* ── To the guest ─────────────────────────────────────────────────────────── */

export const toGuest = {
  requestSent: (s: S, link: string, noWhatsapp = false): StayMessage => ({
    subject: `We got your request for ${range(s)}`,
    lines: [
      `Thank you! We'll ${noWhatsapp ? 'call or text you' : 'write to you on WhatsApp'} within 48 hours.`,
      'Your private link shows your request, and you can change it there until we answer.',
    ],
    button: { label: 'See your request', url: link },
  }),
  waitingList: (s: S, link: string): StayMessage => ({
    subject: `You're on our waiting list for ${month(s.check_in)}`,
    lines: ['Thank you! Nothing you wanted was free, so we\'ll look for something that fits and write to you.', 'Open your private link to confirm your email and see your request.'],
    button: { label: 'See your request', url: link },
  }),
  addedBy: (bookerName: string, s: S, link: string): StayMessage => ({
    subject: `${bookerName} added you to a stay at ${COMMUNITY_NAME}`,
    lines: [`${bookerName} asked for a stay for you both: ${range(s)}.`, `Your private link shows the stay. Nothing to do yet.`],
    button: { label: 'See the stay', url: link },
  }),
  confirmed: (s: S & { hold_until: string | null; total_amount: number | null; deposit_amount: number | null; currency: string }, link: string): StayMessage => ({
    subject: `Your stay is confirmed: finish booking by ${day(s.hold_until)}`,
    lines: [
      `Good news: we'd love to have you, ${range(s)}.`,
      `Your room is held until ${day(s.hold_until)}. Read the agreements and pay the deposit (${money(s.deposit_amount, s.currency)}) to book it.`,
    ],
    button: { label: 'Finish booking', url: link },
  }),
  holdReminder: (s: S & { hold_until: string | null }, link: string): StayMessage => ({
    subject: `Your room is held until ${day(s.hold_until)}`,
    lines: ['Your stay is confirmed and waiting for you to finish booking.', 'After that date the room goes back on the calendar.'],
    button: { label: 'Finish booking', url: link },
  }),
  declined: (s: S, link: string): StayMessage => ({
    subject: `We can't host this stay`,
    lines: [`We're sorry: we can't host your stay for ${range(s)}.`, 'You can see your request on your private link, and ask again for other dates any time.'],
    button: { label: 'See your request', url: link },
  }),
  coming: (s: S, link: string): StayMessage => ({
    subject: `You're coming! ${range(s)}`,
    lines: ['We checked your payment: your stay is booked. We\'re excited to have you.', '48 hours before you arrive we\'ll ask a few last details.'],
    button: { label: 'Your stay', url: link },
  }),
  balanceDue: (s: S & { currency: string }, amount: number, by: string, link: string): StayMessage => ({
    subject: `The rest of your stay is due by ${day(by)}`,
    lines: [`${money(amount, s.currency)} is still to pay for ${range(s)}.`, 'Your private link has the details and the reference.'],
    button: { label: 'Pay the balance', url: link },
  }),
  lostLink: (link: string): StayMessage => ({
    subject: `Your link to your ${COMMUNITY_NAME} request`,
    lines: ['Here is a new private link to your request. Your earlier links still work.', 'If you didn\'t ask for it, you can ignore this email.'],
    button: { label: 'Open your request', url: link },
  }),
}

/** The place inside a sentence: "Glass house 2", "the Bamboo house", "a female dorm bed", "a private room" */
function where(place: string): string {
  if (/, any one$/.test(place)) return `a ${place.replace(/, any one$/, '').toLowerCase()}`
  if (/ bed$/.test(place)) return `a ${place.toLowerCase()}`
  return /\d$/.test(place) ? place : `the ${place}`
}

/* ── To admins and the hospitality lead ───────────────────────────────────── */

export const toTeam = {
  /**
   * A new request (Sonia, 28 Nov: the subject read "Female dorm – bed 2 … from Asked"): the place as they chose it
   * ("Female dorm, any bed"), never the bed the system picked; where they heard of us in readable words
   */
  newRequest: (name: string, fullName: string, s: S, place: string | null, hours: number | null, source: string, url: string, noWhatsapp = false): StayMessage => {
    const n = s.check_in && s.check_out ? Math.round((Date.parse(`${s.check_out}T00:00:00Z`) - Date.parse(`${s.check_in}T00:00:00Z`)) / 86400000) : 0
    return {
      subject: `New stay request: ${[name, range(s), place ?? 'nothing free', hours ? `${hours} h a week` : null, `from ${source}`].filter(Boolean).join(', ')}`,
      lines: [
        `${fullName} asked to stay ${range(s)}${n ? ` (${n} nights)` : ''}${place ? ` in ${where(place)}` : ', but nothing they wanted was free'}.`,
        noWhatsapp ? 'They have no WhatsApp: call or text them on their phone, or write by email. Open it to see the number and confirm.' : 'Open it to reply on WhatsApp and confirm.',
      ],
      button: { label: 'Open the stay', url },
    }
  },
  wantsChanges: (name: string, what: string, url: string): StayMessage => ({
    subject: `${name} wants ${what}`,
    lines: ['They changed their request on their private link.'],
    button: { label: 'Open the stay', url },
  }),
  paid: (name: string, amount: string, url: string): StayMessage => ({
    subject: `${name} says they paid ${amount}: check payment`,
    lines: ['Look for it in Wise with the stay\'s reference, then tap Checked.'],
    button: { label: 'Open the stay', url },
  }),
  cancelled: (name: string, s: S, url: string): StayMessage => ({
    subject: `${name} cancelled their stay of ${day(s.check_in)}`,
    lines: ['The room goes back on the calendar.'],
    button: { label: 'Open the stay', url },
  }),
}

export const toTeamDaily = {
  holdEnded: (name: string, url: string): StayMessage => ({
    subject: `${name}'s room hold ran out: the room is free again`,
    lines: ['They didn\'t finish booking in time. The stay is back in Talking; confirm it again to hold a room.'],
    button: { label: 'Open the stay', url },
  }),
  /** The morning summary, only when there's something to do */
  morning: (lines: string[], url: string): StayMessage => ({
    subject: `${COMMUNITY_NAME} stays today: ${lines.join(', ')}`,
    lines: ['Everything waiting is at the top of Admin › People: Applications to review, then Contacts with Needs action.'],
    button: { label: 'Open People', url },
  }),
}

/* ── As an email ──────────────────────────────────────────────────────────── */

const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!))

export function renderEmail(m: StayMessage) {
  const html = `<div style="font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;max-width:520px;color:#111317;line-height:1.55;font-size:15px">
${m.lines.slice(0, 3).map(l => `<p style="margin:0 0 12px">${esc(l)}</p>`).join('\n')}
<p style="margin:22px 0"><a href="${esc(m.button.url)}" style="display:inline-block;padding:12px 20px;border-radius:999px;background:#2E6B45;color:#fff;text-decoration:none;font-weight:600">${esc(m.button.label)}</a></p>
<p style="color:#6B7180;font-size:12px;margin:0">${esc(PORTAL)}</p>
</div>`
  const text = [...m.lines.slice(0, 3), '', `${m.button.label}: ${m.button.url}`, '', PORTAL].join('\n')
  return { subject: m.subject.slice(0, 200), html, text }
}
