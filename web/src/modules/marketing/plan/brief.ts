import { fmtDate, fmtDateRange } from '@/core/lib/format'
import { tr } from '@/core/i18n/current'
import { fits, plus, type Item, type Program } from './lib'
import type { Line } from './pdf'
import { fitsText } from './words'

/** A week's films for whoever makes them, short enough for one page */
export function weekBrief(items: Item[], p: Program, who: string | null, monday: string): { title: string; lines: Line[] } {
  const days = tr(fmtDateRange(monday, plus(monday, 6), { year: false }))
  const title = `${who ? tr(`Videos by ${who}`) : tr('Videos')}, ${days}`
  const mine = items.filter(i => i.row?.state !== 'skipped' && i.topic)
  const lines: Line[] = [{ k: 'title', text: title }]
  for (const i of mine) {
    const d = i.idea
    lines.push({ k: 'rule' }, { k: 'head', text: i.topic!.title })
    if (d?.what) lines.push({ k: 'text', text: d.what })
    const make = d?.make ?? (i.topic!.from ? tr(`That day at ${i.topic!.from}`) : null)
    if (make) lines.push({ k: 'row', label: tr('Make it'), text: make })
    lines.push({ k: 'row', label: tr('Goes out'), text: `${tr(fmtDate(i.day, 'weekday'))}, ${i.at}` })
    if (i.asset) lines.push({ k: 'row', label: tr('Video'), text: tr('It’s in already.') })
    for (const s of d?.shots ?? []) lines.push({ k: 'item', text: s })
    lines.push({ k: 'row', label: tr('Why'), text: tr(fitsText(fits(i, p))) })
    if (d?.needs) lines.push({ k: 'row', label: tr('Needs'), text: d.ask_by ? `${d.needs} ${tr(`Ask by ${fmtDate(d.ask_by, 'weekday')}.`)}` : d.needs })
    if (i.row?.note) lines.push({ k: 'row', label: tr('Note'), text: i.row.note })
  }
  if (!mine.length) lines.push({ k: 'text', text: tr('Nothing is planned for this week yet.') })
  lines.push({ k: 'rule' }, { k: 'small', text: tr('Ask everyone who can be recognised. Can’t make one? Say so, and another one takes its place.') })
  return { title, lines }
}
