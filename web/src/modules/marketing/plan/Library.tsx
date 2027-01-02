'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ModalShell } from '@/core/components/ModalShell'
import { Button, Icon, PageHeader, Result } from '@/core/components/v4'
import { createClient } from '@/core/lib/supabase/client'
import { fmtDate } from '@/core/lib/format'
import { kindOf, titleFrom } from '../assets'
import { ACCEPT, addOne, tileIcon, useSigned } from '../files'
import PlanTabs from './PlanTabs'
import { api } from './PlanView'
import Trials from './TrialsPanel'
import Words from './ChannelWords'
import { freeDays, hm, library, takes, type Ctx, type Finished, type Slot } from './lib'
import '../marketing.css'
import './plan.css'

export default function Library({ ctx, now, team, admin, goes, userId }: { ctx: Ctx; now: string; team: boolean; admin: boolean; goes: boolean; userId: string }) {
  const router = useRouter()
  const [open, setOpen] = useState<string | null>(null)
  const [busy, setBusy] = useState('')
  const [said, setSaid] = useState<{ title: string; day: string; slot: string } | null>(null)
  const [error, setError] = useState('')
  const all = library(ctx, now), list = [...all.ready, ...all.planned, ...all.out]
  const tried = new Set(ctx.trials?.flatMap(t => t.assets))
  const url = useSigned([...new Set([...list.map(f => f.asset), ...ctx.assets.filter(a => tried.has(a.id))].flatMap(a => a.small_path ?? []))])
  const chosen = list.find(f => f.asset.id === open) ?? null

  async function upload(file: File) {
    setBusy('Adding it…'); setError(''); setSaid(null)
    const made = await addOne(file, ctx.folders, userId, { name: titleFrom(file.name), ready: true }, part => setBusy(part < 1 ? `Making it fit: ${Math.round(part * 100)}%` : 'Adding it…'))
    setBusy('')
    if (typeof made === 'string') { setError(made); return }
    setOpen(made.id)
    router.refresh()
  }
  const tiles = (fs: Finished[], line: (f: Finished) => React.ReactNode) => <ul className="mkt-grid pln-lib">{fs.map(f => { const s = url(f.asset.small_path); return (
    <li key={f.asset.id}><button type="button" className="mkt-tile" onClick={() => { setOpen(f.asset.id); setSaid(null) }}>
      <span className="mkt-pic">{s ? <img src={s} alt="" loading="lazy" /> : <Icon name={tileIcon(f.asset.path)} size={24} />}{kindOf(f.asset.path) === 'video' && <i>Video</i>}</span>
      <b>{f.asset.name}</b><small>{line(f)}</small></button></li>
  ) })}</ul>

  return (
    <div className="v4-page mkt pln">
      <PageHeader title="Library" subtitle="Finished posts that haven’t gone out. Give one a day now, or keep it for later."
        actions={<label className={`v4-btn v4-btn--primary pln-up${busy ? ' is-busy' : ''}`}><Icon name="upload" size={16} /><span>{busy || 'Add a finished post'}</span><input type="file" accept={ACCEPT} disabled={!!busy} onChange={e => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void upload(f) }} /></label>} />
      <PlanTabs at="library" />
      {said && <p className="pln-note" role="status"><Icon name="check" size={20} /><span>“{said.title}” is planned for <Link className="pln-in" href={`/marketing/plan?week=${said.day}&post=${said.day}/${said.slot}`} prefetch={false}>{fmtDate(said.day, 'weekday')}</Link>. It needs a yes there before it goes out.</span></p>}
      {error && <p className="v4-error-box" role="alert">{error}</p>}
      <h2 className="pln-lib__h">Ready for a day</h2>
      {all.ready.length ? tiles(all.ready, f => !f.asset.caption?.trim() ? <Result tone="attention" icon={null}>Needs words</Result> : f.at ? <>Was planned for {fmtDate(f.at.day, 'day')}</> : <>No day yet</>)
        : <p className="v4-card pln-none">Nothing waits here. What’s added here, or doesn’t go out on its day, is kept until it does.</p>}
      <Trials ctx={ctx} now={now} team={team} admin={admin} goes={goes} url={url} onOpen={id => { setOpen(id); setSaid(null) }} />
      {all.planned.length > 0 && <><h2 className="pln-lib__h">Has a day</h2>{tiles(all.planned, f => f.trial ? <>Being tried</> : f.at ? <>{fmtDate(f.at.day, 'weekday')}</> : <>In the schedule</>)}</>}
      {all.out.length > 0 && <details className="pln-lib__out"><summary>Went out ({all.out.length})</summary>{tiles(all.out, f => <>{f.asset.posted_on ? fmtDate(f.asset.posted_on, 'day') : 'Posted'}</>)}</details>}
      {chosen && <One key={chosen.asset.id} f={chosen} has={all.planned.includes(chosen)} gone={all.out.includes(chosen)} ctx={ctx} now={now} team={team} userId={userId} onClose={() => setOpen(null)}
        onPut={(day, slot) => { setSaid({ title: chosen.asset.name, day, slot }); setOpen(null); router.refresh() }} />}
    </div>
  )
}

/** One finished post: see it, its words for each channel, and the day it gets */
function One({ f, has, gone, ctx, now, team, userId, onPut, onClose }: { f: Finished; has: boolean; gone: boolean; ctx: Ctx; now: string; team: boolean; userId: string; onPut: (day: string, slot: string) => void; onClose: () => void }) {
  const router = useRouter()
  const a = f.asset, video = kindOf(a.path) === 'video', src = useSigned([a.path])(a.path), mine = team || a.created_by === userId
  // The standing posts it can be: the team any, someone else what they make or nobody does
  const slots = ctx.slots.filter(s => s.is_on && (team || (s.id !== 'auto' && (!s.maker_id || s.maker_id === userId))) && s.platforms.some(p => takes(p, a) === null))
    .sort((x, y) => Number(y.id === (video ? 'film' : 'auto')) - Number(x.id === (video ? 'film' : 'auto')) || x.sort - y.sort)
  const [slot, setSlot] = useState<Slot | undefined>(slots[0])
  const free = slot ? freeDays(ctx, slot, now) : []
  const [day, setDay] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const on = slot?.platforms.filter(p => takes(p, a) === null) ?? [], no = slot ?? ctx.slots[0]
  const cant = slots.length ? null : no.platforms.map(p => takes(p, a)).find(Boolean)

  async function change(row: Record<string, unknown>, done?: () => void) {
    setBusy(true); setError('')
    const { data, error: e } = await createClient().from('marketing_assets').update(row as never).eq('id', a.id).select('id')
    setBusy(false); setError(e?.message ?? (data?.length ? '' : 'That can’t be changed.'))
    router.refresh()
    if (!e && data?.length) done?.()
  }
  async function put() {
    setBusy(true); setError('')
    const { error: e } = await api().rpc('marketing_library_put', { p_asset: a.id, p_day: day, p_slot: slot!.id })
    setBusy(false)
    if (e) { setError(e.message); router.refresh(); return }
    onPut(day, slot!.id)
  }

  return (
    <ModalShell title={a.name} onClose={onClose} maxWidth={640}>
      <div className="mkt-show">{video ? <video src={src ?? undefined} controls playsInline preload="metadata" /> : src && <img src={src} alt={a.name} />}</div>
      {mine && !gone ? <>
        <label className="v4-field pln-write"><span>Name</span><input key={a.name} className="v4-input" maxLength={120} disabled={busy} defaultValue={a.name} onBlur={e => { const name = e.target.value.trim(); if (name && name !== a.name) void change({ name }) }} /></label>
        <Words asset={a} places={on} again={has && a.status === 'approved'} disabled={busy} />
        {a.nobody !== undefined && <label className="mkt-check"><input type="checkbox" disabled={busy} checked={!!a.nobody} onChange={e => void change({ nobody: e.target.checked })} /><span>Nobody can be recognised in it<small>A place, a plant, an animal or a drawing. Once it’s finished, the plan suggests it by itself.</small></span></label>}
      </> : a.caption && <p className="mkt-words pln-caption" translate="no">{a.caption}</p>}
      {has ? <p className="mkt-hint">{f.at ? <Link className="pln-link" href={`/marketing/plan?week=${f.at.day}&post=${f.at.day}/${f.at.slot}`} prefetch={false}>Planned for {fmtDate(f.at.day, 'weekday')}</Link> : f.trial ? <>It’s a version on trial: {f.trial}.</> : <>It’s in the schedule.</>}</p>
        : !gone && mine && (cant ? <p className="mkt-hint">{cant}</p> : slot && (
          <section className="pln-miss" aria-label="Give it a day">
            <h3>Give it a day</h3>
            {slots.length > 1 && <label className="v4-field"><span>As which post</span><select className="v4-input" disabled={busy} value={slot.id} onChange={e => { setSlot(slots.find(s => s.id === e.target.value)); setDay('') }}>{slots.map(s => <option key={s.id} value={s.id}>{`${hm(s.at)} ${s.name}`}</option>)}</select></label>}
            <div className="v4-chiprow pln-who" role="group" aria-label="Free days">{free.slice(0, 7).map(d => <button key={d} type="button" aria-pressed={day === d} disabled={busy} className={`v4-chip${day === d ? ' v4-chip--on' : ''}`} onClick={() => setDay(d)}>{fmtDate(d, 'weekday')}</button>)}</div>
            <div className="pln-when">
              <label className="v4-field"><span>Or another day</span><input className="v4-input" type="date" min={now.slice(0, 10)} disabled={busy} value={day} onChange={e => setDay(e.target.value)} /></label>
              <Button icon="calendar" disabled={busy || !day} onClick={() => void put()}>{busy ? 'Saving…' : 'Plan it'}</Button>
            </div>
            <p className="mkt-hint">It goes out after an admin’s yes, and not before automated posting is on.</p>
          </section>))}
      {error && <p className="v4-error-box" role="alert">{error}</p>}
      <div className="mkt-do">
        <Link className="v4-btn v4-btn--quiet pln-file" href={`/marketing?asset=${a.id}`} prefetch={false}>Open the file</Link>
        {mine && !has && !gone && <Button variant="quiet" disabled={busy} onClick={() => { if (window.confirm('Take it out of the library? The file stays in the assets.')) void change({ ready_at: null }, onClose) }}>Take it out of the library</Button>}
      </div>
    </ModalShell>
  )
}
