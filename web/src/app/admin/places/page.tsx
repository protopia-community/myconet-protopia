import { renderBookings } from '@/modules/m15-bookings/BookingsPage'

/** Admin › Places: the rooms and their prices, tools and spaces, who stays where, and the requests for them (was Admin ›
 *  Bookings, which redirects here with the v4 look; Sonia, 28 Nov: admin organised around what the team does) */
export default async function AdminPlacesPage({ searchParams }: { searchParams: Promise<{ item?: string }> }) {
  const { item } = await searchParams
  return renderBookings('amenities', { tab: 'manage', item }, { admin: true })
}
