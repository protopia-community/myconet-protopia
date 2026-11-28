'use client'

/**
 * Admin › Stays › Contributions: the Contributions tab of Alban's Availability sheet (Sonia, 28 Nov). Everyone who
 * offers time: room, dates, stay option (the guest type), hours a week, where they'd help, and their role, which the
 * team sets here (stay_staff.role).
 */
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { EmptyState } from '@/core/components/v4'
import { createClient } from '@/core/lib/supabase/client'
import '../sheets.css'

export interface ContributionRow { stayId: string; name: string; ref: string; room: string | null; dates: string; option: string; hours: number | null; skills: string[]; role: string | null; stage: string }

export function Contributions({ rows, canSet }: { rows: ContributionRow[]; canSet: boolean }) {
  const router = useRouter()
  const [error, setError] = useState('')
  async function saveRole(stayId: string, role: string) {
    const { error: e } = await createClient().from('stay_staff').upsert({ stay_id: stayId, role: role.trim() || null }, { onConflict: 'stay_id' })
    if (e) setError(`That didn't save: ${e.message}`)
    else router.refresh()
  }
  if (!rows.length) return <EmptyState icon="handshake" title="Nobody offers time yet" text="People who say they'd contribute hours when they ask for a stay show here." />
  return (
    <div className="cb">
      {error && <p className="ct-error" role="alert">{error}</p>}
      <div className="sh-scroll">
        <table className="sh-table">
          <thead><tr><th>Name</th><th>Room</th><th>Dates</th><th>Stay option</th><th className="num">Hours a week</th><th>Would help with</th><th>Role</th><th>Stage</th></tr></thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.stayId}>
                <th scope="row"><Link href={`/admin/stays/${r.stayId}`}>{r.name}</Link> <small className="sh-none">{r.ref}</small></th>
                <td>{r.room ?? <span className="sh-none">–</span>}</td>
                <td>{r.dates}</td>
                <td>{r.option}</td>
                <td className="num">{r.hours ?? '–'}</td>
                <td>{r.skills.length ? r.skills.join(', ') : <span className="sh-none">–</span>}</td>
                <td>{canSet
                  ? <input className="v4-input cb-role" defaultValue={r.role ?? ''} placeholder="Kitchen, garden…" maxLength={120} aria-label={`Role for ${r.name}`}
                      onBlur={e => { if (e.target.value.trim() !== (r.role ?? '')) void saveRole(r.stayId, e.target.value) }} />
                  : r.role ?? <span className="sh-none">–</span>}</td>
                <td>{r.stage}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
