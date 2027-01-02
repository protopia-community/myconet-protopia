import { after, NextRequest, NextResponse } from 'next/server'
import type { SupabaseClient } from '@supabase/supabase-js'
import { createClient } from '@/core/lib/supabase/server'
import { createServiceClient } from '@/core/lib/supabase/service'
import { fmtDate } from '@/core/lib/format'
import { addUser, decide, fromSaid, runAgent, userBlocks, type AgentDeps, type ApiMessage, type Part, type TurnEvent } from '@/modules/assistant/lib/agent'
import { actAs, claude, isStale, setUp, wrongWords } from '@/modules/assistant/lib/agent-server'

/**
 * POST /api/assistant/turn: one part of the assistant's work, told line by line as it happens (TurnEvent, JSON).
 *   { text, chat?, screen?, free? }        they say something; without `chat` a new conversation begins
 *   { chat, decide: { yes, no }, … }       their yes or no to what waited; it goes on from there
 *   { chat, more: true, … }                the next part, when the last one ended with "more"
 * Everything runs with the person's own rights. For people who are part of the community; others get 403 with `basic`, and the
 * window asks /api/assistant, which only answers questions.
 */
const PER_DAY = 600
/** The server may ask other servers 50 times in one request; some go to starting and keeping the conversation */
const CALLS = 36
const MAX_STATE = 300_000
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i
const noStore = { 'Cache-Control': 'no-store' }
const fail = (error: string, status: number, more: object = {}) => NextResponse.json({ error, ...more }, { status, headers: noStore })
const ids = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && UUID.test(x)).slice(0, 50) : [])

/** What they look at: the address, and what the page says it shows (core/lib/agent-context.ts) */
function screenOf(v: unknown): string {
  const s = v && typeof v === 'object' ? v as Record<string, unknown> : {}
  const line = (x: unknown, max: number) => (typeof x === 'string' ? x.replace(/\s+/g, ' ').slice(0, max) : '')
  return [line(s.path, 300), line(s.title, 120) && `\u201c${line(s.title, 120)}\u201d`, ...(['project_id', 'task_id', 'suggestion_id'] as const).filter(k => UUID.test(String(s[k]))).map(k => `${k.replace('_id', '')} ${s[k]}`)].filter(Boolean).join(', ')
}

export async function POST(req: NextRequest) {
  // It acts as whoever is signed in, so only the portal's own pages may ask
  const origin = req.headers.get('origin')
  if (origin && new URL(origin).host !== (req.headers.get('x-forwarded-host') ?? req.headers.get('host'))) return fail('Not allowed from this page.', 403)
  const b = await req.json().catch(() => null) as Record<string, unknown> | null
  if (!b) return fail('Invalid JSON body', 400)
  const words = typeof b.text === 'string' ? b.text.trim().slice(0, 12_000) : ''
  const chat = typeof b.chat === 'string' && UUID.test(b.chat) ? b.chat : null
  const said = (b.decide ?? {}) as { yes?: unknown; no?: unknown }
  const yes = ids(said.yes), no = ids(said.no), free = b.free === true
  if (!words && !(chat && (yes.length || no.length || b.more === true))) return fail('Write something first.', 400)

  const own = await createClient() as unknown as SupabaseClient
  const { data: { user } } = await own.auth.getUser()
  if (!user) return fail('Sign in first.', 401, { needLogin: true })
  let db: SupabaseClient
  try { db = createServiceClient() as unknown as SupabaseClient } catch { return fail('The assistant can\u2019t be reached right now.', 503) }

  const [count, begun] = await Promise.all([
    db.rpc('assistant_count_question', { p_key: `agent:${user.id}`, p_window_hours: 24 }),
    db.rpc('assistant_begin', { p_user: user.id, p_chat: chat, p_body: words || null }),
  ])
  if (begun.error) {
    if (begun.error.code === '42501') return fail(begun.error.message, 403, { basic: true })
    if (begun.error.code === 'P0002') return fail(begun.error.message, 404)
    console.error('[assistant] not begun:', begun.error.message)
    return fail('The assistant can\u2019t be reached right now.', 503)
  }
  if (count.error || (count.data as number) > PER_DAY) return fail('That was a lot for one day. Try again tomorrow.', 429)
  const t = begun.data as { chat: string; turn: string; state: { mark?: string; messages?: ApiMessage[] } | null; answer: { id: number; parts: Part[] } | null; said: { role: string; body: string }[] }

  const leaving = new AbortController()
  let gone = false
  let out: ReadableStreamDefaultController<Uint8Array> | null = null
  const line = new TextEncoder()
  const emit = (e: TurnEvent) => { if (!gone) try { out?.enqueue(line.encode(`${JSON.stringify(e)}\n`)) } catch { gone = true } }
  const stream = new ReadableStream<Uint8Array>({
    start(c) { out = c },
    // Stop, or the page was closed: what is being written is dropped, what is being changed is finished
    cancel() { gone = true; leaving.abort() },
  })

  const work = async () => {
    emit({ e: 'chat', id: t.chat })
    // Their new words get a new answer; a yes, or the next part, goes on in the last one
    let message = words ? null : t.answer?.id ?? null
    const parts: Part[] = words ? [] : t.answer?.parts ?? []
    let messages: ApiMessage[] = []
    let mark = ''
    const save = async () => {
      const body = parts.filter((p): p is Extract<Part, { t: 'text' }> => p.t === 'text').map(p => p.text.trim()).filter(Boolean).join('\n\n')
      const state = { mark, messages }
      const { data, error } = await db.rpc('assistant_save', { p_chat: t.chat, p_turn: t.turn, p_message: message, p_body: body, p_parts: parts, p_state: messages.length && JSON.stringify(state).length <= MAX_STATE ? state : null })
      if (error) console.error('[assistant] not kept:', error.message)
      else if (typeof data === 'number') message = data
    }
    try {
      const act = actAs({ db, own, user: user.id, origin: req.nextUrl.origin, cookie: req.headers.get('cookie') ?? '' })
      const about = await act.call('catalogue', {})
      if (typeof about.text !== 'string') throw new Error(String(about.error ?? 'no catalogue'))
      const set = await setUp(about.text)
      mark = set.mark
      const deps: AgentDeps = { ...act, model: await claude(db, user.id, set, leaving.signal), emit, stopped: () => gone }

      const decided = yes.length || no.length ? await decide(deps, yes, no, parts) : ''
      const zone = process.env.COMMUNITY_TIME_ZONE || 'America/Costa_Rica', now = new Date().toISOString()
      const blocks = userBlocks({
        now: `${fmtDate(now, 'weekday', { timeZone: zone })} ${String(about.today).slice(0, 4)}, ${fmtDate(now, 'time', { timeZone: zone })} (${String(about.today)})`,
        who: `${String(about.person)} (${String(about.role)}, id ${String(about.person_id)})`, screen: screenOf(b.screen), free, words, decided,
      })
      const again = () => { messages = [{ role: 'user', content: [...fromSaid(words ? t.said.slice(0, -1) : t.said), ...blocks] }] }
      if (t.state?.mark === mark && t.state.messages?.length) {
        messages = t.state.messages
        if (words || decided) addUser(messages, blocks)
      } else again()

      // Nothing new to answer: it was finished after all
      if (messages.at(-1)?.role === 'assistant') { emit({ e: 'end' }); return }

      const run = () => runAgent(deps, { messages, parts, free, calls: CALLS - yes.length * 3 - no.length * 2 })
      const before = parts.length
      let how: Awaited<ReturnType<typeof runAgent>>
      try { how = await run() } catch (e) {
        if (!isStale(e) || parts.length > before) throw e
        console.error('[assistant] started again from what was said:', (e as Error).message.slice(0, 300))
        again()
        how = await run()
      }
      await save()
      if (how === 'failed') emit({ e: 'error', error: 'The assistant stopped halfway. Ask it to go on.' })
      else emit(how === 'more' ? { e: 'more', message } : { e: 'end' })
    } catch (e) {
      if (!gone) console.error('[assistant] stopped:', e instanceof Error ? e.message.slice(0, 500) : e)
      if (parts.length) await save()
      emit({ e: 'error', error: wrongWords(e) })
    } finally {
      try { out?.close() } catch { /* they left */ }
    }
  }
  const done = work()
  // Keeps what was said and done when they leave before the end
  after(() => done)

  return new Response(stream, { headers: { 'Content-Type': 'application/x-ndjson; charset=utf-8', ...noStore, 'X-Accel-Buffering': 'no' } })
}
