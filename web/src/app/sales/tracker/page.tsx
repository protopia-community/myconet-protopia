import { loadSales, NotYet, salesAdmin } from '@/modules/sales/server'
import Tracker from '@/modules/sales/Tracker'

export const metadata = { title: 'Sales tracker' }
export const dynamic = 'force-dynamic'

/** Who we're talking to (admins only; the database checks it too) */
export default async function Page({ searchParams }: { searchParams: Promise<{ deal?: string; new?: string }> }) {
  const [sp, db] = await Promise.all([searchParams, salesAdmin('/sales/tracker')])
  const sales = await loadSales(db)
  return sales ? <Tracker sales={sales} openDeal={sp.deal ?? null} fresh={sp.new !== undefined} /> : <NotYet title="Sales tracker" />
}
