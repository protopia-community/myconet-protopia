'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ModalShell } from '@/core/components/ModalShell'
import { Button } from '@/core/components/v4'
import { communityPlace } from '@/modules/m14-events/lib/calendar'
import { api, type Person } from './PlanView'
import { hm, PLATFORM_NAMES, type Slot } from './lib'

export function Places({ value, disabled, onChange }: { value: string[]; disabled?: boolean; onChange: (to: string[]) => void }) {
  return <div className="v4-chiprow mkt-uses">{Object.entries(PLATFORM_NAMES).map(([k, l]) => {
    const on = value.includes(k)
    // At least one stays
    return <button key={k} type="button" disabled={disabled || (on && value.length === 1)} aria-pressed={on} className={`v4-chip${on ? ' v4-chip--on' : ''}`} onClick={() => onChange(on ? value.filter(x => x !== k) : [...value, k])}>{l}</button>
  })}</div>
}

/** The standing posts of a day: when, where and who makes them. Every day without a choice of its own follows */
export default function SlotsDialog({ slots, people, onClose }: { slots: Slot[]; people: Person[]; onClose: () => void }) {
  const router = useRouter()
  const [v, setV] = useState([...slots].sort((a, b) => a.sort - b.sort))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const set = (id: string, to: Partial<Slot>) => setV(v.map(s => (s.id === id ? { ...s, ...to } : s)))
  async function save(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true); setError('')
    for (const s of v) {
      const was = slots.find(x => x.id === s.id)!
      if (JSON.stringify(was) === JSON.stringify(s)) continue
      const { data, error: e } = await api().from('marketing_slots').update({ name: s.name.trim(), at: s.at, platforms: s.platforms, maker_id: s.maker_id, is_on: s.is_on, per_week: s.per_week ?? null }).eq('id', s.id).select('id')
      if (e || !data?.length) { setBusy(false); setError(e?.message ?? 'That can’t be changed.'); return }
    }
    router.refresh(); onClose()
  }
  return (
    <ModalShell title="Times and places" onClose={onClose} maxWidth={560}>
      <form className="v4-form v4-modal" onSubmit={save}>
        <p className="mkt-hint">The standing posts. A day where you chose something else keeps it. Times are in {communityPlace()}.</p>
        {v.map(s => (
          <fieldset key={s.id} className="pln-slot" disabled={busy}>
            <div className="mkt-two">
              <label className="v4-field"><span>Name</span><input className="v4-input" required maxLength={60} value={s.name} onChange={e => set(s.id, { name: e.target.value })} /></label>
              <label className="v4-field"><span>What time</span><input className="v4-input" type="time" required value={hm(s.at)} onChange={e => set(s.id, { at: e.target.value })} /></label>
            </div>
            <Places value={s.platforms} onChange={platforms => set(s.id, { platforms })} />
            {s.id !== 'auto' && <label className="v4-field"><span>Who makes it</span>
              <select className="v4-input" value={s.maker_id ?? ''} onChange={e => set(s.id, { maker_id: e.target.value || null })}><option value="">Anyone here</option>{people.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>}
            <label className="v4-field"><span>How often</span>
              <select className="v4-input" value={s.is_on ? s.per_week ?? 'daily' : 'off'} onChange={e => { const n = e.target.value; set(s.id, { is_on: n !== 'off', ...(n === 'off' ? {} : { per_week: n === 'daily' ? null : +n }) }) }}>
                <option value="daily">Every day</option>{[6, 5, 4, 3, 2].map(n => <option key={n} value={n}>{n} times a week</option>)}<option value={1}>Once a week</option><option value="off">Not for now</option>
              </select>{!s.is_on && <small>It isn’t shown in the plan. You can bring it back here.</small>}</label>
          </fieldset>
        ))}
        {error && <p className="v4-error-box" role="alert">{error}</p>}
        <div className="v4-modal__foot"><Button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save'}</Button></div>
      </form>
    </ModalShell>
  )
}
