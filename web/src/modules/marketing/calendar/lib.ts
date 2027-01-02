/**
 * The content calendar (marketing_calendar, instance migration 20270535900000): a theme a week, a purpose a day. What a day is meant to
 * be about, nothing more: posts live in the posting plan, and a topic gets there only when someone puts it there. No network.
 */
export type Purpose = 'educate' | 'sell' | 'entertain' | 'inspire'
export type State = 'idea' | 'planned' | 'making' | 'review' | 'scheduled' | 'published' | 'skipped'
/** Day: counted from Monday */
export const PURPOSES: { key: Purpose; label: string; day: number }[] = [{ key: 'educate', label: 'Educate', day: 1 }, { key: 'sell', label: 'Sell', day: 3 }, { key: 'entertain', label: 'Entertain', day: 4 }, { key: 'inspire', label: 'Inspire', day: 6 }]
export const STATES: { key: State; label: string; tone: 'neutral' | 'good' | 'attention' }[] = [
  { key: 'idea', label: 'Idea', tone: 'neutral' }, { key: 'planned', label: 'Planned', tone: 'neutral' }, { key: 'making', label: 'In production', tone: 'attention' }, { key: 'review', label: 'Ready for review', tone: 'attention' },
  { key: 'scheduled', label: 'Scheduled', tone: 'good' }, { key: 'published', label: 'Published', tone: 'good' }, { key: 'skipped', label: 'Skipped', tone: 'neutral' },
]
export interface Entry { id: string; day: string; theme: string; purpose: Purpose; topic: string | null; format: string | null; cta: string | null; sales_focus: string | null; owner: string | null; state: State; note: string | null }
export const COLUMNS = 'id, day, theme, purpose, topic, format, cta, sales_focus, owner, state, note'
export const purposeLabel = (p: string) => PURPOSES.find(x => x.key === p)?.label ?? p

const DAY = 86_400_000, at = (d: string) => Date.parse(`${d}T00:00:00Z`)
export const plus = (d: string, n: number) => new Date(at(d) + n * DAY).toISOString().slice(0, 10)
export const mondayOf = (d: string) => plus(d, -((new Date(at(d)).getUTCDay() + 6) % 7))
export const nextMonth = (m: string, n: number) => { const [y, mo] = m.split('-').map(Number); return new Date(Date.UTC(y, mo - 1 + n, 1)).toISOString().slice(0, 10) }

/** The weeks of a month: those whose Tuesday, the first posting day, is in it. So no week is in two months */
export function weeks(month: string): string[] {
  const out: string[] = [], end = nextMonth(month, 1)
  for (let m = mondayOf(month); m < end; m = plus(m, 7)) if (plus(m, 1) >= month && plus(m, 1) < end) out.push(m)
  return out
}
/** From the first week's Monday to the last one's Sunday */
export const reach = (month: string): [string, string] => { const w = weeks(month); return [w[0], plus(w[w.length - 1], 6)] }

/** The month a day is under, "2027-01": its week's Tuesday decides */
export const monthAt = (day: string) => plus(mondayOf(day), 1).slice(0, 7)

export const FIFTH = 'Looking back, or a sales push'
/** An empty month in the same shape: the themes of an earlier one in order, every purpose open. Days that have something are left alone */
export function blank(month: string, themes: string[], there: Pick<Entry, 'day' | 'purpose'>[]): Pick<Entry, 'day' | 'theme' | 'purpose' | 'state'>[] {
  const has = new Set(there.map(e => `${e.day}${e.purpose}`))
  return weeks(month).flatMap((w, i) => PURPOSES.map(p => ({ day: plus(w, p.day), theme: themes[i] ?? (i > 3 ? FIFTH : 'No theme yet'), purpose: p.key, state: 'idea' as const }))).filter(e => !has.has(`${e.day}${e.purpose}`))
}
/** The themes in the order of their weeks, at most four */
export function themesOf(list: Pick<Entry, 'day' | 'theme'>[], month: string): string[] {
  return weeks(month).slice(0, 4).map(w => list.find(e => mondayOf(e.day) === w)?.theme ?? 'No theme yet')
}

/** What the posting plan has on a day, by someone's choice */
export interface Planned { day: string; slot: string; topic: string | null; asset: string | null; state: 'open' | 'yes' | 'skipped' }
/** A reel is filmed, the rest is made from our files */
export const slotFor = (e: Pick<Entry, 'format'>): 'film' | 'auto' => (/reel|video|film|clip/i.test(e.format ?? '') ? 'film' : 'auto')
const plain = (s: string) => s.trim().toLowerCase()
/** In the plan already, free, or taken by something else: then the plan stays as it is */
export function inPlan(e: Pick<Entry, 'day' | 'topic' | 'format'>, plan: Planned[]): { is: 'there' | 'free' } | { is: 'taken'; by: string | null; yes: boolean } {
  const day = plan.filter(p => p.day === e.day)
  if (e.topic && day.some(p => p.topic && plain(p.topic) === plain(e.topic!))) return { is: 'there' }
  const p = day.find(x => x.slot === slotFor(e) && (x.topic || x.asset || x.state !== 'open'))
  return p ? { is: 'taken', by: p.topic ?? p.asset, yes: p.state === 'yes' } : { is: 'free' }
}
