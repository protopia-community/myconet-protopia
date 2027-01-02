import { test } from 'node:test'
import assert from 'node:assert/strict'
import { blank, FIFTH, inPlan, reach, slotFor, themesOf, weeks, type Planned } from './lib.ts'

test('each week is in one month', () => {
  assert.deepEqual(weeks('2027-01-01'), ['2027-01-04', '2027-01-11', '2027-01-18', '2027-01-25'])
  assert.deepEqual(weeks('2027-02-01'), ['2027-02-01', '2027-02-08', '2027-02-15', '2027-02-22'])
  assert.equal(weeks('2027-03-01').length, 5)
  assert.deepEqual(reach('2027-01-01'), ['2027-01-04', '2027-01-31'])
})
test('a new month has the same shape, and keeps what is there', () => {
  const m = blank('2027-03-01', ['A', 'B', 'C', 'D'], [{ day: '2027-03-02', purpose: 'educate' }])
  assert.equal(m.length, 19)
  assert.deepEqual(m[0], { day: '2027-03-04', theme: 'A', purpose: 'sell', state: 'idea' })
  assert.equal(m.at(-1)!.theme, FIFTH)
  assert.deepEqual(themesOf(blank('2027-01-01', ['A', 'B', 'C', 'D'], []), '2027-01-01'), ['A', 'B', 'C', 'D'])
})
test('what’s in the posting plan stays as it is', () => {
  const plan: Planned[] = [{ day: '2027-01-12', slot: 'auto', topic: 'Lunch', asset: null, state: 'yes' }, { day: '2027-01-14', slot: 'film', topic: null, asset: null, state: 'open' }, { day: '2027-01-15', slot: 'people', topic: 'Art night', asset: null, state: 'open' }, { day: '2027-01-16', slot: 'auto', topic: null, asset: null, state: 'skipped' }]
  assert.equal(slotFor({ format: 'Reel' }), 'film'); assert.equal(slotFor({ format: 'Carousel' }), 'auto')
  assert.deepEqual(inPlan({ day: '2027-01-12', topic: 'Cacao', format: 'Carousel' }, plan), { is: 'taken', by: 'Lunch', yes: true })
  assert.deepEqual(inPlan({ day: '2027-01-12', topic: 'Cacao', format: 'Reel' }, plan), { is: 'free' })
  assert.deepEqual(inPlan({ day: '2027-01-14', topic: 'Cacao', format: 'Reel' }, plan), { is: 'free' })
  assert.deepEqual(inPlan({ day: '2027-01-15', topic: 'art night ', format: 'Reel' }, plan), { is: 'there' })
  assert.equal(inPlan({ day: '2027-01-16', topic: 'Cacao', format: null }, plan).is, 'taken')
})
