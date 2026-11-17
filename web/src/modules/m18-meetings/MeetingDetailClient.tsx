'use client'
import Link from 'next/link'
import { fmtDate } from '@/core/lib/format'
import type { MeetingTranscript } from './types'

export default function MeetingDetailClient({ meeting }: { meeting: MeetingTranscript }) {
  const grouped: Record<string, string[]> = {}
  for (const a of meeting.action_items ?? []) {
    const who = a.speaker || 'Action items'
    ;(grouped[who] ??= []).push(a.text)
  }

  const sectionTitle: React.CSSProperties = {
    fontSize: 13, fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase',
    color: 'color-mix(in srgb, var(--ink) 55%, transparent)', margin: '28px 0 12px',
  }

  return (
    <div style={{ maxWidth: 760, margin: '0 auto', padding: '48px 20px 80px' }}>
      <Link href="/meetings" style={{ fontSize: 13, color: 'var(--m18)', textDecoration: 'none' }}>← Meetings</Link>

      <h1 style={{ fontFamily: 'var(--display)', fontSize: 27, color: 'var(--ink)', lineHeight: 1.15, margin: '16px 0 8px' }}>
        {meeting.title}
      </h1>
      <div style={{ fontSize: 13, color: 'color-mix(in srgb, var(--ink) 55%, transparent)' }}>
        {fmtDate(meeting.meeting_date ?? meeting.created_at)}
        {meeting.attendees.length > 0 && ` · ${meeting.attendees.join(', ')}`}
      </div>

      {meeting.needs_review && (
        <div style={{ marginTop: 16, padding: '12px 16px', borderRadius: 10, background: 'color-mix(in srgb, var(--m18) 10%, var(--surface))', color: 'var(--m18)', fontSize: 13.5, lineHeight: 1.5 }}>
          Auto-captured from a direct recording — set the circle and edit the details as needed.
        </div>
      )}

      {meeting.status === 'processing' && (
        <div style={{ marginTop: 28, padding: '18px 20px', borderRadius: 12, background: 'color-mix(in srgb, #b45309 10%, var(--surface))', color: '#92400e', fontSize: 14 }}>
          Transcribing this recording — check back in a few minutes.
        </div>
      )}
      {meeting.status === 'error' && (
        <div style={{ marginTop: 28, padding: '18px 20px', borderRadius: 12, background: 'color-mix(in srgb, #b91c1c 10%, var(--surface))', color: '#991b1b', fontSize: 14 }}>
          This recording couldn’t be transcribed.{meeting.error ? ` (${meeting.error})` : ''}
        </div>
      )}

      {meeting.status === 'done' && (
        <>
          {meeting.summary && (
            <>
              <div style={sectionTitle}>Summary</div>
              <div style={{ fontSize: 15, lineHeight: 1.7, color: 'var(--ink)', whiteSpace: 'pre-wrap' }}>{meeting.summary}</div>
            </>
          )}

          {Object.keys(grouped).length > 0 && (
            <>
              <div style={sectionTitle}>Action items</div>
              {Object.entries(grouped).map(([who, items]) => (
                <div key={who} style={{ marginBottom: 14 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--ink)', marginBottom: 4 }}>{who}</div>
                  <ul style={{ margin: 0, paddingLeft: 20 }}>
                    {items.map((t, i) => (
                      <li key={i} style={{ fontSize: 14, lineHeight: 1.6, color: 'color-mix(in srgb, var(--ink) 85%, transparent)' }}>{t}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </>
          )}

          {meeting.transcript && (
            <>
              <div style={sectionTitle}>Transcript</div>
              <pre style={{
                fontSize: 13, lineHeight: 1.65, color: 'color-mix(in srgb, var(--ink) 80%, transparent)',
                whiteSpace: 'pre-wrap', wordBreak: 'break-word', fontFamily: 'var(--mono, ui-monospace, monospace)',
                background: 'color-mix(in srgb, var(--ink) 4%, var(--surface))', padding: '16px 18px', borderRadius: 12, margin: 0,
              }}>{meeting.transcript}</pre>
            </>
          )}
        </>
      )}
    </div>
  )
}
