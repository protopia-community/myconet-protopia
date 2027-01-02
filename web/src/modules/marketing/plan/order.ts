import type { SupabaseClient } from '@supabase/supabase-js'
import type { PathStep } from '@/modules/brain/lib'
import { goesTo, helps, isOpen, isReady, lately, lostOnes, plan, plus, stand, type Effect, type Stand } from './lib'
import { loadPlan, onOurClock } from './server'

/** What didn't go out and something hangs on: a post someone chose, or suggestions that passed (`n`) */
export interface OrderLost { key: string; day: string; title: string; n: number; stand: Stand; about: Effect | null }
export interface OrderPost { key: string; day: string; at: string; slot: string; title: string | null; places: string[]; step: string | null; stand: Stand }

/** The posting plan in the order of events: what goes out next, which step it helps, and how much of the next seven days is ready */
export async function orderPosts(db: SupabaseClient, order: Promise<{ steps: PathStep[] }>): Promise<{ list: OrderPost[]; lost: OrderLost[]; ready: number; of: number } | null> {
  const now = onOurClock(Date.now()), today = now.slice(0, 10)
  const ctx = await loadPlan(db, today, plus(today, 6), true, order).catch(() => null)
  if (!ctx) return null
  const all = plan(Array.from({ length: 7 }, (_, i) => plus(today, i)), ctx).map(i => ({ i, s: stand(i, now) })).filter(({ s }) => !isOpen(s) && !['skipped', 'before', 'moved', 'let_go', 'off', 'unmade'].includes(s))
  const { loud, gaps } = lostOnes(plan(lately(today), ctx), ctx, now)
  return {
    lost: [
      ...loud.map(x => ({ key: `${x.item.day}/${x.item.slot.id}`, day: x.item.day, title: x.item.topic?.title ?? x.item.asset?.name ?? x.item.slot.name, n: 1, stand: x.at, about: x.effects.find(e => !e.over && !e.next) ?? null })),
      ...gaps.map(x => ({ key: `${x.about.kind}:${x.about.title}`, day: x.item.day, title: x.about.title, n: x.n, stand: x.at, about: x.about })),
    ].slice(0, 4),
    ready: all.filter(({ s }) => isReady(s)).length, of: all.length,
    list: all.filter(({ s }) => s !== 'posted').slice(0, 6).map(({ i, s }) => ({
      key: `${i.day}/${i.slot.id}`, day: i.day, at: i.at, slot: i.slot.name, title: i.topic?.title ?? i.asset?.name ?? null, places: goesTo(i), step: helps(i, ctx.program.steps)?.title ?? null, stand: s,
    })),
  }
}
