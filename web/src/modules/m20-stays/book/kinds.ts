/**
 * The room step groups places by kind (the planning session's live test, 28 Nov: twenty bed rows overwhelm). A kind is
 * the place's name without its number: "Female dorm – bed 3" and "Female dorm – bed 7" are one kind, "Female dorm";
 * "Glass house 1" and "Glass house 2" are "Glass house". Places of one kind share a row, with how many are free.
 */
import type { BookRoom } from './book-server'

export function kindOf(name: string): string {
  const k = name.replace(/\s*[–—-]\s*(bed|room|unit)\s*\d+\s*$/i, '').replace(/\s+#?\d+\s*$/, '').trim()
  return k || name
}

/** "bed 3" or "3": what tells this place apart from the others of its kind */
export function unitOf(name: string): string {
  const kind = kindOf(name)
  const u = name.slice(kind.length).replace(/^\s*[–—-]\s*/, '').trim() || name
  return u[0].toUpperCase() + u.slice(1)
}

export interface RoomKind { name: string; rooms: BookRoom[] }

/** The kinds, each with its places in their natural order (bed 2 before bed 10) */
export function groupKinds(rooms: BookRoom[]): RoomKind[] {
  const byKind = new Map<string, BookRoom[]>()
  for (const r of rooms) {
    const k = kindOf(r.name)
    byKind.set(k, [...(byKind.get(k) ?? []), r])
  }
  return [...byKind].map(([name, list]) => ({ name, rooms: list.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true })) }))
}
