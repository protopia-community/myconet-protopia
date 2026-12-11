'use client'

import { useCallback, useEffect, useState } from 'react'
import { fmtDate } from '@/core/lib/format'
import {
  DEFAULT_HOURS, TRIGGER_LABEL, fillTemplate, fmtDelay, fmtLeft, keywordList, linksIn, normaliseRule, replyText, ruleProblem, triggerFits,
  type AutoRule, type Trigger, type Window,
} from './rules'
import type { RuleRun } from './store'
import { useTemplates } from './templates-client'

/**
 * The right-hand column of Admin › WhatsApp: the chosen conversation's 24-hour window, the automatic-reply rules (list,
 * editor, Test, log) and WhatsApp's own rules for sending, in plain words.
 */
export default function RulesPanel({ name, window: w }: { name: string | null; window: Window | null }) {
  return (
    <aside className="wa-panel" aria-label="Rules">
      {name && w && (
        <Section title="This conversation" open>
          {w.open ? (
            <p style={p}><b style={{ color: '#15803d' }}>Open · {fmtLeft(w.msLeft)} left.</b> {name} wrote in the last 24 hours, so you can reply freely
              (text, links, photos) until {fmtDate(new Date(w.closesAt!), 'dayTime')}. Each new message from them restarts the 24 hours.</p>
          ) : (
            <p style={p}><b style={{ color: '#b45309' }}>Closed.</b> {name} hasn&rsquo;t written in the last 24 hours, so only an approved template can be sent.
              When they reply, the window opens again.</p>
          )}
        </Section>
      )}
      <AutoReplies />
      <WhatsAppRules />
    </aside>
  )
}

const p = { margin: '0 0 8px', fontSize: 13, lineHeight: 1.55, color: 'var(--ink-2, var(--ink))' } as const
const field = { width: '100%', padding: '7px 9px', borderRadius: 8, border: '1px solid var(--rule)', background: 'var(--bg, var(--surface))', color: 'var(--ink)', fontSize: 13 } as const
const label = { display: 'block', fontSize: 11.5, fontWeight: 600, color: 'var(--ink-3)', margin: '8px 0 3px', textTransform: 'uppercase', letterSpacing: 0.3 } as const
const linkBtn = { border: 0, background: 'none', padding: 0, color: 'var(--ink-3)', fontSize: 12, textDecoration: 'underline', cursor: 'pointer' } as const
const pill = (on: boolean) => ({ padding: '5px 12px', borderRadius: 999, border: on ? '1px solid #16a34a' : '1px solid var(--rule)', background: on ? '#16a34a' : 'var(--surface)', color: on ? '#fff' : 'var(--ink)', fontSize: 12.5, fontWeight: 600, cursor: 'pointer' }) as const

function Section({ title, open, children }: { title: string; open?: boolean; children: React.ReactNode }) {
  return (
    <details open={open} style={{ borderBottom: '1px solid var(--rule)', padding: '10px 14px' }}>
      <summary style={{ cursor: 'pointer', fontSize: 13.5, fontWeight: 700, color: 'var(--ink)', listStyle: 'revert' }}>{title}</summary>
      <div style={{ marginTop: 8 }}>{children}</div>
    </details>
  )
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function AutoReplies() {
  const [rules, setRules] = useState<AutoRule[]>([])
  const [runs, setRuns] = useState<RuleRun[]>([])
  const [error, setError] = useState('')
  const [loaded, setLoaded] = useState(false)
  const [editing, setEditing] = useState<AutoRule | null>(null)

  // Read again after every change (`version` moves on)
  const [version, setVersion] = useState(0)
  const load = useCallback(() => setVersion(v => v + 1), [])
  useEffect(() => {
    let live = true
    fetch('/api/admin/whatsapp/rules', { cache: 'no-store' })
      .then(async res => ({ ok: res.ok, body: await res.json().catch(() => ({})) }))
      .catch(() => ({ ok: false, body: {} as { error?: string } }))
      .then(({ ok, body }) => {
        if (!live) return
        setLoaded(true)
        if (!ok) { setError(body.error ?? 'Could not read the rules.'); return }
        setError(''); setRules(body.rules ?? []); setRuns(body.runs ?? [])
      })
    return () => { live = false }
  }, [version])

  const save = async (rule: AutoRule): Promise<string> => {
    const res = await fetch(rule.id ? `/api/admin/whatsapp/rules/${rule.id}` : '/api/admin/whatsapp/rules', {
      method: rule.id ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(rule),
    }).catch(() => null)
    const body = res ? await res.json().catch(() => ({})) : {}
    if (!res?.ok) return body.error ?? 'Could not save the rule.'
    load()
    return ''
  }
  const toggle = async (rule: AutoRule) => {
    if (!rule.enabled) {
      const problem = ruleProblem(rule)
      if (problem) { alert(`This rule can't be turned on yet: ${problem}.`); return }
      if (!confirm(`Turn on “${rule.name}”? From now on it sends real WhatsApp messages automatically.`)) return
    }
    const err = await save({ ...rule, enabled: !rule.enabled })
    if (err) setError(err)
  }
  const remove = async (rule: AutoRule) => {
    if (!confirm(`Delete “${rule.name}”?`)) return
    const res = await fetch(`/api/admin/whatsapp/rules/${rule.id}`, { method: 'DELETE' }).catch(() => null)
    if (!res?.ok) setError('Could not delete the rule.')
    setEditing(null); load()
  }

  return (
    <Section title="Automatic replies" open>
      <p style={p}>Replies the number sends by itself when a message arrives. Rules are checked top to bottom; each starts <b>off</b>.</p>
      {error && <p style={{ ...p, color: 'var(--rv-bad, #b91c1c)' }}>{error}</p>}
      {!loaded && <p style={p}>Loading…</p>}
      {rules.map(r => (
        <div key={r.id} style={{ border: '1px solid var(--rule)', borderRadius: 10, padding: '8px 10px', marginBottom: 6, background: 'var(--surface)' }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <b style={{ fontSize: 13.5, flex: 1 }}>{r.name}</b>
            <button onClick={() => toggle(r)} style={pill(r.enabled)} aria-pressed={r.enabled}>{r.enabled ? 'On' : 'Off'}</button>
          </div>
          <div style={{ fontSize: 12, color: 'var(--ink-3)', margin: '3px 0' }}>
            {TRIGGER_LABEL[r.trigger]}{r.trigger === 'keywords' ? `: ${r.keywords.join(', ')}` : ''} · {fmtDelay(r.delay_seconds)}
            {r.cooldown_hours ? ` · once per ${r.cooldown_hours}h per number` : ''}
          </div>
          <div style={{ fontSize: 12.5, whiteSpace: 'pre-wrap', overflow: 'hidden', maxHeight: 54 }}>{replyText(r)}</div>
          <button onClick={() => setEditing(r)} style={linkBtn}>Edit / test</button>
        </div>
      ))}
      {editing ? (
        <RuleEditor key={editing.id || 'new'} rule={editing} onSave={save} onClose={() => setEditing(null)} onDelete={editing.id ? () => remove(editing) : undefined} />
      ) : (
        <button onClick={() => setEditing(normaliseRule({ position: rules.length, response_text: '' }))} style={{ ...pill(false), marginTop: 4 }}>+ New rule</button>
      )}
      {runs.length > 0 && (
        <details style={{ marginTop: 10 }}>
          <summary style={{ cursor: 'pointer', fontSize: 12.5, color: 'var(--ink-3)' }}>Recent automatic replies ({runs.length})</summary>
          {runs.map(r => (
            <div key={r.id} style={{ fontSize: 12, padding: '5px 0', borderBottom: '1px solid var(--rule)' }}>
              <b>{r.rule_name}</b> → +{r.contact_phone} · {r.status}{r.status === 'pending' ? ` (due ${fmtDate(r.due_at, 'time')})` : ''} · {fmtDate(r.sent_at ?? r.created_at, 'dayTime')}
              {r.error && <div style={{ color: 'var(--ink-3)' }}>{r.error}</div>}
            </div>
          ))}
        </details>
      )}
    </Section>
  )
}

function RuleEditor({ rule, onSave, onClose, onDelete }: { rule: AutoRule; onSave: (r: AutoRule) => Promise<string>; onClose: () => void; onDelete?: () => void }) {
  const [r, setR] = useState<AutoRule>(rule)
  const [keywords, setKeywords] = useState(rule.keywords.join(', '))
  const [delay, setDelay] = useState({ n: rule.delay_seconds % 60 === 0 && rule.delay_seconds ? rule.delay_seconds / 60 : rule.delay_seconds, unit: rule.delay_seconds % 60 === 0 && rule.delay_seconds ? 60 : 1 })
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [sample, setSample] = useState({ text: 'Hi! How much is a stay?', first: true, at: '' })
  const t = useTemplates()
  const set = <K extends keyof AutoRule>(k: K, v: AutoRule[K]) => setR(x => ({ ...x, [k]: v }))
  useEffect(() => { if (r.response_kind === 'template') t.ask() }, [r.response_kind, t])

  const current: AutoRule = { ...r, keywords: keywordList(keywords), delay_seconds: Math.max(0, Math.round(delay.n * delay.unit)) }
  const template = t.templates.find(x => x.name === r.template_name && x.language === r.template_language)
  const links = r.response_kind === 'text' ? linksIn(r.response_text) : []

  const test = (() => {
    const at = sample.at ? new Date(sample.at) : new Date()
    const fit = triggerFits(current, { body: sample.text, at, isFirst: sample.first })
    const problem = ruleProblem(current)
    if (!fit.fits) return { ok: false, text: `Would not reply: ${fit.why}.` }
    if (problem) return { ok: false, text: `Would reply (${fit.why}), but ${problem}.` }
    const reply = current.response_kind === 'text' ? current.response_text : template ? fillTemplate(template.body, current.template_params) : replyText(current)
    return { ok: true, text: `Would reply (${fit.why}) after ${fmtDelay(current.delay_seconds)}:\n\n${reply}` }
  })()

  const submit = async () => {
    setBusy(true); setErr('')
    const e = await onSave(current)
    setBusy(false)
    if (e) setErr(e); else onClose()
  }

  return (
    <div style={{ border: '1px solid #16a34a80', borderRadius: 10, padding: 10, marginTop: 6, background: 'var(--surface)' }}>
      <label style={label}>Name</label>
      <input value={r.name} onChange={e => set('name', e.target.value)} style={field} />

      <label style={label}>When</label>
      <select value={r.trigger} onChange={e => set('trigger', e.target.value as Trigger)} style={field}>
        {(Object.keys(TRIGGER_LABEL) as Trigger[]).map(k => <option key={k} value={k}>{TRIGGER_LABEL[k]}</option>)}
      </select>
      {r.trigger === 'keywords' && (
        <input value={keywords} onChange={e => setKeywords(e.target.value)} placeholder="price, stay, volunteer" style={{ ...field, marginTop: 6 }} aria-label="Keywords, separated by commas" />
      )}
      {r.trigger === 'outside_hours' && (
        <div style={{ marginTop: 6, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
            {DAYS.map((d, i) => {
              const on = r.hours.days.includes(i + 1)
              return <button key={d} onClick={() => set('hours', { ...r.hours, days: on ? r.hours.days.filter(x => x !== i + 1) : [...r.hours.days, i + 1].sort() })} style={{ ...pill(on), padding: '3px 8px', fontSize: 11.5 }}>{d}</button>
            })}
          </div>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 12.5 }}>
            Open <input type="time" value={r.hours.open} onChange={e => set('hours', { ...r.hours, open: e.target.value })} style={{ ...field, width: 'auto' }} />
            to <input type="time" value={r.hours.close} onChange={e => set('hours', { ...r.hours, close: e.target.value })} style={{ ...field, width: 'auto' }} />
          </div>
          <input value={r.hours.tz} onChange={e => set('hours', { ...r.hours, tz: e.target.value })} placeholder={DEFAULT_HOURS.tz} style={field} aria-label="Time zone" />
        </div>
      )}

      <label style={label}>Reply with</label>
      <div style={{ display: 'flex', gap: 6 }}>
        <button onClick={() => set('response_kind', 'text')} style={pill(r.response_kind === 'text')}>A message</button>
        <button onClick={() => set('response_kind', 'template')} style={pill(r.response_kind === 'template')}>A template</button>
      </div>
      {r.response_kind === 'text' ? (
        <>
          <textarea value={r.response_text} onChange={e => set('response_text', e.target.value)} rows={4} maxLength={4096} style={{ ...field, marginTop: 6, resize: 'vertical' }}
            placeholder={'Hi! Thanks for writing to Protopia 🌱 We reply within a day. To plan a stay: https://…'} />
          {links.length > 0 && <div style={{ fontSize: 11.5, color: 'var(--ink-3)' }}>Links: {links.join(' · ')} (WhatsApp shows a preview of the first)</div>}
        </>
      ) : (
        <div style={{ marginTop: 6, display: 'flex', flexDirection: 'column', gap: 6 }}>
          {t.error ? <span style={{ fontSize: 12, color: t.error.startsWith('Template list not available') ? 'var(--ink-3)' : 'var(--rv-bad, #b91c1c)' }}>{t.error}</span> : (
            <select value={r.template_name ? `${r.template_name}|${r.template_language}` : ''} style={field}
              onChange={e => { const [n, l] = e.target.value.split('|'); setR(x => ({ ...x, template_name: n || null, template_language: l || null, template_params: [] })) }}>
              <option value="">{t.loading ? 'Loading templates…' : 'Choose an approved template…'}</option>
              {t.templates.map(x => <option key={`${x.name}|${x.language}`} value={`${x.name}|${x.language}`}>{x.name} · {x.language}</option>)}
            </select>
          )}
          {template && Array.from({ length: template.params }, (_, i) => (
            <input key={i} value={r.template_params[i] ?? ''} placeholder={`Value for {{${i + 1}}}`} style={field}
              onChange={e => set('template_params', Object.assign([...r.template_params], { [i]: e.target.value }))} />
          ))}
        </div>
      )}

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 120 }}>
          <label style={label}>Wait before sending</label>
          <div style={{ display: 'flex', gap: 4 }}>
            <input type="number" min={0} value={delay.n} onChange={e => setDelay(d => ({ ...d, n: Number(e.target.value) }))} style={{ ...field, width: 70 }} />
            <select value={delay.unit} onChange={e => setDelay(d => ({ ...d, unit: Number(e.target.value) }))} style={{ ...field, width: 'auto' }}>
              <option value={1}>seconds</option><option value={60}>minutes</option><option value={3600}>hours</option>
            </select>
          </div>
        </div>
        <div style={{ flex: 1, minWidth: 120 }}>
          <label style={label}>Then not again for</label>
          <div style={{ display: 'flex', gap: 4, alignItems: 'center', fontSize: 12.5 }}>
            <input type="number" min={0} value={r.cooldown_hours} onChange={e => set('cooldown_hours', Number(e.target.value))} style={{ ...field, width: 70 }} /> hours
          </div>
        </div>
      </div>
      <label style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 12.5, marginTop: 8 }}>
        <input type="checkbox" checked={r.stop_after} onChange={e => set('stop_after', e.target.checked)} /> When this rule replies, rules below it don&rsquo;t
      </label>

      <div style={{ marginTop: 10, padding: 8, borderRadius: 8, background: 'var(--rule)' }}>
        <b style={{ fontSize: 12.5 }}>Test (sends nothing)</b>
        <input value={sample.text} onChange={e => setSample(s => ({ ...s, text: e.target.value }))} style={{ ...field, marginTop: 4 }} aria-label="Sample message" />
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 12, marginTop: 4, flexWrap: 'wrap' }}>
          <label><input type="checkbox" checked={sample.first} onChange={e => setSample(s => ({ ...s, first: e.target.checked }))} /> their first message</label>
          <input type="datetime-local" value={sample.at} onChange={e => setSample(s => ({ ...s, at: e.target.value }))} style={{ ...field, width: 'auto', padding: '3px 6px', fontSize: 12 }} aria-label="Sent at (blank = now)" />
        </div>
        <div style={{ fontSize: 12.5, whiteSpace: 'pre-wrap', marginTop: 6, color: test.ok ? 'var(--ink)' : 'var(--ink-3)' }}>{test.text}</div>
      </div>

      {err && <p style={{ ...p, color: 'var(--rv-bad, #b91c1c)', marginTop: 8 }}>{err}</p>}
      <div style={{ display: 'flex', gap: 8, marginTop: 10, alignItems: 'center' }}>
        <button onClick={submit} disabled={busy} style={pill(true)}>{busy ? 'Saving…' : r.id ? 'Save' : 'Save (off)'}</button>
        <button onClick={onClose} style={linkBtn}>Cancel</button>
        {onDelete && <button onClick={onDelete} style={{ ...linkBtn, marginLeft: 'auto', color: 'var(--rv-bad, #b91c1c)' }}>Delete</button>}
      </div>
    </div>
  )
}

/** WhatsApp's rules for sending, in plain words (Meta's pricing page and Business Messaging Policy, checked 11 Dec 2026) */
function WhatsAppRules() {
  const li = { margin: '0 0 6px', fontSize: 12.5, lineHeight: 1.5 } as const
  return (
    <Section title="WhatsApp’s rules">
      <ul style={{ margin: 0, paddingLeft: 18 }}>
        <li style={li}><b>The 24-hour window.</b> When someone messages the number, you can reply freely (any text, links, photos, voice notes) for 24 hours. Each new message from them restarts the 24 hours.</li>
        <li style={li}><b>After 24 hours</b> you can only send a <b>template</b>: a message Meta approved in advance. Templates are marketing, utility (bookings, reminders, receipts) or authentication (codes).</li>
        <li style={li}><b>Templates cost money</b> per delivered message; the price depends on the type and the person&rsquo;s country. Marketing costs most.</li>
        <li style={li}><b>Free replies</b>: since 1 Oct 2026 the first 1,000 replies inside the window each month (per number) are free, then they&rsquo;re charged. Utility templates inside the window are charged too now.</li>
        <li style={li}><b>Ads:</b> someone who messages from a Click-to-WhatsApp ad opens a free window of up to 7 days once you reply within 24 hours. The page can&rsquo;t tell yet which chats came from an ad.</li>
        <li style={li}><b>Only message people who asked for it</b> (opt-in): someone who wrote first, or who agreed to hear from Protopia on WhatsApp.</li>
        <li style={li}><b>Automatic replies are allowed</b> for set tasks (welcome, FAQs, bookings, opening hours), but people must have a clear way to reach a person (a human reply, email or phone). Meta&rsquo;s terms don&rsquo;t allow general-purpose AI chatbots on the business API.</li>
        <li style={li}><b>Sending speed:</b> don&rsquo;t send one person many messages in a row; WhatsApp limits bursts to the same person and how many new people a number can start chats with per day.</li>
        <li style={li}><b>Media</b> (voice notes, photos) stays on WhatsApp&rsquo;s servers about 30 days.</li>
        <li style={li}><b>Transcripts</b> of voice notes aren&rsquo;t sent by WhatsApp; they&rsquo;d need our own transcription.</li>
      </ul>
    </Section>
  )
}
