import { fmtDate } from '@/core/lib/format'
import type { Fits } from './lib'

/** How a post fits the bigger picture, in one line: on the plan, in the post and in the week's PDF */
export function fitsText(f: Fits): string {
  switch (f.k) {
    case 'said': return f.text
    case 'step': return f.now ? `Helps “${f.title}”, which we’re working on now.` : `Helps “${f.title}”, which comes next.`
    case 'year': return f.on ? `Part of ${f.title}, which runs until ${fmtDate(f.to, 'day')}.` : `Leads up to ${f.title}, which starts on ${fmtDate(f.from, 'day')}.`
    case 'event': return f.same ? 'Tells people what’s on here that day.' : `Tells people in time about ${f.title}, on ${fmtDate(f.day, 'weekday')}.`
    case 'week': return 'Part of our week. It shows what living here is like.'
    case 'reason': return `What it’s for: ${f.reason}.`
    case 'life': return 'Shows real life here, so people can picture themselves in it.'
  }
}
