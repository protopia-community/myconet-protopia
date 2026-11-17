'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useCircles } from '@/core/components/CirclesProvider'
import { fmtDate } from '@/core/lib/format'

const control: React.CSSProperties = {
  padding: '7px 10px', borderRadius: 8, border: '1px solid var(--rule)', background: 'var(--surface)',
  color: 'var(--ink)', fontSize: 13, fontFamily: 'inherit',
}
const button: React.CSSProperties = {
  padding: '7px 14px', borderRadius: 8, border: 'none', background: 'var(--m18)', color: '#fff',
  fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap',
}

interface Props {
  meetingId: string
  circle: string | null
  ready: boolean
  emailOn: boolean
  emailedAt: string | null
  emailCount: number | null
  emailError: string | null
}

/** For circle leads, project leads and admins: set the meeting's circle, and send its notes by email */
export default function MeetingReviewBar({ meetingId, circle: initialCircle, ready, emailOn, emailedAt, emailCount, emailError }: Props) {
  const circles = useCircles()
  const router = useRouter()
  const [circle, setCircle] = useState(initialCircle ?? '')
  const [saving, setSaving] = useState(false)
  const [sending, setSending] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function saveCircle() {
    setSaving(true); setError(''); setMessage('')
    const res = await fetch(`/api/meetings/${meetingId}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ circle }),
    })
    const json = await res.json().catch(() => ({})) as { error?: string }
    setSaving(false)
    if (!res.ok) return setError(json.error || 'Couldn’t save the circle.')
    setMessage('Circle saved.')
    router.refresh()
  }

  async function send() {
    if (emailedAt && !window.confirm('These notes were already emailed. Send them again?')) return
    setSending(true); setError(''); setMessage('')
    const res = await fetch(`/api/meetings/${meetingId}/send`, { method: 'POST' })
    const json = await res.json().catch(() => ({})) as { sent?: number; error?: string }
    setSending(false)
    if (json.sent) setMessage(`Sent to ${json.sent} ${json.sent === 1 ? 'person' : 'people'}.${json.error ? ` (${json.error})` : ''}`)
    else setError(json.error || 'Couldn’t send the notes.')
    router.refresh()
  }

  const circleSaved = Boolean(initialCircle) && circle === initialCircle
  return (
    <div style={{ marginTop: 18, padding: '12px 14px', borderRadius: 10, border: '1px solid var(--rule)', display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
        <label htmlFor="mt-review-circle" style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink)' }}>Circle</label>
        <select id="mt-review-circle" style={control} value={circle} onChange={e => setCircle(e.target.value)}>
          <option value="">Not set</option>
          {circles.list.map(c => <option key={c.slug} value={c.slug}>{circles.label(c.slug)}</option>)}
        </select>
        {!circleSaved && circle && (
          <button type="button" style={{ ...button, opacity: saving ? 0.6 : 1 }} disabled={saving} onClick={saveCircle}>{saving ? 'Saving…' : 'Save circle'}</button>
        )}
        {emailOn && ready && (
          <button type="button" style={{ ...button, marginLeft: 'auto', opacity: sending || !circleSaved ? 0.5 : 1, cursor: circleSaved ? 'pointer' : 'default' }}
            disabled={sending || !circleSaved} title={circleSaved ? undefined : 'Save the circle first'} onClick={send}>
            {sending ? 'Sending…' : emailedAt ? 'Send notes again' : 'Email the notes'}
          </button>
        )}
      </div>
      {emailOn && (
        <div style={{ fontSize: 12.5, color: 'color-mix(in srgb, var(--ink) 55%, transparent)' }}>
          {emailedAt
            ? `Notes emailed ${fmtDate(emailedAt)} to ${emailCount ?? 0} ${emailCount === 1 ? 'person' : 'people'}.`
            : 'Not emailed yet. They go to the usual list, the circle’s leads and (online meetings) everyone who joined.'}
          {emailError && <span style={{ color: '#b91c1c' }}> Last attempt: {emailError}</span>}
        </div>
      )}
      {message && <div style={{ fontSize: 13, color: '#15803d' }}>{message}</div>}
      {error && <div style={{ fontSize: 13, color: '#b91c1c' }}>{error}</div>}
    </div>
  )
}
