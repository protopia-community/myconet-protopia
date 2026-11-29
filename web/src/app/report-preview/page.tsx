'use client'
// TEMPORARY, local only, not committed: tries Report a bug without signing in
import { useState } from 'react'
import ReportDialog, { captureScreen } from '@/core/components/shell/ReportDialog'
import { Button, PageHeader, Card } from '@/core/components/v4'
export default function Preview() {
  const [r, setR] = useState<{ screenshot: string | null }>()
  return (
    <div style={{ padding: 24, display: 'grid', gap: 16, maxWidth: 900 }}>
      <PageHeader eyebrow="Preview" title="Garden tasks" subtitle="A made-up page to try Report a bug on." />
      {Array.from({ length: 14 }, (_, i) => <Card key={i}><b>Task {i + 1}</b>: water the seedlings in bed {i + 1}</Card>)}
      <div style={{ position: 'sticky', bottom: 16 }}><Button onClick={async () => setR({ screenshot: await captureScreen() })}>Report a bug</Button></div>
      {r && <ReportDialog screenshot={r.screenshot} onClose={() => setR(undefined)} />}
    </div>
  )
}
