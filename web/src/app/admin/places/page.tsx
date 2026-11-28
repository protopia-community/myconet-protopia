import { renderBookings } from '@/modules/m15-bookings/BookingsPage'
import { STAYS_ON } from '@/modules/m20-stays/lib/config'

/** Admin › Places (was Admin › Bookings, which redirects here with the v4 look). With Stays on, the rooms are Stays ›
 *  Rooms and this page is tools and spaces only, off the Admin menu (Amenities' Manage opens it); without Stays, it's
 *  every place: rooms and their prices, tools and spaces, who uses what, and the requests */
export default async function AdminPlacesPage({ searchParams }: { searchParams: Promise<{ item?: string }> }) {
  const { item } = await searchParams
  return renderBookings(STAYS_ON ? 'resources' : 'amenities', { tab: 'manage', item }, { admin: true })
}
