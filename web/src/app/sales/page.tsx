import { readMoney } from '@/modules/money/lib'
import SalesPage from '@/modules/sales/SalesPage'
import { loadSales, NotYet, salesAdmin } from '@/modules/sales/server'
import { loadStrategy } from '@/modules/strategy/server'

export const metadata = { title: 'Sales' }
export const dynamic = 'force-dynamic'

/** Revenue, costs and profit, by pillar, with the tracker and the strategy (admins only; the database checks it too) */
export default async function Page() {
  const db = await salesAdmin('/sales')
  const [money, sales, strategy] = await Promise.all([db.rpc('money_now'), loadSales(db), loadStrategy(db, 'sales', 1)])
  const m = money.error ? null : readMoney(money.data)
  return m && sales ? <SalesPage money={m} sales={sales} strategy={strategy?.[0] ?? null} /> : <NotYet />
}
