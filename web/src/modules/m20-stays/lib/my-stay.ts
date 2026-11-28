/**
 * The signed-in person's current or next stay (Sonia, 28 Nov: "for portal members that are not booked for a stay - we
 * should have a button to 'stay with us'"): the Dashboard and the menu show Your stay when there is one, else Stay
 * with us. Read with the person's own session: RLS (private.my_stay) lets them read only the stays they're on. Server only.
 */
import type { SupabaseClient } from '@supabase/supabase-js'
import { dates, todayKey } from './show'
import { OPEN, type Stage } from './stages'

export interface MyStay {
  id: string
  stage: Stage
  checkIn: string | null
  checkOut: string | null
  room: string | null
  /** Their own row on the stay, to open their private page */
  personId: string | null
}

export async function loadMyStay(supabase: SupabaseClient, userId: string): Promise<MyStay | null> {
  const [{ data: people }, { data: booked }] = await Promise.all([
    supabase.from('stay_people').select('id, stay_id').eq('profile_id', userId).limit(30),
    supabase.from('stays').select('id').eq('booker_id', userId).limit(30),
  ])
  const ids = [...new Set([...(people ?? []).map(p => p.stay_id as string), ...(booked ?? []).map(s => s.id as string)])]
  if (!ids.length) return null
  const today = todayKey()
  const { data: stays } = await supabase.from('stays').select('id, stage, check_in, check_out, item_id').in('id', ids).in('stage', OPEN)
  const next = (stays ?? [])
    .filter(s => !s.check_out || s.check_out >= today)
    .sort((a, b) => (a.check_in ?? '9999').localeCompare(b.check_in ?? '9999'))[0]
  if (!next) return null
  const { data: item } = next.item_id ? await supabase.from('booking_items').select('name').eq('id', next.item_id).maybeSingle() : { data: null }
  return {
    id: next.id, stage: next.stage as Stage, checkIn: next.check_in, checkOut: next.check_out, room: item?.name ?? null,
    personId: (people ?? []).find(p => p.stay_id === next.id)?.id ?? null,
  }
}

/** Where it stands, in the guest's words (the same as their private page, PrivateStay › guestState) */
export function myStayLine(s: MyStay): { label: string; line: string } {
  const when = s.checkIn ? dates(s.checkIn, s.checkOut) : 'Dates to agree'
  const where = [when, s.room].filter(Boolean).join(' · ')
  switch (s.stage) {
    case 'new': case 'talking': case 'call_booked': return { label: 'Request sent', line: where }
    case 'waiting_list': return { label: 'On the waiting list', line: where }
    case 'confirmed': return { label: 'Confirmed: finish booking', line: where }
    case 'on_site': return { label: "You're here", line: where }
    default: return { label: "You're coming", line: where }
  }
}

/**
 * Which buttons someone sees (Sonia, 28 Nov: "it is a button, should show up as such. And for people that have not
 * joined there should also be a button prompting them too. People that joined but are not currently booked to stay
 * should see the stay with us button"):
 * - visitor, or explorer (hasn't finished joining): Join the portal (primary) and Stay with us
 * - joined (joining member and up), no current or upcoming stay: Stay with us (primary)
 * - joined with a stay: Your stay (with its dates), never Stay with us
 * Staff are members here, by their own stays.
 */
export interface StayCta { who: 'visitor' | 'explorer' | 'member'; stay: { line: string } | null }

export function stayCta(signedIn: boolean, joined: boolean, stay: MyStay | null): StayCta {
  if (!signedIn) return { who: 'visitor', stay: null }
  const line = stay ? (stay.checkIn ? shortDates(stay.checkIn, stay.checkOut) : myStayLine(stay).label) : null
  return { who: joined ? 'member' : 'explorer', stay: line ? { line } : null }
}

/** "10–24 Jan", or "28 Jan – 3 Feb": short enough for a button in the menu */
function shortDates(a: string, b: string | null): string {
  const f = (d: string, month: boolean) => new Date(`${d}T12:00:00Z`).toLocaleDateString('en-GB', month ? { day: 'numeric', month: 'short', timeZone: 'UTC' } : { day: 'numeric', timeZone: 'UTC' })
  if (!b) return `from ${f(a, true)}`
  return a.slice(0, 7) === b.slice(0, 7) ? `${f(a, false)}–${f(b, true)}` : `${f(a, true)} – ${f(b, true)}`
}
