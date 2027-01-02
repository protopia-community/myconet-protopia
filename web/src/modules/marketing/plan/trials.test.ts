import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Asset } from '../assets.ts'
import { UNSURE, type Post, type PostState } from '../postiz.ts'
import { best, toSend, trialStand, versions, type Trial } from './trials.ts'

const asset = (id: string, over: Partial<Asset> = {}) => ({ id, name: id, path: `u/${id}.mp4`, caption: 'Words', nobody: true, ...over }) as Asset
const trial = (over: Partial<Trial> = {}): Trial => ({ id: 't', name: 'Rain', assets: ['a', 'b', 'c'], day: '2027-01-11', at: '15:00:00', people_ok: false, state: 'yes', picked: null, first: {}, ...over })
const post = (asset_id: string, state: PostState, over: Partial<Post & { trial_id: string }> = {}) => ({ id: `p${asset_id}`, asset_id, channel_id: 'c', channel_name: 'c', platform: 'instagram', post_at: '', state, error: null, url: null, checked_at: '', trial_id: 't', ...over })
const all = [asset('a'), asset('b'), asset('c')]

test('one version a day, in order', () => {
  const vs = versions(trial(), all, [post('a', 'published'), post('b', 'scheduled', { trial_id: 'other' })])
  assert.deepEqual(vs.map(v => [v.letter, v.day, v.post?.state ?? null]), [['A', '2027-01-11', 'published'], ['B', '2027-01-12', null], ['C', '2027-01-13', null]])
})
test('what still goes to Postiz: not before the yes, not what is over, and never twice', () => {
  const now = '2027-01-11T16:00', ids = (t: Trial, ps: ReturnType<typeof post>[]) => toSend(t, versions(t, all, ps), now).map(v => v.id)
  assert.deepEqual(ids(trial({ state: 'open' }), []), [])
  assert.deepEqual(ids(trial(), []), ['b', 'c'])
  assert.deepEqual(ids(trial(), [post('b', 'error', { error: UNSURE }), post('c', 'error', { error: 'No' })]), ['c'])
})
test('where a trial stands', () => {
  const on = (t: Trial, ps: ReturnType<typeof post>[] = [], now = '2027-01-10T12:00', as = all) => trialStand(t, versions(t, as, ps), now)
  assert.equal(on(trial({ state: 'open' })), 'ask')
  assert.equal(on(trial({ state: 'open' }), [], undefined, [asset('a', { caption: ' ' }), all[1], all[2]]), 'words')
  assert.equal(on(trial({ state: 'open' }), [], undefined, [asset('a', { nobody: false }), all[1], all[2]]), 'people')
  assert.equal(on(trial()), 'yes')
  assert.equal(on(trial(), [], '2027-01-11T15:00'), 'late')
  const n = { views: 10, likes: 1 }
  assert.equal(on(trial({ first: { a: n, b: n } }), [post('a', 'published'), post('b', 'published'), post('c', 'published')], '2027-01-15T12:00'), 'out')
  assert.equal(on(trial({ first: { a: n, b: n, c: n } }), [post('a', 'published'), post('b', 'published'), post('c', 'published')], '2027-01-16T16:00'), 'compare')
  // One that Instagram refused doesn't hold up the others
  assert.equal(on(trial({ first: { a: n, b: n } }), [post('a', 'published'), post('b', 'published'), post('c', 'error')], '2027-01-16T16:00'), 'compare')
  assert.equal(on(trial({ state: 'stopped', first: { a: n } }), [post('a', 'published')], '2027-01-16T16:00'), 'stopped')
})
test('the best one is seen most, and close is said', () => {
  const of = (first: Trial['first']) => best(versions(trial({ first }), all, []))
  assert.equal(of({ a: { views: 10, likes: 9 } }), null)
  assert.equal(of({ a: { views: 0, likes: 0 }, b: { views: 0, likes: 0 } }), null)
  assert.deepEqual([of({ a: { views: 100, likes: 1 }, b: { views: 300, likes: 1 } })].map(b => [b!.version.id, b!.close]), [['b', false]])
  assert.equal(of({ a: { views: 290, likes: 1 }, b: { views: 300, likes: 1 } })!.close, true)
})
