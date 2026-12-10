import type { CalendarEvent } from '../types'
import { KIND_META } from './permissions'

/** An event takes its calendar's colour (Daily, Core, Community, Tasks); categories show as a dot */
export function eventColor(e: CalendarEvent): string {
  return KIND_META[e.kind]?.color ?? 'var(--m14)'
}

/** The same type colour as a delicate tint (the tag tints of decision #133): sage, lilac, rose, peach */
const KIND_TINTS: Record<string, { bg: string; ink: string }> = {
  daily: { bg: '#E9F2E4', ink: '#47673B' },
  core: { bg: '#F0E9F7', ink: '#694B89' },
  community: { bg: '#FBE9EF', ink: '#94405F' },
  task: { bg: '#FCEDE2', ink: '#92532C' },
}
export function eventTint(e: CalendarEvent): { bg: string; ink: string } {
  return KIND_TINTS[e.kind] ?? { bg: '#EEEBE7', ink: '#5C554D' }
}

/** "MORNING SYNC" → "Morning sync": titles typed in capitals read as shouting in a grid */
export function displayTitle(title: string): string {
  const t = title.trim()
  return t.length > 3 && t === t.toUpperCase() && /[A-Z]/.test(t) ? t[0] + t.slice(1).toLowerCase() : t
}

/** A steady colour per category name ("Food" is always the same colour); none clash with the calendars' */
const CATEGORY_COLORS = ['#d97706', '#0284c7', '#7c3aed', '#ca8a04', '#0d9488', '#9333ea']
export function categoryColor(category: string): string {
  const known: Record<string, string> = { food: '#d97706', movement: '#0284c7', 'focus hours': '#7c3aed', focus: '#7c3aed' }
  const key = category.trim().toLowerCase()
  if (known[key]) return known[key]
  let h = 0
  for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return CATEGORY_COLORS[h % CATEGORY_COLORS.length]
}
