'use client'

/**
 * Contacts as Alban's sheet (Sonia, 28 Nov: "let's try to match the files Alban is already using"): one row per person,
 * his columns, each one switched on or off, with "Sheet view" putting back his order. The guest type can be set here
 * (the team's own field, stay_staff.guest_type; empty = worked out from nights and hours). Download as CSV and Copy
 * for Google Sheets give his Contacts tab's columns in his order, so both can run side by side.
 */
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useStored } from '../lib/stored'
import { Icon } from '@/core/components/v4'
import { createClient } from '@/core/lib/supabase/client'
import '../sheets.css'
import { GUEST_TYPES, GUEST_TYPE_LABEL } from '../lib/guest-type'
import { STATUS_LABEL } from '../lib/stages'
import type { StayAccess } from '../lib/types'
import { nextAction } from './next-action'
import { StatusPill } from './StatusPill'
import { day } from '../lib/show'
import type { ContactRow } from './contacts-server'

type Col = 'code' | 'type' | 'arrival' | 'departure' | 'days' | 'nights' | 'total' | 'paid' | 'toBePaid' | 'room' | 'roomType'
  | 'gender' | 'source' | 'email' | 'phone' | 'payMethod' | 'status' | 'action' | 'nextStep'
const COL_LABEL: Record<Col, string> = {
  code: 'Code', type: 'Type', arrival: 'Arrival', departure: 'Departure', days: 'Days', nights: 'Nights', total: 'Total',
  paid: 'Paid', toBePaid: 'To be paid', room: 'Room', roomType: 'Room type', gender: 'Gender', source: 'Source',
  email: 'Email', phone: 'Phone', payMethod: 'Payment method', status: 'Status', action: 'Next action', nextStep: 'Next step',
}
const ALL: Col[] = ['status', 'action', ...(Object.keys(COL_LABEL) as Col[]).filter(c => c !== 'status' && c !== 'action')]
/** His order (the Contacts tab of Protopia_CRM) */
const SHEET_VIEW: Col[] = ['status', 'action', 'code', 'type', 'arrival', 'departure', 'nights', 'total', 'paid', 'toBePaid', 'roomType', 'source', 'email', 'phone']
const NUM: Col[] = ['days', 'nights', 'total', 'paid', 'toBePaid']
const KEY = 'stays-sheet-columns'

function parseCols(v: string | null): Col[] {
  try {
    const saved = JSON.parse(v ?? 'null') as Col[] | null
    if (Array.isArray(saved) && saved.every(c => ALL.includes(c))) return saved
  } catch { /* not ours */ }
  return SHEET_VIEW
}

const amount = (n: number | null | undefined) => (n === null || n === undefined ? '' : String(Math.round(n * 100) / 100))

/** One cell's value, as text (what the sheet and the export show) */
function cell(r: ContactRow, c: Col, forExport = false): string {
  const s = r.stay, x = r.sheet
  switch (c) {
    case 'code': return s?.ref ?? ''
    case 'type': return x?.guestTypeLabel ?? ''
    case 'arrival': return s?.checkIn ? (forExport ? s.checkIn : day(s.checkIn)) : ''
    case 'departure': return s?.checkOut ? (forExport ? s.checkOut : day(s.checkOut)) : ''
    case 'days': return x?.days?.toString() ?? ''
    case 'nights': return x?.nights?.toString() ?? ''
    case 'total': return amount(s?.total)
    case 'paid': return s ? amount(x?.paid) : ''
    case 'toBePaid': return amount(x?.toBePaid)
    case 'room': return s?.room ?? ''
    case 'roomType': return x?.roomType ?? ''
    case 'gender': return x?.gender ?? ''
    case 'source': return r.cameFrom ?? ''
    case 'email': return r.email ?? ''
    case 'phone': return r.phone ?? ''
    case 'payMethod': return x?.payMethod ?? ''
    case 'status': return s ? STATUS_LABEL[s.status] : ''
    case 'action': return ''
    case 'nextStep': return r.nextStep ?? ''
  }
}

/** His Contacts tab, column for column: number, name (to confirm with Alban: the note of his columns didn't list
 *  it), code, guest type or event, arrival, departure, days, nights, total, paid, to be paid, accommodation, gender,
 *  source, email, phone, payment method */
const EXPORT: { head: string; col: Col | 'n' | 'name' }[] = [
  { head: 'Number', col: 'n' }, { head: 'Name', col: 'name' }, { head: 'Code', col: 'code' }, { head: 'Guest type or event', col: 'type' },
  { head: 'Arrival', col: 'arrival' }, { head: 'Departure', col: 'departure' }, { head: 'Days', col: 'days' },
  { head: 'Nights', col: 'nights' }, { head: 'Total', col: 'total' }, { head: 'Paid', col: 'paid' },
  { head: 'To be paid', col: 'toBePaid' }, { head: 'Accommodation', col: 'roomType' }, { head: 'Gender', col: 'gender' },
  { head: 'Source', col: 'source' }, { head: 'Email', col: 'email' }, { head: 'Phone', col: 'phone' },
  { head: 'Payment method', col: 'payMethod' },
]
function table(rows: ContactRow[]): string[][] {
  const withStay = rows.filter(r => r.stay)
  return [EXPORT.map(e => e.head), ...withStay.map((r, i) => EXPORT.map(e => (e.col === 'n' ? String(i + 1) : e.col === 'name' ? r.name : cell(r, e.col, true))))]
}
const csv = (t: string[][]) => t.map(row => row.map(v => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v)).join(',')).join('\r\n')
const tsv = (t: string[][]) => t.map(row => row.map(v => v.replace(/[\t\n]/g, ' ')).join('\t')).join('\n')

export function SheetTable({ rows, canSet, access, today }: { rows: ContactRow[]; canSet: boolean; access: StayAccess; today: string }) {
  const router = useRouter()
  const [stored, store] = useStored(KEY)
  const cols = parseCols(stored)
  const [picking, setPicking] = useState(false)
  const [note, setNote] = useState('')
  const keep = (next: Col[]) => store(JSON.stringify(next))
  const toggle = (c: Col) => keep(cols.includes(c) ? cols.filter(x => x !== c) : ALL.filter(x => x === c || cols.includes(x)))

  async function setType(stayId: string, value: string) {
    const { error } = await createClient().from('stay_staff').upsert({ stay_id: stayId, guest_type: value || null }, { onConflict: 'stay_id' })
    if (error) setNote(`That didn't save: ${error.message}`)
    else router.refresh()
  }
  function download() {
    const blob = new Blob([`﻿${csv(table(rows))}`], { type: 'text/csv;charset=utf-8' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `stays-contacts-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(a.href)
  }
  async function copy() {
    try { await navigator.clipboard.writeText(tsv(table(rows))); setNote('Copied: paste it into the sheet (one row per stay, his columns).') }
    catch { setNote('Your browser didn\'t let me copy. Use Download as CSV.') }
  }
  const stays = rows.filter(r => r.stay).length

  return (
    <div className="sh">
      <div className="sh-tools">
        <button type="button" className={`ct-chip${picking ? ' on' : ''}`} aria-expanded={picking} onClick={() => setPicking(v => !v)}><Icon name="filter" size={14} />Columns</button>
        <button type="button" className="ct-chip" onClick={() => keep(SHEET_VIEW)}>Sheet view</button>
        <button type="button" className="ct-chip" onClick={() => keep(ALL)}>All columns</button>
        <span className="sh-gap" />
        <button type="button" className="ct-chip" onClick={download} disabled={!stays}><Icon name="file" size={14} />Download as CSV</button>
        <button type="button" className="ct-chip" onClick={() => void copy()} disabled={!stays}><Icon name="list" size={14} />Copy for Google Sheets</button>
      </div>
      {picking && (
        <div className="sh-pick" role="group" aria-label="Columns">
          {ALL.map(c => <label key={c}><input type="checkbox" checked={cols.includes(c)} onChange={() => toggle(c)} />{COL_LABEL[c]}</label>)}
        </div>
      )}
      {note && <p className="sty-quiet" role="status">{note}</p>}
      <div className="sh-scroll">
        <table className="sh-table">
          <thead><tr><th>Name</th>{cols.map(c => <th key={c} className={NUM.includes(c) ? 'num' : undefined}>{COL_LABEL[c]}</th>)}</tr></thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.key}>
                <th scope="row">{r.stay ? <Link href={`/admin/stays/${r.stay.id}`}>{r.name}</Link> : r.name}</th>
                {cols.map(c => (
                  <td key={c} className={NUM.includes(c) ? 'num' : undefined}>
                    {c === 'status' ? <span className="sh-pill"><StatusPill status={r.stay?.status ?? null} missing={r.stay?.missing} /></span>
                    : c === 'action' ? (() => { const a = nextAction(r, { access, today }); return a.key === 'open' && !r.stay ? <span className="sh-none">–</span> : r.stay ? <Link className={`sh-act${a.now ? ' now' : ''}`} href={`/admin/stays/${r.stay.id}`}>{a.label}</Link> : a.label })()
                    : c === 'type' && r.stay && canSet ? (
                      <select className="v4-select sh-type" value={r.sheet?.guestTypeSet ? r.sheet.guestType : ''} aria-label={`Type for ${r.name}`}
                        onChange={e => void setType(r.stay!.id, e.target.value)}>
                        <option value="">{r.sheet ? `${GUEST_TYPE_LABEL[r.sheet.guestType]} (worked out)` : 'Worked out'}</option>
                        {GUEST_TYPES.map(t => <option key={t} value={t}>{GUEST_TYPE_LABEL[t]}</option>)}
                      </select>
                    ) : cell(r, c) || <span className="sh-none">–</span>}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="sty-quiet">The export has one row per stay in the columns of the Contacts tab of Protopia_CRM: number, name, code, guest type or event, arrival, departure, days, nights, total, paid, to be paid, accommodation, gender, source, email, phone, payment method. Type is worked out from the nights and hours (10+ hours a week: Volunteer; 20+ for 60+ nights: Apprentice; 28+ nights: Digital nomad; else Guest) unless the team sets it.</p>
    </div>
  )
}
