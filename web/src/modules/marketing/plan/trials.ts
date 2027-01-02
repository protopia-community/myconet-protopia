/**
 * Trial reels (Roux, 2 Jan 2027): a few versions of one video, one a day at the same hour, to people who don't follow us yet. About
 * three days after each went out its views are kept, so the versions compare, and the best one becomes the post. Pure functions;
 * table marketing_trials (instance migration 20270534900000).
 */
import type { Asset } from '../assets.ts'
import { UNSURE, type Post } from '../postiz.ts'
import { hm, plus } from './lib.ts'

export interface First { views: number | null; likes: number | null }
export interface Trial { id: string; name: string; assets: string[]; day: string; at: string; people_ok: boolean; state: 'open' | 'yes' | 'picked' | 'stopped'; picked: string | null; first: Record<string, First | undefined> }
export const LETTERS = 'ABCDEF'
/** Hours until a version's numbers are kept to compare */
export const COMPARE = 72

export interface Version { asset: Asset | null; id: string; letter: string; day: string; post: (Post & { trial_id?: string | null }) | null; first: First | null }
export function versions(t: Trial, assets: Asset[], posts: (Post & { trial_id?: string | null })[]): Version[] {
  return t.assets.map((id, n) => {
    const mine = posts.filter(p => p.trial_id === t.id && p.asset_id === id && p.state !== 'cancelled')
    return { id, asset: assets.find(a => a.id === id) ?? null, letter: LETTERS[n], day: plus(t.day, n), first: t.first[id] ?? null,
      // One that worked says more than an earlier try that didn't
      post: mine.find(p => p.state !== 'error') ?? mine[0] ?? null }
  })
}
const over = (v: Version, t: Trial, now: string) => `${v.day}T${hm(t.at)}` <= now
/** Those that still have to be handed to Postiz, and can be. One Postiz never answered about may be there: never twice */
export const toSend = (t: Trial, vs: Version[], now: string) => t.state !== 'yes' ? [] : vs.filter(v => v.asset && !over(v, t, now) && (!v.post || (v.post.state === 'error' && v.post.error !== UNSURE)))

export type TrialStand = 'words' | 'people' | 'ask' | 'yes' | 'late' | 'out' | 'compare' | 'picked' | 'stopped'
export function trialStand(t: Trial, vs: Version[], now: string): TrialStand {
  if (t.state === 'picked') return 'picked'
  const started = vs.some(v => v.post && v.post.state !== 'error')
  const counted = vs.filter(v => v.first).length, waits = vs.some(v => v.post && ['sending', 'scheduled', 'held'].includes(v.post.state))
  // Enough to choose from: everything that went out has its numbers
  if (counted > 1 && !waits && vs.every(v => v.first || v.post?.state !== 'published') && !toSend(t, vs, now).length) return 'compare'
  if (t.state === 'stopped') return 'stopped'
  if (started) return 'out'
  if (over(vs[0], t, now)) return 'late'
  if (t.state === 'yes') return 'yes'
  if (vs.some(v => !v.asset?.caption?.trim())) return 'words'
  return !t.people_ok && vs.some(v => !v.asset?.nobody) ? 'people' : 'ask'
}

/** The version seen most after the same time. `close`: the next one is within a fifth of it, which says little */
export function best(vs: Version[]): { version: Version; close: boolean } | null {
  const known = vs.filter(v => v.first?.views != null).sort((a, b) => b.first!.views! - a.first!.views!)
  if (known.length < 2 || !known[0].first!.views) return null
  return { version: known[0], close: known[1].first!.views! > known[0].first!.views! * .8 }
}
