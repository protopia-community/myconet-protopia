'use client'

import { useEffect, useRef, useState } from 'react'
import { Icon } from '@/core/components/v4'
import { CircleSeal } from '@/core/components/v4/CircleSeal'
import { useCircles } from '@/core/components/CirclesProvider'
import './task-window.css'

/**
 * Choose a circle, each with its seal (Protopia's board review, 28 Nov: "circles anywhere should show up with our custom
 * icons"). A native select can't show the seals, so this is a button with a list, in the people picker's look
 * (PersonPicker). Same values as the old select: '' for no circle, else the circle's slug.
 */
export function CirclePicker({ id, value, onChange, emptyLabel = 'No circle', allowEmpty = true }: {
  id?: string
  value: string
  onChange: (slug: string) => void
  emptyLabel?: string
  allowEmpty?: boolean
}) {
  const circles = useCircles()
  const [open, setOpen] = useState(false)
  const [hi, setHi] = useState(0)
  const wrap = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLUListElement>(null)

  useEffect(() => {
    if (!open) return
    const off = (e: MouseEvent) => { if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', off)
    return () => document.removeEventListener('mousedown', off)
  }, [open])
  useEffect(() => { if (open) setTimeout(() => list.current?.focus(), 0) }, [open])

  const rows = [...(allowEmpty ? [''] : []), ...circles.slugs]
  function toggle(next = !open) { if (next) setHi(Math.max(0, rows.indexOf(value))); setOpen(next) }
  function pick(v: string) { onChange(v); setOpen(false) }
  function onKey(e: React.KeyboardEvent) {
    if (e.key === 'Escape') { e.stopPropagation(); setOpen(false) }
    else if (e.key === 'ArrowDown') { e.preventDefault(); setHi(h => Math.min(rows.length - 1, h + 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setHi(h => Math.max(0, h - 1)) }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(rows[hi]) }
  }
  // Keep the highlighted row in view while moving with the keys
  useEffect(() => { if (open) list.current?.children[hi]?.scrollIntoView({ block: 'nearest' }) }, [hi, open])

  const has = !!value && circles.has(value)
  return (
    <div className="pp" ref={wrap}>
      <button type="button" id={id} className={`pp-btn v4-input pj5-field${open ? ' on' : ''}`} aria-haspopup="listbox" aria-expanded={open}
        onClick={() => toggle()} onKeyDown={e => { if (e.key === 'ArrowDown') { e.preventDefault(); toggle(true) } }}>
        {has ? <CircleSeal slug={value} size={22} /> : <span className="pp-av pp-av--empty" style={{ width: 22, height: 22 }}><Icon name="circles" size={13} /></span>}
        <span className={`pp-name${has ? '' : ' pp-name--empty'}`}>{has ? circles.meta(value).label : emptyLabel}</span>
        <Icon name="down" size={16} />
      </button>
      {open && (
        <div className="pp-pop pp-pop--fit">
          <ul ref={list} tabIndex={-1} role="listbox" aria-label="Circles" className="pp-list" onKeyDown={onKey}
            aria-activedescendant={`${id ?? 'cp'}-${hi}`}>
            {rows.map((slug, i) => (
              <li key={slug || 'none'} id={`${id ?? 'cp'}-${i}`} role="option" aria-selected={slug === value}
                className={`pp-row${i === hi ? ' hi' : ''}${slug === value ? ' on' : ''}`}
                onMouseEnter={() => setHi(i)} onMouseDown={e => e.preventDefault()} onClick={() => pick(slug)}>
                {slug ? <CircleSeal slug={slug} size={26} />
                  : <span className="pp-av pp-av--empty" style={{ width: 26, height: 26 }}><Icon name="circles" size={14} /></span>}
                <span className="pp-row-text"><b>{slug ? circles.meta(slug).label : emptyLabel}</b></span>
                {slug === value && <Icon name="check" size={16} />}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
