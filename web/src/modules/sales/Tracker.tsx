'use client'

/** The sales tracker: partners, organisers, companies and the sites we're listed on, each with where it stands and what happens next */
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { ModalShell } from '@/core/components/ModalShell'
import { Button, Chip, ChipRow, PageHeader } from '@/core/components/v4'
import { fmtDate, plural } from '@/core/lib/format'
import { usd } from '@/modules/money/lib'
import { readAmount } from '@/modules/shopping/ops'
import { useSales } from './act'
import { CHANNEL_TYPES, find, GROUPS, groupOf, isLate, offerLabel, pillarOf, PILLARS, STATUSES, type Deal, type Filter, type Sales } from './lib'
import { Offers } from './SalesPage'
import SalesTabs from './SalesTabs'
import '@/modules/money/money.css'
import './sales.css'

type By = 'own' | 'next' | 'name' | 'value'
const ORDER: Record<By, (a: Deal, b: Deal) => number> = {
  own: () => 0, name: (a, b) => a.name.localeCompare(b.name), next: (a, b) => (a.next_on ?? '9999').localeCompare(b.next_on ?? '9999'), value: (a, b) => (b.value ?? 0) - (a.value ?? 0),
}
const Statuses = () => <>{GROUPS.map(g => <optgroup key={g.key} label={g.label}>{STATUSES.filter(x => x.group === g.key).map(x => <option key={x.key} value={x.key}>{x.label}</option>)}</optgroup>)}</>

export default function Tracker({ sales: s, openDeal, fresh }: { sales: Sales; openDeal: string | null; fresh: boolean }) {
  const router = useRouter()
  const [f, setF] = useState<Filter>({ pillar: null, group: null, words: '' }), [by, setBy] = useState<By>('own'), [open, setOpen] = useState<string | 'new' | null>(fresh ? 'new' : openDeal), [gone, setGone] = useState<{ id: string; name: string } | null>(null)
  const { act, busy, error } = useSales()
  const list = find(s.deals, f).sort(ORDER[by]), deal = s.deals.find(d => d.id === open)
  const n = (p: Partial<Filter>) => find(s.deals, { ...f, ...p }).length
  const close = (changed: boolean) => { setOpen(null); if (openDeal || fresh) window.history.replaceState(null, '', '/sales/tracker'); if (changed) router.refresh() }
  const names = [...new Set(s.deals.flatMap(d => d.owner ?? []))].sort()

  return (
    <div className="v4-page v4-page--wide mny sls">
      <PageHeader title="Sales tracker" subtitle="Partners, organisers, companies and the sites we’re listed on. People who ask for a stay are under People, in Leads." actions={<Button icon="plus" onClick={() => setOpen('new')}>New deal</Button>} />
      <SalesTabs at="tracker" />
      <div className="sls-bar">
        <ChipRow>{[{ key: null, label: 'All' }, ...PILLARS, { key: 'none' as const, label: 'No pillar yet' }].map(p => <Chip key={p.key ?? 'all'} on={f.pillar === p.key} onClick={() => setF({ ...f, pillar: p.key })}>{`${p.label} (${n({ pillar: p.key })})`}</Chip>)}</ChipRow>
        <div className="sls-finds">
          <input className="v4-input" type="search" aria-label="Find a deal" placeholder="Find a deal" value={f.words} onChange={e => setF({ ...f, words: e.target.value })} />
          <select className="v4-input" aria-label="Where it stands" value={f.group ?? ''} onChange={e => setF({ ...f, group: (e.target.value || null) as Filter['group'] })}><option value="">Open, won and lost</option>{GROUPS.map(g => <option key={g.key} value={g.key}>{g.label} ({n({ group: g.key })})</option>)}</select>
          <select className="v4-input" aria-label="Order" value={by} onChange={e => setBy(e.target.value as By)}><option value="own">In the order added</option><option value="next">Next step first</option><option value="name">By name</option><option value="value">Highest value first</option></select>
        </div>
      </div>
      {gone && <p className="mny-hint sls-lead" role="status"><b translate="no">{gone.name}</b> <span>was taken out.</span> <button type="button" className="mny-turn" disabled={busy} onClick={async () => { if (await act({ action: 'restore', id: gone.id })) { setGone(null); router.refresh() } }}>Put it back</button></p>}
      {error && <p className="v4-error-box" role="alert">{error}</p>}
      {list.length === 0 ? <div className="v4-card mny-card"><p className="mny-hint">{s.deals.length ? 'Nothing fits. Try other words or another pillar.' : 'Nothing here yet. Add the first partner or organiser you’re talking to.'}</p></div> : (
        <div className="v4-card sls-table">
          <div className="sls-deal sls-deal__top" aria-hidden="true"><span>Who</span><span>Where it stands</span><span>Next step</span><span>Who does it</span><span>Value</span></div>
          <ul>{list.map(d => (
            <li key={d.id} className={`sls-deal${groupOf(d.status) === 'lost' ? ' is-off' : ''}`}>
              <button type="button" className="sls-who" onClick={() => setOpen(d.id)}><b translate="no">{d.name}</b><small>{pillarOf(d.offer) && <span translate="no">{PILLARS.find(p => p.key === pillarOf(d.offer))!.label} · </span>}<span>{d.offer ? offerLabel(d.offer) : 'No pillar yet'}</span>{d.channel && <span translate="no"> · {d.channel}</span>}</small></button>
              <select className={`v4-input sls-at is-${groupOf(d.status)}`} aria-label={`Where ${d.name} stands`} disabled={busy} value={d.status} onChange={async e => { if (await act({ action: 'save', id: d.id, status: e.target.value })) router.refresh() }}><Statuses /></select>
              <span className="sls-step">{d.next_step && <span translate="no">{d.next_step}</span>}{d.next_on && <small className={isLate(d, s.today) ? 'is-late' : undefined}>{isLate(d, s.today) && <>Overdue, </>}{fmtDate(d.next_on, 'day', { yearIfOther: true })}</small>}</span>
              <span className="sls-owner" translate="no">{d.owner}</span>
              <span className="sls-value">{d.value !== null && usd(d.value)}</span>
            </li>
          ))}</ul>
        </div>
      )}
      <p className="mny-hint sls-foot"><span>{plural(list.length, 'deal')}</span>. A value is what the whole deal would bring, as a guess; what really came in is on the <Link href="/sales/money" prefetch={false}>Money tab</Link>.</p>
      {(open === 'new' || deal) && <DealBox key={open} deal={deal ?? null} names={names} onClose={close} onGone={d => { setGone(d); close(true) }} />}
    </div>
  )
}

function DealBox({ deal: d, names, onClose, onGone }: { deal: Deal | null; names: string[]; onClose: (changed: boolean) => void; onGone: (d: Deal) => void }) {
  const [v, setV] = useState({ name: d?.name ?? '', offer: d?.offer ?? '', status: d?.status ?? 'new', channel_type: d?.channel_type ?? '', channel: d?.channel ?? '', owner: d?.owner ?? '', next_step: d?.next_step ?? '', next_on: d?.next_on ?? '', value: d?.value == null ? '' : String(d.value), last_contact: d?.last_contact ?? '', notes: d?.notes ?? '', source: d?.source ?? '', source_url: d?.source_url ?? '' })
  const { act, busy, error, setError } = useSales(), [sure, setSure] = useState(false)
  const put = (k: keyof typeof v) => (e: { target: { value: string } }) => setV({ ...v, [k]: e.target.value })
  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    const value = v.value.trim() ? readAmount(v.value) : ''
    if (value === null) { setError('Write the value as a number, like 2500.'); return }
    if (v.source_url.trim() && !/^https:\/\//.test(v.source_url.trim())) { setError('A link starts with https://'); return }
    if (await act({ action: 'save', id: d?.id, ...v, value })) onClose(true)
  }
  return (
    <ModalShell title={d ? d.name : 'New deal'} onClose={() => onClose(false)} maxWidth={600}>
      <form className="v4-form v4-modal" onSubmit={save}>
        <label className="v4-field"><span>Who</span><input className="v4-input" required autoFocus={!d} maxLength={160} value={v.name} onChange={put('name')} placeholder="A school, a partner, a company" /></label>
        <div className="mny-pair">
          <label className="v4-field"><span>What they’d buy</span><select className="v4-input" value={v.offer} onChange={put('offer')}><option value="">Not known yet</option><Offers /></select></label>
          <label className="v4-field"><span>Where it stands</span><select className="v4-input" value={v.status} onChange={put('status')}><Statuses /></select></label>
        </div>
        <label className="v4-field"><span>Next step</span><input className="v4-input" maxLength={300} value={v.next_step} onChange={put('next_step')} placeholder="Send the dates in May" /></label>
        <div className="mny-pair">
          <label className="v4-field"><span>By when</span><input className="v4-input" type="date" value={v.next_on} onChange={put('next_on')} /></label>
          <label className="v4-field"><span>Who does it</span><input className="v4-input" list="sls-names" maxLength={80} value={v.owner} onChange={put('owner')} /><datalist id="sls-names">{names.map(x => <option key={x} value={x} />)}</datalist></label>
        </div>
        <div className="mny-pair">
          <label className="v4-field"><span>What it may bring, in dollars</span><input className="v4-input" inputMode="decimal" value={v.value} onChange={put('value')} placeholder="Empty: not known" /></label>
          <label className="v4-field"><span>Last contact</span><input className="v4-input" type="date" value={v.last_contact} onChange={put('last_contact')} /></label>
        </div>
        <div className="mny-pair">
          <label className="v4-field"><span>How we got in touch</span><select className="v4-input" value={v.channel_type} onChange={put('channel_type')}><option value="">Not known</option>{Object.entries(CHANNEL_TYPES).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
          <label className="v4-field"><span>Where exactly</span><input className="v4-input" maxLength={160} value={v.channel} onChange={put('channel')} placeholder="Instagram, a fair, a friend" /></label>
        </div>
        <label className="v4-field"><span>Notes</span><textarea className="v4-input" rows={4} maxLength={2000} value={v.notes} onChange={put('notes')} /></label>
        <div className="mny-pair">
          <label className="v4-field"><span>Where this comes from</span><input className="v4-input" maxLength={160} value={v.source} onChange={put('source')} /></label>
          <label className="v4-field"><span>Link</span><input className="v4-input" type="url" maxLength={500} value={v.source_url} onChange={put('source_url')} placeholder="https://" /></label>
        </div>
        {d?.source_url && <p className="mny-hint"><a href={d.source_url} target="_blank" rel="noopener noreferrer">Open the link</a></p>}
        {error && <p className="v4-error-box" role="alert">{error}</p>}
        <div className="v4-modal__foot">
          {d && (sure ? <Button type="button" variant="danger" className="v4-modal__left" disabled={busy} onClick={async () => { if (await act({ action: 'remove', id: d.id })) onGone(d) }}>Yes, take it out</Button> : <Button type="button" variant="quiet" className="v4-modal__left" onClick={() => setSure(true)}>Take it out</Button>)}
          <Button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save'}</Button>
        </div>
      </form>
    </ModalShell>
  )
}
