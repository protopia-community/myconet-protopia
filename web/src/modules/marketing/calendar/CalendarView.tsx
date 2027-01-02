'use client'

/** A month of topics: a row a week with its theme, a column a purpose. What the posting plan has that day stands under each */
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import { ModalShell } from '@/core/components/ModalShell'
import { Button, EmptyState, Icon, PageHeader, Result } from '@/core/components/v4'
import { createClient } from '@/core/lib/supabase/client'
import { fmtDate } from '@/core/lib/format'
import PlanTabs from '../plan/PlanTabs'
import { blank, inPlan, mondayOf, nextMonth, plus, PURPOSES, purposeLabel, slotFor, STATES, weeks, type Entry, type Planned } from './lib'
import '../marketing.css'
import '../plan/plan.css'
import './calendar.css'

const db = () => createClient() as unknown as SupabaseClient
type Draft = Omit<Entry, 'id'> & { id?: string }

export default function CalendarView({ month, today, entries, themes, plan, team }: { month: string; today: string; entries: Entry[]; themes: string[]; plan: Planned[]; team: boolean }) {
  const router = useRouter()
  const [open, setOpen] = useState<Draft | null>(null), [busy, setBusy] = useState(false), [error, setError] = useState('')
  const link = (n: number) => `/marketing/calendar?month=${nextMonth(month, n).slice(0, 7)}`, name = fmtDate(month, 'monthLongYear')
  const set = entries.filter(e => e.topic).length, missing = blank(month, themes, entries)
  async function run(act: () => Promise<string>) { setBusy(true); setError(''); setError(await act()); setBusy(false); router.refresh() }
  const fill = () => run(async () => (await db().from('marketing_calendar').insert(missing)).error ? 'That didn’t work. Open the page again and try once more.' : '')
  // Looked at again right before, so a topic someone chose in the meantime is never replaced
  const put = (e: Entry) => run(async () => {
    const slot = slotFor(e), { data, error: wrong } = await db().from('marketing_plan').select('day, slot, topic, asset:asset_id, state').eq('day', e.day)
    if (wrong) return 'The posting plan can’t be read right now.'
    if (inPlan(e, data as Planned[]).is !== 'free') return 'Something was put there just now. Look at the posting plan first.'
    return (await db().rpc('marketing_plan_set', { p_day: e.day, p_slot: slot, p: { topic_kind: 'own', topic_id: '', topic: e.topic, topic_mark: '' } })).error?.message ?? ''
  })
  const fresh = (day: string, theme: string, purpose: Entry['purpose']): Draft => ({ day, theme, purpose, topic: null, format: null, cta: null, sales_focus: null, owner: null, state: 'idea', note: null })

  return (
    <div className="v4-page v4-page--wide mkt pln cal">
      <PageHeader title="Content calendar" subtitle="A theme for each week and a purpose for each day. These are ideas to work from: nothing here is posted." actions={team && entries.length > 0 ? <Button size="sm" variant="secondary" icon="plus" onClick={() => setOpen(fresh(today > month ? today : month, themes[0] ?? '', 'educate'))}>Add a topic</Button> : undefined} />
      <PlanTabs at="calendar" />
      <div className="pln-bar">
        <span className="pln-week"><Link href={link(-1)} prefetch={false} aria-label="The month before"><Icon name="left" size={20} /></Link><b>{name}</b><Link href={link(1)} prefetch={false} aria-label="The month after"><Icon name="right" size={20} /></Link></span>
        {entries.length > 0 && <span className="pln-count"><b>{set} of {entries.length}</b> days have a topic</span>}
      </div>
      {error && <p className="v4-error-box" role="alert">{error}</p>}
      {entries.length === 0 ? <><EmptyState icon="calendar" title={`Nothing for ${name} yet`} text="A month has a theme a week and four posting days: Tuesday to educate, Thursday to sell, Friday to entertain, Sunday to inspire." />{team && <div className="cal-start"><Button icon="plus" disabled={busy} onClick={() => void fill()}>{busy ? 'Saving…' : themes.length ? 'Start it with the same themes' : 'Start the month'}</Button></div>}</> : (
        <ol className="cal-weeks">{weeks(month).map(w => {
          const mine = entries.filter(e => mondayOf(e.day) === w), theme = mine[0]?.theme ?? themes[weeks(month).indexOf(w)] ?? ''
          return (
            <li key={w}>
              <h2><span translate="no">{theme || 'No theme yet'}</span><small>Week of {fmtDate(w)}</small></h2>
              <ul>{PURPOSES.map(p => {
                const all = mine.filter(e => e.purpose === p.key)
                return <li key={p.key}>{all.length ? all.map(e => <Card key={e.id} e={e} plan={plan} team={team} today={today} busy={busy} onOpen={() => setOpen(e)} onPut={() => void put(e)} />) : team ? <button type="button" className="cal-add" onClick={() => setOpen(fresh(plus(w, p.day), theme, p.key))}><Icon name="plus" size={16} />{p.label}</button> : null}</li>
              })}</ul>
            </li>
          )
        })}</ol>
      )}
      <p className="mkt-hint">Why these themes and days is in the <Link href="/marketing/strategy" prefetch={false}>strategy</Link>. What really goes out is in the <Link href="/marketing/plan" prefetch={false}>posting plan</Link>, with its own yes.</p>
      {team && open && <EntryBox was={open} onClose={changed => { setOpen(null); if (changed) router.refresh() }} />}
    </div>
  )
}

function Card({ e, plan, team, today, busy, onOpen, onPut }: { e: Entry; plan: Planned[]; team: boolean; today: string; busy: boolean; onOpen: () => void; onPut: () => void }) {
  const state = STATES.find(s => s.key === e.state)!, at = inPlan(e, plan)
  const inside = <>
    <span className="pln-post__top"><b>{fmtDate(e.day, 'weekday')}</b><span>{purposeLabel(e.purpose)}</span></span>
    <b className={e.topic ? 'cal-topic' : 'cal-topic is-open'}>{e.topic ? <span translate="no">{e.topic}</span> : 'Open: whoever makes it picks'}</b>
    {(e.format || e.cta || e.sales_focus) && <small translate="no">{[e.format, e.cta, e.sales_focus].filter(Boolean).join(' · ')}</small>}
    <span className="cal-foot"><Result tone={state.tone} icon={null}>{state.label}</Result>{e.owner && <small translate="no">{e.owner}</small>}</span>
  </>
  return (
    <div className={`v4-card cal-card${e.state === 'skipped' ? ' is-off' : ''}`}>
      {team ? <button type="button" className="cal-open" onClick={onOpen}>{inside}</button> : <div className="cal-open">{inside}</div>}
      {e.topic && e.state !== 'skipped' && e.day >= today && (at.is === 'there' ? <p className="cal-plan"><Link href={`/marketing/plan?week=${e.day}`} prefetch={false}>In the posting plan</Link></p>
        : at.is === 'taken' ? <p className="cal-plan">{at.by ? <>The posting plan has <span translate="no">{at.by}</span> then{at.yes && ', approved'}.</> : 'The posting plan has no post then.'} <Link href={`/marketing/plan?week=${e.day}`} prefetch={false}>Look</Link></p>
          : team && <p className="cal-plan"><button type="button" disabled={busy} onClick={onPut}>Put it in the posting plan</button></p>)}
    </div>
  )
}

function EntryBox({ was, onClose }: { was: Draft; onClose: (changed: boolean) => void }) {
  const [v, setV] = useState({ day: was.day, theme: was.theme, purpose: was.purpose, topic: was.topic ?? '', format: was.format ?? '', cta: was.cta ?? '', sales_focus: was.sales_focus ?? '', owner: was.owner ?? '', state: was.state, note: was.note ?? '' })
  const [busy, setBusy] = useState(false), [error, setError] = useState(''), [sure, setSure] = useState(false)
  const put = (k: keyof typeof v) => (e: { target: { value: string } }) => setV({ ...v, [k]: e.target.value })
  async function done(q: PromiseLike<{ error: { code?: string } | null; data: unknown[] | null }>) {
    setBusy(true); setError('')
    const { error: e, data } = await q
    setBusy(false)
    if (e || !data?.length) setError(e?.code === '23505' ? `That day already has something to ${purposeLabel(v.purpose).toLowerCase()} with. Open that one.` : 'It couldn’t be saved. Open the page again and try once more.')
    else onClose(true)
  }
  const row = () => { const n = (s: string) => s.trim() || null; return { ...v, theme: v.theme.trim(), topic: n(v.topic), format: n(v.format), cta: n(v.cta), sales_focus: n(v.sales_focus), owner: n(v.owner), note: n(v.note) } }
  return (
    <ModalShell title={was.topic ?? `${purposeLabel(was.purpose)}, ${fmtDate(was.day, 'weekday')}`} onClose={() => onClose(false)} maxWidth={560}>
      <form className="v4-form v4-modal" onSubmit={e => { e.preventDefault(); void done(was.id ? db().from('marketing_calendar').update(row()).eq('id', was.id).select('id') : db().from('marketing_calendar').insert(row()).select('id')) }}>
        <label className="v4-field"><span>Topic</span><input className="v4-input" autoFocus maxLength={120} value={v.topic} onChange={put('topic')} placeholder="Empty: whoever makes it picks" /></label>
        <div className="cal-pair">
          <label className="v4-field"><span>Day</span><input className="v4-input" type="date" required value={v.day} onChange={put('day')} /></label>
          <label className="v4-field"><span>Purpose</span><select className="v4-input" value={v.purpose} onChange={put('purpose')}>{PURPOSES.map(p => <option key={p.key} value={p.key}>{p.label}</option>)}</select></label>
          <label className="v4-field"><span>Theme of the week</span><input className="v4-input" required maxLength={80} value={v.theme} onChange={put('theme')} /></label>
          <label className="v4-field"><span>Where it stands</span><select className="v4-input" value={v.state} onChange={put('state')}>{STATES.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}</select></label>
          <label className="v4-field"><span>Format</span><input className="v4-input" list="cal-formats" maxLength={40} value={v.format} onChange={put('format')} /><datalist id="cal-formats">{['Carousel', 'Reel', 'Photo', 'Story'].map(x => <option key={x} value={x} />)}</datalist></label>
          <label className="v4-field"><span>Who makes it</span><input className="v4-input" maxLength={80} value={v.owner} onChange={put('owner')} /></label>
          <label className="v4-field"><span>What people should do</span><input className="v4-input" maxLength={120} value={v.cta} onChange={put('cta')} placeholder="Save it, write to us" /></label>
          <label className="v4-field"><span>What it helps to sell</span><input className="v4-input" maxLength={120} value={v.sales_focus} onChange={put('sales_focus')} /></label>
        </div>
        <label className="v4-field"><span>{v.state === 'skipped' ? 'Why it’s skipped' : 'Note'}</span><input className="v4-input" required={v.state === 'skipped'} maxLength={500} value={v.note} onChange={put('note')} /></label>
        {error && <p className="v4-error-box" role="alert">{error}</p>}
        <div className="v4-modal__foot">
          {was.id && (sure ? <Button type="button" variant="danger" className="v4-modal__left" disabled={busy} onClick={() => void done(db().from('marketing_calendar').delete().eq('id', was.id!).select('id'))}>Yes, remove it</Button> : <Button type="button" variant="quiet" className="v4-modal__left" onClick={() => setSure(true)}>Remove</Button>)}
          <Button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save'}</Button>
        </div>
      </form>
    </ModalShell>
  )
}
