'use client'

/**
 * Bookings › Arriving & leaving, drawn (the data is ComingGoing's dayRows). A name opens the person's side panel, as a
 * Calendar bar does; **Arrived** moves a stay that has started to On site, and the stay's log records it (the stage
 * trigger writes who and when).
 */
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Icon, Result, Tag } from '@/core/components/v4'
import { createClient } from '@/core/lib/supabase/client'
import { addDays, day, telLink, whatsappLink } from '../lib/show'
import type { ContactRow } from './contacts-server'
import type { Ctx } from './ContactsTable'
import type { DayRow, dayRows } from './ComingGoing'
import { PersonPanel } from './PersonPanel'

const WEEKDAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const weekday = (d: string) => WEEKDAY[new Date(`${d}T00:00:00Z`).getUTCDay()]

function Row({ r, leaver, today, canOpen, onOpen, onArrived, busy }: {
  r: DayRow; leaver: boolean; today: string; canOpen: boolean; onOpen: () => void; onArrived: () => void; busy: boolean
}) {
  const wa = r.noWhatsapp ? telLink(r.phone) : whatsappLink(r.phone)
  const when = r.late ? 'Due' : r.date === today ? 'Today' : r.date === addDays(today, 1) ? 'Tomorrow' : weekday(r.date)
  // Arrived: on or after the arrival day, while the stay isn't On site yet
  const canArrive = !leaver && r.date <= today && r.stage !== 'on_site' && r.stage !== 'left'
  return (
    <li className={`cg-row${r.late ? ' cg-row--late' : ''}`}>
      <span className="cg-day"><small>{when}</small><b>{day(r.date)}</b></span>
      <span className="cg-main">
        {canOpen
          ? <button type="button" className="cg-open no-min-height" onClick={onOpen}>{r.name}</button>
          : <Link className="cg-open no-min-height" href={`/admin/stays/${r.stayId}`}>{r.name}</Link>}
        <small className="cg-meta">
          {r.late && <><b>Not marked arrived yet</b> · </>}
          {r.time && <><b>Arrives {r.time}</b> · </>}
          {[r.room ?? 'No room', r.nights ? `${r.nights} ${r.nights === 1 ? 'night' : 'nights'}` : null].filter(Boolean).join(' · ')}
          {!leaver && r.stage === 'on_site' && <> · <b>On site</b></>}
        </small>
        {(r.due || r.turnover !== undefined || r.stillShared || r.food.length > 0) && (
          <span className="cg-tags">
            {r.due && <Result tone="attention" icon={null}>{r.due} still to pay{leaver ? ' before they leave' : ''}</Result>}
            {r.turnover === true && <Result tone="attention" icon="bed">Next guest the same day</Result>}
            {r.turnover === false && r.room && <Tag icon="bed">Room available after</Tag>}
            {r.stillShared && <Tag icon="bed">Shared: the other guest stays on</Tag>}
            {r.food.map((f, i) => (
              <span key={i} className="cg-food">
                {f.diet && <Tag icon="bowl">{f.who ? `${f.who}: ` : ''}{f.diet}</Tag>}
                {f.allergies && <Result tone="attention">{f.who && !f.diet ? `${f.who}: ` : ''}{f.allergies}</Result>}
              </span>
            ))}
          </span>
        )}
      </span>
      <span className="cg-acts">
        {canArrive && (
          <button type="button" className="v4-btn v4-btn--primary v4-btn--sm cg-arrived" disabled={busy} onClick={onArrived}>
            <Icon name="check" size={14} /><span>Arrived</span>
          </button>
        )}
        {wa && (
          <a className="v4-btn v4-btn--secondary v4-btn--sm cg-wa" href={wa} target={r.noWhatsapp ? undefined : '_blank'} rel="noopener">
            <Icon name={r.noWhatsapp ? 'phone' : 'chat'} size={14} /><span>{r.noWhatsapp ? 'Call' : 'WhatsApp'}</span>
          </a>
        )}
      </span>
    </li>
  )
}

export function ComingGoingList({ rows, ready, today, people, ctx }: {
  rows: ReturnType<typeof dayRows>; ready: boolean; today: string; people: ContactRow[]; ctx: Ctx
}) {
  const router = useRouter()
  const [open, setOpen] = useState<{ key: string; stayId: string } | null>(null)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [done, setDone] = useState('')
  const byKey = new Map(people.map(p => [p.key, p]))
  const panelRow = open ? byKey.get(open.key) ?? null : null

  async function arrived(r: DayRow) {
    setBusy(r.stayId); setError(''); setDone('')
    // The stage trigger writes the change in the stay's log, with who did it
    const { error: e } = await createClient().from('stays').update({ stage: 'on_site' }).eq('id', r.stayId)
    setBusy('')
    if (e) return setError(`That didn't save: ${e.message}`)
    setDone(`${r.name}: On site`)
    router.refresh()
  }

  const block = (title: string, list: DayRow[], n: number, leaver: boolean) => (
    <section className="sty-group">
      <h2 className="sty-h2">{title} <span className="sty-n">{n}</span></h2>
      {list.length === 0 ? <p className="sty-quiet">Nobody this week.</p> : (
        <ul className="cg-list">{list.map(r => (
          <Row key={`${title}-${r.stayId}`} r={r} leaver={leaver} today={today} busy={busy === r.stayId}
            canOpen={!!r.rowKey && byKey.has(r.rowKey)} onOpen={() => r.rowKey && setOpen({ key: r.rowKey, stayId: r.stayId })}
            onArrived={() => void arrived(r)} />
        ))}</ul>
      )}
    </section>
  )
  return (
    <div className="sty-today">
      {!ready && <p className="sty-quiet"><Icon name="info" size={14} /> Diet and allergies show here once Edit profile asks for them.</p>}
      {error && <p className="ct-error" role="alert">{error}</p>}
      <p className="sr-only" role="status">{done}</p>
      {block('Arriving this week', rows.arriving, rows.people.arriving, false)}
      {block('Leaving this week', rows.leaving, rows.people.leaving, true)}
      {panelRow && <PersonPanel r={panelRow} ctx={ctx} stayId={open?.stayId} onClose={() => setOpen(null)} />}
    </div>
  )
}
