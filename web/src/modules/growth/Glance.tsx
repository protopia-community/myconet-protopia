import Link from 'next/link'
import { plural } from '@/core/lib/format'
import { items, monthOf, months, sum, usd, type Money } from '@/modules/money/lib'
import type { Result } from '@/modules/marketing/plan/lib'
import { countOf, type Counts, type Pillar } from '@/modules/sales/lib'
import type { Sum } from './lib'

const add = (rs: Result[], k: 'views' | 'likes') => { const known = rs.flatMap(r => r[k] ?? []); return known.length ? known.reduce((n, v) => n + v, 0) : null }
const word = (n: number | null) => (n === null ? '–' : n.toLocaleString('en'))

/** Marketing, sales and how guests feel, side by side: the numbers that say whether it works. Sums only; money for admins */
export default function Glance({ period, start, leads, posts, deals, money, admin }: { period: number; start: string; leads: Sum; posts: Result[] | null; deals: Counts | null; money: Money | null; admin: boolean }) {
  const out = posts?.filter(p => p.post_at.slice(0, 10) >= start) ?? null, now = money ? months(money, items(money), monthOf(money.today), monthOf(money.today))[0] : null
  const partners = (['b2b2c', 'b2b'] as Pillar[]), of = (g: 'open' | 'won') => (deals ? partners.reduce((n, p) => n + countOf(deals, g, p), 0) : null)
  return (
    <section aria-labelledby="grw-glance">
      <h2 id="grw-glance">At a glance</h2>
      <div className="grw-glance">
        <div className="v4-card grw-card"><div className="grw-head"><h3>Marketing</h3><Link className="grw-turn" href="/marketing/plan" prefetch={false}>Posting plan</Link></div>
          <Lines rows={[['Posts that went out', word(out?.length ?? null)], ['Views', word(out && add(out, 'views'))], ['Likes', word(out && add(out, 'likes'))], ['Links opened from posts', word(out && out.reduce((n, p) => n + p.opened, 0))], ['New contacts', word(leads.n)]]} />
          {out?.length === 0 && <p className="grw-hint">No post went out from the posting plan in these {period} weeks.</p>}</div>
        <div className="v4-card grw-card"><div className="grw-head"><h3>Sales</h3>{admin && <Link className="grw-turn" href="/sales" prefetch={false}>Sales</Link>}</div>
          <Lines rows={[['Asked to stay', word(leads.asked)], ['Booked', leads.asked ? `${leads.booked} of ${leads.asked}` : word(leads.booked)], ['Partners and companies we talk to', word(of('open'))], ['Partners and companies won', word(of('won'))],
            ...(now ? [[`Revenue this month${now.target ? `, goal ${usd(now.target)}` : ''}`, usd(now.in.done)], ['Still expected this month', usd(sum(now.in) - now.in.done)]] as [string, string][] : [])]} />
          {!!deals?.overdue && <p className="grw-hint">{plural(deals.overdue, 'next step')} in the sales tracker {deals.overdue === 1 ? 'is' : 'are'} overdue.</p>}</div>
        <div className="v4-card grw-card"><h3>How guests feel here</h3>
          <p className="grw-hint">Not measured yet. Guests get a thank you email with a link to leave a review, but nobody asks them in the portal how their stay is, so there’s no number to show.</p></div>
      </div>
    </section>
  )
}
const Lines = ({ rows }: { rows: [string, string][] }) => <dl className="grw-lines">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
