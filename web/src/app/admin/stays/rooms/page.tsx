import { renderStaysAdmin } from '@/modules/m20-stays/admin/StaysAdminPage'

/** Admin › Stays › Rooms: the places to stay, their prices, photos and approval, who stays where and the room requests
 *  (the Bookings inventory, accommodation only). Tools and spaces have their own page, /admin/places */
export default async function AdminStaysRoomsPage({ searchParams }: { searchParams: Promise<{ item?: string }> }) {
  const { item } = await searchParams
  return renderStaysAdmin('rooms', false, item)
}
