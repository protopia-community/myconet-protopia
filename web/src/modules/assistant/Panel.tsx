'use client'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { Button, Icon, type IconName } from '@/core/components/v4'
import { COMMUNITY_NAME } from '@/core/lib/instance'
import { fmtDate } from '@/core/lib/format'
import { Dots, useGrow } from '@/modules/chat/bits'
import { Formatted } from './Formatted'
import type { Part, Step } from './lib/agent'
import { answerWaiting, deleteChat, fromOwnPage, goOn, makeRoom, newChat, openChat, say, set, show, stop, toOwnPage, undo, useAssistant, useSize, waiting, type Layout, type Msg } from './store'
import './assistant.css'

export type Place = Layout | 'page'

const TRY = ['What’s on today, and what is mine to do?', 'Who arrives this week, and is everything ready for them?', 'Move my late tasks to next week', 'Help me with what’s on this page']
const TRY_VISITOR = [`What is ${COMMUNITY_NAME} about?`, 'Where is the land, and what is it like?', 'How can I join or visit?', 'What does a typical day look like?']

const SHAPES: { place: Place; name: string; line: string }[] = [
  { place: 'float', name: 'Floating', line: 'Over the page, on the right' },
  { place: 'dock', name: 'Beside the page', line: 'The page makes room for it' },
  { place: 'full', name: 'Full screen', line: 'From edge to edge' },
  { place: 'page', name: 'Its own page', line: 'With an address to keep open' },
]
/** A little screen, with the part the assistant takes filled in */
function Shape({ place }: { place: Place }) {
  const [x, y, w, h] = { float: [11, 9, 8, 8], dock: [14, 4, 7, 16], full: [3, 4, 18, 16], page: [3, 9, 18, 11] }[place]
  return <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3" fill="none" stroke="currentColor" strokeWidth="1.8" /><rect x={x} y={y} width={w} height={h} rx={place === 'float' ? 2 : 1} fill="currentColor" /></svg>
}

/** The assistant's window: the same in all four shapes; assistant.css and `place` make the difference */
export default function Panel({ place }: { place: Place }) {
  const s = useAssistant()
  const size = useSize()
  const box = useRef<HTMLTextAreaElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const [past, setPast] = useState(false)
  const [menu, setMenu] = useState(false)
  useGrow(box, s.draft)
  // On a phone the keyboard would cover what there is to read
  useEffect(() => { if (!window.matchMedia('(max-width: 768px)').matches) box.current?.focus() }, [place, s.chat])

  const send = (words: string) => { say(words); if (scroller.current) scroller.current.scrollTop = 0 }
  const choose = (to: Place) => {
    setMenu(false)
    if (to === place) return
    if (to === 'page') toOwnPage()
    else if (place === 'page') fromOwnPage(to)
    else show({ layout: to })
  }
  const close = () => show({ open: false })
  const wide = place === 'full' || place === 'page'
  const open = waiting(s.messages)
  const last = s.messages?.at(-1)
  const title = s.list?.find(c => c.id === s.chat)?.title

  return (
    <div className={`asst asst--${place}${past ? ' asst--past' : ''}`}
      onKeyDown={e => { if (e.key === 'Escape' && !e.defaultPrevented && !menu) { if (past) setPast(false); else if (place === 'float' || place === 'full') close() } }}
      onClickCapture={e => { const a = (e.target as Element).closest('a'); if (a?.getAttribute('href')?.startsWith('/') && !e.metaKey && !e.ctrlKey) makeRoom() }}>
      {!s.basic && <History wide={wide} onDone={() => setPast(false)} />}
      <section className="asst-main" aria-label="Assistant">
        <header className="asst-head">
          {!s.basic && <IconButton icon="clock" label="Earlier conversations" className="asst-pastbtn" pressed={past} onClick={() => setPast(p => !p)} />}
          <h2>{title ? <span translate="no">{title}</span> : s.basic ? <>Ask {COMMUNITY_NAME}</> : 'Assistant'}</h2>
          {!!s.messages?.length && <IconButton icon="plus" label="New conversation" onClick={() => { newChat(); setPast(false) }} />}
          {size !== 'phone' && <ShapeMenu place={place} open={menu} setOpen={setMenu} onChoose={choose} roomy={size === 'roomy'} />}
          {place !== 'page' && <IconButton icon="x" label="Close" onClick={close} />}
        </header>

        <div className="asst-scroll" ref={scroller}>
          <div className={`asst-log${s.messages?.length ? '' : ' asst-log--new'}`} role="log" aria-label="Conversation">
            {s.messages === null && <p className="asst-quiet">Loading…</p>}
            {s.messages?.length === 0 && !s.trouble && <div className="asst-hello">
              <span className="asst-mark"><Icon name="spark" size={24} /></span>
              <h3>{s.basic ? 'What would you like to know?' : 'What shall we get done?'}</h3>
              <p>{s.basic ? <>Ask anything about {COMMUNITY_NAME}.</> : 'Ask, or say what you want done. It works through every step by itself, with what you may see and do here.'}</p>
              <div className="asst-try">{(s.basic ? TRY_VISITOR : TRY).map(t => <button key={t} type="button" onClick={() => send(t)}>{t}</button>)}</div>
            </div>}
            {s.messages?.map((m, i) => m.role === 'user'
              ? <div key={m.id} className="asst-said" translate="no">{m.body}</div>
              : <Answer key={m.id} m={m} live={s.busy && i === s.messages!.length - 1} />)}
            {s.busy && last?.role === 'user' && <div className="asst-busy" role="status"><Dots /><span>Thinking</span></div>}
            {!s.busy && !s.trouble && last?.role === 'user' && <div className="asst-trouble">No answer came. <button type="button" onClick={() => { set({ trouble: { text: '', then: 'again' } }); void goOn() }}>Ask again</button></div>}
            {open.length > 0 && <Waiting key={open.map(w => w.call).join()} items={open} busy={s.busy} />}
            {s.trouble?.text && <div className="asst-trouble" role="alert">{s.trouble.text}{' '}
              {s.trouble.then === 'login' ? <Link href="/auth/login">Sign in or create an account</Link>
                : s.trouble.then && <button type="button" onClick={() => void goOn()}>{s.trouble.then === 'on' ? 'Go on' : 'Try again'}</button>}</div>}
          </div>
        </div>

        <div className="asst-foot">
          <form onSubmit={e => { e.preventDefault(); send(s.draft) }}>
            <textarea ref={box} rows={1} value={s.draft} maxLength={12000} enterKeyHint="send" disabled={s.trouble?.then === 'login'}
              placeholder={s.basic ? 'Ask a question' : 'Ask, or say what to do'} aria-label={s.basic ? 'Ask a question' : 'Ask, or say what to do'}
              onChange={e => set({ draft: e.target.value })}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); if (!s.busy) send(s.draft) } }} />
            {s.busy ? <button type="button" className="asst-send" onClick={stop} aria-label="Stop" title="Stop"><i className="asst-stop" /></button>
              : <button type="submit" className="asst-send" disabled={!s.draft.trim() || s.messages === null} aria-label="Send"><Icon name="right" size={20} /></button>}
          </form>
          {s.basic ? <p className="asst-rule">{s.left === null ? 'It can be wrong.' : s.left === 1 ? '1 question left without an account.' : `${s.left} questions left without an account.`}</p>
            : <div className="asst-rule">
              <label className="asst-free"><Icon name={s.free ? 'unlock' : 'shield'} size={16} />
                <select value={s.free ? 'free' : 'ask'} onChange={e => show({ free: e.target.value === 'free' })} aria-label="When it asks you first">
                  <option value="ask">Asks before big changes</option>
                  <option value="free">Asks only before something leaves the community</option>
                </select><Icon name="down" size={16} /></label>
              <span>It can be wrong</span>
            </div>}
        </div>
      </section>
    </div>
  )
}

function IconButton({ icon, label, onClick, pressed, className = '' }: { icon: IconName; label: string; onClick: () => void; pressed?: boolean; className?: string }) {
  return <button type="button" className={`asst-ic ${className}`} onClick={onClick} aria-label={label} title={label} aria-expanded={pressed}><Icon name={icon} size={20} /></button>
}

/** Closes something small that is open, on a press elsewhere or Escape */
function useAway(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null)
  const shut = useRef(close)
  useEffect(() => { shut.current = close })
  useEffect(() => {
    if (!open) return
    const out = (e: Event) => { if (!ref.current?.contains(e.target as Node)) shut.current() }
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') shut.current() }
    document.addEventListener('pointerdown', out)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('pointerdown', out); document.removeEventListener('keydown', esc) }
  }, [open])
  return ref
}

function ShapeMenu({ place, open, setOpen, onChoose, roomy }: { place: Place; open: boolean; setOpen: (o: boolean) => void; onChoose: (p: Place) => void; roomy: boolean }) {
  const ref = useAway(open, () => setOpen(false))
  return (
    <div className="asst-shapes" ref={ref}>
      <button type="button" className="asst-ic" aria-label="How it is shown" title="How it is shown" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}><Shape place={place} /></button>
      {open && <div className="asst-pop" role="menu">{SHAPES.filter(x => roomy || x.place !== 'dock').map(x => (
        <button key={x.place} type="button" role="menuitemradio" aria-checked={x.place === place} onClick={() => onChoose(x.place)}>
          <Shape place={x.place} /><span><b>{x.name}</b><small>{x.line}</small></span>{x.place === place && <Icon name="check" size={16} />}
        </button>))}</div>}
    </div>
  )
}

/** Earlier conversations: a column where there is room, else over the conversation */
function History({ wide, onDone }: { wide: boolean; onDone: () => void }) {
  const s = useAssistant()
  const [sure, setSure] = useState<string | null>(null)
  return (
    <nav className={`asst-history${wide ? ' asst-history--wide' : ''}`} aria-label="Earlier conversations">
      <Button variant="secondary" size="sm" icon="plus" onClick={() => { newChat(); onDone() }}>New conversation</Button>
      {s.list?.length === 0 && <p className="asst-quiet">Nothing here yet.</p>}
      <ul>{s.list?.map(c => <li key={c.id} className={c.id === s.chat ? 'on' : undefined}>
        {sure === c.id
          ? <><span>Delete it?</span><Button size="sm" variant="danger" onClick={() => { setSure(null); void deleteChat(c.id) }}>Delete</Button><Button size="sm" variant="secondary" onClick={() => setSure(null)}>Keep</Button></>
          : <><button type="button" aria-current={c.id === s.chat || undefined} onClick={() => { void openChat(c.id); onDone() }}><span translate="no">{c.title}</span><small>{fmtDate(c.at, 'day', { yearIfOther: true })}</small></button>
            <button type="button" className="asst-ic" onClick={() => setSure(c.id)} aria-label={`Delete “${c.title}”`}><Icon name="trash" size={16} /></button></>}
      </li>)}</ul>
      <p className="asst-quiet">Only you can open these.</p>
    </nav>
  )
}

/** An answer: what it did, in order, between what it says */
function Answer({ m, live }: { m: Msg; live: boolean }) {
  const parts: Part[] = m.parts?.length ? m.parts : m.body ? [{ t: 'text', text: m.body }] : []
  const out: ReactNode[] = []
  for (let i = 0; i < parts.length;) {
    const p = parts[i]
    if (p.t === 'text') { out.push(<div key={i} className="asst-text" translate="no"><Formatted text={p.text} /></div>); i++; continue }
    const from = i
    while (i < parts.length && parts[i].t !== 'text') i++
    out.push(<Work key={from} parts={parts.slice(from, i) as Exclude<Part, { t: 'text' }>[]} live={live && i === parts.length} />)
  }
  return <div className="asst-answer">{out}{live && parts.at(-1)?.t === 'text' && <div className="asst-busy"><Dots /></div>}</div>
}

const MARK: Record<Step['status'], IconName> = { doing: 'loader', done: 'check', pending: 'clock', failed: 'alert', cancelled: 'x', undone: 'undo' }
/** What it looked up is folded away once it's done; what it changed stays in sight, with its Undo */
function Work({ parts, live }: { parts: Exclude<Part, { t: 'text' }>[]; live: boolean }) {
  const [all, setAll] = useState(false)
  const done = parts.filter((p): p is Step => p.t === 'step' && p.kind !== 'look')
  const looked = parts.filter(p => p.t === 'note' || p.kind === 'look')
  const now = live ? looked.at(-1) : undefined
  const looks = looked.filter(p => p.t === 'step').length
  return (
    <div className="asst-work">
      {looked.length > 0 && <details>
        <summary><Icon name="right" size={16} />{looks === 1 ? 'Looked up one thing' : looks ? `Looked up ${looks} things` : 'How it went about it'}</summary>
        {looked.map((p, i) => p.t === 'note' ? <p key={i} translate="no">{p.text}</p> : <p key={p.id}><Icon name={p.status === 'failed' ? 'alert' : 'search'} size={16} />{p.label}</p>)}
      </details>}
      {(all ? done : done.slice(0, 8)).map(p => <DoneStep key={p.id} p={p} />)}
      {!all && done.length > 8 && <button type="button" className="asst-more" onClick={() => setAll(true)}>{done.length - 8} more</button>}
      {live && <div className="asst-busy" role="status"><Dots />{now?.t === 'note' ? <span translate="no">{now.text.slice(-240)}</span> : now ? <span>{now.label}</span> : <span>Working</span>}</div>}
    </div>
  )
}
function DoneStep({ p }: { p: Step }) {
  const [busy, setBusy] = useState(false)
  return (
    <div className={`asst-step asst-step--${p.status}`}>
      <Icon name={p.kind === 'open' ? 'external' : MARK[p.status]} size={16} />
      <div><span translate="no">{p.label}</span>
        {p.status !== 'done' && p.status !== 'doing' && <b>{{ pending: 'Waits for you', failed: 'Didn’t work', cancelled: 'Not done', undone: 'Taken back' }[p.status]}</b>}
        {p.after && <small translate="no">{p.after}</small>}</div>
      {p.undo && p.call && p.status === 'done' && <button type="button" disabled={busy} onClick={async () => { setBusy(true); await undo(p); setBusy(false) }}>Undo</button>}
      {p.href && <Link href={p.href} prefetch={false}>Open</Link>}
    </div>
  )
}

/** What waits for a yes, all in one card: one press for everything, or take the tick off what shouldn't happen */
function Waiting({ items, busy }: { items: Step[]; busy: boolean }) {
  const [off, setOff] = useState<string[]>([])
  const ids = items.map(s => s.call!)
  const yes = ids.filter(id => !off.includes(id))
  return (
    <div className="asst-wait" role="group" aria-label="Waits for your yes">
      <b>{items.length === 1 ? 'Shall I do this?' : 'Shall I do these?'}</b>
      <ul>{items.map(s => <li key={s.call}>{items.length === 1 ? <span translate="no">{s.label}</span>
        : <label><input type="checkbox" checked={!off.includes(s.call!)} onChange={e => setOff(o => (e.target.checked ? o.filter(x => x !== s.call) : [...o, s.call!]))} /><span translate="no">{s.label}</span></label>}
        {s.after && <small translate="no">{s.after}</small>}</li>)}</ul>
      <div>
        <Button size="sm" disabled={busy || !yes.length} onClick={() => answerWaiting(yes, off)}>{items.length === 1 ? 'Yes, do it' : off.length ? `Yes to ${yes.length}, no to the rest` : `Yes to all ${items.length}`}</Button>
        <Button size="sm" variant="secondary" disabled={busy} onClick={() => answerWaiting([], ids)}>{items.length === 1 ? 'No' : 'No to all'}</Button>
      </div>
    </div>
  )
}
