'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Chip, ChipRow, EmptyState, PageHeader, Tag } from '@/core/components/v4'
import { COMMUNITY_NAME } from '@/core/lib/instance'
import { fmtDate } from '@/core/lib/format'
import type { WhatsAppMessage } from './messages'

/**
 * Admin › WhatsApp: every message the community's WhatsApp Business number receives (and, under Sent, what it sends),
 * newest first. While the page is open and visible it asks /api/admin/whatsapp for anything new every few seconds;
 * a message that arrives that way is marked New until the page is reloaded.
 */

const EVERY_MS = 5000

type Filter = 'in' | 'out' | 'all'

const isIncoming = (m: WhatsAppMessage) => /^(in|inbound|incoming|received)$/i.test(m.direction)

/** What a message without text was: a photo, a voice note, a template… */
function whatItIs(m: WhatsAppMessage): string {
  if (m.template_name) return `Template: ${m.template_name}`
  if (m.media_filename) return `${m.message_type}: ${m.media_filename}`
  return m.message_type ? m.message_type[0].toUpperCase() + m.message_type.slice(1) : 'Message'
}

const when = (m: WhatsAppMessage) => m.provider_timestamp ?? m.created_at

/** Newest first, one row per id (a status change replaces the row) */
function merge(rows: WhatsAppMessage[], fresh: WhatsAppMessage[]): WhatsAppMessage[] {
  const byId = new Map(rows.map(r => [r.id, r]))
  for (const f of fresh) byId.set(f.id, f)
  return [...byId.values()].sort((a, b) => when(b).localeCompare(when(a)))
}

const latest = (rows: WhatsAppMessage[]) => rows.reduce((max, r) => (r.updated_at > max ? r.updated_at : max), '')

export default function WhatsAppInbox({ initial, initialError }: { initial: WhatsAppMessage[]; initialError: string }) {
  const [rows, setRows] = useState(() => merge([], initial))
  const [fresh, setFresh] = useState<Set<string>>(new Set())
  const [filter, setFilter] = useState<Filter>('in')
  const [search, setSearch] = useState('')
  const [error, setError] = useState(initialError)
  const [live, setLive] = useState(true)
  const [checked, setChecked] = useState<Date | null>(null)
  const since = useRef(latest(initial))
  const busy = useRef(false)
  const known = useRef(new Set(initial.map(m => m.id)))

  const check = useCallback(async () => {
    if (busy.current) return
    busy.current = true
    try {
      const res = await fetch(`/api/admin/whatsapp${since.current ? `?since=${encodeURIComponent(since.current)}` : ''}`, { cache: 'no-store' })
      const body = await res.json().catch(() => ({}))
      if (!res.ok) { setError(body.error ?? `Could not check for new messages (${res.status}).`); return }
      const got: WhatsAppMessage[] = body.messages ?? []
      setError('')
      setChecked(new Date())
      if (!got.length) return
      const newest = latest(got)
      if (newest > since.current) since.current = newest
      const added = got.filter(g => !known.current.has(g.id)).map(g => g.id)
      added.forEach(id => known.current.add(id))
      if (added.length) setFresh(f => new Set([...f, ...added]))
      setRows(rs => merge(rs, got))
    } catch {
      setError('Could not reach the portal to check for new messages. Trying again…')
    } finally {
      busy.current = false
    }
  }, [])

  // Ask every few seconds while the tab is visible; check at once when it comes back
  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | null = null
    const start = () => { if (!timer) { timer = setInterval(check, EVERY_MS); setLive(true) } }
    const stop = () => { if (timer) { clearInterval(timer); timer = null }; setLive(false) }
    const onVisible = () => { if (document.visibilityState === 'visible') { void check(); start() } else stop() }
    if (document.visibilityState === 'visible') start()
    document.addEventListener('visibilitychange', onVisible)
    return () => { stop(); document.removeEventListener('visibilitychange', onVisible) }
  }, [check])

  const counts = useMemo(() => {
    const dayStart = new Date(); dayStart.setHours(0, 0, 0, 0)
    const incoming = rows.filter(isIncoming)
    return {
      in: incoming.length,
      out: rows.length - incoming.length,
      all: rows.length,
      today: incoming.filter(m => new Date(when(m)) >= dayStart).length,
    }
  }, [rows])

  const q = search.trim().toLowerCase()
  const shown = rows.filter(m =>
    (filter === 'all' || (filter === 'in') === isIncoming(m)) &&
    (!q || [m.body, m.contact_name, m.contact_phone, m.template_name].some(v => v?.toLowerCase().includes(q))))

  return (
    <div style={{ maxWidth: 960, margin: '0 auto', padding: '48px 20px 80px' }}>
      <PageHeader
        eyebrow="Admin"
        title="WhatsApp"
        subtitle={<>Messages to {COMMUNITY_NAME}&rsquo;s WhatsApp number, as they arrive. <b>{counts.today}</b> today.</>}
        actions={
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12.5, color: 'var(--ink-3)' }}
            title={checked ? `Last checked ${fmtDate(checked, 'time')}` : undefined}>
            <span aria-hidden style={{ width: 8, height: 8, borderRadius: 999, background: live && !error ? '#16a34a' : 'var(--ink-4)' }} />
            {live ? 'Live' : 'Paused while this tab is hidden'}
          </span>
        }
      />

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 16 }}>
        <ChipRow>
          <Chip on={filter === 'in'} onClick={() => setFilter('in')} count={counts.in}>Incoming</Chip>
          <Chip on={filter === 'out'} onClick={() => setFilter('out')} count={counts.out}>Sent</Chip>
          <Chip on={filter === 'all'} onClick={() => setFilter('all')} count={counts.all}>All</Chip>
        </ChipRow>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name, number or text…" aria-label="Search messages"
          style={{ marginLeft: 'auto', padding: '7px 12px', borderRadius: 999, border: '1px solid var(--rule)', background: 'var(--surface)', color: 'var(--ink)', fontSize: 13, minWidth: 220 }} />
      </div>

      {error && <div role="alert" style={{ fontSize: 13, color: 'var(--rv-bad, #b91c1c)', background: 'var(--rv-bad-bg, #b91c1c12)', border: '1px solid var(--rv-bad-line, #b91c1c40)', borderRadius: 8, padding: '8px 12px', marginBottom: 12 }}>{error}</div>}

      {shown.length === 0 ? (
        <EmptyState icon="chat"
          title={rows.length === 0 ? 'No WhatsApp messages yet' : 'No messages match'}
          text={rows.length === 0 ? 'Messages to the WhatsApp number show up here within a few seconds of arriving.' : undefined} />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }} aria-live="polite">
          {shown.map(m => {
            const incoming = isIncoming(m)
            const isNew = fresh.has(m.id)
            return (
              <article key={m.id} style={{
                border: `1px solid ${isNew ? '#16a34a80' : 'var(--rule)'}`, borderLeft: `3px solid ${isNew ? '#16a34a' : incoming ? 'var(--ink-3)' : 'var(--rule)'}`,
                borderRadius: 10, background: 'var(--surface)', padding: '12px 14px',
              }}>
                <header style={{ display: 'flex', gap: 8, alignItems: 'baseline', flexWrap: 'wrap', marginBottom: 4 }}>
                  <b style={{ fontSize: 14.5 }}>{incoming ? (m.contact_name || m.contact_phone) : `To ${m.contact_name || m.contact_phone}`}</b>
                  {m.contact_name && <span style={{ fontSize: 12, color: 'var(--ink-3)' }}>{m.contact_phone}</span>}
                  {isNew && <span style={{ fontSize: 11, fontWeight: 700, color: '#15803d' }}>New</span>}
                  <time dateTime={when(m)} style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--ink-3)' }}>{fmtDate(when(m), 'dayTime')}</time>
                </header>
                {m.body
                  ? <p style={{ margin: 0, fontSize: 14, lineHeight: 1.55, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', color: 'var(--ink)' }}>{m.body}</p>
                  : <p style={{ margin: 0, fontSize: 13.5, color: 'var(--ink-3)', fontStyle: 'italic' }}>{whatItIs(m)}</p>}
                <footer style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                  {m.body && m.message_type && m.message_type !== 'text' && <Tag>{whatItIs(m)}</Tag>}
                  {!incoming && <Tag>{m.failed_at ? 'Failed' : m.read_at ? 'Read' : m.delivered_at ? 'Delivered' : m.sent_at ? 'Sent' : m.status}</Tag>}
                  {m.reply_to_wa_message_id && <Tag>Reply</Tag>}
                </footer>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
