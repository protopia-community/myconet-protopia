'use client'

/**
 * Sales (the sales lead, 2 Jan 2027): what comes in, by what was sold, who we're talking to and what we go by, on one page.
 * Amounts are the Money page's. What nobody has sorted stands apart until someone says what it was.
 */
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useMemo, useState } from 'react'
import { ModalShell } from '@/core/components/ModalShell'
import { Button, Chip, ChipRow, EmptyState, PageHeader } from '@/core/components/v4'
import { fmtDate, plural } from '@/core/lib/format'
import GuideText from '@/modules/m17-org/GuideText'
import { cash, catLabel, items, sum, months, usd, type Item, type Money } from '@/modules/money/lib'
import { readAmount } from '@/modules/shopping/ops'
import type { Strategy } from '@/modules/strategy/server'
import { useSales } from './act'
import { groupOf, isLate, nextSteps, offerLabel, offerOf, OFFERS, pillarOf, PILLARS, sortKey, span, split, WHENS, type Part, type Pillar, type Sales, type When } from './lib'
import SalesTabs from './SalesTabs'
import '@/modules/m17-org/circles-v4.css'
import '@/modules/money/money.css'
import './sales.css'

const SHOWN = 10, all = (p: Part) => p.done + p.ahead

export default function SalesPage({ money: m, sales: s, strategy }: { money: Money; sales: Sales; strategy: Strategy | null }) {
  const router = useRouter()
  const [when, setWhen] = useState<When>('month'), [goal, setGoal] = useState<Pillar | null>(null), [more, setMore] = useState(false), [only, setOnly] = useState(true)
  const { act, busy, error } = useSales()
  const every = useMemo(() => items(m), [m]), [from, to] = span(when, m.today)
  const xs = every.filter(x => x.month >= from && x.month <= to), r = split(xs, s), shown = months(m, xs, from, to)
  const cost = shown.reduce((n, v) => n + (when === 'next' ? sum(v.out) : v.out.done), 0), costs = xs.some(x => x.dir === 'out' && (when === 'next' || x.state === 'done'))
  const ahead = when === 'next', rev = ahead ? all(r.total) : r.total.done, unknown = shown.reduce((n, v) => n + v.unknown, 0)
  const pays = xs.filter(x => x.dir === 'in' && sortKey(x)), open = pays.filter(x => offerOf(x, s) === null), list = only ? open : pays, rows = more ? list : list.slice(0, SHOWN)
  const most = Math.max(1, ...r.pillars.map(all)), rest = all(r.total)
  const deals = s.deals.filter(d => groupOf(d.status) === 'open'), next = nextSteps(s.deals).slice(0, 6), late = s.deals.filter(d => isLate(d, s.today)).length
  const sort = async (x: Item, offer: string) => { if (await act({ action: 'sort', key: sortKey(x), offer })) router.refresh() }

  return (
    <div className="v4-page v4-page--wide mny sls">
      <PageHeader title="Sales" subtitle="What comes in and from what, who we’re talking to, and the strategy behind it. Only admins see this page." actions={<Button icon="plus" href="/sales/tracker?new">New deal</Button>} />
      <SalesTabs at="overview" />

      <section aria-labelledby="sls-plan">
        <div className="mny-head"><h2 id="sls-plan">What we go by</h2><Link className="mny-turn" href="/sales/strategy" prefetch={false}>{strategy ? 'The whole strategy' : 'Write it'}</Link></div>
        {strategy ? <div className="v4-card mny-card gt sls-short" translate="no">{strategy.summary ? <GuideText text={strategy.summary} /> : <p className="mny-hint" translate="yes">The strategy has no short version yet. Add one and it shows here.</p>}</div> : <div className="v4-card mny-card"><p className="mny-hint">The sales strategy isn’t written down here yet.</p></div>}
      </section>

      <div className="mny-views"><ChipRow>{WHENS.map(w => <Chip key={w.key} on={when === w.key} onClick={() => { setWhen(w.key); setMore(false) }}>{w.label}</Chip>)}</ChipRow></div>
      <section aria-label="Revenue, costs and profit">
        <div className="mny-tiles sls-tiles">
          <div className="v4-card mny-tile"><span>Revenue</span><b>{usd(rev)}</b><small>{ahead ? 'Agreed or planned' : when === 'month' && r.total.ahead > 0 ? `${usd(r.total.ahead)} more expected` : 'Came in'}</small></div>
          <div className="v4-card mny-tile"><span>Costs</span><b>{costs ? usd(cost) : '–'}</b><small>{costs ? (ahead ? 'Planned' : 'Went out') : 'No costs entered'}</small></div>
          <div className="v4-card mny-tile"><span>Profit</span><b>{costs ? usd(rev - cost) : '–'}</b><small>{costs ? 'Revenue less the costs entered' : 'Needs the costs'}</small></div>
        </div>
        <p className="mny-hint">{unknown > 0 && <span>The money isn’t known for {plural(unknown, 'stay')} in this time. </span>}{r.apart > 0 && <span>{plural(r.apart, 'amount')} in another currency {r.apart === 1 ? 'isn’t' : 'aren’t'} added up. </span>}<Link href="/sales/money" prefetch={false}>Month by month, and every amount</Link></p>
      </section>

      <section aria-labelledby="sls-by">
        <div className="mny-head"><h2 id="sls-by">Revenue by pillar</h2></div>
        <div className="sls-pillars">{r.pillars.map(p => {
          const meta = PILLARS.find(x => x.key === p.key)!, target = s.goals[p.key] ?? null, pct = target ? Math.round((p.done / target) * 100) : 0, hoped = target ? Math.round((all(p) / target) * 100) : 0
          return (
            <div key={p.key} className="v4-card mny-card">
              <div className="sls-pillar"><h3><span translate="no">{meta.label}</span><small>{meta.line}</small></h3><b>{usd(ahead ? all(p) : p.done)}</b></div>
              <i className="sls-meter" aria-hidden="true">{p.done > 0 && <i style={{ width: `${(p.done / most) * 100}%` }} />}{p.ahead > 0 && <i className="is-ahead" style={{ width: `${(p.ahead / most) * 100}%` }} />}</i>
              <p className="mny-hint">{rest > 0 && all(p) > 0 ? <span>{Math.round((all(p) / rest) * 100)}% of all money in{p.ahead > 0 && !ahead && <>, with {usd(p.ahead)} still expected</>}</span> : <span>Nothing in this time</span>}</p>
              <ul className="sls-offers">{p.offers.map(o => <li key={o.key}><span>{offerLabel(o.key)}{!ahead && o.ahead > 0 && <small>{usd(o.ahead)} more expected</small>}</span><b className={(ahead ? all(o) : o.done) ? undefined : 'is-none'}>{(ahead ? all(o) : o.done) ? usd(ahead ? all(o) : o.done) : '–'}</b></li>)}</ul>
              {when === 'month' && target !== null && <div><i className="mny-meter" aria-hidden="true"><i style={{ width: `${Math.min(100, hoped)}%` }} className="is-ahead" /><i style={{ width: `${Math.min(100, pct)}%` }} /></i><p className="mny-hint">{hoped > pct ? `${pct}% of ${usd(target)}, ${hoped}% with what’s expected` : `${pct}% of ${usd(target)}`}</p></div>}
              <button type="button" className="mny-turn" onClick={() => setGoal(p.key)}>{target === null ? 'Set a monthly goal' : `Goal: ${usd(target)} a month`}</button>
            </div>
          )
        })}</div>
        {(all(r.unsorted) > 0 || all(r.other) > 0) && <p className="mny-hint sls-also">{all(r.unsorted) > 0 && <span><b>{usd(all(r.unsorted))}</b> isn’t sorted yet. </span>}{all(r.other) > 0 && <span><b>{usd(all(r.other))}</b> isn’t a sale, such as laundry or a gift.</span>}</p>}
      </section>

      {pays.length > 0 && <section aria-labelledby="sls-sort">
        <div className="mny-head"><h2 id="sls-sort">{only ? 'Not sorted yet' : 'Every payment'}</h2><button type="button" className="mny-turn" onClick={() => { setOnly(!only); setMore(false) }}>{only ? 'All of them' : 'Only what isn’t sorted'}</button></div>
        <p className="mny-hint sls-lead">A stay counts as coliving, or as volunteering by what the team says about it. If someone came through a partner, change it here.</p>
        {error && <p className="v4-error-box" role="alert">{error}</p>}
        {rows.length === 0 ? <div className="v4-card mny-card"><p className="mny-hint">Everything in this time is sorted.</p></div> : (
          <div className="v4-card mny-list"><ul>{rows.map(x => (
            <li key={x.key} className="sls-pay"><span className="mny-row__what"><b>{x.what ? <span translate="no">{x.what}</span> : catLabel(x.category)}</b><small><span>{fmtDate(x.on, 'day', { yearIfOther: true })}</span><span> · {catLabel(x.category)}</span>{x.state === 'ahead' && <span> · still to come</span>}</small></span><b>{cash(x.amount, x.currency)}</b>
              <select className="v4-input" disabled={busy} aria-label={`What ${x.what || catLabel(x.category)} was for`} value={offerOf(x, s) ?? ''} onChange={e => void sort(x, e.target.value)}><option value="">{x.stay && s.stays[x.stay] ? 'As the stay says' : 'Not sorted'}</option><Offers /><option value="other">Not a sale</option></select></li>
          ))}</ul>{list.length > SHOWN && <Button variant="quiet" onClick={() => setMore(!more)}>{more ? 'Show fewer' : `Show all ${list.length}`}</Button>}</div>
        )}
      </section>}

      <section aria-labelledby="sls-talk">
        <div className="mny-head"><h2 id="sls-talk">Who we’re talking to</h2><Link className="mny-turn" href="/sales/tracker" prefetch={false}>The whole tracker</Link></div>
        {s.deals.length === 0 ? <EmptyState icon="users" title="No deals yet" text="Partners, retreat organisers and companies go in the tracker, each with the next step." /> : <div className="mny-two">
          <div className="v4-card mny-card"><h3>{plural(deals.length, 'open deal')}</h3><ul className="sls-offers">
            {PILLARS.map(p => { const d = deals.filter(x => pillarOf(x.offer) === p.key), v = d.reduce((n, x) => n + (x.value ?? 0), 0); return <li key={p.key}><span><span translate="no">{p.label}</span><small>{v > 0 ? `${usd(v)}, where a value is known` : d.length ? 'No values yet' : ''}</small></span><b className={d.length ? undefined : 'is-none'}>{d.length}</b></li> })}
            {deals.some(d => !pillarOf(d.offer)) && <li><span>No pillar yet</span><b>{deals.filter(d => !pillarOf(d.offer)).length}</b></li>}
            <li><span>Won</span><b>{s.deals.filter(d => groupOf(d.status) === 'won').length}</b></li></ul></div>
          <div className="v4-card mny-card"><h3>What’s next</h3>{late > 0 && <p className="mny-hint"><b>{plural(late, 'step')}</b> {late === 1 ? 'is' : 'are'} overdue.</p>}
            {next.length === 0 ? <p className="mny-hint">No deal has a next step. Open one in the tracker and write what happens next.</p> : <ul className="sls-next">{next.map(d => <li key={d.id}><Link href={`/sales/tracker?deal=${d.id}`} prefetch={false}><span><b translate="no">{d.name}</b><small translate="no">{d.next_step ?? offerLabel(d.offer)}</small></span>{d.next_on && <span className={isLate(d, s.today) ? 'is-late' : undefined}>{fmtDate(d.next_on)}</span>}</Link></li>)}</ul>}</div>
        </div>}
      </section>
      {goal && <GoalBox pillar={goal} amount={s.goals[goal] ?? null} onClose={changed => { setGoal(null); if (changed) router.refresh() }} />}
    </div>
  )
}

export const Offers = () => <>{PILLARS.map(p => <optgroup key={p.key} label={p.label}>{OFFERS.filter(o => o.pillar === p.key).map(o => <option key={o.key} value={o.key}>{o.label}</option>)}</optgroup>)}</>

function GoalBox({ pillar, amount, onClose }: { pillar: Pillar; amount: number | null; onClose: (changed: boolean) => void }) {
  const [value, setValue] = useState(amount === null ? '' : String(amount)), { act, busy, error, setError } = useSales()
  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    const n = value.trim() ? readAmount(value) : null
    if (value.trim() && n === null) { setError('Write the amount as a number, like 5000.'); return }
    if (await act({ action: 'goal', pillar, amount: n ?? '' })) onClose(true)
  }
  return (
    <ModalShell title={`Monthly goal for ${PILLARS.find(p => p.key === pillar)!.label}`} onClose={() => onClose(false)} maxWidth={440}>
      <form className="v4-form v4-modal" onSubmit={save}>
        <label className="v4-field"><span>Revenue each month, in dollars</span><input className="v4-input" autoFocus inputMode="decimal" value={value} onChange={e => setValue(e.target.value)} placeholder="Empty: no goal" /></label>
        <p className="mny-hint">The target for everything together stays on the Money tab.</p>
        {error && <p className="v4-error-box" role="alert">{error}</p>}
        <div className="v4-modal__foot"><Button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save'}</Button></div>
      </form>
    </ModalShell>
  )
}
