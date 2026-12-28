/**
 * The info sheet (/info; Roux, 28 Dec 2026): what people need quickly, on one page. It holds no facts of its own: each answer is
 * a section of a Playbook page, read as the person asking, so it stays true when the page is edited and nobody sees more than
 * the database lets them. Role cards are the Playbook's section "Role cards"
 * (instance/migrations/20270403900000_protopia_role_cards.sql).
 */
import type { IconName } from '../../core/components/v4/icons'
import type { PlaybookPage } from '../playbook/lib'

type Page = Pick<PlaybookPage, 'slug' | 'section' | 'title' | 'summary' | 'body' | 'sort'>

const CARDS = 'role cards'
export const isCard = (p: Pick<Page, 'section'>) => p.section.trim().toLowerCase() === CARDS

/** The ten cards: their icon, and the words that name the same duty on the schedule. A card added later gets the general icon. */
const ROLE: Record<string, { icon: IconName; duty: RegExp }> = {
  'role-kitchen-cleaning-crew': { icon: 'bowl', duty: /kitchen clean|cleaning crew/ },
  'role-water-refill': { icon: 'drop', duty: /water refill/ },
  'role-sweeping-overlord': { icon: 'broom', duty: /sweeping overlord/ },
  'role-prepare-rooms': { icon: 'bed', duty: /(prepare|preparing|get(ting)?) .*rooms?/ },
  'role-surface-overlord': { icon: 'spray', duty: /surface/ },
  'role-compost-toilets': { icon: 'toilet', duty: /compost toilet/ },
  'role-yoga-shala': { icon: 'yoga', duty: /shala/ },
  'role-walkway-sweeper': { icon: 'tree', duty: /walkway/ },
  'role-dorm-bathrooms': { icon: 'shower', duty: /dorm bath/ },
  'role-garden-gnome': { icon: 'sprout', duty: /garden gnome|chickens?\b.*compost/ },
}
export const cardIcon = (slug: string): IconName => ROLE[slug]?.icon ?? 'tasks'
/** The card as it hangs on the wall, to print */
export const cardPdf = (slug: string): string | null => (ROLE[slug] ? `/role-cards/${slug}.pdf` : null)
export const ALL_CARDS_PDF = '/role-cards/protopia-role-cards.pdf'

/** The card for a duty on the schedule, by its name ("Water refill / trash"); null when it has none */
export function cardFor(duty: string): string | null {
  const name = duty.toLowerCase()
  return Object.keys(ROLE).find(slug => ROLE[slug].duty.test(name)) ?? null
}

const plain = (s: string) => s.replace(/[*_`]/g, '').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').trim().toLowerCase()

/** The text under one heading of a page, up to the next heading of the same or a higher level; null when it isn't there */
export function sectionOf(body: string, heading: string): string | null {
  const lines = body.replace(/\r/g, '').split('\n')
  const level = (l: string) => l.match(/^(#{1,6})\s+(.*)$/)
  const start = lines.findIndex(l => { const m = level(l); return !!m && plain(m[2]) === plain(heading) })
  if (start < 0) return null
  const depth = level(lines[start])![1].length
  let end = start + 1
  while (end < lines.length) { const m = level(lines[end]); if (m && m[1].length <= depth) break; end++ }
  return lines.slice(start + 1, end).join('\n').trim() || null
}

/** `must`: shown only once the page has that heading, for what isn't written yet */
export interface Situation { ask: string; slug: string; heading?: string; must?: boolean }
export interface Answer { ask: string; slug: string; page: string; text: string | null }

export const EMERGENCIES: Situation[] = [
  { ask: 'Someone is hurt or very ill', slug: 'health-and-emergencies', heading: 'In an emergency' },
  { ask: 'A snake bites someone', slug: 'health-and-emergencies', heading: 'Snake bite' },
  { ask: 'There’s a fire', slug: 'health-and-emergencies', heading: 'Fire', must: true },
  { ask: 'The clinic and the hospital', slug: 'health-and-emergencies', heading: 'Where to go' },
  { ask: 'Who to call here', slug: 'health-and-emergencies', heading: 'Who to call', must: true },
]
export const SITUATIONS: Situation[] = [
  { ask: 'I can’t do my turn, or I’m away', slug: 'shared-duties', heading: 'Away for a day, or can’t do your turn?' },
  { ask: 'Something breaks', slug: 'house-agreements', heading: 'If something breaks' },
  { ask: 'Something is wrong between people, or I feel unsafe', slug: 'house-agreements', heading: 'If something is wrong between people' },
  { ask: 'I need clean sheets or towels', slug: 'rooms-and-quiet-hours', heading: 'Fresh sheets and towels' },
  { ask: 'I have laundry', slug: 'laundry' },
  { ask: 'I need a taxi', slug: 'your-first-day', heading: 'Taxis in Guatuso' },
  { ask: 'Where does this rubbish go?', slug: 'power-and-water', heading: 'Waste' },
  { ask: 'Can I plug this in?', slug: 'power-and-water', heading: 'Power' },
  { ask: 'Which water can I drink?', slug: 'power-and-water', heading: 'Water' },
  { ask: 'I just arrived', slug: 'your-first-day' },
  { ask: 'I’m leaving soon', slug: 'before-you-leave' },
  { ask: 'My plans change', slug: 'prices-and-booking', heading: 'If your plans change' },
]

/** The situations whose page this person may read, each with its text; null text = the page has no such heading (any more), so link it */
export function answers(list: Situation[], pages: Page[]): Answer[] {
  return list.flatMap(s => {
    const page = pages.find(p => p.slug === s.slug)
    if (!page) return []
    const text = s.heading ? sectionOf(page.body, s.heading) : page.body
    return s.must && !text ? [] : [{ ask: s.ask, slug: s.slug, page: page.title, text }]
  })
}

/** Pages worth one tap, in this order, for people living here and for visitors */
export const HOUSE = ['house-agreements', 'kitchen', 'rooms-and-quiet-hours', 'a-typical-day', 'getting-here', 'what-to-bring', 'food', 'prices-and-booking', 'ways-to-stay']
export const pick = <T extends Page>(slugs: string[], pages: T[]): T[] => slugs.flatMap(s => pages.find(p => p.slug === s) ?? [])
