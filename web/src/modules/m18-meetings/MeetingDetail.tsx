import Link from 'next/link'
import { fmtDate } from '@/core/lib/format'
import ActionItemsBoard from './ActionItemsBoard'
import MeetingReviewBar from './MeetingReviewBar'
import type { ActionLink, BoardProject, Meeting, MemberOption } from './types'

const sectionStyle: React.CSSProperties = {
  fontSize: 13, fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase',
  color: 'color-mix(in srgb, var(--ink) 55%, transparent)', margin: '28px 0 12px',
}

const emptyStyle: React.CSSProperties = { fontSize: 14, color: 'color-mix(in srgb, var(--ink) 50%, transparent)' }

interface Props {
  meeting: Meeting
  links: ActionLink[]
  /** Circle leads, project leads, admins: add items to the board, set the circle, send the notes */
  canManage: boolean
  projects: BoardProject[]
  members: MemberOption[]
  emailOn: boolean
}

export default function MeetingDetail({ meeting: m, links, canManage, projects, members, emailOn }: Props) {

  return (
    <div style={{ maxWidth: 760, margin: '0 auto', padding: '48px 20px 80px' }}>
      <Link href="/meetings" style={{ fontSize: 13, color: 'var(--m18)', textDecoration: 'none' }}>← Meetings</Link>
      <h1 style={{ fontFamily: 'var(--display)', fontSize: 27, color: 'var(--ink)', lineHeight: 1.15, margin: '16px 0 8px' }}>{m.title}</h1>
      <div style={{ fontSize: 13, color: 'color-mix(in srgb, var(--ink) 55%, transparent)' }}>
        {fmtDate(m.meeting_date ?? m.created_at)}{m.attendees.length > 0 && ` · ${m.attendees.join(', ')}`}
      </div>
      {m.needs_review && (
        <div style={{ marginTop: 16, padding: '12px 16px', borderRadius: 10, background: 'color-mix(in srgb, var(--m18) 10%, var(--surface))', color: 'var(--m18)', fontSize: 13.5, lineHeight: 1.5 }}>
          Auto-captured from a direct recording — set the circle{emailOn ? ', then email the notes' : ''}.
        </div>
      )}
      {canManage && (
        <MeetingReviewBar meetingId={m.id} circle={m.circle} ready={m.status === 'done'} emailOn={emailOn}
          emailedAt={m.notes_emailed_at} emailCount={m.notes_email_count} emailError={m.notes_email_error} />
      )}
      {m.status === 'processing' && (
        <div style={{ marginTop: 28, padding: '18px 20px', borderRadius: 12, background: 'color-mix(in srgb, #b45309 10%, var(--surface))', color: '#92400e', fontSize: 14 }}>
          Transcribing this recording — check back in a few minutes.
        </div>
      )}
      {m.status === 'error' && (
        <div style={{ marginTop: 28, padding: '18px 20px', borderRadius: 12, background: 'color-mix(in srgb, #b91c1c 10%, var(--surface))', color: '#991b1b', fontSize: 14 }}>
          This recording couldn’t be transcribed.{m.error ? ` (${m.error})` : ''}
        </div>
      )}
      {m.status === 'done' && (
        <>
          <div style={sectionStyle}>Summary</div>
          {m.summary
            ? <div style={{ fontSize: 15, lineHeight: 1.7, color: 'var(--ink)', whiteSpace: 'pre-wrap' }}>{m.summary}</div>
            : <div style={emptyStyle}>Fireflies didn’t give a summary for this meeting.</div>}
          <div style={sectionStyle}>Action items</div>
          {(m.action_items ?? []).length > 0
            ? <ActionItemsBoard meetingId={m.id} meetingCircle={m.circle} items={m.action_items} links={links}
                canManage={canManage} projects={projects} members={members} />
            : <div style={emptyStyle}>No action items.</div>}
          {m.transcript && (
            <>
              <div style={sectionStyle}>Transcript</div>
              <pre style={{ fontSize: 13, lineHeight: 1.65, color: 'color-mix(in srgb, var(--ink) 80%, transparent)', whiteSpace: 'pre-wrap', wordBreak: 'break-word', fontFamily: 'var(--mono, ui-monospace, monospace)', background: 'color-mix(in srgb, var(--ink) 4%, var(--surface))', padding: '16px 18px', borderRadius: 12, margin: 0 }}>
                {m.transcript}
              </pre>
            </>
          )}
        </>
      )}
    </div>
  )
}
