'use client'

/** A strategy as its people wrote it (strategy_texts). Every save is kept as a version of its own; the newest counts */
import type { SupabaseClient } from '@supabase/supabase-js'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Button, EmptyState } from '@/core/components/v4'
import { fmtDate } from '@/core/lib/format'
import { createClient } from '@/core/lib/supabase/client'
import GuideText from '@/modules/m17-org/GuideText'
import type { Strategy, StrategyKey } from './server'
import '@/modules/m17-org/circles-v4.css'
import './strategy.css'

export default function StrategyText({ which, texts, may }: { which: StrategyKey; texts: Strategy[]; may: boolean }) {
  const router = useRouter()
  const [at, setAt] = useState(0), [edit, setEdit] = useState<{ summary: string; body: string; was: number | null } | null>(null), [busy, setBusy] = useState(false), [error, setError] = useState('')
  const now = texts[at] as Strategy | undefined, old = at > 0
  const start = () => { setError(''); setEdit({ summary: now?.summary ?? '', body: now?.body ?? '', was: texts[0]?.id ?? null }) }
  async function save(e: React.FormEvent) {
    e.preventDefault()
    if (!edit) return
    setBusy(true); setError('')
    const { error: wrong } = await (createClient() as unknown as SupabaseClient).rpc('strategy_save', { p_key: which, p_summary: edit.summary, p_body: edit.body, p_was: edit.was })
    setBusy(false)
    if (wrong) { setError(wrong.code === 'P0001' || wrong.code === '42501' ? wrong.message : 'It couldn’t be saved. Copy your text and try again.'); return }
    setEdit(null); setAt(0); router.refresh()
  }
  if (edit) {
    return (
      <form className="v4-form stg-form" onSubmit={save}>
        <label className="v4-field"><span>In short <small>shown on the overview</small></span><textarea className="v4-input" rows={4} maxLength={1500} value={edit.summary} onChange={e => setEdit({ ...edit, summary: e.target.value })} /></label>
        <label className="v4-field"><span>The whole strategy</span><textarea className="v4-input stg-body" required rows={28} maxLength={60000} value={edit.body} onChange={e => setEdit({ ...edit, body: e.target.value })} /></label>
        <p className="stg-hint">Start a line with ## for a heading and with - for a list. Put ** around words to make them bold.</p>
        {error && <p className="v4-error-box" role="alert">{error}</p>}
        <div className="stg-acts"><Button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save'}</Button><Button type="button" variant="quiet" disabled={busy} onClick={() => { if ((edit.body === (now?.body ?? '') && edit.summary === (now?.summary ?? '')) || window.confirm('Leave without saving?')) setEdit(null) }}>Cancel</Button></div>
      </form>
    )
  }
  if (!now) return <><EmptyState icon="file" title="Nothing written yet" text="Once the strategy is in, everyone who works with it reads the same one here." />{may && <div className="stg-acts"><Button icon="pencil" onClick={start}>Write it</Button></div>}</>
  return (
    <div className="stg">
      <div className="stg-top">
        <span className="stg-hint">{old ? 'An earlier version, ' : 'Last changed '}{fmtDate(now.saved_at, 'day', { yearIfOther: true })}{now.by && <span translate="no"> · {now.by}</span>}</span>
        {texts.length > 1 && <select className="v4-input" aria-label="Version" value={at} onChange={e => setAt(Number(e.target.value))}>{texts.map((t, i) => <option key={t.id} value={i}>{i === 0 ? 'Newest' : fmtDate(t.saved_at, 'yearTime')}</option>)}</select>}
        {may && <Button size="sm" variant="secondary" icon="pencil" onClick={start}>{old ? 'Start from this one' : 'Change'}</Button>}
      </div>
      <article className="v4-card stg-card gt" translate="no">{now.summary && <div className="stg-short"><GuideText text={now.summary} /></div>}<GuideText text={now.body} /></article>
    </div>
  )
}
