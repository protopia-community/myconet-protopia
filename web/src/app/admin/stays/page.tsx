import { renderStaysAdmin, STAYS_VIEWS, type StaysView } from '@/modules/m20-stays/admin/StaysAdminPage'

/** Admin › Stays (M20, optional: "stays.requests"): admins and the hospitality lead. Contacts first; ?everyone=1 adds
 *  the portal's people who have no stay; ?view= opens a tab (Calendar takes ?month=YYYY-MM) */
export default async function AdminStaysPage({ searchParams }: { searchParams: Promise<{ view?: string; everyone?: string; month?: string }> }) {
  const { view, everyone, month } = await searchParams
  const v: StaysView = STAYS_VIEWS.filter(x => x !== 'rooms').find(x => x === view) ?? 'contacts'
  return renderStaysAdmin(v, everyone === '1', undefined, month)
}
