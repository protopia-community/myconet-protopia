/**
 * What the assistant's loop (agent.ts) needs from the server: Claude, the central tools and the portal's buttons, for the
 * person who is signed in. Server only.
 *
 * Claude is reached through the community's website, which holds the key: each request makes a ticket in the database
 * (public.assistant_ticket) and the website lets it through for that (its route /api/public/assistant/v1/messages). With an
 * ANTHROPIC_API_KEY of its own the portal asks Claude directly, with the same code.
 */
import Anthropic from '@anthropic-ai/sdk'
import type { SupabaseClient } from '@supabase/supabase-js'
import { COMMUNITY_NAME } from '@/core/lib/instance'
import { menuGroups } from '@/core/lib/nav'
import { moduleOn } from '@/core/lib/modules'
import { PLACES } from '@/core/lib/places'
import { brainOn, brainSources, brainViewer } from './brain'
import { agentSystem, agentTools, type AgentDeps, type ApiMessage, type Block } from './agent'
import { pressLabel, pressOf, type PortalButton } from './buttons'

type Json = Record<string, unknown>

export const MODEL = 'claude-opus-5-6'
const BETAS = ['server-side-fallback-2026-07-01', 'thinking-display-updates-2026-08-18']
const SITE = (process.env.WHATSAPP_SITE_URL || 'https://protopiacommunity.com').replace(/\/+$/, '')

/** Something to tell the person as it is */
export class Said extends Error {}

/** Of the menu, what lets in admins only, as in the top bar's search */
const ADMINS = new Set(['inbox', 'sales', 'bookings', 'gaps'])
const pages = () => {
  const own = menuGroups(COMMUNITY_NAME).flatMap(g => g.items.map(i => `${i.name}${ADMINS.has(i.key) ? ' (admins only)' : i.admin ? ' (admins and circle leads)' : ''}: ${i.href}`))
  const inner = PLACES.filter(p => !p.module || moduleOn(p.module)).map(p => `${p.name} (${p.under}${p.who === 'all' ? '' : p.who === 'admin' ? ', admins only' : ', admins and circle leads'}): ${p.href}`)
  return [...new Set([...own, ...inner])].join('\n')
}

async function sha(s: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))
  return [...new Uint8Array(buf)].slice(0, 12).map(b => b.toString(16).padStart(2, '0')).join('')
}

/** The instructions and tools, and a mark of them: a conversation only goes on word for word under the same ones */
export async function setUp(catalogue: string) {
  const system = agentSystem(catalogue, pages(), COMMUNITY_NAME), tools = agentTools(brainOn())
  return { system, tools, mark: await sha(MODEL + system + JSON.stringify(tools)) }
}

/** One answer of Claude after another, told as they are written */
export async function claude(db: SupabaseClient, user: string, set: { system: string; tools: unknown[] }, signal: AbortSignal): Promise<AgentDeps['model']> {
  const own = process.env.ANTHROPIC_API_KEY
  let apiKey = own
  if (!apiKey) {
    const { data, error } = await db.rpc('assistant_ticket', { p_user: user })
    if (error || typeof data !== 'string') throw new Error(`no ticket: ${error?.message}`)
    apiKey = data
  }
  const client = new Anthropic({ apiKey, authToken: null, baseURL: own ? undefined : `${SITE}/api/public/assistant`, maxRetries: 2, timeout: 180_000 })
  const ask = async (messages: ApiMessage[], on: { text(d: string): void; note(d: string): void }) => {
    const stream = client.beta.messages.stream({
      model: MODEL,
      max_tokens: 16_000,
      betas: BETAS,
      fallbacks: 'default',
      thinking: { type: 'adaptive', display: 'updates' },
      output_config: { effort: 'medium' },
      // The instructions stay ready for everyone, the conversation for its next step
      system: [{ type: 'text', text: set.system, cache_control: { type: 'ephemeral' } }],
      cache_control: { type: 'ephemeral' },
      tools: set.tools,
      messages,
    } as unknown as Parameters<typeof client.beta.messages.stream>[0], { signal })
    for await (const event of stream) {
      if (event.type !== 'content_block_delta') continue
      if (event.delta.type === 'text_delta') on.text(event.delta.text)
      else if (event.delta.type === 'thinking_delta' && event.delta.thinking) on.note(event.delta.thinking)
    }
    const m = await stream.finalMessage()
    return { content: m.content as unknown as Block[], stop_reason: m.stop_reason as string | null }
  }
  return async (messages, on) => {
    let told = false
    const once = { text: (d: string) => { told = true; on.text(d) }, note: (d: string) => { told = true; on.note(d) } }
    try {
      return await ask(messages, once)
    } catch (e) {
      if (e instanceof Anthropic.APIError) throw e
      // Arguments that can't be read, or a line that dropped: once more, unless they already read half of it
      if (signal.aborted || told) throw e
      return await ask(messages, once)
    }
  }
}

/** The conversation can't go on word for word (the instructions changed, or it was kept wrongly): start again from what was said */
export const isStale = (e: unknown) => e instanceof Anthropic.APIError && e.status === 400

/** What went wrong, for the person */
export function wrongWords(e: unknown): string {
  if (e instanceof Said) return e.message
  if (e instanceof Anthropic.APIError) {
    if (e.status === 429 || e.status === 529) return 'The assistant is busy. Try again in a minute.'
    if (e.status === 401 || e.status === 403 || e.status === 404 || e.status === 503) return 'The assistant can\u2019t be reached right now.'
  }
  return 'The assistant stopped halfway. Ask it to go on.'
}

/** What a button's route answers, short enough to read */
function routeAnswer(body: unknown): Json {
  const s = JSON.stringify(body ?? {})
  return s.length > 4000 ? { said: s.slice(0, 4000) } : (body && typeof body === 'object' && !Array.isArray(body) ? body as Json : { said: body })
}

/** The central tools and the buttons, as this person. `own` is their own session, `db` the server's */
export function actAs(o: { db: SupabaseClient; own: SupabaseClient; user: string; origin: string; cookie: string }): Pick<AgentDeps, 'call' | 'press' | 'decidePress' | 'brain' | 'notKnown'> {
  const call = async (tool: string, args: Json): Promise<Json> => {
    const r = await o.db.rpc('hub_call', { p_user: o.user, p_surface: 'portal', p_tool: tool, p_args: args })
    if (r.error) throw new Error(r.error.message)
    return (r.data ?? {}) as Json
  }

  /** The request itself. Its words for what went wrong come back as they are */
  const go = async (button: PortalButton, path: string, body: Json, ref: string, id: unknown): Promise<{ error?: string; result?: Json }> => {
    if (!path.startsWith('/')) {
      const change = path === 'role' ? { role: String(body.role) } : { approved: true }
      const { data, error } = await o.own.from('user_profiles').update(change).eq('id', String(id)).select('id')
      return error ? { error: error.message } : data?.length ? { result: { ok: true } } : { error: 'Only an admin can change this.' }
    }
    try {
      const res = await fetch(`${o.origin}${path}`, {
        method: button.method ?? 'POST', redirect: 'error', signal: AbortSignal.timeout(90_000),
        headers: { 'Content-Type': 'application/json', Cookie: o.cookie, Origin: o.origin },
        body: JSON.stringify(button.ref ? { ...body, [button.ref]: ref } : body),
      })
      const answer = await res.json().catch(() => ({})) as Json
      if (!res.ok) return { error: typeof answer.error === 'string' ? answer.error : `The portal answered ${res.status}.` }
      return { result: routeAnswer(answer) }
    } catch {
      return { error: 'It isn\u2019t known whether this went through. Look before trying again.' }
    }
  }

  const finish = async (id: string, label: string, button: PortalButton, path: string, body: Json, row: unknown): Promise<Json> => {
    const r = await go(button, path, body, id, row)
    await o.db.rpc('assistant_press_end', { p_user: o.user, p_id: id, p_error: r.error ?? null, p_result: r.result ?? null })
    return r.error ? { error: r.error, label } : { id, label, status: 'done', result: r.result, ...(button.after ? { after: button.after } : {}) }
  }

  return {
    call,
    press: async (name, args, free) => {
      const p = pressOf(name, args)
      if ('error' in p) return p
      let thing: string | null = null
      if (p.button.of) {
        const row = await call('read', { table: p.button.of, columns: ['id'], where: [{ column: 'id', op: '=', value: args.id }], limit: 1 })
        if (row.error || !(row.rows as unknown[] | undefined)?.length) return { error: 'I can\u2019t find that one, or it isn\u2019t theirs to see.' }
        thing = ((row.names ?? {}) as Record<string, string>)[String(args.id)] ?? null
      }
      const wait = p.button.asks && (p.button.always === true || !free)
      const label = pressLabel(p.button, args, thing)
      const { data: id, error } = await o.db.rpc('assistant_press', { p_user: o.user, p_args: { button: name, args }, p_label: label, p_wait: wait })
      if (error || typeof id !== 'string') return { error: error?.message ?? 'That failed.' }
      return wait ? { id, label, status: 'waits for their yes' } : finish(id, label, p.button, p.path, p.body, args.id)
    },
    decidePress: async (id, yes) => {
      const { data: c } = await o.db.from('hub_calls').select('tool, status, label').eq('id', id).eq('user_id', o.user).maybeSingle()
      if (c?.tool !== 'press' || !yes) return null
      const { data: taken, error } = await o.db.rpc('assistant_press_take', { p_user: o.user, p_id: id })
      if (error || !taken) return { error: 'That isn\u2019t waiting any more.', label: c.label }
      const { button: name, args } = (taken as { args: { button: string; args: Json } }).args
      const p = pressOf(name, args)
      return 'error' in p ? { error: p.error, label: c.label } : finish(id, c.label as string, p.button, p.path, p.body, args.id)
    },
    brain: brainOn() ? async q => brainSources(q, await brainViewer(o.own as never, o.user), { budget: 22_000, maxFetch: 5, perNote: 7000 }) : undefined,
    notKnown: async question => { if (question) await o.db.rpc('assistant_log_question', { p_question: question, p_answer: '', p_answered: false, p_user_id: o.user }) },
  }
}
