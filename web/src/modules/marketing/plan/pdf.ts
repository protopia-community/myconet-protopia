/**
 * One A4 page of plain text as a PDF, without a library: Helvetica is in every reader, so nothing is embedded. Only what the
 * week's films need (brief.ts): headings, label and text, bullets, rules. What's too long is drawn smaller, so it stays one page.
 */
export type Line = { k: 'title'; text: string } | { k: 'head'; text: string } | { k: 'text'; text: string } | { k: 'item'; text: string } | { k: 'row'; label: string; text: string } | { k: 'small'; text: string } | { k: 'rule' }

/** Widths of Helvetica and its bold, from space to ~, in thousandths */
const N = '278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584'.split(',').map(Number)
const B = '278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584'.split(',').map(Number)
/** What Windows-1252 has outside Latin-1 */
const WIN: Record<string, number> = { '€': 128, '‚': 130, '„': 132, '…': 133, '‘': 145, '’': 146, '“': 147, '”': 148, '•': 149, '–': 150, '—': 151, '™': 153, 'š': 154, 'œ': 156, 'ž': 158 }

const code = (c: string) => WIN[c] ?? (c.charCodeAt(0) < 256 && c.length === 1 ? c.charCodeAt(0) : null)
/** What the font doesn't have: without its accent, or left out (an emoji) */
export const plainText = (s: string) => [...s.normalize('NFC')].map(c => (code(c) !== null ? c : [...c.normalize('NFD')].filter(x => code(x) !== null).join(''))).join('').replace(/\s+/g, ' ').trim()
const wide = (s: string, size: number, bold: boolean) => [...s].reduce((n, c) => { const k = c.normalize('NFD').charCodeAt(0); return n + ((bold ? B : N)[k - 32] ?? (c === '’' || c === '‘' ? 222 : 556)) }, 0) * size / 1000

export function wrap(text: string, size: number, width: number, bold = false): string[] {
  const out: string[] = []
  let line = ''
  for (let w of plainText(text).split(' ')) {
    if (line && wide(`${line} ${w}`, size, bold) > width) { out.push(line); line = '' }
    // One word wider than the page, such as an address
    while (!line && wide(w, size, bold) > width) { let n = w.length - 1; while (n > 1 && wide(w.slice(0, n), size, bold) > width) n--; out.push(w.slice(0, n)); w = w.slice(n) }
    line = line ? `${line} ${w}` : w
  }
  if (line) out.push(line)
  return out
}

const W = 595, H = 842, X = 50, LABEL = 74
const LOOK = { title: [21, true, 0, 10], head: [15.5, true, 8, 6], text: [11.5, false, 0, 6], item: [11.5, false, 1, 2], row: [11.5, false, 3, 3], small: [10, false, 2, 2] } as const

function draw(lines: Line[], scale: number): { ops: string; end: number } {
  let y = H - 52
  const ops: string[] = []
  const put = (s: string, x: number, size: number, bold: boolean) => ops.push(`BT /${bold ? 'F2' : 'F1'} ${size.toFixed(2)} Tf ${x} ${y.toFixed(1)} Td (${[...s].map(c => { const n = code(c)!; return c === '(' || c === ')' || c === '\\' ? `\\${c}` : n > 126 || n < 32 ? `\\${n.toString(8).padStart(3, '0')}` : c }).join('')}) Tj ET`)
  for (const l of lines) {
    if (l.k === 'rule') { y -= 6 * scale; ops.push(`0.8 w 0.82 G ${X} ${y.toFixed(1)} m ${W - X} ${y.toFixed(1)} l S`); y -= 12 * scale; continue }
    const [s, bold, before, after] = LOOK[l.k], size = s * scale, lead = size * 1.38, in_ = l.k === 'row' ? LABEL : l.k === 'item' ? 14 : 0
    y -= before * scale
    wrap(l.text, size, W - 2 * X - in_, bold).forEach((t, n) => {
      y -= lead
      if (!n && l.k === 'row') put(plainText(l.label), X, size, true)
      if (!n && l.k === 'item') put('•', X + 2, size, false)
      put(t, X + in_, size, bold)
    })
    y -= after * scale
  }
  return { ops: ops.join('\n'), end: y }
}

export function onePage(lines: Line[], title: string): Uint8Array<ArrayBuffer> {
  let page = draw(lines, 1)
  for (let s = 0.95; page.end < 40 && s > 0.45; s -= 0.05) page = draw(lines, s)
  const name = [...plainText(title)].map(c => c.charCodeAt(0) < 127 && !'()\\'.includes(c) ? c : ' ').join('')
  const parts = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>`,
    `<< /Length ${page.ops.length} >>\nstream\n${page.ops}\nendstream`,
    ...['Helvetica', 'Helvetica-Bold'].map(f => `<< /Type /Font /Subtype /Type1 /BaseFont /${f} /Encoding /WinAnsiEncoding >>`), `<< /Title (${name}) >>`]
  let out = '%PDF-1.4\n'
  const at = parts.map((p, n) => { const here = out.length; out += `${n + 1} 0 obj\n${p}\nendobj\n`; return here })
  const ref = out.length
  out += `xref\n0 ${parts.length + 1}\n0000000000 65535 f \n${at.map(n => `${String(n).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size ${parts.length + 1} /Root 1 0 R /Info 7 0 R >>\nstartxref\n${ref}\n%%EOF\n`
  // Only plain characters by now, so a character is a byte
  return Uint8Array.from(out, c => c.charCodeAt(0))
}
