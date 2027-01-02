// Run: cd web && npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { onePage, plainText, wrap, type Line } from './pdf.ts'

const text = (b: Uint8Array) => Buffer.from(b).toString('latin1')
test('one page, with accents and quotes, and brackets that stay text', () => {
  const out = text(onePage([{ k: 'title', text: 'Año (uno) \u{1F3AC}' }, { k: 'row', label: 'Why', text: '“Yes”' }], 'Films'))
  assert.ok(out.startsWith('%PDF-1.4') && out.endsWith('%%EOF\n') && out.includes('/Count 1'))
  assert.ok(out.includes('A\\361o \\(uno\\)') && out.includes('\\223Yes\\224') && !out.includes('\u{1F3AC}'))
  // Every object is where the table says
  const at = [...out.matchAll(/^(\d{10}) 00000 n $/gm)].map(m => +m[1])
  at.forEach((n, i) => assert.ok(out.slice(n).startsWith(`${i + 1} 0 obj`)))
})
test('what is long still fits on it', () => {
  const lines: Line[] = Array.from({ length: 60 }, () => ({ k: 'text', text: 'One moment of the day, as it really was, told by someone who was there and saw all of it happen.' }))
  const ys = [...text(onePage(lines, 'x')).matchAll(/ ([\d.-]+) Td/g)].map(m => +m[1])
  assert.ok(Math.min(...ys) > 30)
})
test('lines break between words, and a long address anywhere', () => {
  assert.deepEqual(wrap('aa bb cc', 10, 26), ['aa bb', 'cc'])
  assert.ok(wrap('x'.repeat(200), 10, 100).length > 5)
  assert.equal(plainText('Łódź  ok'), 'ódz ok')
})
