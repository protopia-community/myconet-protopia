'use client'
// TEMPORARY local check of the v4 booking pop-up and item form with sample data. Never commit.
import { useState } from 'react'
import { ItemModal } from '@/modules/m15-bookings/ItemModal'
import { ItemFormModal } from '@/modules/m15-bookings/ItemFormModal'
import type { Booking, BookingItem } from '@/modules/m15-bookings/types'
const item: BookingItem = { id: 'a', name: 'Bamboo cabin', description: 'A cabin for two by the river. The key hangs in the kitchen.', category: 'accommodation', tags: ['cabin', 'river'], circle: null, location: 'Down by the river', capacity: 2, requires_approval: true, is_active: true, created_by: 'u1' }
const d = (n: number) => { const x = new Date(); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() + n); return x.toISOString() }
const bookings: Booking[] = [{ id: '1', item_id: 'a', user_id: 'x', starts_at: d(3), ends_at: d(6), status: 'confirmed', note: null, created_at: d(-1), person: { first_name: 'Ana', username: null } }]
export default function T() {
  const [which, setWhich] = useState<'item' | 'form'>(typeof window !== 'undefined' && location.hash === '#form' ? 'form' : 'item')
  return which === 'item'
    ? <ItemModal item={item} bookings={bookings} now={new Date()} userId="u1" role="member" canManage onClose={() => setWhich('form')} onBook={async () => null} onEdit={() => setWhich('form')} onToggleActive={async () => {}} />
    : <ItemFormModal existing={item} defaultCategory="accommodation" categories={['accommodation', 'tools', 'spaces']} role="circle_lead" leadCircles={[]} knownTags={['bunk']} onClose={() => setWhich('item')} onSave={async () => 'Sample error: nothing is saved here.'} />
}
