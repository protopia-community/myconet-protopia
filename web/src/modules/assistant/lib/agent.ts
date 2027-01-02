/**
 * The portal's own assistant: Claude works on what someone asks until it is done, looking things up and changing them with the
 * central tools (public.hub_call) and the portal's own buttons (buttons.ts), always with that person's own rights.
 *
 * A turn can be longer than one request to the server may take, so it stops at a safe place with `more`, keeps where it was
 * (`messages`, word for word, as Claude needs it back) and the window asks for the next part by itself. What waits for a
 * yes stops nothing: Claude does the rest, and goes on with it after the yes.
 *
 * What was done is told from what the database says, never from what Claude says. Only types are imported from outside, so
 * the tests run it with a made-up model.
 */
import { HUB_RULES, HUB_TOOLS } from '../../whatsapp/team/hub.ts'
import { ALWAYS_ASK, ALWAYS_ASK_TABLES, buttonsText } from './buttons.ts'

type Json = Record<string, unknown>
export type Block = { type: string } & Json
export interface ApiMessage { role: 'user' | 'assistant'; content: Block[] }

/** One thing the answer is made of, in order, as the window shows it and the database keeps it */
export type Part =
  | { t: 'text'; text: string }
  /** What it says while it works */
  | { t: 'note'; text: string }
  | { t: 'step'; id: string; kind: 'look' | 'do' | 'open'; label: string; status: StepStatus; /** The change in public.hub_calls: to say yes to, or undo */ call?: string; undo?: boolean; after?: string; href?: string }
export type StepStatus = 'doing' | 'done' | 'pending' | 'failed' | 'cancelled' | 'undone'
export type Step = Extract<Part, { t: 'step' }>

/** What goes to the window while it works, one per line */
export type TurnEvent =
  | { e: 'chat'; id: string }
  | { e: 'text'; d: string }
  | { e: 'note'; d: string }
  | { e: 'step'; step: Step }
  | { e: 'go'; href: string }
  /** Not finished: ask for the next part with this message */
  | { e: 'more'; message: number | null }
  | { e: 'end' }
  | { e: 'error'; error: string }

const tool = (name: string, description: string, properties: Json, required: string[]) => ({ name, description, input_schema: { type: 'object', properties, required }, eager_input_streaming: true })
const text = { type: 'string' }

export const agentTools = (brain: boolean) => [
  ...HUB_TOOLS.map(t => ({ ...t, eager_input_streaming: true })),
  tool('press', 'Press one of the portal\'s own buttons, from BUTTONS, with its arguments by name. For what the actions can\'t do, such as emailing a guest. Prefer a button that also tells the guest over an action that doesn\'t, unless they want it done quietly.', { button: text, args: { type: 'object' } }, ['button']),
  tool('open_page', 'Show them a page of the portal, when they ask to see or open something, or when something can only be done there. href from PAGES, or a page of one thing such as /operations/<project id>, /people/<profile id>, /calendar?event=<event id>.', { href: text }, ['href']),
  tool('undo', 'Take back a change you made, by the id you got for it. Works for changes of rows, not for actions.', { id: text }, ['id']),
  tool('drop', 'Take back something you prepared that still waits for their yes, when it was wrong or isn\'t wanted any more.', { id: text }, ['id']),
  ...(brain ? [tool('search_brain', 'Search the community\'s second brain: meeting notes, decisions, plans and how things are done, as people wrote them. Use it for why, what was agreed and background.', { query: { ...text, description: 'The words to look for, in English' } }, ['query'])] : []),
  tool('not_known', 'Note down a question about the community that nothing you can read answers, so the team can fill it in. Use it besides telling them that you don\'t know.', { question: text }, ['question']),
]

/** The same for everyone and every message, so Claude's side can keep it ready */
export function agentSystem(catalogue: string, pages: string, community: string): string {
  return `You are the assistant inside the portal of ${community}, a coliving community and regenerative farm in Costa Rica. You talk with someone who lives there, works there or runs it. You can look up everything they may see and do everything they may do in the portal, with the tools, as them. What they aren't allowed is refused by the tools.

How you work:
- Take on the whole request, however many steps it has, and carry it through to the end: look up what you need, change it, check that it worked, and go on with what follows from it. Don't stop to report halfway, and don't hand back work that you can do yourself.
- If something is plainly part of what they want, do it. If they only ask or think aloud, answer and change nothing.
- When one thing can't be done, do the rest, then say what is left and why.
- Independent look-ups: ask for them all at once.
- Each message starts with what the portal knows: the time at the community, who they are, and the page they have open. "This", "here" and "these" mean what is on that page.
- <yes> says what they want to be asked about. "big things": small changes happen at once; deletes, money, bookings, messages to people and more than five rows wait for their yes, on a card under your answer. "only what leaves the community": nearly everything happens at once, and only messages to people outside, posts and who may do what wait.
- What waits for a yes doesn't stop you: prepare everything that needs one, and do the rest meanwhile. Only what depends on it waits; do that after their yes, which comes as <decided>. Then go on by yourself until all of it is done. What they said no to stays undone: don't prepare it again.

Rules:
${HUB_RULES}

Your answers:
- In the language of their last message, even when what you looked up is in another one.
- The answer first, short and plain, like a good colleague. No preamble, no offer of more help at the end.
- Light markdown: **bold**, lists, and a small table when things are compared. Links to pages of the portal as [words](/path) when they help. No headings for a short answer.
- People by first name (and last name if two share it), days like "Tue 5 Jan", times like 14:30. Never show ids, table names or column names.
- Every look-up and change is shown above your answer as it happens, and what waits for a yes has its card. So don't list what you changed line by line: say in a sentence what is different now and what is left. Never say that something is done when its result says that it waits or failed.

PAGES of the portal they can open:
${pages}

BUTTONS for press. Arguments with "?" may be left out:
${buttonsText()}

CATALOGUE for read, change and do. For each table: what it is, in [ ] what may be done with it and which columns may be set, then its columns. "\u2192x" is the id of a row in x, "a|b" the values it can have.

${catalogue}`
}

const TABLE_WORDS: Record<string, string> = {
  deliverables: 'tasks', projects: 'projects', initiatives: 'initiatives', user_profiles: 'people', profile_contacts: 'contacts', stay_people: 'guests', stay_contacts: 'guests\u2019 contacts', stay_payments: 'payments', booking_items: 'rooms and beds', org_units: 'circles', org_unit_members: 'who is in which circle',
  user_food: 'diets', playbook_pages: 'the playbook', community_documents: 'documents', meeting_transcripts: 'meetings', schedule_slots: 'the schedule', schedule_duties: 'the schedule', schedule_weeks: 'the schedule', hub_calls: 'earlier changes', events: 'the calendar', event_rsvps: 'who is coming', regular_sessions: 'the regular week', year_items: 'the year', finds: 'the map', places: 'the map', brain_steps: 'the order of events', brain_notes: 'the living brain',
  marketing_assets: 'the marketing files', marketing_plan: 'the posting plan', marketing_ideas: 'the next videos', marketing_calendar: 'the content calendar', strategy_texts: 'the strategy',
  whatsapp_messages: 'WhatsApp', whatsapp_contacts: 'WhatsApp contacts', data_gaps: 'data gaps', bug_reports: 'reports',
}
const plain = (s: string) => s.replace(/_/g, ' ')
const MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
/** A change's label as people say it: "Delete from tasks: Old list", "28 Dec" */
export function sayLabel(label: string): string {
  const said = label
    .replace(/^(add to|delete from) ([^:]+):/, (_, what: string, t: string) => `${what} ${TABLE_WORDS[t.trim().replace(/ /g, '_')] ?? t.trim()}:`)
    .replace(/\b(\d{4})-(\d\d)-(\d\d)\b/g, (all, y: string, m: string, d: string) => {
      const month = MONTHS[Number(m) - 1]
      return month ? `${Number(d)} ${month}${Math.abs(Date.parse(all) - Date.now()) > 200 * 864e5 ? ` ${y}` : ''}` : all
    })
  return said.charAt(0).toUpperCase() + said.slice(1)
}
/** A look-up in words, for the line that shows it */
export function lookLabel(name: string, input: Json): string {
  if (name === 'read') return `Looked at ${TABLE_WORDS[String(input.table)] ?? plain(String(input.table ?? 'the portal'))}`
  if (name === 'search_brain') return `Searched the second brain: ${String(input.query ?? '').slice(0, 80)}`
  return `Looked at ${plain(String(input.name ?? 'the portal'))}`
}

export interface ModelAnswer { content: Block[]; stop_reason: string | null }
export interface AgentDeps {
  /** One answer of Claude, told as it comes. Throws when there is none */
  model(messages: ApiMessage[], on: { text(d: string): void; note(d: string): void }): Promise<ModelAnswer>
  /** public.hub_call() for this person */
  call(tool: string, args: Json): Promise<Json>
  /** Presses a button, or prepares it when it waits for a yes. Same answers as `call` for a change */
  press(name: string, args: Json, free: boolean): Promise<Json>
  /** Their yes or no to a press that waited; null when it wasn't one */
  decidePress(id: string, yes: boolean): Promise<Json | null>
  brain?(query: string): Promise<string>
  notKnown(question: string): Promise<void>
  emit(e: TurnEvent): void
  /** They closed the window or pressed Stop */
  stopped(): boolean
  now?(): number
}
export interface AgentAsk {
  /** Where the conversation stands; changed in place */
  messages: ApiMessage[]
  /** What the answer holds so far, when it goes on; changed in place */
  parts: Part[]
  /** Only what leaves the community waits for a yes */
  free: boolean
  /** Calls to other servers this request may still make. Each costs at least one */
  calls: number
  budgetMs?: number
}

/** A change as the tools tell it */
const stepOf = (id: string, r: Json, canUndo: boolean): Step | null => {
  if (typeof r.label !== 'string' || typeof r.status !== 'string') return null
  const status: StepStatus = r.status === 'done' ? 'done' : r.status === 'waits for their yes' ? 'pending' : r.status === 'undone' ? 'undone' : r.status === 'cancelled' ? 'cancelled' : 'failed'
  return { t: 'step', id, kind: 'do', label: sayLabel(r.label), status, ...(typeof r.id === 'string' ? { call: r.id } : {}), ...(canUndo && status === 'done' ? { undo: true } : {}), ...(typeof r.after === 'string' && r.after ? { after: r.after } : {}) }
}
/** Why something didn't work, when it's short enough to read */
const why = (r: Json) => (typeof r.error === 'string' && r.error.length < 200 ? { after: r.error } : {})
const needsYes = (name: string, input: Json) => (name === 'do' ? ALWAYS_ASK.has(String(input.name)) : name === 'change' && ALWAYS_ASK_TABLES.has(String(input.table)))
const MAX_RESULT = 24_000
const MAX_TURNS = 200

/** Puts words of theirs behind what is there: two messages in a row from the same side are one */
export function addUser(messages: ApiMessage[], content: Block[]) {
  const last = messages.at(-1)
  if (last?.role === 'user') last.content.push(...content)
  else messages.push({ role: 'user', content })
}

/** Their yes and no to what waited. Says what came of it, for Claude to go on from */
export async function decide(deps: AgentDeps, yes: string[], no: string[], parts: Part[] = []): Promise<string> {
  const lines: string[] = []
  const one = async (id: string, ok: boolean) => {
    let r: Json
    try { r = await deps.decidePress(id, ok) ?? await deps.call(ok ? 'confirm' : 'cancel', { id }) } catch (e) { r = { error: e instanceof Error ? e.message : 'That failed.' } }
    const label = typeof r.label === 'string' ? sayLabel(r.label) : ''
    const old = parts.find((p): p is Step => p.t === 'step' && p.call === id)
    const status: StepStatus = r.error ? 'failed' : r.status === 'waits for their yes' ? 'pending' : ok ? 'done' : 'cancelled'
    const step: Step = { ...(old ?? { t: 'step', id, kind: 'do', label }), label: label || old?.label || 'That change', status, call: id, ...(r.error ? { after: String(r.error) } : typeof r.after === 'string' ? { after: r.after } : {}), ...(ok && !r.error && r.undo === true ? { undo: true } : {}) }
    if (old) Object.assign(old, step)
    deps.emit({ e: 'step', step })
    lines.push(ok ? `They said yes to: ${step.label}. ${r.error ? `It failed: ${String(r.error)}` : status === 'pending' ? 'It had changed since, so it waits for a new yes as it stands now.' : `Done.${r.after ? ` ${String(r.after)}` : ''}`}` : `They said no to: ${step.label}. ${r.error ? String(r.error) : 'It stays as it was.'}`)
  }
  for (const id of yes) await one(id, true)
  for (const id of no) await one(id, false)
  return lines.join('\n')
}

/** Works until it is done, until this request has to end, or until they stop it */
export async function runAgent(deps: AgentDeps, r: AgentAsk): Promise<'end' | 'more' | 'stopped' | 'failed'> {
  const now = deps.now ?? Date.now
  const end = now() + (r.budgetMs ?? 240_000)
  let calls = r.calls
  const say = (t: 'text' | 'note', d: string) => {
    const last = r.parts.at(-1)
    if (last?.t === t) last.text += d
    else r.parts.push({ t, text: d })
    deps.emit({ e: t, d })
  }
  const show = (step: Step) => {
    const i = r.parts.findIndex(p => p.t === 'step' && p.id === step.id)
    if (i < 0) r.parts.push(step)
    else r.parts[i] = step
    deps.emit({ e: 'step', step })
  }

  const carryOut = async (b: Block): Promise<Json> => {
    const id = String(b.id), name = String(b.name)
    const input = b.input && typeof b.input === 'object' && !Array.isArray(b.input) ? b.input as Json : null
    if (!input) return { error: 'The arguments were cut off. Ask again.' }
    const look = name === 'read' || name === 'search_brain'
    try {
      if (look || name === 'do') show({ t: 'step', id, kind: look ? 'look' : 'do', label: lookLabel(name, input), status: 'doing' })
      if (name === 'read' || name === 'change' || name === 'do') {
        if (name === 'read' ? typeof input.table !== 'string' : name === 'do' ? typeof input.name !== 'string' : typeof input.table !== 'string' || typeof input.op !== 'string') throw new Error('Something is missing in the arguments. Ask again.')
        calls--
        let out = await deps.call(name, input)
        if (out.status === 'waits for their yes' && r.free && !needsYes(name, input)) {
          calls--
          const done = await deps.call('confirm', { id: out.id })
          out = { ...out, ...done }
        }
        const step = name === 'read' ? null : stepOf(id, out, name === 'change')
        show(step ?? { t: 'step', id, kind: name === 'change' ? 'do' : 'look', label: name === 'change' ? `Change ${TABLE_WORDS[String(input.table)] ?? plain(String(input.table))}` : lookLabel(name, input), status: out.error ? 'failed' : 'done', ...(name === 'change' ? why(out) : {}) })
        return out
      }
      if (name === 'press') {
        calls -= 3
        const out = await deps.press(String(input.button), (input.args ?? {}) as Json, r.free)
        show(stepOf(id, out, false) ?? { t: 'step', id, kind: 'do', label: sayLabel(plain(String(input.button))), status: 'failed', ...why(out) })
        return out
      }
      if (name === 'undo' || name === 'drop') {
        calls--
        const out = await deps.call(name === 'undo' ? 'undo' : 'cancel', { id: String(input.id) })
        const old = r.parts.find((p): p is Step => p.t === 'step' && p.call === input.id)
        if (!out.error && old) show({ ...old, status: name === 'undo' ? 'undone' : 'cancelled', undo: undefined })
        else if (!out.error) show(stepOf(id, out, false) ?? { t: 'step', id, kind: 'do', label: String(out.label ?? name), status: 'undone' })
        return out
      }
      if (name === 'open_page') {
        const href = String(input.href ?? '')
        if (!/^\/(?![/\\])[^\s\\]*$/.test(href) || /^\/(api|auth)(\/|$)/.test(href)) return { error: 'That isn\'t a page of the portal.' }
        show({ t: 'step', id, kind: 'open', label: 'Opened the page', status: 'done', href })
        deps.emit({ e: 'go', href })
        return { status: 'It is open on their screen now.' }
      }
      if (name === 'search_brain' && deps.brain) {
        calls -= 7
        const found = await deps.brain(String(input.query ?? ''))
        show({ t: 'step', id, kind: 'look', label: lookLabel(name, input), status: 'done' })
        return { found: found || 'Nothing that fits, or nothing they may read.' }
      }
      if (name === 'not_known') { calls--; await deps.notKnown(String(input.question ?? '').slice(0, 2000)); return { status: 'noted' } }
      return { error: `There is no tool ${name}` }
    } catch (e) {
      const error = e instanceof Error ? e.message.slice(0, 300) : 'That failed.'
      if (r.parts.some(p => p.t === 'step' && p.id === id)) show({ t: 'step', id, kind: look ? 'look' : 'do', label: lookLabel(name, input), status: 'failed' })
      return { error }
    }
  }

  for (let turn = 0; turn < MAX_TURNS; turn++) {
    if (deps.stopped()) return 'stopped'
    // The next answer and what it asks for have to fit in
    if (calls < 12 || now() > end) return 'more'
    calls--
    const a = await deps.model(r.messages, { text: d => say('text', d), note: d => say('note', d) })
    const uses = a.content.filter(b => b.type === 'tool_use')
    if (a.stop_reason === 'pause_turn') { r.messages.push({ role: 'assistant', content: a.content }); continue }
    if (a.stop_reason === 'refusal') {
      if (!r.parts.some(p => p.t === 'text')) say('text', 'I can\u2019t help with that one.')
      return 'end'
    }
    if (uses.length && a.stop_reason !== 'tool_use') {
      // Cut off in the middle of asking for a tool: none of it may run
      addUser(r.messages, [{ type: 'text', text: '<portal>Your last answer was cut off before it was complete, and nothing of it was done. Go on in smaller steps.</portal>' }])
      if (r.messages.at(-1)!.content.filter(b => String(b.text).startsWith('<portal>')).length > 2) return 'failed'
      continue
    }
    if (a.content.length) r.messages.push({ role: 'assistant', content: a.content })
    if (!uses.length) return 'end'
    const answers = new Map<unknown, Json>()
    const reads = uses.filter(b => b.name === 'read' || b.name === 'search_brain')
    await Promise.all(reads.map(async b => { answers.set(b.id, await carryOut(b)) }))
    // Changes one after the other, in the order they were asked for. Every request gets its answer, also after Stop
    for (const b of uses) if (!answers.has(b.id)) answers.set(b.id, deps.stopped() ? { error: 'They pressed Stop: this wasn\'t done.' } : calls < 2 ? { error: 'Not done yet: ask for it again now.' } : await carryOut(b))
    r.messages.push({ role: 'user', content: uses.map(b => {
      const out = answers.get(b.id) ?? {}
      const s = JSON.stringify(out)
      return { type: 'tool_result', tool_use_id: b.id, content: s.length > MAX_RESULT ? `${s.slice(0, MAX_RESULT)}\u2026 (cut: ask for less at a time)` : s, ...(out.error ? { is_error: true } : {}) }
    }) })
  }
  return 'more'
}

/** What the portal knows goes before their words, and never into the instructions, which stay the same for everyone */
export function userBlocks(w: { now: string; who: string; screen: string; free: boolean; words?: string; decided?: string }): Block[] {
  const clean = (s: string) => s.replace(/<\/?(portal|decided|now|who|screen|yes)[^>]*>/gi, '')
  return [{ type: 'text', text: [
    `<now>${w.now}</now>\n<who>${w.who}</who>\n<screen>${clean(w.screen)}</screen>\n<yes>${w.free ? 'only what leaves the community' : 'big things'}</yes>`,
    w.decided ? `<decided>\n${clean(w.decided)}\n</decided>` : '',
    w.words ? clean(w.words) : '',
  ].filter(Boolean).join('\n\n') }]
}

/** When the word-for-word conversation isn't kept any more: what was said, in one message, and it goes on from there */
export function fromSaid(said: { role: string; body: string }[]): Block[] {
  const before = said.map(m => `${m.role === 'user' ? 'THEM' : 'YOU'}: ${m.body.slice(0, 3000)}`).join('\n\n').slice(-40_000)
  return before ? [{ type: 'text', text: `<earlier>\nThis conversation so far, without what you looked up:\n\n${before}\n</earlier>` }] : []
}
