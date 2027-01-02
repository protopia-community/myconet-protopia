/**
 * What only the portal's own buttons do, for the assistant: an email to a guest, a post, a payment checked with the email that
 * goes with it. Each one is the same API route the button calls, asked with the person's own sign-in, so it allows exactly
 * what it allows them there. Everything else goes through the central tools (public.hub_call).
 *
 * A new button: give it a name, say what it does and what it takes, and say `outside` when words of our choosing leave the
 * community (those always wait for a yes). No imports, so the tests can read it.
 */

type Json = Record<string, unknown>

export interface PortalButton {
  name: string
  about: string
  /** What it takes: each argument with what it is. A name with "?" may be left out */
  takes: Record<string, string>
  method?: 'POST' | 'PATCH'
  /** `{id}` is the argument `id` */
  path: string
  /** Sent along as they are, such as which action of a route this is */
  with?: Json
  /** Waits for a yes, unless they said not to ask */
  asks: boolean
  /** Waits for a yes, always: words to someone outside, or who may do what */
  always?: boolean
  /** The route takes our own id for the message, so it is never sent twice */
  ref?: string
  /** The table `id` is a row of, to name it when asking */
  of?: string
  /** Who gets to hear of it, said after it's done */
  after?: string
}

const STAY = { id: 'id of the stay' }

export const BUTTONS: PortalButton[] = [
  { name: 'confirm_stay', about: 'say yes to a stay: sets the price, holds the room and emails the guest how to finish booking. Better than the action stay_confirm, which emails nobody', takes: { ...STAY, total: 'number', deposit: 'number', 'holdDays?': 'number, 3 unless they say', 'note?': 'note on the deal', 'payLink?': 'Wise link for the deposit', 'balanceLink?': 'Wise link for the rest' }, path: '/api/stays/admin/{id}/confirm', asks: true, of: 'stays', after: 'The guest gets an email.' },
  { name: 'decline_stay', about: 'say no to a stay and email the guest', takes: { ...STAY, 'reason?': 'for the team only' }, path: '/api/stays/admin/{id}/decline', asks: true, of: 'stays', after: 'The guest gets an email.' },
  { name: 'email_stay_link', about: 'email the booker their private link again, with the words that fit where the stay is (finish booking, pay the rest, you\'re coming)', takes: STAY, path: '/api/stays/admin/{id}/send-link', asks: true, of: 'stays' },
  { name: 'change_stay_dates', about: 'move a booked stay with its room to other dates; tell true emails the guest', takes: { ...STAY, checkIn: 'YYYY-MM-DD', checkOut: 'YYYY-MM-DD', 'tell?': 'true or false' }, path: '/api/stays/admin/{id}/dates', asks: true, of: 'stays' },
  { name: 'answer_asked_dates', about: 'answer the other dates a guest asked for: approve or decline, and email them', takes: { ...STAY, answer: 'approve or decline', 'addToTotal?': 'true puts the difference in price on the total', 'line?': 'a line for the guest when declining' }, path: '/api/stays/admin/{id}/asked-dates', asks: true, of: 'stays', after: 'The guest gets an email.' },
  { name: 'check_payment', about: 'mark a payment a guest says they made as received (payment: its id in stay_payments), or write down one that came in (record: the amount, method: cash, card, bank_transfer, wise or other). Moves the stay on and emails the guest the first time', takes: { ...STAY, 'payment?': 'id', 'record?': 'number', 'method?': 'how it was paid' }, path: '/api/stays/admin/{id}/check', asks: true, of: 'stays' },
  { name: 'set_stay_price', about: 'set or correct the total and deposit of a stay without approving it again; emails nobody', takes: { ...STAY, total: 'number', 'deposit?': 'number', 'note?': 'note on the deal' }, path: '/api/stays/admin/{id}/money', asks: true, of: 'stays' },
  { name: 'email_stay_cancelled', about: 'email the guest that their stay is cancelled, after it was cancelled', takes: STAY, path: '/api/stays/admin/{id}/tell-cancelled', asks: true, of: 'stays' },
  { name: 'send_email', about: 'send an email from the community\'s address. Without a subject it answers that person\'s newest email', takes: { to: 'email address', text: 'the whole email', 'subject?': 'for a new email' }, path: '/api/admin/inbox/email', asks: true, always: true, ref: 'client_ref' },
  { name: 'send_instagram', about: 'answer someone on Instagram, within 24 hours of their last message', takes: { to: 'their Instagram id, from the action inbox', text: 'the message' }, path: '/api/admin/inbox/instagram', asks: true, always: true, ref: 'client_ref' },
  { name: 'send_whatsapp_template', about: 'send an approved WhatsApp template (whatsapp_templates), for when someone last wrote more than 24 hours ago. Otherwise use the action send_whatsapp', takes: { phone: 'number with country code', template: '{"name","language","params":[]}' }, path: '/api/admin/whatsapp/send', asks: true, always: true, ref: 'client_ref' },
  { name: 'post_schedule', about: 'put a marketing file in the posting schedule of one channel', takes: { asset: 'id in marketing_assets', channel: 'id of the channel', at: 'YYYY-MM-DDTHH:MM, community time', 'story?': 'true or false', 'ai?': 'true when it was made with AI' }, path: '/api/marketing/posts', with: { action: 'schedule' }, asks: true, always: true },
  { name: 'post_planned', about: 'put a post of the posting plan that has its yes in the schedule of all its channels', takes: { id: 'id in marketing_plan' }, path: '/api/marketing/posts', with: { action: 'plan' }, asks: true, always: true },
  { name: 'posting_switch', about: 'turn the automated posting on or off, for an admin. Off takes everything that waits out of Postiz; nothing goes out until it is on', takes: { on: 'true or false' }, path: '/api/marketing/posts', with: { action: 'posting' }, asks: true, always: true },
  { name: 'post_trial', about: 'put the versions of a trial that has its yes in the schedule of Instagram', takes: { id: 'id in marketing_trials' }, path: '/api/marketing/posts', with: { action: 'trial' }, asks: true, always: true },
  { name: 'post_cancel', about: 'take a post off the posting schedule', takes: { id: 'id in marketing_posts' }, path: '/api/marketing/posts', with: { action: 'cancel' }, asks: true },
  { name: 'wise_match', about: 'say whose a payment from Wise is: it counts for that stay', takes: { id: 'id of the payment', stay: 'id of the stay', 'counts?': 'how much of it counts, in the stay\'s currency', 'remember?': 'true: the same sender again is theirs too' }, path: '/api/money/wise', with: { action: 'match' }, asks: true },
  { name: 'wise_aside', about: 'say that a payment from Wise isn\'t a guest\'s', takes: { id: 'id of the payment', 'remember?': 'true or false' }, path: '/api/money/wise', with: { action: 'aside' }, asks: true },
  { name: 'wise_undo', about: 'take back what was said about a payment from Wise', takes: { id: 'id of the payment' }, path: '/api/money/wise', with: { action: 'undo' }, asks: true },
  { name: 'event_to_google', about: 'after an event was added or changed: also put it in the linked Google calendar and send the calendar invites', takes: { eventId: 'id of the event' }, path: '/api/calendar-push', with: { action: 'saved' }, asks: false },
  { name: 'event_delete', about: 'delete an event here and in the linked Google calendar', takes: { eventId: 'id of the event' }, path: '/api/calendar-push', with: { action: 'delete' }, asks: true },
  { name: 'calendar_invites', about: 'settings of the calendar invites sent by email', takes: { 'enabled?': 'true or false', 'kinds?': 'list of kinds of events', 'daysAhead?': '1 to 60' }, path: '/api/calendar/invites', asks: true },
  { name: 'meeting_settings', about: 'put a meeting in a circle or change who may read it', takes: { id: 'id in meeting_transcripts', 'circle?': 'slug of the circle', 'team_id?': 'id of the subcircle', 'visibility?': 'community or circle', 'process?': 'true makes the notes and tasks' }, path: '/api/meetings/{id}', with: { action: 'settings' }, asks: false },
  { name: 'meeting_confirm_tasks', about: 'confirm all draft tasks of a meeting', takes: { id: 'id in meeting_transcripts' }, path: '/api/meetings/{id}', with: { action: 'confirm' }, asks: false },
  { name: 'meeting_email_notes', about: 'send a meeting\'s notes to the circle\'s leads again', takes: { id: 'id in meeting_transcripts' }, path: '/api/meetings/{id}', with: { action: 'email' }, asks: true },
  { name: 'laundry_step', about: 'move a bag of laundry on. action: collect, uncollect, weigh (weight_kg, notify), notify, returned, unreturned, paid, unpaid, bill (stay_id), unbill, link (stay_id), cancel, reopen', takes: { id: 'id in laundry_requests', action: 'one of these', 'weight_kg?': 'number', 'notify?': 'true tells the room it\'s on its way', 'note?': 'text', 'stay_id?': 'id of the stay' }, method: 'PATCH', path: '/api/admin/laundry/{id}', asks: false, of: 'laundry_requests' },
  { name: 'laundry_weigh_in', about: 'write down the weight of a room\'s laundry', takes: { room: 'the room', weight_kg: 'number', 'bags?': 'number', 'notify?': 'true tells the room it\'s on its way' }, path: '/api/admin/laundry/weigh-in', asks: false },
  { name: 'answer_suggestion', about: 'accept or dismiss a suggestion of the project manager (agent_suggestions); redirect closes it with a note on what was done instead', takes: { id: 'id in agent_suggestions', action: 'accept, dismiss or redirect', 'note?': 'for redirect' }, path: '/api/ops/suggestions/{id}', asks: false },
  { name: 'tell_brain', about: 'tell the living brain something to remember about the community', takes: { text: 'what to remember, in their words' }, path: '/api/brain/tell', asks: false },
  { name: 'set_role', about: 'change what someone may do in the portal: explorer, joining, member, advisor, project_lead, circle_lead or admin. To make a circle lead use the action circle_lead', takes: { id: 'id of the person', role: 'one of these' }, path: 'role', asks: true, always: true, of: 'user_profiles' },
  { name: 'approve_person', about: 'let someone an admin added into the portal', takes: { id: 'id of the person' }, path: 'approve', asks: true, always: true, of: 'user_profiles' },
]

/** Actions of the central tools that wait for a yes whatever they said: words to someone outside, and who may do what */
export const ALWAYS_ASK = new Set(['send_whatsapp', 'circle_lead', 'core_role_delete', 'room_match_set', 'marketing_plan_yes', 'marketing_trial_yes'])
/** …and tables */
export const ALWAYS_ASK_TABLES = new Set(['whatsapp_auto_rules', 'applications'])

export const buttonsText = () => BUTTONS.map(b => `${b.name}(${Object.entries(b.takes).map(([k, v]) => `${k}: ${v}`).join('; ')}): ${b.about}`).join('\n')

const ID = /^[\w-]{1,80}$/
const words = (v: unknown) => (typeof v === 'string' ? v : JSON.stringify(v)).replace(/\s+/g, ' ')

/** The request a press makes, or what is wrong with it */
export function pressOf(name: unknown, args: unknown): { button: PortalButton; path: string; body: Json } | { error: string } {
  const button = BUTTONS.find(b => b.name === name)
  if (!button) return { error: `There is no button ${String(name)}. Use one from BUTTONS.` }
  const a = args && typeof args === 'object' && !Array.isArray(args) ? args as Json : {}
  const known = Object.keys(button.takes).map(k => ({ key: k.replace('?', ''), must: !k.endsWith('?') }))
  const missing = known.filter(k => k.must && (a[k.key] === undefined || a[k.key] === null || a[k.key] === '')).map(k => k.key)
  if (missing.length) return { error: `${button.name} needs ${missing.join(', ')}.` }
  const extra = Object.keys(a).filter(k => !known.some(x => x.key === k))
  if (extra.length) return { error: `${button.name} doesn't take ${extra.join(', ')}.` }
  const inPath = button.path.includes('{id}')
  if ('id' in button.takes && !ID.test(String(a.id))) return { error: 'That isn\'t an id.' }
  const body: Json = { ...a, ...button.with }
  if (inPath || !button.path.startsWith('/')) delete body.id
  return { button, path: button.path.replace('{id}', encodeURIComponent(String(a.id))), body }
}

/** What they say yes to, from the request itself and never from what the model says about it */
export function pressLabel(button: PortalButton, args: Json, thing: string | null): string {
  const rest = Object.entries(args).filter(([k, v]) => v !== undefined && v !== null && v !== '' && !(k === 'id' && thing))
  const said = rest.find(([k]) => k === 'text')
  const other = rest.filter(([k]) => k !== 'text').map(([k, v]) => `${k.replace(/_/g, ' ').replace(/([a-z])([A-Z])/g, (_, x: string, y: string) => `${x} ${y.toLowerCase()}`)} ${words(v)}`)
  return [`${button.name.replace(/_/g, ' ')}${thing ? ` of ${thing}` : ''}`, other.join(', '), said ? `\u201c${String(said[1])}\u201d` : ''].filter(Boolean).join(': ').slice(0, 1500)
}
