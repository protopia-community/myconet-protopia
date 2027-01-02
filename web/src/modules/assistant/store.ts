'use client'
import { useSyncExternalStore } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import { createClient } from '@/core/lib/supabase/client'
import { getAgentContext, type AgentContext } from '@/core/lib/agent-context'
import type { Part, Step, TurnEvent } from './lib/agent'

/**
 * The assistant's one conversation in this browser tab, outside React: it goes on working while the window changes shape,
 * is closed, or another page opens. The window (Panel.tsx) only draws what stands here.
 */
export type Layout = 'float' | 'dock' | 'full'
export interface Msg { id: number; role: 'user' | 'assistant'; body: string; parts?: Part[] }
export interface Past { id: string; title: string; at: string }
export interface Trouble { text: string; /** What the button under it does */ then?: 'again' | 'on' | 'login' }
export interface State {
  layout: Layout; open: boolean; width: number
  /** Only what leaves the community waits for a yes */
  free: boolean
  /** '' = a new conversation; `messages` is null while one is being read */
  chat: string; messages: Msg[] | null
  busy: boolean; trouble: Trouble | null; draft: string
  /** Something came while the window was closed */
  news: boolean
  list: Past[] | null
  /** Answers questions only: visitors, and people who haven't joined. `left`: a visitor's questions */
  basic: boolean; left: number | null
}

const first: State = { layout: 'float', open: false, width: 400, free: false, chat: '', messages: [], busy: false, trouble: null, draft: '', news: false, list: null, basic: false, left: null }
let state = first
const hearing = new Set<() => void>()
export function set(next: Partial<State>) { state = { ...state, ...next }; hearing.forEach(f => f()) }
const hear = (f: () => void) => { hearing.add(f); return () => { hearing.delete(f) } }
export const useAssistant = () => useSyncExternalStore(hear, () => state, () => first)

/* ─── How it is shown, remembered by the browser ─── */

const LOOK = 'assistant', TALK = 'assistant-visitor'
const phone = '(max-width: 768px)', roomy = '(min-width: 960px)'
const onSize = (f: () => void) => {
  const all = [window.matchMedia(phone), window.matchMedia(roomy)]
  all.forEach(m => m.addEventListener('change', f))
  return () => all.forEach(m => m.removeEventListener('change', f))
}
const sizeNow = () => (window.matchMedia(phone).matches ? 'phone' : window.matchMedia(roomy).matches ? 'roomy' : 'small')
export const useSize = () => useSyncExternalStore(onSize, sizeNow, () => 'roomy')
/** A phone gives it the whole screen; beside the page it needs a computer's width */
export const shapeOf = (layout: Layout, size: string): Layout => (size === 'phone' ? 'full' : layout === 'dock' && size !== 'roomy' ? 'float' : layout)

function keep() {
  try { localStorage.setItem(LOOK, JSON.stringify({ layout: state.layout, open: state.open && state.layout === 'dock', width: state.width, free: state.free })) } catch { /* no storage */ }
}
/** Once, when the portal opens: as it was left. Only the window beside the page opens by itself */
export function restore(signedIn: boolean) {
  const was: Partial<State> = { basic: !signedIn }
  try {
    const s = JSON.parse(localStorage.getItem(LOOK) ?? 'null') as Partial<State> | null
    if (s && ['float', 'dock', 'full'].includes(String(s.layout))) Object.assign(was, { layout: s.layout, free: s.free === true, width: clampWidth(Number(s.width) || first.width), open: state.open || (s.open === true && sizeNow() === 'roomy') })
    const t = signedIn ? null : JSON.parse(sessionStorage.getItem(TALK) ?? 'null') as Msg[] | null
    if (Array.isArray(t) && !state.messages?.length) was.messages = t
  } catch { /* no storage */ }
  set(was)
}
export const clampWidth = (w: number) => Math.round(Math.min(Math.max(w, 340), 720, window.innerWidth * .5))
export function show(next: Partial<Pick<State, 'layout' | 'open' | 'width' | 'free'>>) { set({ ...next, ...(next.open ? { news: false } : {}) }); keep() }

/* ─── What the shell lends it ─── */

interface Shell { push(href: string): void; refresh(): void }
let shell: Shell = { push: href => window.location.assign(href), refresh: () => {} }
export const lend = (s: Shell) => { shell = s }
export const OWN_PAGE = '/assistant'
const onOwnPage = () => window.location.pathname === OWN_PAGE
/** The page that was open before its own page, to go back to */
let before = '/dashboard'
export function toOwnPage() {
  if (!onOwnPage()) before = window.location.pathname + window.location.search
  show({ open: false })
  shell.push(state.chat ? `${OWN_PAGE}?chat=${state.chat}` : OWN_PAGE)
}
/** From its own page to a window over (or beside) the page before it */
export function fromOwnPage(layout: Layout) { show({ layout, open: true }); shell.push(before) }
/** A page opens from the conversation: make room for it */
export function makeRoom() {
  if (sizeNow() === 'phone') show({ open: false })
  else if (onOwnPage()) show({ open: true, layout: state.layout === 'full' ? 'float' : state.layout })
  else if (state.layout === 'full') show({ layout: 'float' })
}

/* ─── Conversations ─── */

const db = () => createClient() as unknown as SupabaseClient
export async function readList() {
  const { data } = await db().rpc('chat_ai_list')
  if (data) set({ list: data as Past[] })
}
function address() { if (onOwnPage()) window.history.replaceState(window.history.state, '', state.chat ? `${OWN_PAGE}?chat=${state.chat}` : OWN_PAGE) }

export function newChat() {
  asking?.abort()
  asking = null
  set({ chat: '', messages: [], busy: false, trouble: null })
  if (state.basic) try { sessionStorage.removeItem(TALK) } catch { /* no storage */ }
  address()
}
export async function openChat(id: string) {
  if (id === state.chat && state.messages) return
  asking?.abort()
  asking = null
  set({ chat: id, messages: null, busy: false, trouble: null })
  address()
  await read(id)
}
async function read(id: string) {
  const { data, error } = await db().rpc('chat_ai_open', { p_chat: id })
  if (state.chat !== id) return
  if (error || !data) set({ messages: state.messages ?? [], trouble: { text: error?.message ?? 'That conversation is gone.' } })
  else set({ messages: data as Msg[] })
}
export async function deleteChat(id: string) {
  const { error } = await db().rpc('chat_ai_delete', { p_chat: id })
  if (error) { set({ trouble: { text: error.message } }); return }
  set({ list: (state.list ?? []).filter(c => c.id !== id) })
  if (id === state.chat) newChat()
}

/* ─── Talking ─── */

export const steps = (messages: Msg[] | null) => (messages ?? []).flatMap(m => m.parts ?? []).filter((p): p is Step => p.t === 'step')
export const waiting = (messages: Msg[] | null) => steps(messages).filter(s => s.status === 'pending' && s.call)
/** Just a yes, when something waits for one */
export const isYes = (s: string) => /^(yes|yep|yeah|yes please|ok|okay|sure|do it|go ahead|go for it|s[ií]|s[ií],? por favor|dale|claro|vale|hazlo|ja|oui|sim|da|tak)[\s.!]*$/i.test(s.trim())

let asking: AbortController | null = null
let seq = 0
const UNREACHED = 'The assistant can\u2019t be reached.'

/** The answer that is being written: the last message when it is one, else a new one */
function answer(change: (m: Msg) => Msg) {
  const all = state.messages ?? []
  const last = all.at(-1)
  set({ messages: last?.role === 'assistant' ? [...all.slice(0, -1), change(last)] : [...all, change({ id: --seq, role: 'assistant', body: '', parts: [] })] })
}
const append = (t: 'text' | 'note', d: string) => answer(m => {
  const parts = m.parts ?? [], last = parts.at(-1)
  return { ...m, parts: last?.t === t ? [...parts.slice(0, -1), { ...last, text: last.text + d }] : [...parts, { t, text: d }] }
})
export function putStep(step: Step) {
  const same = (p: Part) => p.t === 'step' && (p.id === step.id || (!!step.call && p.call === step.call))
  const all = state.messages ?? []
  if (!all.some(m => m.parts?.some(same))) { answer(m => ({ ...m, parts: [...(m.parts ?? []), step] })); return }
  set({ messages: all.map(m => (m.parts?.some(same) ? { ...m, parts: m.parts.map(p => (same(p) ? { ...step, id: (p as Step).id } : p)) } : m)) })
}

/** One request and, as long as the work isn't finished, the next ones */
async function work(body: object, extra: AgentContext = {}) {
  const stop = new AbortController()
  asking = stop
  set({ busy: true, trouble: null })
  const mine = () => asking === stop
  let changed = false
  const settle = () => { if (changed) { changed = false; shell.refresh() } }
  try {
    for (let round = 0, next: object | null = body; next && round < 80; round++) {
      const res: Response = await fetch('/api/assistant/turn', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: stop.signal,
        body: JSON.stringify({ ...next, chat: state.chat || null, free: state.free, screen: { path: window.location.pathname + window.location.search, title: document.querySelector('.topbar-v4-title')?.textContent ?? '', ...getAgentContext(), ...extra } }),
      })
      next = null
      if (!res.ok || !res.body) {
        const e = await res.json().catch(() => ({})) as { error?: string; basic?: boolean; needLogin?: boolean }
        if (e.basic && 'text' in body) { set({ basic: true }); await askOnly(stop); return }
        set({ trouble: { text: e.error ?? UNREACHED, then: e.needLogin ? 'login' : res.status === 429 ? undefined : 'again' } })
        break
      }
      let ended = false
      for await (const e of lines(res.body)) {
        if (!mine()) return
        if (e.e === 'chat') { if (!state.chat) { set({ chat: e.id }); address() } }
        else if (e.e === 'text' || e.e === 'note') append(e.e, e.d)
        else if (e.e === 'step') { putStep(e.step); if (e.step.kind === 'do' && ['done', 'undone'].includes(e.step.status)) changed = true }
        else if (e.e === 'go') { makeRoom(); shell.push(e.href) }
        else if (e.e === 'more') { next = { more: true }; ended = true }
        else if (e.e === 'error') { set({ trouble: { text: e.error, then: 'on' } }); ended = true }
        else if (e.e === 'end') ended = true
      }
      settle()
      if (!ended) set({ trouble: { text: 'The connection broke off. What was done is kept.', then: 'on' } })
    }
    if (extra.suggestion_id && steps(state.messages?.slice(-1) ?? []).some(s => s.kind === 'do' && s.status === 'done')) {
      // It answered a project-manager suggestion: close it, keeping what the lead asked for instead
      await fetch(`/api/ops/suggestions/${extra.suggestion_id}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'redirect', note: (body as { text?: string }).text }) }).catch(() => {})
    }
  } catch {
    if (!mine()) return
    set({ trouble: { text: UNREACHED, then: state.messages?.at(-1)?.role === 'assistant' ? 'on' : 'again' } })
  }
  if (!mine()) return
  settle()
  asking = null
  set({ busy: false, news: !state.open && !onOwnPage() })
  void readList()
}

async function* lines(body: ReadableStream<Uint8Array>): AsyncGenerator<TurnEvent> {
  const reader = body.getReader(), words = new TextDecoder()
  let rest = ''
  for (;;) {
    const { done, value } = await reader.read()
    rest += done ? words.decode() : words.decode(value, { stream: true })
    const whole = rest.split('\n')
    rest = whole.pop() ?? ''
    for (const l of whole) if (l.trim()) yield JSON.parse(l) as TurnEvent
    if (done) return
  }
}

/** Visitors and people who haven't joined: answers to questions, from what everyone may read. Kept in this tab */
async function askOnly(stop: AbortController) {
  asking = stop
  set({ busy: true, trouble: null })
  try {
    const res = await fetch('/api/assistant', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: stop.signal, body: JSON.stringify({ messages: (state.messages ?? []).map(m => ({ role: m.role, content: m.parts?.map(p => (p.t === 'text' ? p.text : '')).join('') || m.body })).filter(m => m.content) }) })
    if (!res.ok || !res.body) {
      const e = await res.json().catch(() => ({})) as { error?: string; needLogin?: boolean }
      set({ trouble: { text: e.error ?? UNREACHED, then: e.needLogin ? 'login' : 'again' } })
    } else {
      const left = res.headers.get('X-Assistant-Remaining')
      if (left !== null) set({ left: Number(left) })
      const reader = res.body.getReader(), words = new TextDecoder()
      for (;;) {
        const { done, value } = await reader.read()
        if (asking !== stop) return
        if (done) break
        append('text', words.decode(value, { stream: true }))
      }
      if (state.messages?.at(-1)?.role !== 'assistant') set({ trouble: { text: 'The assistant didn\u2019t answer.', then: 'again' } })
      try { sessionStorage.setItem(TALK, JSON.stringify(state.messages?.slice(-20))) } catch { /* no storage */ }
    }
  } catch { if (asking === stop) set({ trouble: { text: UNREACHED, then: 'again' } }) }
  if (asking === stop) { asking = null; set({ busy: false, news: !state.open && !onOwnPage() }) }
}

/** They say something. While it works, it stays in the box */
export function say(said: string, extra: AgentContext = {}) {
  const words = said.trim()
  if (!words) return
  if (state.busy || state.messages === null) { set({ draft: words }); return }
  set({ draft: '' })
  const open = waiting(state.messages).map(s => s.call!)
  if (open.length && isYes(words)) { answerWaiting(open, []); return }
  set({ messages: [...state.messages, { id: --seq, role: 'user', body: words }] })
  if (state.basic) void askOnly(new AbortController())
  else void work({ text: words }, extra)
}
export function answerWaiting(yes: string[], no: string[]) {
  if (state.busy) return
  void work({ decide: { yes, no } })
}
export function stop() {
  asking?.abort()
  asking = null
  // What was being looked up isn't any more; a change that was on its way is finished by the server
  set({ busy: false, messages: (state.messages ?? []).map(m => (m.parts?.some(p => p.t === 'step' && p.status === 'doing') ? { ...m, parts: m.parts.filter(p => !(p.t === 'step' && p.status === 'doing')) } : m)) })
  shell.refresh()
}
/** The button under something that went wrong */
export async function goOn() {
  const then = state.trouble?.then
  const last = state.messages?.at(-1)
  if (then === 'again' && last?.role === 'user') {
    set({ messages: state.messages!.slice(0, -1), trouble: null })
    say(last.body)
  } else if (state.chat) {
    set({ trouble: null, busy: true })
    await read(state.chat)
    await work({ more: true })
  }
}
export async function undo(step: Step) {
  const res = await fetch('/api/assistant/undo', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: step.call }) }).catch(() => null)
  const out = await res?.json().catch(() => ({})) as { error?: string; after?: string | null } | undefined
  if (!res?.ok) { set({ trouble: { text: out?.error ?? UNREACHED } }); return }
  putStep({ ...step, status: 'undone', undo: undefined, after: out?.after ?? undefined })
  shell.refresh()
}
