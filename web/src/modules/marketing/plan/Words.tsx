'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/core/lib/supabase/client'
import { Button } from '@/core/components/v4'
import type { Asset } from '../assets'
import { longest, titleOn, wordsOn, YOUTUBE_TITLE } from '../postiz'
import { PLATFORM_NAMES } from './lib'

/** What each channel gets: filled in from the words for everywhere, until someone writes its own. Saved when a field is left */
export default function Words({ asset: a, places, again, disabled }: { asset: Asset; places: string[]; /** It has a yes, which changing them takes back */ again?: boolean; disabled?: boolean }) {
  const router = useRouter()
  const [at, setAt] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const own = a.words ?? {}, place = places.includes(at) ? at : ''
  const has = (p: string) => own[p] !== undefined || (p === 'youtube' && own.youtube_title !== undefined)

  async function save(change: { caption?: string | null; words?: Record<string, string> }) {
    setBusy(true); setError('')
    const { data, error: e } = await createClient().from('marketing_assets').update(change as never).eq('id', a.id).select('id')
    setBusy(false); setError(e?.message ?? (data?.length ? '' : 'That can’t be changed.'))
    router.refresh()
  }
  const write = (key: string, text: string, was: string) => { if (text !== was) void save({ words: { ...own, [key]: text } }) }
  const same = () => { const { [place]: _, ...rest } = own; if (place === 'youtube') delete rest.youtube_title; void save({ words: rest }) }
  const now = place ? wordsOn(place, a) : a.caption ?? ''

  return (
    <div className="pln-words-by">
      <div className="v4-chiprow" role="group" aria-label="Words for">
        {['', ...places].map(p => <button key={p} type="button" aria-pressed={place === p} className={`v4-chip${place === p ? ' v4-chip--on' : ''}`} onClick={() => setAt(p)}>{p ? PLATFORM_NAMES[p] : <>Everywhere</>}{p && has(p) && <span className="pln-own-dot" role="img" aria-label="has its own words" />}</button>)}
      </div>
      {place === 'youtube' && <label className="v4-field"><span>Title</span>
        <input key={`t${own.youtube_title ?? ''}${a.name}`} className="v4-input" maxLength={YOUTUBE_TITLE} disabled={disabled || busy} defaultValue={titleOn(a)} onBlur={e => { const t = e.target.value.trim(); if (t) write('youtube_title', t, titleOn(a)) }} /></label>}
      <label className="v4-field"><span>{place === 'youtube' ? <>Description</> : <>Words that go with it</>}{again && <small>changing them asks for a new yes</small>}</span>
        <textarea key={`${place}${now}`} className="v4-input" rows={now ? 6 : 3} maxLength={place ? Math.min(5000, longest(place) || 5000) : 3000} disabled={disabled || busy} defaultValue={now}
          onBlur={e => { const t = e.target.value; if (place) write(place, t, now); else if ((t.trim() ? t : '') !== now) void save({ caption: t.trim() ? t : null }) }} /></label>
      {place && has(place) ? <div className="mkt-do"><Button size="sm" variant="quiet" disabled={disabled || busy} onClick={same}>Use the words from Everywhere</Button></div>
        : <p className="mkt-hint">{place === 'linkedin' ? <>The words from Everywhere without hashtags, until you change them here.</> : place ? <>The words from Everywhere, until you change them here.</> : <>Every channel gets these. Choose a channel to change only its own.</>}</p>}
      {error && <p className="v4-error-box" role="alert">{error}</p>}
    </div>
  )
}
