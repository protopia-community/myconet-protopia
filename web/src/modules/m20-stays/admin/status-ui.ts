/**
 * One colour per status, used the same way everywhere (Sonia, 28 Nov: "the organization of the legend / filtering with
 * color coding should be more clear"): the pills, the filter chips (which are the legend), the Pipeline's columns and
 * the Calendar's bars. Colours live in status.css as `--st-bg` / `--st-ink` on `.stc--<status>`.
 * The chips are grouped by phase: Asking · Booked · Here · Done.
 */
import type { Status } from '../lib/stages'

export const PHASES: { key: string; label: string; statuses: Status[] }[] = [
  { key: 'asking', label: 'Asking', statuses: ['lead', 'new', 'talking', 'call_booked'] },
  { key: 'booked', label: 'Booked', statuses: ['confirmed', 'waiting_list', 'deposit_paid', 'fully_paid', 'arriving'] },
  { key: 'here', label: 'Here', statuses: ['on_site'] },
  { key: 'done', label: 'Done', statuses: ['left', 'not_coming', 'declined'] },
]

/** The class that gives an element its status's colours (as --st-bg and --st-ink) */
export const stc = (s: Status) => `stc stc--${s}`
