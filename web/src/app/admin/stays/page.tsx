import { renderStaysAdmin, type StaysView } from '@/modules/m20-stays/admin/StaysAdminPage'

/** Admin › Stays (M20, optional: "stays.requests"): admins and the hospitality lead */
export default async function AdminStaysPage({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const { view } = await searchParams
  const v: StaysView = view === 'pipeline' || view === 'arrivals' || view === 'people' ? view : 'today'
  return renderStaysAdmin(v)
}
