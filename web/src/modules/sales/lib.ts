/**
 * Sales (instance/migrations/20270535900000_protopia_sales.sql): money in by what was sold, and who we're talking to. The amounts are
 * the Money page's (modules/money/lib.ts), counted once; here they only get a pillar. What nobody sorted is said, never guessed. No network.
 */
import { addMonths, AHEAD, monthOf, type Item } from '../money/lib.ts'

export type Pillar = 'b2c' | 'b2b2c' | 'b2b'
export type Offer = 'coliving' | 'own_event' | 'contribution' | 'immersion' | 'micro_event' | 'leadership' | 'offsite'
export const PILLARS: { key: Pillar; label: string; line: string }[] = [
  { key: 'b2c', label: 'B2C', line: 'People who come by themselves' }, { key: 'b2b2c', label: 'B2B2C', line: 'Partners who bring their own people' }, { key: 'b2b', label: 'B2B', line: 'Companies' },
]
export const OFFERS: { key: Offer; pillar: Pillar; label: string }[] = [
  { key: 'coliving', pillar: 'b2c', label: 'Coliving' }, { key: 'own_event', pillar: 'b2c', label: 'Our own programs, such as the incubator' }, { key: 'contribution', pillar: 'b2c', label: 'Volunteers and apprentices' },
  { key: 'immersion', pillar: 'b2b2c', label: 'Long immersions' }, { key: 'micro_event', pillar: 'b2b2c', label: 'Retreats and small events' },
  { key: 'leadership', pillar: 'b2b', label: 'Leadership programs' }, { key: 'offsite', pillar: 'b2b', label: 'Company offsites' },
]
export const offerLabel = (o: string | null) => OFFERS.find(x => x.key === o)?.label ?? (o === 'other' ? 'Not a sale' : 'Not sorted')
export const pillarOf = (o: string | null): Pillar | null => OFFERS.find(x => x.key === o)?.pillar ?? null

// ── The tracker ──────────────────────────────────────────────────────────────
export type Status = 'new' | 'review' | 'contacted' | 'talking' | 'proposal' | 'verbal' | 'won' | 'completed' | 'lost' | 'online' | 'info' | 'submitted'
export type Group = 'open' | 'won' | 'listing' | 'lost'
export const STATUSES: { key: Status; label: string; group: Group }[] = [
  { key: 'new', label: 'New', group: 'open' }, { key: 'review', label: 'In review', group: 'open' }, { key: 'contacted', label: 'Contacted', group: 'open' }, { key: 'talking', label: 'In conversation', group: 'open' },
  { key: 'proposal', label: 'Proposal sent', group: 'open' }, { key: 'verbal', label: 'Said yes, not signed', group: 'open' }, { key: 'won', label: 'Signed', group: 'won' }, { key: 'completed', label: 'Done', group: 'won' },
  { key: 'submitted', label: 'Listing sent in', group: 'listing' }, { key: 'info', label: 'Listing needs information', group: 'listing' }, { key: 'online', label: 'Listed', group: 'listing' }, { key: 'lost', label: 'Lost', group: 'lost' },
]
export const GROUPS: { key: Group; label: string }[] = [{ key: 'open', label: 'Open' }, { key: 'won', label: 'Won' }, { key: 'listing', label: 'Listings' }, { key: 'lost', label: 'Lost' }]
export const groupOf = (s: string): Group => STATUSES.find(x => x.key === s)?.group ?? 'open'
export const CHANNEL_TYPES: Record<string, string> = { owned: 'Our own channels', platform: 'A platform', partner: 'A partner', referral: 'Someone’s recommendation', outreach: 'We wrote to them' }

export interface Deal {
  id: string; name: string; offer: Offer | null; channel_type: string | null; channel: string | null; status: Status; owner: string | null; next_step: string | null; next_on: string | null
  value: number | null; last_contact: string | null; notes: string | null; source: string | null; source_url: string | null; created_at: string; updated_at: string
}
export interface Sales { today: string; deals: Deal[]; sorted: Record<string, string>; goals: Partial<Record<Pillar, number>>; /** What each stay is; null when it has to be said */ stays: Record<string, string | null> }
const map = (x: unknown) => !!x && typeof x === 'object' && !Array.isArray(x)
/** The database's answer, or null when it isn't one */
export function readSales(raw: unknown): Sales | null {
  const s = raw as Sales | null
  if (!s || !Array.isArray(s.deals) || !map(s.sorted) || !map(s.goals) || !map(s.stays)) return null
  return { ...s, deals: s.deals.map(d => ({ ...d, value: d.value == null ? null : Number(d.value) })), goals: Object.fromEntries(Object.entries(s.goals).map(([k, v]) => [k, Number(v)])) }
}

export const isLate = (d: Pick<Deal, 'status' | 'next_on'>, today: string) => !!d.next_on && d.next_on < today && groupOf(d.status) === 'open'
/** What to do next, the soonest first; open deals without a day after them, only when a step is written down */
export const nextSteps = (deals: Deal[]) => deals.filter(d => groupOf(d.status) === 'open' && (d.next_on || d.next_step)).sort((a, b) => (a.next_on ?? '9999').localeCompare(b.next_on ?? '9999') || a.name.localeCompare(b.name))
export interface Filter { pillar: Pillar | 'none' | null; group: Group | null; words: string }
export function find(deals: Deal[], f: Filter): Deal[] {
  const q = f.words.trim().toLowerCase().split(/\s+/).filter(Boolean)
  return deals.filter(d => (!f.pillar || (pillarOf(d.offer) ?? 'none') === f.pillar) && (!f.group || groupOf(d.status) === f.group)
    && q.every(w => [d.name, d.channel, d.owner, d.next_step, d.notes, d.source].some(t => t?.toLowerCase().includes(w))))
}

// ── Money in, by what was sold ───────────────────────────────────────────────
/** What an amount is called when someone sorts it; null for what sorts itself */
export const sortKey = (x: Pick<Item, 'kind' | 'id' | 'stay'>) => (x.stay ? `stay:${x.stay}` : x.kind === 'entry' ? `entry:${x.id}` : null)
/** Someone's word first, then what the stay is. Laundry and gifts aren't sold. Null: nobody has said */
export function offerOf(x: Pick<Item, 'kind' | 'id' | 'stay' | 'category'>, s: Pick<Sales, 'sorted' | 'stays'>): string | null {
  const k = sortKey(x)
  if (k && s.sorted[k]) return s.sorted[k]
  if (x.stay) return s.stays[x.stay] ?? null
  return x.kind === 'laundry' || x.category === 'grant' ? 'other' : null
}
export interface Part { done: number; ahead: number }
export interface Split { total: Part; pillars: { key: Pillar; done: number; ahead: number; offers: ({ key: Offer } & Part)[] }[]; other: Part; unsorted: Part; /** Amounts in a currency there is no rate for */ apart: number }
const none = (): Part => ({ done: 0, ahead: 0 })
export function split(xs: Item[], s: Pick<Sales, 'sorted' | 'stays'>): Split {
  const total = none(), other = none(), unsorted = none(), by = new Map<string, Part>()
  let apart = 0
  for (const x of xs) {
    if (x.dir !== 'in') continue
    if (x.usd === null) { apart++; continue }
    total[x.state] += x.usd
    const o = offerOf(x, s)
    if (o === 'other') other[x.state] += x.usd
    else if (!pillarOf(o)) unsorted[x.state] += x.usd
    else { const p = by.get(o!) ?? none(); p[x.state] += x.usd; by.set(o!, p) }
  }
  return {
    total, other, unsorted, apart,
    pillars: PILLARS.map(p => {
      const offers = OFFERS.filter(o => o.pillar === p.key).map(o => ({ key: o.key, ...(by.get(o.key) ?? none()) }))
      return { key: p.key, offers, done: offers.reduce((n, o) => n + o.done, 0), ahead: offers.reduce((n, o) => n + o.ahead, 0) }
    }),
  }
}

export type When = 'month' | 'quarter' | 'year' | 'next'
export const WHENS: { key: When; label: string }[] = [{ key: 'month', label: 'This month' }, { key: 'quarter', label: 'Last 3 months' }, { key: 'year', label: 'Last 12 months' }, { key: 'next', label: 'Next 12 months' }]
/** First and last month of it. This month and what's ahead hold what is still expected; the months behind only what's known now */
export function span(w: When, today: string): [string, string] {
  const now = monthOf(today)
  return w === 'month' ? [now, now] : w === 'quarter' ? [addMonths(now, -2), now] : w === 'year' ? [addMonths(now, -11), now] : [now, addMonths(now, AHEAD)]
}

// ── For the performance page: how many, without names or amounts ─────────────
export interface Counts { deals: { offer: string | null; status: string; n: number }[]; overdue: number }
export const readCounts = (raw: unknown): Counts | null => { const c = raw as Counts | null; return c && Array.isArray(c.deals) ? { deals: c.deals, overdue: Number(c.overdue) || 0 } : null }
export const countOf = (c: Counts, group: Group, pillar?: Pillar) => c.deals.reduce((n, d) => n + (groupOf(d.status) === group && (!pillar || pillarOf(d.offer) === pillar) ? d.n : 0), 0)
