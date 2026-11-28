import { renderStaysAdmin, type StaysView } from '@/modules/m20-stays/admin/StaysAdminPage'

/** Admin › Stays (M20, optional: "stays.requests"): admins and the hospitality lead. Contacts first; ?everyone=1 adds
 *  the portal's people who have no stay. The old People view is part of Contacts now */
export default async function AdminStaysPage({ searchParams }: { searchParams: Promise<{ view?: string; everyone?: string }> }) {
  const { view, everyone } = await searchParams
  const v: StaysView = (['today', 'pipeline', 'arrivals', 'payments', 'calendar'] as const).find(x => x === view) ?? 'contacts'
  return renderStaysAdmin(v, everyone === '1')
}
