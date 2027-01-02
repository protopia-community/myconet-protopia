import assert from 'node:assert/strict'
import { test } from 'node:test'
import { needsMp4, room } from './mp4.ts'

test('a MOV, or a clip that is too big, is made into an MP4', () => {
  assert.equal(needsMp4('video/quicktime', 10), true)
  assert.equal(needsMp4('video/mp4', 10), false)
  assert.equal(needsMp4('video/mp4', 60 * 1024 * 1024), true)
  assert.equal(needsMp4('image/jpeg', 60 * 1024 * 1024), false)
})

test('the longer the clip, the less each second gets, until it no longer fits', () => {
  const at = (s: number) => room(s, 20_000_000)!
  assert.deepEqual(at(15), { bits: 8_000_000, side: 1080 })
  assert.ok(at(40).bits < 5_000_000 && at(40).side === 1080)
  assert.equal(at(90).side, 720)
  for (const s of [15, 40, 90, 160]) assert.ok((at(s).bits + 128_000) * s / 8 <= 25 * 1024 * 1024)
  assert.equal(room(400, 20_000_000), null)
  assert.equal(room(0, 1), null)
  // Never more than the clip has itself
  assert.equal(room(10, 3_000_000)!.bits, 3_000_000)
})
