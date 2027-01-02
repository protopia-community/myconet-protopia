'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ModalShell } from '@/core/components/ModalShell'
import { Button, Icon, PageHeader } from '@/core/components/v4'
import { fmtDate } from '@/core/lib/format'
import PlanTabs from './PlanTabs'
import { api } from './PlanView'
import { between, hm, videos, type Ctx, type Idea, type Video } from './lib'
import '../marketing.css'
import './plan.css'

/** What to film: in a few lines, with what it's part of and what has to be asked first */
export function Brief({ idea: i, today }: { idea: Idea; today: string }) {
  return (
    <div className="pln-film">
      {i.what && <p>{i.what}</p>}
      {i.shots.length > 0 && <ul>{i.shots.map((s, n) => <li key={n}>{s}</li>)}</ul>}
      <dl>
        {i.make && <div><dt>Make it</dt><dd>{i.make}</dd></div>}
        {i.why && <div><dt>Why</dt><dd>{i.why}</dd></div>}
        {i.needs && <div><dt>Needs</dt><dd>{i.needs}{i.ask_by && <strong className={between(today, i.ask_by) <= 2 ? 'is-soon' : undefined}> {i.ask_by < today ? <>Had to be asked by {fmtDate(i.ask_by, 'weekday')}.</> : i.ask_by === today ? <>Ask today.</> : <>Ask by {fmtDate(i.ask_by, 'weekday')}.</>}</strong>}</dd></div>}
      </dl>
    </div>
  )
}

export default function Videos({ ctx, today, maker, team, mine }: { ctx: Ctx; today: string; maker: string | null; team: boolean; mine: boolean }) {
  const router = useRouter()
  const [edit, setEdit] = useState<Idea | 'new' | null>(null)
  const [no, setNo] = useState<string | null>(null)
  const [why, setWhy] = useState('')
  const [busy, setBusy] = useState(false)
  const [said, setSaid] = useState('')
  const [error, setError] = useState('')
  const v = videos(ctx, today), at = hm(ctx.slots.find(s => s.id === 'film')!.at)
  const soon = v.next.slice(0, 4), later = v.next.slice(4)

  async function cant(x: Video) {
    setBusy(true); setError(''); setSaid('')
    const { data, error: e } = await api().rpc('marketing_idea_cant', { p_id: x.idea.id, p_reason: why })
    setBusy(false)
    if (e) { setError(e.message); return }
    const next = ctx.ideas?.find(i => i.id === data)
    setNo(null); setWhy('')
    setSaid(next ? `“${next.title}” takes its place.` : 'That day is free now. Two a week is an aim, so that’s fine.')
    router.refresh()
  }
  async function back(i: Idea) {
    setBusy(true); setError(''); setSaid('')
    const { data, error: e } = await api().from('marketing_ideas').update({ state: 'next', reason: null }).eq('id', i.id).select('id')
    setBusy(false); setError(e?.message ?? (data?.length ? '' : 'That can’t be changed.'))
    router.refresh()
  }
  const row = (i: Idea, line: React.ReactNode, act?: React.ReactNode) => (
    <li key={i.id}><span><b>{i.title}</b><small>{line}</small></span>{mine && <span className="pln-acts">{act}<Button size="sm" variant="quiet" disabled={busy} onClick={() => setEdit(i)}>Change</Button></span>}</li>
  )

  return (
    <div className="v4-page mkt pln">
      <PageHeader title={maker ? `${maker}’s next videos` : 'Next videos'} subtitle="What to make in the next two weeks or so, and what to ask first."
        actions={mine ? <Button size="sm" variant="secondary" icon="plus" onClick={() => setEdit('new')}>Add a video</Button> : undefined} />
      <PlanTabs at="videos" />
      {said && <p className="pln-note" role="status"><Icon name="check" size={20} /><span>{said}</span></p>}
      {error && <p className="v4-error-box" role="alert">{error}</p>}
      {!soon.length && <p className="v4-card pln-none">Nothing is planned yet. Give one a day, and it shows here and in the posting plan.</p>}
      <ol className="pln-films">{soon.map(x => (
        <li key={x.idea.id} className="v4-card">
          <p className="pln-film__day">{fmtDate(x.day!, 'weekday')}, {x.item?.at ?? at}</p>
          <h2>{x.idea.title}</h2>
          <Brief idea={x.idea} today={today} />
          {mine && (no === x.idea.id ? (
            <form className="pln-cant" onSubmit={e => { e.preventDefault(); void cant(x) }}>
              <label className="v4-field"><span>What’s in the way? <small>optional</small></span><input className="v4-input" autoFocus maxLength={300} value={why} onChange={e => setWhy(e.target.value)} /></label>
              <div className="mkt-do"><Button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Swap it'}</Button><Button variant="quiet" disabled={busy} onClick={() => setNo(null)}>Cancel</Button></div>
            </form>
          ) : <div className="mkt-do">
            <Link className="v4-btn v4-btn--primary" href={`/marketing/plan?week=${x.day}&post=${x.day}/film`} prefetch={false}>Add the video</Link>
            <Button variant="secondary" disabled={busy} onClick={() => { setNo(x.idea.id); setWhy('') }}>I can’t make this one</Button>
            <Button variant="quiet" disabled={busy} onClick={() => setEdit(x.idea)}>Change</Button>
          </div>)}
        </li>
      ))}</ol>
      {later.length > 0 && <section className="v4-card pln-more"><h2>After that</h2><ul>{later.map(x => row(x.idea, <>{fmtDate(x.day!, 'weekday')}</>))}</ul></section>}
      {v.unmade.length > 0 && <section className="v4-card pln-more"><h2>Not made yet</h2><ul>{v.unmade.map(x => row(x.idea, <>It was planned for {fmtDate(x.day!, 'weekday')}. Give it another day if it still fits.</>))}</ul></section>}
      {v.spare.length > 0 && <section className="v4-card pln-more"><h2>Spare ones</h2><p className="mkt-hint">The first one takes the place of a video that can’t be made.</p><ul>{v.spare.map(x => row(x.idea, x.idea.what ?? <>No day yet</>))}</ul></section>}
      {v.waiting.length > 0 && <section className="v4-card pln-more"><h2>Waiting for something</h2><ul>{v.waiting.map(i => row(i, i.reason ?? i.needs ?? <>No reason given</>, <Button size="sm" variant="secondary" disabled={busy} onClick={() => void back(i)}>It can be made now</Button>))}</ul></section>}
      {edit && <Edit idea={edit === 'new' ? null : edit} today={today} team={team} onClose={() => setEdit(null)} />}
    </div>
  )
}

function Edit({ idea: i, today, team, onClose }: { idea: Idea | null; today: string; team: boolean; onClose: () => void }) {
  const router = useRouter()
  const [v, setV] = useState({ title: i?.title ?? '', what: i?.what ?? '', shots: i?.shots.join('\n') ?? '', make: i?.make ?? '', why: i?.why ?? '', needs: i?.needs ?? '', ask_by: i?.ask_by ?? '', day: i?.day ?? '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setV({ ...v, [k]: e.target.value })
  async function done(act: PromiseLike<{ data: unknown[] | null; error: { code?: string; message: string } | null }>) {
    setBusy(true); setError('')
    const { data, error: e } = await act
    setBusy(false)
    if (e || !data?.length) { setError(e?.code === '23505' ? 'Another video has that day. Choose another one.' : e?.message ?? 'That can’t be changed.'); return }
    router.refresh(); onClose()
  }
  function save(e: React.FormEvent) {
    e.preventDefault()
    const text = (s: string) => s.trim() || null
    const row = { title: v.title.trim(), what: text(v.what), shots: v.shots.split('\n').map(s => s.trim()).filter(Boolean).slice(0, 5), make: text(v.make), why: text(v.why), needs: text(v.needs), ask_by: v.ask_by || null, ...(i?.state === 'waiting' ? {} : { day: v.day || null }) }
    const t = api().from('marketing_ideas')
    void done(i ? t.update(row).eq('id', i.id).select('id') : t.insert(row).select('id'))
  }
  return (
    <ModalShell title={i ? 'Change the video' : 'Add a video'} onClose={onClose} maxWidth={560}>
      <form className="v4-form v4-modal" onSubmit={save}>
        <label className="v4-field"><span>Title</span><input className="v4-input" required maxLength={80} value={v.title} onChange={set('title')} /></label>
        <label className="v4-field"><span>What it shows</span><textarea className="v4-input" rows={2} maxLength={300} value={v.what} onChange={set('what')} /></label>
        <label className="v4-field"><span>Shots <small>one per line, three is enough</small></span><textarea className="v4-input" rows={3} maxLength={600} value={v.shots} onChange={set('shots')} /></label>
        <label className="v4-field"><span>How it fits the bigger picture</span><textarea className="v4-input" rows={2} maxLength={300} value={v.why} onChange={set('why')} /></label>
        <label className="v4-field"><span>When to make it</span><input className="v4-input" maxLength={80} value={v.make} onChange={set('make')} /></label>
        <label className="v4-field"><span>Who or what it needs</span><textarea className="v4-input" rows={2} maxLength={300} value={v.needs} onChange={set('needs')} /></label>
        <div className="mkt-two">
          <label className="v4-field"><span>Ask by</span><input className="v4-input" type="date" value={v.ask_by} onChange={set('ask_by')} /></label>
          {i?.state !== 'waiting' && <label className="v4-field"><span>Goes out on <small>empty: a spare one</small></span><input className="v4-input" type="date" min={i?.day && i.day < today ? i.day : today} value={v.day} onChange={set('day')} /></label>}
        </div>
        {error && <p className="v4-error-box" role="alert">{error}</p>}
        <div className="v4-modal__foot">
          {i && team && <Button variant="quiet" className="v4-modal__left" disabled={busy} onClick={() => { if (window.confirm(`Remove “${i.title}”?`)) void done(api().from('marketing_ideas').delete().eq('id', i.id).select('id')) }}>Remove</Button>}
          <Button type="submit" disabled={busy || !v.title.trim()}>{busy ? 'Saving…' : 'Save'}</Button>
        </div>
      </form>
    </ModalShell>
  )
}
