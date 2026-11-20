'use client'

import { useState } from 'react'
import { Icon } from '@/core/components/v4'
import { ModalShell } from '@/core/components/ModalShell'

export type Fact = readonly [label: string, short: string, full: string]

/**
 * The strip of facts under the About photo: label on top, the short fact, "More". Opening one never
 * reflows the strip: on a wide screen the whole answer shows in one panel under the strip that swaps when
 * you pick another tile; on a phone it opens in a pop-up.
 */
export default function AboutFacts({ facts }: { facts: Fact[] }) {
  const [open, setOpen] = useState<number | null>(null)
  // A phone shows the answer as a pop-up: a panel under six stacked tiles would open off screen
  const [mode, setMode] = useState<'panel' | 'sheet'>('panel')
  const pick = (i: number) => {
    setMode(window.matchMedia('(max-width: 640px)').matches ? 'sheet' : 'panel')
    setOpen(open === i ? null : i)
  }
  const cur = open === null ? null : facts[open]
  return (
    <div className="ab-factwrap">
      <div className="ab-facts" style={{ '--n': facts.length, '--half': Math.ceil(facts.length / 2) } as React.CSSProperties}>
        {facts.map(([label, short], i) => (
          <button
            key={label} type="button" className="ab-fact" data-tone={i % 3}
            aria-expanded={open === i} aria-controls={mode === 'panel' ? 'ab-factpanel' : undefined}
            onClick={() => pick(i)}
          >
            <span>{label}</span>
            <b>{short}</b>
            <i className="ab-fact__more">{open === i && mode === 'panel' ? 'Close' : 'More'}<Icon name="down" size={12} /></i>
          </button>
        ))}
      </div>
      {mode === 'panel' && cur && (
        <div className="ab-factpanel" id="ab-factpanel" data-tone={open! % 3}>
          <div className="ab-factpanel__head">
            <span>{cur[0]}</span>
            <button type="button" className="ab-factpanel__x" aria-label="Close" onClick={() => setOpen(null)}><Icon name="x" size={16} /></button>
          </div>
          <p className="v4-prose">{cur[2]}</p>
        </div>
      )}
      {mode === 'sheet' && cur && (
        <ModalShell title={cur[0]} onClose={() => setOpen(null)} maxWidth={560}>
          <div className="ab-factsheet" data-tone={open! % 3}><b>{cur[1]}</b><p className="v4-prose">{cur[2]}</p></div>
        </ModalShell>
      )}
    </div>
  )
}
