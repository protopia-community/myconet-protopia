import type { CalendarEvent } from '../types'
import { DRAWINGS, hashOf } from './drawings'

/**
 * Event themes (design decision #158): the community's config lists themes, each with the words that pick it,
 * its photos and three drawings (`events.themes` in instance/config.jsonc, NEXT_PUBLIC_EVENT_THEMES). A special
 * event (not the daily rhythm, not a board task) whose title or category has one of a theme's words shows in
 * the List view as a photo card. No themes: every card stays as it was.
 */
export interface EventTheme {
  /** Comma-separated, any case: "party, dance, dj". Each matches at the start of a word in the title or category,
   * so "art" finds "Art night" but not "EarthLab", and "embodi" finds "Embodiment" */
  words: string
  /** Full image addresses; an event keeps the same one (picked by its title) */
  photos: string[]
  /** Three names from lib/drawings.ts, e.g. ["notes", "drum", "burst"] */
  drawings: string[]
}

function readThemes(): EventTheme[] {
  try {
    const raw = JSON.parse(process.env.NEXT_PUBLIC_EVENT_THEMES || '[]')
    if (!Array.isArray(raw)) return []
    return raw.filter((t): t is EventTheme =>
      t && typeof t.words === 'string' && Array.isArray(t.photos) && t.photos.length > 0 && Array.isArray(t.drawings))
      .map(t => ({ ...t, drawings: t.drawings.filter(d => d in DRAWINGS) }))
  } catch {
    return []
  }
}

export const EVENT_THEMES: EventTheme[] = readThemes()

const startsWord = (hay: string, word: string) =>
  new RegExp(`(^|[^\\p{L}\\p{N}])${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'u').test(hay)

export interface EventCover { photo: string; drawings: string[]; seed: number }

/** The photo and drawings for an event, or null for the plain card */
export function eventCover(e: CalendarEvent): EventCover | null {
  if (!EVENT_THEMES.length || e.kind === 'daily' || e.board) return null
  const hay = `${e.title} ${e.category ?? ''}`.toLowerCase()
  const theme = EVENT_THEMES.find(t => t.words.split(',').map(w => w.trim().toLowerCase()).some(w => w && startsWord(hay, w)))
  if (!theme) return null
  const titleHash = hashOf(e.title.trim().toLowerCase())
  return { photo: theme.photos[titleHash % theme.photos.length], drawings: theme.drawings, seed: hashOf(e.id) }
}
