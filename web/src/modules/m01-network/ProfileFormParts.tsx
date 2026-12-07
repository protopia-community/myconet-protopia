'use client'

import { useState } from 'react'
import { Badge } from '@/core/components/ui/badge'
import { Label } from '@/core/components/ui/label'
import { Slider } from '@/core/components/ui/slider'
import { Icon as V4Icon } from '@/core/components/v4'
import { X } from '@/core/components/v4/lucide-compat'

export function TagInput({ value, onChange, placeholder, suggestions = [] }: {
  value: string[]; onChange: (v: string[]) => void; placeholder: string; suggestions?: string[]
}) {
  const [input, setInput] = useState('')
  const add = (tag: string) => {
    const t = tag.trim()
    if (t && !value.includes(t)) onChange([...value, t])
    setInput('')
  }
  const remove = (tag: string) => onChange(value.filter(t => t !== tag))
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2 p-2 border rounded-md min-h-[42px] bg-background pe4-tagbox">
        {value.map(tag => (
          <Badge key={tag} variant="secondary" className="gap-1">
            {tag}
            <button type="button" onClick={() => remove(tag)}><X className="h-3 w-3" /></button>
          </Badge>
        ))}
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(input) }
            if (e.key === 'Backspace' && !input && value.length) remove(value[value.length - 1])
          }}
          placeholder={value.length === 0 ? placeholder : 'Add more...'}
          className="flex-1 min-w-[120px] bg-transparent outline-none text-sm"
        />
      </div>
      {suggestions.filter(s => !value.includes(s)).length > 0 && (
        <div className="flex flex-wrap gap-1">
          {suggestions.filter(s => !value.includes(s)).slice(0, 6).map(s => (
            <button key={s} type="button" onClick={() => add(s)}
              className="text-xs px-2 py-1 rounded-md bg-muted hover:bg-muted/80 transition-colors">
              + {s}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export function OceanSlider({ label, value, onChange, low, high }: {
  label: string; value: number; onChange: (v: number) => void; description?: string
  low: string; high: string
}) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <Label className="font-medium">{label}</Label>
        <span className="text-sm text-muted-foreground">{value}%</span>
      </div>
      <Slider value={[value]} onValueChange={([v]: number[]) => onChange(v)} max={100} step={5} />
      <div className="flex justify-between">
        <span className="text-xs text-muted-foreground">{low}</span>
        <span className="text-xs text-muted-foreground">{high}</span>
      </div>
    </div>
  )
}

/** Values as names, one chip each (#89); stored one per line in values_principles */
export function ValueChips({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const [draft, setDraft] = useState('')
  const add = () => { const t = draft.trim(); if (t && !value.some(v => v.toLowerCase() === t.toLowerCase())) onChange([...value, t]); setDraft('') }
  return (
    <div className="pp" style={{ gap: 10 }}>
      {value.length > 0 && (
        <div className="pp-pills">
          {value.map(v => <button key={v} type="button" className="pp-pill" aria-pressed="true" aria-label={`Remove ${v}`} onClick={() => onChange(value.filter(x => x !== v))}>{v}<V4Icon name="x" size={16} /></button>)}
        </div>
      )}
      <div className="pp-own">
        <input className="v4-input" value={draft} onChange={e => setDraft(e.target.value)} maxLength={40} placeholder="e.g. Honesty" aria-label="Add a value"
          onKeyDown={e => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add() } }} />
        <button type="button" className="v4-btn v4-btn--secondary v4-btn--sm" onClick={add} disabled={!draft.trim()}>Add</button>
      </div>
    </div>
  )
}

/** One field, laid out the same way everywhere (decision #134): its label, a hint under the label when it needs one,
 *  then the box to fill in. `id` is where "Still to add" scrolls to. */
export function Field({ label, hint, id, children }: { label: React.ReactNode; hint?: React.ReactNode; id?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2 pe4-field" id={id}>
      <Label className="pe4-field__label">{label}</Label>
      {hint && <p className="text-xs text-muted-foreground pe4-field__hint">{hint}</p>}
      {children}
    </div>
  )
}

/** A repeatable item (an offer, a request, a travel plan): its name and a remove button, then its fields */
export function ItemCard({ title, onRemove, removeLabel, children }: { title: string; onRemove: () => void; removeLabel: string; children: React.ReactNode }) {
  return (
    <div className="pe4-item">
      <div className="pe4-item__head">
        <p className="pe4-item__title">{title}</p>
        <button type="button" className="pe4-item__x" onClick={onRemove} aria-label={removeLabel}><V4Icon name="x" size={16} /></button>
      </div>
      {children}
    </div>
  )
}
