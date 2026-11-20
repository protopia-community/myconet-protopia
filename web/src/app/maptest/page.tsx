'use client'
// TEMPORARY local check of the interactive Amenities map. Never commit.
import BookingsV4 from '@/modules/m15-bookings/BookingsV4'
import type { BookingItem } from '@/modules/m15-bookings/types'
const it = (id: string, name: string, category: BookingItem['category'], x: number | null, y: number | null): BookingItem => ({ id, name, description: null, category, tags: [], circle: null, location: null, capacity: 2, requires_approval: category === 'accommodation', is_active: true, created_by: 'u1', map_x: x, map_y: y })
const items = [it('a', 'Glss house 1', 'accommodation', 74.2, 71.1), it('b', 'art room', 'spaces', 67, 46.9), it('c', 'chainsaw', 'tools', 69.8, 50), it('d', 'Sewing machine', 'tools', 65.6, 36.4), it('e', 'yoga shala', 'spaces', 59.1, 51.8)]
export default function M() {
  const noop = () => {}
  return <BookingsV4 modals={null} vm={{ admin: false, heading: 'Amenities & tools', categories: ['accommodation', 'tools', 'spaces'], activeItems: items, scopeItems: items, shown: items, bookings: [], itemById: new Map(items.map(i => [i.id, i])), tagsHere: [], myUpcoming: [], myPast: [], pending: [], now: new Date(), userId: 'u1', role: 'member', leadCircles: [], isManager: false, canBookHere: true, tab: 'browse', category: null, tag: null, query: '', toast: null, availability: i => ({ text: i.id === 'c' ? 'In use until Nov 21, 5:00 PM' : 'Free now', color: '' }), setTab: noop, setCategory: noop, setTag: noop, setQuery: noop, open: id => alert('open ' + id), add: noop, edit: noop, toggleActive: noop, setStatus: noop, mapUrl: 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/site_map-1795142946.jpg', setPin: noop, setMapPicture: noop, isAdmin: false, canManage: () => false }} />
}
