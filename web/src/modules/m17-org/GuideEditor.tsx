'use client'
import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button, Chip, ChipRow, Icon } from '@/core/components/v4'
import { GUIDE_KINDS, ROLE_STATUS, VISIBILITY, parseGuide, template, type GuideKind, type GuideVisibility } from './lib/guides'
import GuideText from './GuideText'

type Initial = { kind: GuideKind; title: string; body: string; visibility: GuideVisibility; team: string; status: string; heldBy: string; roles: string[] }

/**
 * The editor for a circle's manual (role manual, SOP or guide). One column, phone first: what it is, its title, the
 * role's facts (subcircle, held by, status) or the SOP's roles, the text (write, preview, start from the template,
 * or bring in a .md, .txt or .pdf file), and who may read it. Saving writes the note into the second brain.
 */
export default function GuideEditor({ circle, circleName, path, base, initial, teams, roles }: {
  circle: string; circleName: string; path: string | null; base: string | null
  initial: Initial; teams: string[]; roles: { slug: string; name: string }[]
}) {
  const router = useRouter()
  const [kind, setKind] = useState<GuideKind>(initial.kind)
  const [title, setTitle] = useState(initial.title)
  const [body, setBody] = useState(initial.body || (path ? '' : template(initial.kind, initial.title || 'Title', circleName)))
  const [visibility, setVisibility] = useState<GuideVisibility>(initial.visibility)
  const [team, setTeam] = useState(initial.team)
  const [status, setStatus] = useState(initial.status || 'active')
  const [heldBy, setHeldBy] = useState(initial.heldBy)
  const [sopRoles, setSopRoles] = useState<string[]>(initial.roles)
  const [topic, setTopic] = useState('')
  const [view, setView] = useState<'write' | 'preview'>('write')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [reading, setReading] = useState<string | null>(null)
  const file = useRef<HTMLInputElement>(null)

  const untouched = (k: GuideKind) => !body.trim() || body === template(k, title || 'Title', circleName)
  const pickKind = (k: GuideKind) => {
    if (!path && untouched(kind)) setBody(template(k, title || 'Title', circleName))
    setKind(k)
  }
  const changeTitle = (t: string) => {
    // A new note's first heading follows the title while it's still the template's
    if (!path && untouched(kind)) setBody(template(kind, t || 'Title', circleName))
    setTitle(t)
  }

  async function bringIn(f: File) {
    setError(null)
    const name = f.name.toLowerCase()
    try {
      let text: string
      if (/\.(md|markdown|txt)$/.test(name)) {
        const { meta, body: b } = parseGuide(await f.text())
        text = b
        if (!title && meta.title) setTitle(meta.title)
      } else if (name.endsWith('.pdf')) {
        setReading('Reading the PDF…')
        const { extractPdfText } = await import('@/modules/m04-blueprint/lib/pdf-text')
        text = (await extractPdfText(f, (p, n) => setReading(`Reading page ${p} of ${n}…`))).replace(/^\[Page \d+\]\s*$/gm, '').replace(/\n{3,}/g, '\n\n').trim()
      } else {
        setError('Bring in a .md, .txt or .pdf file. From Google Docs: File › Download › Markdown (.md).')
        return
      }
      if (!title) {
        const h = text.match(/^\s*#\s+(.+)/m)?.[1]?.trim()
        setTitle(h || f.name.replace(/\.[a-z0-9]+$/i, '').replace(/[_-]+/g, ' '))
      }
      setBody(untouched(kind) ? text : `${body.replace(/\s*$/, '')}\n\n${text}`)
      setView('write')
    } catch (e) {
      setError(`Couldn’t read that file: ${(e as Error).message}`)
    } finally {
      setReading(null)
      if (file.current) file.current.value = ''
    }
  }

  async function save() {
    setBusy(true); setError(null)
    try {
      const res = await fetch('/api/circles/guides', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          circle, path, base, kind, title, body, visibility, topic,
          team, status, held_by: heldBy.split(',').map(s => s.trim()).filter(Boolean), roles: sopRoles,
        }),
      })
      const data = await res.json().catch(() => ({})) as { path?: string; error?: string }
      if (!res.ok || !data.path) { setError(data.error ?? 'It didn’t save. Try again.'); return }
      router.push(`/circles/guide?c=${encodeURIComponent(circle)}&path=${encodeURIComponent(data.path)}&saved=1`)
      router.refresh()
    } finally {
      setBusy(false)
    }
  }

  const kindInfo = GUIDE_KINDS.find(k => k.id === kind)!
  return (
    <div className="cv4-editor">
      <fieldset className="v4-field cv4-kinds">
        <span>What is it?</span>
        <div className="cv4-kinds__row">
          {GUIDE_KINDS.map(k => (
            <label key={k.id} className={`cv4-kind${kind === k.id ? ' on' : ''}`}>
              <input type="radio" name="kind" checked={kind === k.id} onChange={() => pickKind(k.id)} />
              <Icon name={k.id === 'role' ? 'badge' : k.id === 'sop' ? 'list' : 'book'} size={18} />
              <b>{k.label}</b>
            </label>
          ))}
        </div>
        <small className="v4-hint">{kindInfo.help}</small>
      </fieldset>

      <label className="v4-field">
        <span>Title</span>
        <input className="v4-input" value={title} onChange={e => changeTitle(e.target.value)} placeholder={kind === 'role' ? 'Kitchen lead' : kind === 'sop' ? 'Dinner check-in' : 'Food and sourcing'} maxLength={120} />
      </label>

      {kind === 'role' && (
        <div className="cv4-editor__grid">
          {teams.length > 0 && (
            <label className="v4-field">
              <span>Subcircle <small>optional</small></span>
              <select className="v4-input" value={team} onChange={e => setTeam(e.target.value)}>
                <option value="">The whole {circleName} circle</option>
                {teams.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </label>
          )}
          <label className="v4-field">
            <span>Held by <small>names, with commas</small></span>
            <input className="v4-input" value={heldBy} onChange={e => setHeldBy(e.target.value)} placeholder="Nobody yet" />
          </label>
          <div className="v4-field">
            <span>Status</span>
            <div className="v4-seg cv4-seg" role="radiogroup" aria-label="Status">
              {Object.entries(ROLE_STATUS).map(([id, label]) => <button key={id} type="button" role="radio" aria-checked={status === id} className={status === id ? 'on' : ''} onClick={() => setStatus(id)}>{label}</button>)}
            </div>
          </div>
        </div>
      )}

      {kind === 'sop' && (
        <div className="v4-field">
          <span>Done by</span>
          {roles.length ? (
            <ChipRow>
              {roles.map(r => {
                const on = sopRoles.includes(r.slug)
                return <Chip key={r.slug} on={on} onClick={() => setSopRoles(on ? sopRoles.filter(x => x !== r.slug) : [...sopRoles, r.slug])}>{r.name}</Chip>
              })}
            </ChipRow>
          ) : <small className="v4-hint">This circle has no role manuals yet. Write one first, and its SOPs will show on it.</small>}
        </div>
      )}

      {kind === 'guide' && !path && (
        <label className="v4-field">
          <span>Topic <small>optional, becomes a folder</small></span>
          <input className="v4-input" value={topic} onChange={e => setTopic(e.target.value)} placeholder="Recipes" maxLength={60} />
        </label>
      )}

      <div className="v4-field">
        <div className="cv4-editor__bar">
          <div className="v4-seg cv4-seg" role="tablist" aria-label="Text">
            <button type="button" role="tab" aria-selected={view === 'write'} className={view === 'write' ? 'on' : ''} onClick={() => setView('write')}><Icon name="pencil" size={14} />Write</button>
            <button type="button" role="tab" aria-selected={view === 'preview'} className={view === 'preview' ? 'on' : ''} onClick={() => setView('preview')}><Icon name="eye" size={14} />Preview</button>
          </div>
          <span className="cv4-editor__tools">
            <Button size="sm" variant="secondary" icon="upload" onClick={() => file.current?.click()} disabled={!!reading}>Bring in a file</Button>
            {!untouched(kind) && <Button size="sm" variant="secondary" icon="file" onClick={() => { if (confirm('Replace the text with the empty template?')) setBody(template(kind, title || 'Title', circleName)) }}>Template</Button>}
          </span>
          <input ref={file} type="file" accept=".md,.markdown,.txt,.pdf,text/markdown,text/plain,application/pdf" hidden onChange={e => { const f = e.target.files?.[0]; if (f) void bringIn(f) }} />
        </div>
        {reading && <small className="v4-hint">{reading}</small>}
        {view === 'write'
          ? <textarea className="v4-input cv4-editor__text" value={body} onChange={e => setBody(e.target.value)} rows={22} spellCheck aria-label="Text" />
          : <div className="v4-card cv4-guide cv4-editor__preview"><GuideText text={body.replace(/^\s*#\s+.+\r?\n/, '')} /></div>}
        <small className="v4-hint">Markdown: <code>## Heading</code>, <code>- item</code>, <code>- [ ] to do</code>, <code>1. step</code>, <code>**bold**</code>, <code>[[other note]]</code>.</small>
      </div>

      <div className="v4-field">
        <span>Who can read it</span>
        <div className="v4-seg cv4-seg" role="radiogroup" aria-label="Who can read it">
          {VISIBILITY.map(v => <button key={v.id} type="button" role="radio" aria-checked={visibility === v.id} title={v.help} className={visibility === v.id ? 'on' : ''} onClick={() => setVisibility(v.id)}>{v.id !== 'members' && <Icon name="lock" size={12} />}{v.label}</button>)}
        </div>
        <small className="v4-hint">{VISIBILITY.find(v => v.id === visibility)!.help}. Never put passwords or private details in a manual.</small>
      </div>

      {error && <p className="cv4-editor__error" role="alert"><Icon name="alert" size={14} /> {error}</p>}
      <div className="cv4-editor__actions">
        <Button icon="check" onClick={save} disabled={busy || !title.trim() || !body.trim()}>{busy ? 'Saving…' : 'Save'}</Button>
        <Button variant="secondary" href={path ? `/circles/guide?c=${encodeURIComponent(circle)}&path=${encodeURIComponent(path)}` : `/circles?c=${encodeURIComponent(circle)}&tab=guides`}>Cancel</Button>
      </div>
    </div>
  )
}
