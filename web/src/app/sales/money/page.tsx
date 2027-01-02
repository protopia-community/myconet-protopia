import MoneyPage from '@/modules/money/MoneyPage'
import { readMoney } from '@/modules/money/lib'
import { readBoard } from '@/modules/money/who'
import { wiseOn } from '@/modules/m20-stays/wise/server'
import { NotYet, salesAdmin } from '@/modules/sales/server'

export const metadata = { title: 'Money' }
export const dynamic = 'force-dynamic'

/** Money in and out each month, and what is known for the months ahead (admins only; the database checks it too). /money opens here */
export default async function Page() {
  const db = await salesAdmin('/sales/money')
  const [{ data, error }, { data: wise }] = await Promise.all([db.rpc('money_now'), db.rpc('wise_board')])
  const money = error ? null : readMoney(data)
  return money ? <MoneyPage money={money} board={readBoard(wise)} connected={wiseOn()} /> : <NotYet title="Money" />
}
