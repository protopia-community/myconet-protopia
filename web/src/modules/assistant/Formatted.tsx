import Link from 'next/link'
import type { ReactNode } from 'react'

const LINK = /\[([^\]]+)\]\((\/(?![/\\])[^\s)]*|https:\/\/[^\s)]+)\)/
const INLINE = new RegExp(`(${LINK.source}|\\*\\*[^*]+\\*\\*|\`[^\`]+\`|(?<![*\\w])\\*[^*\\s][^*]*\\*(?!\\w))`)

/** Bold, slanted, code, and links to the portal or to a https address; anything else stays the words it is */
function inline(text: string): ReactNode[] {
  const out: ReactNode[] = []
  let rest = text
  for (let m = INLINE.exec(rest); m; m = INLINE.exec(rest)) {
    if (m.index) out.push(rest.slice(0, m.index))
    const s = m[0], key = out.length
    if (m[2]) out.push(m[3].startsWith('/') ? <Link key={key} href={m[3]} prefetch={false}>{m[2]}</Link> : <a key={key} href={m[3]} target="_blank" rel="noopener noreferrer">{m[2]}</a>)
    else if (s.startsWith('**')) out.push(<strong key={key}>{inline(s.slice(2, -2))}</strong>)
    else if (s.startsWith('`')) out.push(<code key={key}>{s.slice(1, -1)}</code>)
    else out.push(<em key={key}>{s.slice(1, -1)}</em>)
    rest = rest.slice(m.index + s.length)
  }
  if (rest) out.push(rest)
  return out
}
const cells = (row: string) => row.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim())

/** The assistant's light markdown as React elements (never as HTML): paragraphs, lists, headings and small tables */
export function Formatted({ text }: { text: string }) {
  const blocks: ReactNode[] = []
  const lines = text.split('\n')
  for (let i = 0; i < lines.length;) {
    const line = lines[i].trim(), key = blocks.length
    const item = /^(?:[-•*]|(\d+)[.)])\s+(.*)/.exec(line)
    if (item) {
      const numbered = !!item[1], items: ReactNode[] = []
      for (let m: RegExpExecArray | null; i < lines.length && (m = /^(\s*)(?:[-•*]|(\d+)[.)])\s+(.*)/.exec(lines[i])); i++) items.push(<li key={i} className={m[1].length > 1 ? 'in' : undefined}>{inline(m[3])}</li>)
      blocks.push(numbered ? <ol key={key} start={Number(item[1])}>{items}</ol> : <ul key={key}>{items}</ul>)
    } else if (line.startsWith('|') && /^\|?[\s:|-]+\|?$/.test(lines[i + 1]?.trim() ?? '') && lines[i + 1].includes('-')) {
      const head = cells(line), rows: string[][] = []
      for (i += 2; i < lines.length && lines[i].trim().startsWith('|'); i++) rows.push(cells(lines[i]))
      blocks.push(<div key={key} className="asst-table"><table><thead><tr>{head.map((h, n) => <th key={n}>{inline(h)}</th>)}</tr></thead><tbody>{rows.map((r, n) => <tr key={n}>{r.map((c, k) => <td key={k}>{inline(c)}</td>)}</tr>)}</tbody></table></div>)
    } else {
      if (/^(-{3,}|\*{3,})$/.test(line)) blocks.push(<hr key={key} />)
      else if (/^#+\s/.test(line)) blocks.push(<p key={key}><strong>{inline(line.replace(/^#+\s*/, '').replace(/\*\*/g, ''))}</strong></p>)
      else if (line) blocks.push(<p key={key}>{inline(line)}</p>)
      i++
    }
  }
  return <>{blocks}</>
}
