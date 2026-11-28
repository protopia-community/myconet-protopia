import { EmptyState } from '@/core/components/v4'
import { requireStaysTeam, type RoomRow } from '@/modules/m20-stays/admin/admin-server'
import { AddStay } from '@/modules/m20-stays/admin/AddStay'
import { StaysLocked } from '@/modules/m20-stays/admin/StaysLocked'
import '@/modules/m20-stays/stays-admin.css'

/** Admin › Stays › Add a stay (admins only) */
export default async function AddStayPage() {
  const gate = await requireStaysTeam()
  if ('locked' in gate) return <StaysLocked />
  if (!gate.access.admin) return <div className="v4-page"><EmptyState icon="lock" title="Only an admin adds a stay by hand" text="Ask an admin to add it, or send the guest the booking link." /></div>
  const { data } = await gate.supabase.from('booking_items').select('id, name').eq('category', 'accommodation').eq('is_active', true).order('name')
  const rooms = (data ?? []) as RoomRow[]
  return <AddStay rooms={rooms} />
}
