import { test } from 'node:test'
import assert from 'node:assert/strict'
import type { Item } from '@/modules/money/lib'
import { countOf, find, isLate, nextSteps, offerOf, pillarOf, readCounts, readSales, sortKey, span, split, type Deal } from './lib.ts'

const item = (over: Partial<Item>): Item => ({ key: 'k', kind: 'entry', id: 'e1', dir: 'in', category: 'events', what: 'x', note: null, on: '2027-01-02', month: '2027-01-01', amount: 100, currency: 'USD', usd: 100, state: 'done', ...over })
const deal = (over: Partial<Deal>): Deal => ({ id: 'd', name: 'A yoga school', offer: 'immersion', channel_type: null, channel: null, status: 'new', owner: null, next_step: null, next_on: null, value: null, last_contact: null, notes: null, source: null, source_url: null, created_at: '', updated_at: '', ...over })
const s = { sorted: { 'entry:e2': 'micro_event', 'stay:s2': 'immersion' }, stays: { s1: 'coliving', s2: 'coliving', s3: null } }

test('someone’s word comes before what the stay is, and nothing is guessed', () => {
  assert.equal(offerOf(item({ kind: 'stay', stay: 's1' }), s), 'coliving')
  assert.equal(offerOf(item({ kind: 'due', stay: 's2' }), s), 'immersion')
  assert.equal(offerOf(item({ kind: 'stay', stay: 's3' }), s), null)
  assert.equal(offerOf(item({ id: 'e1' }), s), null)
  assert.equal(offerOf(item({ id: 'e1', category: 'grant' }), s), 'other')
  assert.equal(offerOf(item({ kind: 'laundry', id: 'l' }), s), 'other')
  assert.equal(sortKey(item({ kind: 'laundry', id: 'l' })), null)
})
test('every amount is in exactly one part', () => {
  const r = split([item({ kind: 'stay', stay: 's1', usd: 50 }), item({ id: 'e2', usd: 30, state: 'ahead' }), item({ id: 'e1', usd: 7 }), item({ kind: 'laundry', id: 'l', usd: 3 }), item({ dir: 'out', usd: 999 }), item({ usd: null, currency: 'CRC' })], s)
  const sum = (p: { done: number; ahead: number }) => p.done + p.ahead
  assert.deepEqual(r.total, { done: 60, ahead: 30 })
  assert.equal(r.pillars.reduce((n, p) => n + sum(p), 0) + sum(r.other) + sum(r.unsorted), 90)
  assert.equal(r.pillars.find(p => p.key === 'b2b2c')!.ahead, 30)
  assert.equal(r.apart, 1)
})
test('the months of a period', () => {
  assert.deepEqual(span('month', '2027-01-15'), ['2027-01-01', '2027-01-01'])
  assert.deepEqual(span('quarter', '2027-01-15'), ['2026-11-01', '2027-01-01'])
  assert.deepEqual(span('next', '2027-01-15'), ['2027-01-01', '2027-12-01'])
})
test('late only while it’s open', () => {
  assert.equal(isLate(deal({ next_on: '2027-01-01' }), '2027-01-02'), true)
  assert.equal(isLate(deal({ next_on: '2027-01-02' }), '2027-01-02'), false)
  assert.equal(isLate(deal({ next_on: '2027-01-01', status: 'lost' }), '2027-01-02'), false)
})
test('finding, and what comes next', () => {
  const all = [deal({ id: '1', next_step: 'Call' }), deal({ id: '2', offer: null, status: 'online', channel: 'Map of farms' }), deal({ id: '3', offer: 'offsite', next_on: '2027-01-05' }), deal({ id: '4' })]
  assert.deepEqual(find(all, { pillar: 'none', group: null, words: '' }).map(d => d.id), ['2'])
  assert.deepEqual(find(all, { pillar: null, group: 'open', words: 'yoga call' }).map(d => d.id), ['1'])
  assert.deepEqual(nextSteps(all).map(d => d.id), ['3', '1'])
})
test('reading the database', () => {
  assert.equal(readSales(null), null)
  assert.equal(readSales({ today: 'x', deals: [{ value: '12.5' }], sorted: {}, goals: { b2c: '10' }, stays: {} })!.deals[0].value, 12.5)
  const c = readCounts({ deals: [{ offer: 'immersion', status: 'won', n: 2 }, { offer: null, status: 'new', n: 3 }], overdue: 1 })!
  assert.equal(countOf(c, 'won', 'b2b2c'), 2); assert.equal(countOf(c, 'open'), 3); assert.equal(countOf(c, 'open', 'b2c'), 0)
  assert.equal(pillarOf('other'), null)
})
