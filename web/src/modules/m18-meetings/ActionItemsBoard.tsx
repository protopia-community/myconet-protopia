'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useCircles } from '@/core/components/CirclesProvider'
import type { ActionItem, ActionLink, BoardProject, MemberOption } from './types'

const muted = 'color-mix(in srgb, var(--ink) 55%, transparent)'
const control: React.CSSProperties = {
  padding: '7px 10px', borderRadius: 8, border: '1px solid var(--rule)', background: 'var(--surface)',
  color: 'var(--ink)', fontSize: 13, fontFamily: 'inherit', maxWidth: '100%',
}
const button: React.CSSProperties = {
  padding: '6px 12px', borderRadius: 8, border: 'none', background: 'var(--m18)', color: '#fff',
  fontSize: 12.5, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap',
}

const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N} ]/gu, '').replace(/\s+/g, ' ').trim()

/** The member a Fireflies speaker name points to: full name, then username, then a unique first name */
function matchMember(speaker: string, members: MemberOption[]): string {
  const s = norm(speaker)
  if (!s) return ''
  const full = members.find(m => norm(m.name) === s)
  if (full) return full.id
  const user = members.find(m => m.username && norm(m.username) === s.replace(/ /g, ''))
  if (user) return user.id
  const first = s.split(' ')[0]
  const byFirst = members.filter(m => norm(m.name).split(' ')[0] === first)
  return byFirst.length === 1 ? byFirst[0].id : ''
}

interface Props {
  meetingId: string
  meetingCircle: string | null
  items: ActionItem[]
  links: ActionLink[]
  canManage: boolean
  projects: BoardProject[]
  members: MemberOption[]
}

export default function ActionItemsBoard({ meetingId, meetingCircle, items, links: initialLinks, canManage, projects, members }: Props) {
  const circles = useCircles()
  const [links, setLinks] = useState<Map<number, ActionLink>>(() => new Map(initialLinks.map(l => [l.item_index, l])))
  const sortedProjects = useMemo(() => [...projects].sort((a, b) =>
    Number(b.circle === meetingCircle) - Number(a.circle === meetingCircle) || a.title.localeCompare(b.title)), [projects, meetingCircle])
  const [projectId, setProjectId] = useState(() => sortedProjects.find(p => meetingCircle && p.circle === meetingCircle)?.id ?? '')

  const groups = useMemo(() => {
    const g = new Map<string, { text: string; index: number }[]>()
    items.forEach((it, index) => {
      const key = it.speaker || 'Unassigned'
      if (!g.has(key)) g.set(key, [])
      g.get(key)!.push({ text: it.text, index })
    })
    return [...g.entries()]
  }, [items])

  const [assignees, setAssignees] = useState<Record<string, string>>(() =>
    Object.fromEntries(groups.map(([person]) => [person, person === 'Unassigned' ? '' : matchMember(person, members)])))
  const [busy, setBusy] = useState<Set<number>>(new Set())
  const [error, setError] = useState('')

  const pending = items.map((_, i) => i).filter(i => !links.has(i))
  const project = projects.find(p => p.id === projectId)

  async function add(indices: number[]) {
    if (!projectId) return setError('Choose a project first.')
    setError('')
    setBusy(new Set(indices))
    const payload = indices.map(index => ({
      index, title: items[index].text, assignee_id: assignees[items[index].speaker || 'Unassigned'] || null,
    }))
    try {
      const res = await fetch(`/api/meetings/${meetingId}/actions`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ project_id: projectId, items: payload }),
      })
      const json = await res.json() as {
        added?: { index: number; deliverable_id: string }[]; skipped?: number[]
        errors?: { index: number; error: string }[]; error?: string
      }
      if (json.error) setError(json.error)
      setLinks(prev => {
        const next = new Map(prev)
        for (const a of json.added ?? []) next.set(a.index, { item_index: a.index, deliverable_id: a.deliverable_id, project_id: projectId })
        for (const s of json.skipped ?? []) if (!next.has(s)) next.set(s, { item_index: s, deliverable_id: null, project_id: null })
        return next
      })
      if (json.errors?.length) setError(`${json.errors.length} couldn’t be added: ${json.errors[0].error}`)
    } catch {
      setError('Couldn’t reach the server. Try again.')
    } finally {
      setBusy(new Set())
    }
  }

  return (
    <div>
      {canManage && items.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10, padding: '12px 14px', borderRadius: 10, background: 'color-mix(in srgb, var(--m18) 7%, var(--surface))', marginBottom: 18 }}>
          <label htmlFor="ai-project" style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink)' }}>Add to project</label>
          <select id="ai-project" style={{ ...control, flex: '1 1 220px' }} value={projectId} onChange={e => setProjectId(e.target.value)}>
            <option value="">Choose a project…</option>
            {sortedProjects.map(p => (
              <option key={p.id} value={p.id}>{p.circle ? `${circles.meta(p.circle).emoji} ` : ''}{p.title}</option>
            ))}
          </select>
          {pending.length > 1 && (
            <button type="button" style={{ ...button, opacity: busy.size ? 0.6 : 1 }} disabled={busy.size > 0} onClick={() => add(pending)}>
              Add all {pending.length} to board
            </button>
          )}
          {projects.length === 0 && <span style={{ fontSize: 12.5, color: muted }}>No open projects yet. <Link href="/ops/new" style={{ color: 'var(--m18)' }}>Start one</Link>.</span>}
          {project && <Link href={`/ops/${project.id}`} style={{ fontSize: 12.5, color: 'var(--m18)' }}>Open board ↗</Link>}
        </div>
      )}
      {error && <div style={{ fontSize: 13, color: '#b91c1c', marginBottom: 12 }}>{error}</div>}

      {groups.map(([person, list]) => (
        <div key={person} style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--ink)' }}>{person}</div>
            {canManage && list.some(i => !links.has(i.index)) && (
              <select aria-label={`Assign ${person}'s items to`} style={{ ...control, padding: '4px 8px', fontSize: 12.5 }}
                value={assignees[person] ?? ''} onChange={e => setAssignees(a => ({ ...a, [person]: e.target.value }))}>
                <option value="">Nobody assigned</option>
                {members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            )}
          </div>
          <ul style={{ margin: 0, paddingLeft: 0, listStyle: 'none' }}>
            {list.map(({ text, index }) => {
              const link = links.get(index)
              return (
                <li key={index} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '6px 0', borderBottom: '1px solid color-mix(in srgb, var(--rule) 60%, transparent)' }}>
                  <span style={{ flex: 1, fontSize: 14, lineHeight: 1.55, color: link ? muted : 'color-mix(in srgb, var(--ink) 85%, transparent)' }}>• {text}</span>
                  {link ? (
                    link.project_id
                      ? <Link href={`/ops/${link.project_id}`} style={{ fontSize: 12.5, color: '#15803d', whiteSpace: 'nowrap', textDecoration: 'none' }}>✓ On the board ↗</Link>
                      : <span style={{ fontSize: 12.5, color: '#15803d', whiteSpace: 'nowrap' }}>✓ On the board</span>
                  ) : canManage ? (
                    <button type="button" style={{ ...button, opacity: busy.has(index) ? 0.6 : 1 }} disabled={busy.size > 0} onClick={() => add([index])}>
                      {busy.has(index) ? 'Adding…' : 'Add to board'}
                    </button>
                  ) : null}
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </div>
  )
}
