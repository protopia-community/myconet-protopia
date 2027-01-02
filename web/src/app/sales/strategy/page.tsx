import { PageHeader } from '@/core/components/v4'
import SalesTabs from '@/modules/sales/SalesTabs'
import { NotYet, salesAdmin } from '@/modules/sales/server'
import { loadStrategy } from '@/modules/strategy/server'
import StrategyText from '@/modules/strategy/StrategyText'
import '@/modules/sales/sales.css'

export const metadata = { title: 'Sales strategy' }
export const dynamic = 'force-dynamic'

/** The sales strategy, with its earlier versions (admins only; the database checks it too) */
export default async function Page() {
  const texts = await loadStrategy(await salesAdmin('/sales/strategy'), 'sales')
  if (!texts) return <NotYet title="Sales strategy" />
  return (
    <div className="v4-page v4-page--wide">
      <PageHeader title="Sales strategy" subtitle="What we sell, to whom, and what we go by. Only admins see this page." />
      <SalesTabs at="strategy" />
      <StrategyText which="sales" texts={texts} may />
    </div>
  )
}
