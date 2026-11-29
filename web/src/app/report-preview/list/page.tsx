'use client'
// TEMPORARY, local only, not committed: Admin › Reports with made-up reports
import { useEffect, useState } from 'react'
import ReportsAdminClient, { type ReportRow } from '@/modules/admin/ReportsAdminClient'
import { captureScreen } from '@/core/components/shell/ReportDialog'
export default function Preview() {
  const [shot, setShot] = useState<string | null | undefined>(undefined)
  useEffect(() => { setTimeout(() => captureScreen().then(setShot), 1500) }, [])
  if (shot === undefined) return <div style={{ padding: 40, display: 'grid', gap: 12 }}>{Array.from({ length: 8 }, (_, i) => <div key={i} style={{ padding: 16, background: 'var(--surface)', borderRadius: 12 }}><b>Task {i + 1}</b>: water the seedlings in bed {i + 1}</div>)}</div>
  const rows: ReportRow[] = [
    { id: 'a1', created_at: new Date().toISOString(), kind: 'bug', message: 'I pressed Save on the task and nothing happened. The button stayed grey.', page: '/operations', browser: 'Mozilla/5.0 (iPhone) Safari · 390×844', status: 'new', from: { name: 'Robin Example', username: 'robin' }, screenshot: shot },
    { id: 'a2', created_at: new Date(Date.now() - 864e5).toISOString(), kind: 'feature', message: 'Could the calendar show who is cooking each night?', page: '/calendar', browser: 'Mozilla/5.0 (Macintosh) Chrome · 1440×900', status: 'new', from: { name: 'Alex Sample', username: 'alex' }, screenshot: null },
  ]
  return <ReportsAdminClient initial={rows} />
}
