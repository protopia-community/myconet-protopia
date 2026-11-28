/**
 * Where a stay is. The same words as Protopia's WhatsApp labels (proposal "Coming to Protopia", 28 Nov).
 * The database keeps the keys (public.stays.stage); screens, emails and the second brain say the labels.
 */

export const STAGES = [
  'new', 'talking', 'call_booked', 'confirmed', 'deposit_paid', 'fully_paid', 'arriving', 'on_site', 'left',
  'not_coming', 'waiting_list',
] as const
export type Stage = (typeof STAGES)[number]

export const STAGE_LABEL: Record<Stage, string> = {
  new: 'New',
  talking: 'Talking',
  call_booked: 'Call booked',
  confirmed: 'Confirmed',
  deposit_paid: 'Deposit paid',
  fully_paid: 'Fully paid',
  arriving: 'Arriving',
  on_site: 'On site',
  left: 'Left',
  not_coming: 'Not coming',
  waiting_list: 'Waiting list',
}

/** The pipeline's columns, in order; Waiting list and Not coming are folded away */
export const PIPELINE: Stage[] = ['new', 'talking', 'call_booked', 'confirmed', 'deposit_paid', 'fully_paid', 'arriving', 'on_site', 'left']
export const FOLDED: Stage[] = ['waiting_list', 'not_coming']

/** Before an admin says yes: a request. The hospitality lead may move a stay between these */
export const EARLY: Stage[] = ['new', 'talking', 'call_booked']
/** Still open: needs someone, or is coming */
export const OPEN: Stage[] = ['new', 'talking', 'call_booked', 'waiting_list', 'confirmed', 'deposit_paid', 'fully_paid', 'arriving', 'on_site']
/** The room is the guest's (an admin said yes) */
export const BOOKED: Stage[] = ['confirmed', 'deposit_paid', 'fully_paid', 'arriving', 'on_site']

export const isStage = (s: unknown): s is Stage => typeof s === 'string' && (STAGES as readonly string[]).includes(s)
export const stageLabel = (s: string) => (isStage(s) ? STAGE_LABEL[s] : s)

/** What a hospitality lead may do with the stage (the database checks the same: private.stays_guard) */
export function canMoveStage(from: Stage, to: Stage, who: { admin: boolean; host: boolean }): boolean {
  if (from === to) return false
  if (who.admin) return true
  return who.host && EARLY.includes(from) && EARLY.includes(to)
}
