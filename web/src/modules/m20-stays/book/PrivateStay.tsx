'use client'

/**
 * A stay's private link: changing the request (BookFlow, mode "edit"), Finish booking (FinishFlow), or, the rest of
 * the time, where the stay is with one main action (StayStatus, every state the guest can land on).
 */
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { BookFlow } from './BookFlow'
import type { BookData } from './book-server'
import type { PrivateView } from './private-server'
import { FinishFlow, type FinishExtras } from './FinishFlow'
import { StayStatus } from './StayStatus'
// Its own look also inside the portal's shell, where StaysShell (which imports it) isn't around it
import '../book.css'

export function PrivateStay({ v, token, book, x, viewer = 'visitor', children }: { v: PrivateView; token: string; book: BookData; x: FinishExtras; viewer?: 'visitor' | 'mine' | 'signed-in'; children?: React.ReactNode }) {
  const router = useRouter()
  const [editing, setEditing] = useState(false)
  const [finishing, setFinishing] = useState<'' | 'all' | 'balance'>('')
  const [error, setError] = useState('')
  // Closing Finish booking reads the stay again first and closes once it's in: closing straight away showed the screen
  // from before ("Confirmed … pay to keep it" after "I paid") until a reload (QA, 29 Nov)
  const [reading, startReading] = useTransition()
  const [closing, setClosing] = useState(false)
  if (closing && !reading) { setClosing(false); setFinishing('') }
  const closeFinish = () => { setClosing(true); startReading(() => router.refresh()) }

  if (editing) return <BookFlow data={book} siteKey="" mode="edit" initial={v.values} token={token} onDone={() => setEditing(false)} />
  if (finishing) return <FinishFlow v={v} token={token} x={x} balance={finishing === 'balance'} closing={closing} onClose={closeFinish} />

  async function cancel() {
    setError('')
    const res = await fetch(`/api/stays/link/${token}/cancel`, { method: 'POST' })
    if (!res.ok) return setError((await res.json().catch(() => ({}))).error ?? 'Could not cancel it.')
    router.refresh()
  }

  // Every state the guest can land on: the wizard's look, one main action (StayStatus; decisions #120, #122)
  return <>{children}<StayStatus v={v} book={book} x={x} token={token} viewer={viewer} error={error}
    onChange={() => setEditing(true)} onCancel={cancel} onFinish={what => setFinishing(what)} /></>
}
