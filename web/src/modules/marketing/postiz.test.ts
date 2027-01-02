// Run: cd web && npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { channelsOf, dueCheck, dueNumbers, nextPost, noticed, numbersOf, readPost, settingsFor, titleOn, whyNot, wordsFor, wordsOn, type Post } from './postiz.ts'

const png = { ending: 'png', bytes: 1000, caption: 'Hello' }
const post = (over: Partial<Post> = {}): Post => ({ id: '1', asset_id: 'a', channel_id: 'c', channel_name: 'Ours', platform: 'instagram', post_at: '2027-01-06T14:00:00.000Z', state: 'scheduled', error: null, url: null, checked_at: '2027-01-06T13:30:00.000Z', ...over })

test('only channels in the community’s own group', () => {
  const list = channelsOf([
    { id: '1', name: 'Ours', identifier: 'instagram', customer: { name: 'our place ' } },
    { id: '2', name: 'A company', identifier: 'linkedin-page', customer: { name: 'Company' } },
    { id: '3', name: 'No group', identifier: 'instagram' },
    { id: '4', name: 'Old', identifier: 'facebook', refreshNeeded: true, customer: { name: 'Our Place' } },
    { id: '5', name: 'Unknown kind', identifier: 'skool', customer: { name: 'Our Place' } },
  ], 'Our Place')
  assert.deepEqual(list.map(c => [c.id, c.ready]), [['1', true], ['4', false]])
  assert.deepEqual(channelsOf({ error: 'x' }, 'Our Place'), [])
})
test('what a channel doesn’t take is said before it’s sent', () => {
  assert.equal(whyNot('instagram', png, false), null)
  assert.match(whyNot('youtube', png, false)!, /clips/)
  assert.match(whyNot('instagram', { ...png, ending: 'mov' }, false)!, /MP4/)
  assert.match(whyNot('threads', { ...png, caption: 'x'.repeat(501) }, false)!, /500/)
  assert.equal(whyNot('instagram', { ...png, caption: 'x'.repeat(3000) }, true), null)
  assert.match(whyNot('facebook', png, true)!, /stories/)
  assert.ok(whyNot('skool', png, false))
})
test('LinkedIn gets the words without the hashtags', () => {
  const words = 'Half an idea is enough.\n\nLink in bio.\n\n#incubator #costarica'
  assert.equal(wordsFor('instagram', words), words)
  assert.equal(wordsFor('linkedin-page', words), 'Half an idea is enough.\n\nLink in bio.')
  assert.equal(wordsFor('linkedin', 'Come by. #mud #jungle'), 'Come by.')
  assert.equal(wordsFor('linkedin', 'Come by #mud #jungle'), 'Come by')
  assert.equal(wordsFor('linkedin', 'We build with #mud every week, #1 on the list'), 'We build with mud every week, #1 on the list')
  assert.equal(wordsFor('linkedin', 'See https://example.test/#place'), 'See https://example.test/#place')
  assert.equal(wordsFor('linkedin', '#niñez #construcción'), '')
  assert.equal(wordsFor('linkedin', null), '')
  assert.equal(whyNot('linkedin', { ...png, caption: `${'x'.repeat(2995)} #one #two` }, false), null)
})
test('each platform gets its own settings', () => {
  assert.deepEqual(settingsFor('instagram', 'Gold', false, { story: true, ai: true }), { __type: 'instagram', post_type: 'story', made_with_ai: true })
  assert.deepEqual(settingsFor('instagram', 'Gold', true, { story: false, ai: false, trial: true }), { __type: 'instagram', post_type: 'post', is_trial_reel: true, graduation_strategy: 'MANUAL' })
  assert.equal('is_trial_reel' in settingsFor('tiktok', 'Gold', true, { story: false, ai: false, trial: true }), false)
  assert.deepEqual(settingsFor('linkedin-page', 'Gold', false, { story: false, ai: true }), { __type: 'linkedin-page' })
  assert.equal(settingsFor('tiktok', 'Gold', true, { story: false, ai: true }).video_made_with_ai, true)
  assert.equal('video_made_with_ai' in settingsFor('tiktok', 'Gold', false, { story: false, ai: true }), false)
})
test('what Postiz says is read back', () => {
  const list = [{ id: 'p', state: 'PUBLISHED', publishDate: '2027-01-06T14:00:00Z', releaseURL: 'https://example.test/p' }, { id: 'e', state: 'ERROR', error: 'No' }, { id: 'j', state: 'QUEUE', releaseURL: 'javascript:1' }]
  assert.deepEqual(readPost(list, 'p'), { state: 'published', error: null, url: 'https://example.test/p', post_at: '2027-01-06T14:00:00.000Z' })
  assert.equal(readPost(list, 'e')?.error, 'No')
  assert.equal(readPost(list, 'j')?.state, 'scheduled')
  assert.equal(readPost(list, 'gone')?.state, 'cancelled')
  assert.equal(readPost([{ id: 'x', state: 'NEW THING' }], 'x'), null)
})
test('Postiz is asked when its time has come, or once an hour', () => {
  const at = (t: string) => Date.parse(`2027-01-06T${t}:00Z`)
  assert.equal(dueCheck([post()], at('13:50')), false)
  assert.equal(dueCheck([post()], at('14:01')), true)
  assert.equal(dueCheck([post({ checked_at: '2027-01-06T14:00:30.000Z' })], at('14:01')), false)
  assert.equal(dueCheck([post({ post_at: '2027-02-01T14:00:00.000Z' })], at('14:31')), true)
  assert.equal(dueCheck([post({ state: 'published' })], at('20:00')), false)
})
test('the next post of a file', () => {
  assert.equal(nextPost([post({ id: '2', post_at: '2027-01-08T14:00:00.000Z' }), post(), post({ id: '3', state: 'error', post_at: '2027-01-01T14:00:00.000Z' })], 'a')?.id, '1')
  assert.equal(nextPost([], 'a'), null)
})
test('a notice from Postiz only gives the numbers of its posts', () => {
  assert.deepEqual(noticed([{ id: 'cm1', state: 'PUBLISHED' }, { id: 'cm1' }, { id: 'cm2' }]), ['cm1', 'cm2'])
  assert.deepEqual(noticed({ id: 'cm1' }), ['cm1'])
  assert.deepEqual(noticed([null, 'x', {}, { id: 5 }, { id: 'a,b' }, { id: 'a)b' }, { id: '' }]), [])
  assert.deepEqual(noticed(null), [])
  assert.equal(noticed(Array.from({ length: 50 }, (_, n) => ({ id: `p${n}` }))).length, 20)
})
const m = (label: string, ...data: number[]) => ({ label, data: data.map(n => ({ total: String(n), date: '2027-01-06' })), percentageChange: 0 })
test('likes and views, whatever each platform calls them', () => {
  assert.deepEqual(numbersOf([{ ...m('Views', 120), total: '120' }, m('Reach', 90), m('Likes', 7), m('Comments', 0), m('Saves', 2)]), { views: 120, likes: 7, comments: 0, shares: null })
  assert.deepEqual(numbersOf([m('Impressions', 10, 20), m('Reactions', 3), m('Shares', 1)]), { views: 30, likes: 3, comments: null, shares: 1 })
  assert.deepEqual(numbersOf([{ ...m('Plays', 5, 9), aggregation: 'latest' }]), { views: 9, likes: null, comments: null, shares: null })
  assert.equal(numbersOf([m('Views', 4), m('Impressions', 9)])!.views, 4)
})
test('no answer isn’t 0', () => {
  for (const x of [[], { missing: true }, null, [m('Views')], [{ label: 'Likes', data: 'x' }], [{ label: 'Views', total: '-3' }], [m('Clicks', 4)]]) assert.equal(numbersOf(x), null)
})
test('a new post is looked at often, an old one seldom, ten at most', () => {
  const now = Date.parse('2027-03-01T12:00:00Z'), ago = (h: number) => new Date(now - h * 3_600_000).toISOString()
  const p = (post: number, read: number | null) => ({ post_at: ago(post), read_at: read === null ? null : ago(read) })
  const due = (post: number, read: number | null) => dueNumbers([p(post, read)], now).length === 1
  assert.deepEqual([due(0.5, null), due(2, null), due(10, 3), due(10, 6), due(100, 6), due(100, 24), due(500, 24), due(500, 168), due(1500, null)], [false, true, false, true, false, true, false, true, false])
  const many = dueNumbers([...Array.from({ length: 15 }, () => p(200, 30)), p(5, null)], now)
  assert.equal(many.length, 10)
  assert.equal(many[0].read_at, null)
})

test('a channel gets its own words, or those for everywhere', () => {
  const a = { name: 'The porch', caption: 'Come by. #mud #jungle', words: { tiktok: 'Short', linkedin: 'Ours #here', youtube_title: 'A porch in the jungle' } }
  assert.equal(wordsOn('tiktok', a), 'Short')
  assert.equal(wordsOn('instagram-standalone', a), 'Come by. #mud #jungle')
  assert.equal(wordsOn('linkedin-page', { ...a, words: {} }), 'Come by.')
  assert.equal(wordsOn('facebook', { ...a, words: { facebook: '' } }), '')
  assert.equal(wordsOn('facebook', { caption: null }), '')
  assert.equal(titleOn(a), 'A porch in the jungle')
  assert.equal(titleOn({ name: 'The porch' }), 'The porch')
  assert.match(whyNot('threads', { ending: 'jpg', bytes: 1, caption: 'x', words: { threads: 'y'.repeat(501) } }, false)!, /too long for Threads/)
  assert.equal(whyNot('threads', { ending: 'jpg', bytes: 1, caption: 'y'.repeat(501), words: { threads: 'y' } }, false), null)
})
