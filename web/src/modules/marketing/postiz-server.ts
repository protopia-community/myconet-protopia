import type { SupabaseClient } from '@supabase/supabase-js'
import { createClient } from '@/core/lib/supabase/server'
import { createServiceClient } from '@/core/lib/supabase/service'
import { COMMUNITY_NAME } from '@/core/lib/instance'
import { GROWTH } from '@/modules/growth/config'
import { pageIn, shortUrl, withLink } from '@/modules/growth/lib'
import { linkForPost } from '@/modules/growth/server'
import { endingOf, isMarketingTeam, type Asset } from './assets'
import { fromWall } from '@/modules/m14-events/lib/calendar'
import { goesTo, placeOf, plan, PLATFORM_NAMES, type PlanRow } from './plan/lib'
import { loadPlan, onOurClock } from './plan/server'
import { COMPARE, toSend, versions, type Trial } from './plan/trials'
import { channelsOf, dueNumbers, longest, numbersOf, platformLabel, readPost, settingsFor, titleOn, UNSURE, whyNot, wordsOn, type Channel, type Choice, type Numbers } from './postiz'

/** The key is the server secret POSTIZ_API_KEY (Postiz › Settings). Without it nothing about posting shows */
export const postizOn = () => !!process.env.POSTIZ_API_KEY
const BASE = () => process.env.POSTIZ_API_URL || 'https://api.postiz.com/public/v1'

/** In words for people */
export class Said extends Error {}

async function ask(path: string, init: RequestInit = {}, wait = 20_000): Promise<unknown> {
  const res = await fetch(BASE() + path, { ...init, cache: 'no-store', signal: AbortSignal.timeout(wait), headers: { Authorization: process.env.POSTIZ_API_KEY!, ...(init.body ? { 'Content-Type': 'application/json' } : {}) } })
  if (!res.ok) {
    console.error('postiz', init.method ?? 'GET', path.split('?')[0], res.status, (await res.text().catch(() => '')).slice(0, 300))
    throw new Said(res.status === 401 ? 'Postiz doesn’t accept the portal’s key any more.' : res.status === 429 ? 'Postiz has had enough for this hour. Try again later.' : `Postiz said no (${res.status}).`)
  }
  return res.json()
}

/** Who asks: 'team' may schedule, 'in' may see. The database's own rule for the community decides the rest */
export async function whoAsks(): Promise<{ id: string; team: boolean } | null> {
  const db = await createClient()
  const { data: { user } } = await db.auth.getUser()
  if (!user) return null
  const [{ data: me }, { data: accepted }] = await Promise.all([db.from('user_profiles').select('role').eq('id', user.id).maybeSingle(), db.rpc('can_add_finds')])
  return accepted === true ? { id: user.id, team: isMarketingTeam(me?.role ?? '') } : null
}

/** Automated posting: an admin's switch on the plan. Off until someone turns it on, and when it can't be read */
export async function postingOn(): Promise<boolean> {
  const { data } = await (createServiceClient() as unknown as SupabaseClient).from('marketing_posting').select('is_on').order('at', { ascending: false }).limit(1).maybeSingle()
  return data?.is_on === true
}
const OFF = 'Automated posting is off. An admin turns it on in the posting plan.'

/** Turned by an admin, as themselves: the database says who may. Off also takes out what waits in Postiz; how many couldn't be */
export async function turn(on: boolean): Promise<{ left: number }> {
  const { error } = await (await createClient() as unknown as SupabaseClient).rpc('marketing_posting_set', { p_on: on })
  if (error) throw new Said(['P0001', '42501'].includes(error.code) ? error.message : 'It couldn’t be saved. Try again.')
  if (on && postizOn()) await sendTrials()
  return { left: on || !postizOn() ? 0 : await takeAllOut() }
}

/** Everything of ours that waits in Postiz comes out. In the plan it stays approved, so it goes back in when posting is on again */
export async function takeAllOut(): Promise<number> {
  await check().catch((e: unknown) => console.error('postiz out', e instanceof Error ? e.message : e))
  const db = createServiceClient()
  const { data, error } = await db.from('marketing_posts').select('id, postiz_id').in('state', ['sending', 'scheduled']).order('post_at').limit(500)
  if (error) throw new Error(error.message)
  let left = data.length
  for (const p of data) {
    // Still on its way there: the hourly look takes it out
    if (!p.postiz_id) continue
    try { await ask(`/posts/${encodeURIComponent(p.postiz_id)}`, { method: 'DELETE' }) } catch { break }
    await db.from('marketing_posts').update({ state: 'cancelled', error: null, checked_at: new Date().toISOString() }).eq('id', p.id)
    left--
  }
  return left
}

export async function channels(): Promise<Channel[]> {
  return channelsOf(await ask('/integrations'), COMMUNITY_NAME)
}

export async function schedule(by: string, assetId: string, channelId: string, at: Date, choice: Choice, of: { plan_id?: string; trial_id?: string } = {}) {
  if (!(at.getTime() > Date.now() + 4 * 60_000)) throw new Said('Choose a time at least five minutes from now.')
  if (at.getTime() > Date.now() + 366 * 86_400_000) throw new Said('That is more than a year away.')
  if (!await postingOn()) throw new Said(OFF)
  const db = createServiceClient()
  const [{ data }, list] = await Promise.all([db.from('marketing_assets').select('*').eq('id', assetId).maybeSingle(), channels()])
  const a = data as Pick<Asset, 'id' | 'name' | 'path' | 'bytes' | 'caption' | 'words' | 'status' | 'reason'> | null
  if (!a) throw new Said('That file is gone.')
  if (a.status === 'draft') throw new Said('Someone on the team approves it first.')
  const channel = list.find(c => c.id === channelId)
  if (!channel) throw new Said('That channel isn’t one of ours in Postiz.')
  if (!channel.ready) throw new Said(`${channel.name} has to be connected again in Postiz first.`)
  const ending = endingOf(a.path), video = ending === 'mp4'
  const no = whyNot(channel.platform, { ending, bytes: a.bytes, caption: a.caption, words: a.words }, choice.story)
  if (no) throw new Said(no)

  // Written down first, so a second tap finds it; the database checks once more that it is approved
  const { data: row, error } = await db.from('marketing_posts').insert({ asset_id: a.id, channel_id: channel.id, channel_name: channel.name, platform: channel.platform, post_at: at.toISOString(), created_by: by, ...(of as object) }).select('id').single()
  if (error) throw new Said(error.code === '23505' ? 'It’s already in the schedule for that channel and time.' : error.code === 'P0001' ? error.message : 'It couldn’t be written down. Try again.')
  let sent = false
  try {
    const { data: signed } = await db.storage.from('marketing').createSignedUrl(a.path, 900)
    if (!signed) throw new Said('The file couldn’t be read. Try again.')
    const file = await ask('/upload-from-url', { method: 'POST', body: JSON.stringify({ url: signed.signedUrl }) }, 60_000) as { id?: string; path?: string }
    if (!file?.id || !file.path) throw new Said('Postiz didn’t take the file.')
    // What was approved is what goes out: read again, because the file took a moment
    const { data: got } = await db.from('marketing_assets').select('*').eq('id', a.id).maybeSingle()
    const now = got as typeof a | null
    if (!now || now.status === 'draft' || now.name !== a.name || now.caption !== a.caption || JSON.stringify(now.words) !== JSON.stringify(a.words)) throw new Said('Someone changed it just now. Look at it again.')
    // Every post gets a link of its own, so what comes of it can be counted. Without one it still goes out
    const said = choice.story ? '' : wordsOn(channel.platform, a), hosts = GROWTH?.hosts ?? []
    const link = GROWTH ? await linkForPost({ post_id: row.id, name: a.name, target: pageIn(said || (a.caption ?? ''), hosts) ?? GROWTH.site, source: channel.platform.split('-')[0], campaign: a.reason }, by) : null
    const words = link && !choice.story ? withLink(channel.platform, said, shortUrl(process.env.NEXT_PUBLIC_APP_URL || '', link.code), hosts, longest(channel.platform)) : said
    // It may have been turned off while the file went over
    if (!await postingOn()) throw new Said(OFF)
    sent = true
    const made = await ask('/posts', { method: 'POST', body: JSON.stringify({
      type: 'schedule', date: at.toISOString(), shortLink: false, tags: [],
      posts: [{ integration: { id: channel.id }, value: [{ content: words, image: [{ id: file.id, path: file.path }] }], settings: settingsFor(channel.platform, channel.platform === 'youtube' ? titleOn(a) : a.name, video, choice) }],
    }) }, 40_000).catch((e: unknown) => { if (e instanceof Said) sent = false; throw e }) as { postId?: string }[]
    const postId = Array.isArray(made) ? made[0]?.postId : undefined
    if (!postId) throw new Error('no post id')
    const { error: kept } = await db.from('marketing_posts').update({ postiz_id: postId, state: 'scheduled', checked_at: new Date().toISOString() }).eq('id', row.id)
    if (kept) throw new Error(kept.message)
  } catch (e) {
    // Once it was on its way and no answer came, it may be there: never tried again by itself
    const why = sent ? UNSURE : e instanceof Said ? e.message : 'Postiz didn’t answer. Try again.'
    if (!(e instanceof Said)) console.error('postiz schedule', e instanceof Error ? e.message : e)
    await db.from('marketing_posts').update(why === OFF ? { state: 'cancelled' } : { state: 'error', error: why }).eq('id', row.id)
    throw new Said(why)
  }
}

/**
 * A post of the plan an admin said yes to, into the schedule of each of its places. What it is about is read once more: when
 * that moved or is off, nobody said yes to that. A place that has it already is left alone, so a second try only adds what is missing
 */
export async function schedulePlanned(by: string, id: string) {
  if (!await postingOn()) throw new Said(OFF)
  const db = createServiceClient()
  const { data: found } = await (db as unknown as SupabaseClient).from('marketing_plan').select('*').eq('id', id).maybeSingle()
  const row = found as PlanRow | null
  if (!row || row.state !== 'yes' || !row.asset_id) throw new Said('An admin says yes to it first.')
  const ctx = await loadPlan(db, row.day, row.day, true)
  const item = ctx && plan([row.day], ctx).find(i => i.row?.id === id)
  if (!item?.asset) throw new Said('It isn’t in the plan any more.')
  if (item.changed) throw new Said(`“${item.topic?.title}” changed since it was planned. Look at it again.`)
  const at = fromWall(`${item.day}T${item.at}`), list = await channels()
  const has = new Set(item.posts.filter(p => p.state !== 'error' || p.error === UNSURE).map(p => p.channel_id))
  const wrong: string[] = []
  let went = item.posts.length > 0 ? has.size : 0
  for (const place of goesTo(item)) {
    const channel = list.find(c => placeOf(c.platform) === place)
    if (!channel) { wrong.push(`${PLATFORM_NAMES[place]} isn’t connected yet.`); continue }
    if (has.has(channel.id)) continue
    try { await schedule(by, item.asset.id, channel.id, at, { story: false, ai: false }, { plan_id: id }); went++ } catch (e) {
      if (!(e instanceof Said)) throw e
      wrong.push(`${PLATFORM_NAMES[place]}: ${e.message}`)
    }
  }
  // One place not connected doesn't hold up the others
  if (!went || wrong.some(w => w.includes(': '))) throw new Said(wrong.join(' ') || 'None of its places takes this file.')
}

const trials = () => (createServiceClient() as unknown as SupabaseClient).from('marketing_trials')

/** The versions of a trial an admin said yes to, each on its own day, to Instagram alone. What is there already is left alone */
export async function scheduleTrial(by: string, id: string) {
  if (!await postingOn()) throw new Said(OFF)
  const db = createServiceClient()
  const { data } = await trials().select('*').eq('id', id).maybeSingle()
  const t = data as Trial | null
  if (t?.state !== 'yes') throw new Said('An admin says yes to it first.')
  const [assets, posts, list] = await Promise.all([db.from('marketing_assets').select('*').in('id', t.assets), db.from('marketing_posts').select('*').eq('trial_id' as never, id), channels()])
  const channel = list.find(c => placeOf(c.platform) === 'instagram')
  if (!channel) throw new Said('Instagram isn’t connected yet.')
  const wrong: string[] = []
  for (const v of toSend(t, versions(t, (assets.data ?? []) as unknown as Asset[], (posts.data ?? []) as never), onOurClock(Date.now()))) {
    try { await schedule(by, v.id, channel.id, fromWall(`${v.day}T${t.at.slice(0, 5)}`), { story: false, ai: false, trial: true }, { trial_id: id }) } catch (e) {
      if (!(e instanceof Said)) throw e
      wrong.push(`${v.letter}: ${e.message}`)
    }
  }
  if (wrong.length) throw new Said(wrong.join(' '))
}
/** Posting was turned on: trials with a yes go in too. What went wrong shows on the trial, and doesn't hold up the switch */
async function sendTrials() {
  const { data } = await trials().select('id, yes_by').eq('state', 'yes')
  for (const t of data ?? []) await scheduleTrial(t.yes_by, t.id).catch((e: unknown) => console.error('postiz trial', e instanceof Error ? e.message : e))
}

export async function cancel(id: string) {
  const db = createServiceClient()
  const { data: p } = await db.from('marketing_posts').select('id, postiz_id, state, post_at').eq('id', id).maybeSingle()
  if (!p?.postiz_id || (p.state !== 'scheduled' && p.state !== 'held')) throw new Said('It isn’t in the schedule any more.')
  await check()
  const { data: now } = await db.from('marketing_posts').select('state, post_at').eq('id', id).maybeSingle()
  if (now?.state === 'cancelled') return
  if (!now || (now.state === 'scheduled' && Date.parse(now.post_at) < Date.now() + 60_000) || (now.state !== 'scheduled' && now.state !== 'held')) throw new Said('It’s already going out or gone out. Take it down on the channel itself.')
  await ask(`/posts/${encodeURIComponent(p.postiz_id)}`, { method: 'DELETE' })
  await db.from('marketing_posts').update({ state: 'cancelled', error: null, checked_at: new Date().toISOString() }).eq('id', id)
}

/** Postiz says something happened to these posts: when one is ours and still waits, we ask it what. How many were */
export async function heard(ids: string[]): Promise<number> {
  const { data, error } = await createServiceClient().from('marketing_posts').select('id').in('postiz_id', ids).in('state', ['scheduled', 'held'])
  if (error) throw new Error(error.message)
  if (data.length) await check()
  return data.length
}

/** Asks Postiz what became of everything that waits, and writes it down: moved, posted (where and when), refused, taken off */
export async function check() {
  const db = createServiceClient()
  const { data } = await db.from('marketing_posts').select('*').in('state', ['sending', 'scheduled', 'held']).limit(500)
  const now = new Date(), stamp = now.toISOString()
  const lost = (data ?? []).filter(p => p.state === 'sending' && now.getTime() - Date.parse(p.created_at) > 5 * 60_000)
  if (lost.length) await db.from('marketing_posts').update({ state: 'error', error: UNSURE, checked_at: stamp }).in('id', lost.map(p => p.id)).eq('state', 'sending')
  const open = (data ?? []).filter(p => p.postiz_id && p.state !== 'sending')
  if (!open.length) return
  // Wide, because someone may have moved it in Postiz's own calendar
  const times = open.map(p => Date.parse(p.post_at)), month = 31 * 86_400_000
  const q = new URLSearchParams({ startDate: new Date(Math.min(...times, now.getTime()) - 3 * month).toISOString(), endDate: new Date(Math.max(...times, now.getTime()) + 13 * month).toISOString() })
  const list = (await ask(`/posts?${q}`) as { posts?: unknown })?.posts
  if (!Array.isArray(list)) throw new Said('Postiz answered something else than a list.')
  for (const p of open) {
    const told = readPost(list, p.postiz_id!)
    const { data: done } = await db.from('marketing_posts').update({ ...(told ?? {}), checked_at: stamp }).eq('id', p.id).eq('state', p.state).select('id')
    // A version on trial is no post yet: the file can still be one
    if (told?.state !== 'published' || !done?.length || (p as { trial_id?: string | null }).trial_id) continue
    const { data: a } = await db.from('marketing_assets').select('posted_where, posted_on').eq('id', p.asset_id).maybeSingle()
    const where = `${platformLabel(p.platform)} (${p.channel_name})`
    const day = new Intl.DateTimeFormat('en-CA', { timeZone: process.env.COMMUNITY_TIME_ZONE || 'UTC', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(told.post_at ?? p.post_at))
    const all = a?.posted_where?.includes(where) ? a.posted_where : [a?.posted_where, where].filter(Boolean).join(', ')
    await db.from('marketing_assets').update({ status: 'posted', posted_where: all.slice(0, 300), posted_on: a?.posted_on ?? day }).eq('id', p.asset_id)
  }
}

/** Likes and views of what went out, a few posts at a time, saved together. How many were read */
export async function readNumbers(): Promise<number> {
  const db = createServiceClient(), now = new Date()
  const numbers = () => (db as unknown as SupabaseClient).from('marketing_post_numbers')
  const { data: posts, error } = await db.from('marketing_posts').select('*').eq('state', 'published').not('postiz_id', 'is', null).gt('post_at', new Date(now.getTime() - 60 * 86_400_000).toISOString()).order('post_at', { ascending: false }).limit(1000)
  if (error) throw new Error(error.message)
  if (!posts.length) return 0
  const { data: had, error: no } = await numbers().select('post_id, views, likes, comments, shares, read_at').in('post_id', posts.map(p => p.id))
  // Before its database file is run
  if (no) { console.error('postiz numbers', no.message); return 0 }
  const before = new Map(((had ?? []) as (Numbers & { post_id: string; read_at: string })[]).map(n => [n.post_id, n]))
  const rows: (Numbers & { post_id: string; read_at: string })[] = []
  for (const p of dueNumbers(posts.map(x => ({ ...x, read_at: before.get(x.id)?.read_at ?? null })), now.getTime())) {
    let told: Numbers | null
    // It had enough, or isn't there: the rest waits for the next hour
    try { told = numbersOf(await ask(`/analytics/post/${encodeURIComponent(p.postiz_id!)}?date=90`)) } catch { break }
    const old = before.get(p.id)
    // What it doesn't tell this time stays as we had it
    rows.push({ post_id: p.id, read_at: now.toISOString(), views: told?.views ?? old?.views ?? null, likes: told?.likes ?? old?.likes ?? null, comments: told?.comments ?? old?.comments ?? null, shares: told?.shares ?? old?.shares ?? null })
  }
  if (!rows.length) return 0
  const { error: kept } = await numbers().upsert(rows)
  if (kept) throw new Error(kept.message)
  // A version's numbers about three days after it went out stay with its trial, so the next day's version compares
  for (const r of rows) {
    const p = posts.find(x => x.id === r.post_id) as unknown as { asset_id: string; post_at: string; trial_id?: string | null }
    if (!p.trial_id || (r.views == null && r.likes == null) || now.getTime() - Date.parse(p.post_at) < COMPARE * 3_600_000) continue
    const { data: t } = await trials().select('first').eq('id', p.trial_id).maybeSingle()
    if (t && !t.first[p.asset_id]) await trials().update({ first: { ...t.first, [p.asset_id]: { views: r.views, likes: r.likes } } }).eq('id', p.trial_id)
  }
  return rows.length
}
