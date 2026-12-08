'use client'
import { CircleSeal } from '@/core/components/v4/CircleSeal'

import { useEffect, useRef } from 'react'
import type { CalendarEvent, EventRsvp } from './types'
import {
  DAY_LABELS, WEEK_LABELS, addDays, dayKey, fmtDayLong, fmtEventWhen, fmtTime, groupByDay, isPast,
  monthGrid, sameDay, startOfDay, wall, weekDays,
} from './lib/calendar'
import { EventCard } from './CalendarReview'
import { InlineIcon } from '@/core/components/v4'

// Moved to lib/colors.ts so the design-review cards can share them; re-exported for the existing imports
export { eventColor, categoryColor } from './lib/colors'
import { eventColor, categoryColor, eventTint, displayTitle } from './lib/colors'
import { fmtDate } from '@/core/lib/format'

function EventChip({ event, onOpen, showTime = true }: { event: CalendarEvent; onOpen: (id: string) => void; showTime?: boolean }) {
  const tint = eventTint(event)
  return (
    <button
      onClick={ev => { ev.stopPropagation(); onOpen(event.id) }}
      title={`${event.title} · ${fmtEventWhen(event)}`}
      className={`ev-chip ev-chip--${event.kind}`}
      style={{
        display: 'block', width: '100%', textAlign: 'left', cursor: 'pointer',
        fontSize: 11, lineHeight: 1.3, fontWeight: 600, color: tint.ink,
        background: tint.bg, border: 'none', borderRadius: 999,
        padding: '3px 9px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
      }}
    >
      {event.category && <span aria-hidden className="ev-catdot" style={{ display: 'inline-block', width: 6, height: 6, borderRadius: '50%', background: categoryColor(event.category), marginRight: 4, verticalAlign: 1 }} />}
      {event.circle && <CircleSeal slug={event.circle} size={12} className="ev-seal" />}
      {showTime && !event.all_day && <span style={{ fontWeight: 500, opacity: 0.8 }}>{fmtTime(event.starts_at)} </span>}
      {displayTitle(event.title)}
    </button>
  )
}

// ─── Month ───────────────────────────────────────────────────────────────────

export function MonthView({ anchor, events, now, onOpen, onPickDay }: {
  anchor: Date; events: CalendarEvent[]; now: Date
  onOpen: (id: string) => void
  /** Clicking a day's empty space or "+N more" jumps to that day's week. */
  onPickDay: (d: Date) => void
}) {
  const days = monthGrid(anchor)
  const byDay = groupByDay(events)
  const MAX = 3

  return (
    <div className="v4-calframe" style={{ border: '1px solid var(--rule)', borderRadius: 10, overflow: 'hidden', background: 'var(--surface)' }}>
      <div className="ev-grid7" style={{ borderBottom: '1px solid var(--rule)', background: 'var(--bg-2)' }}>
        {WEEK_LABELS.map(l => (
          <div key={l} style={{ fontFamily: 'var(--mono)', fontSize: 10, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--ink-4)', padding: '8px 8px' }}>
            {l}
          </div>
        ))}
      </div>
      <div className="ev-grid7">
        {days.map((d, i) => {
          const list = byDay.get(dayKey(d)) ?? []
          const inMonth = d.getMonth() === anchor.getMonth()
          const isToday = sameDay(d, now)
          return (
            <div
              key={i}
              className="ev-cell"
              onClick={() => onPickDay(d)}
              style={{
                borderRight: i % 7 === 6 ? 'none' : '1px solid var(--rule)',
                borderBottom: i >= 35 ? 'none' : '1px solid var(--rule)',
                padding: 5, cursor: 'pointer', minWidth: 0,
                background: inMonth ? 'transparent' : 'var(--bg-2)',
              }}
            >
              <div style={{
                fontSize: 12, fontWeight: isToday ? 700 : 500, marginBottom: 4,
                color: isToday ? '#fff' : inMonth ? 'var(--ink-2)' : 'var(--ink-4)',
                background: isToday ? 'var(--m14)' : 'none',
                borderRadius: 20, width: 22, height: 22, display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {d.getDate()}
              </div>
              <div className="ev-chips" style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {list.slice(0, MAX).map(e => <EventChip key={e.id} event={e} onOpen={onOpen} />)}
                {list.length > MAX && (
                  <div style={{ fontSize: 10.5, fontWeight: 600, color: 'var(--ink-3)', padding: '0 4px' }}>+{list.length - MAX} more</div>
                )}
              </div>
              {/* Phones: dots instead of chips */}
              {list.length > 0 && (
                <div className="ev-dots" style={{ gap: 3, flexWrap: 'wrap' }}>
                  {list.slice(0, 4).map(e => (
                    <span key={e.id} className="ev-dot" style={{ width: 6, height: 6, borderRadius: '50%', background: eventColor(e), opacity: isPast(e, now) ? 0.5 : 1 }} />
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ─── Week ────────────────────────────────────────────────────────────────────

const HOUR_PX = 44
const GUTTER_PX = 52
const DAY_MIN_PX = 104

interface Placed { event: CalendarEvent; top: number; height: number; col: number; cols: number }

/** One day's timed events as blocks; events that overlap share the width side by side */
function placeDay(events: CalendarEvent[], day: Date): Placed[] {
  const dayStart = day.getTime()
  const dayEnd = addDays(day, 1).getTime()
  const items = events.map(e => {
    const s = Math.max(wall(e.starts_at).getTime(), dayStart)
    const rawEnd = e.ends_at ? wall(e.ends_at).getTime() : wall(e.starts_at).getTime() + 3600_000
    const end = Math.min(Math.max(rawEnd, s + 15 * 60_000), dayEnd)
    return { event: e, s, end }
  }).sort((a, b) => a.s - b.s || b.end - a.end)

  const placed: Placed[] = []
  let cluster: { item: (typeof items)[number]; col: number }[] = []
  let clusterEnd = 0
  const flush = () => {
    const cols = Math.max(0, ...cluster.map(c => c.col)) + 1
    for (const { item, col } of cluster) {
      placed.push({
        event: item.event, col, cols,
        top: ((item.s - dayStart) / 3600_000) * HOUR_PX,
        height: Math.max(18, ((item.end - item.s) / 3600_000) * HOUR_PX - 2),
      })
    }
    cluster = []
  }
  for (const item of items) {
    if (cluster.length && item.s >= clusterEnd) flush()
    // First column whose last event has ended
    const used = new Set(cluster.filter(c => {
      const last = cluster.filter(x => x.col === c.col).at(-1)!
      return last.item.end > item.s
    }).map(c => c.col))
    let col = 0
    while (used.has(col)) col++
    cluster.push({ item, col })
    clusterEnd = Math.max(clusterEnd, item.end)
  }
  if (cluster.length) flush()
  return placed
}

/** The daily rhythm drawn once across the week: one band per event that repeats at the same time on neighbouring days */
interface Band { events: (CalendarEvent | null)[]; start: number; len: number; top: number; height: number; color: string; tint: { bg: string; ink: string }; title: string; time: string; long: boolean }

function findBands(days: Date[], byDay: Map<string, CalendarEvent[]>, isBanner: (e: CalendarEvent) => boolean): { bands: Band[]; banded: Set<string> } {
  const mins = (d: Date) => d.getHours() * 60 + d.getMinutes()
  const rows = new Map<string, (CalendarEvent | null)[]>()
  days.forEach((d, i) => {
    for (const e of byDay.get(dayKey(d)) ?? []) {
      if (isBanner(e) || e.board) continue
      const s = wall(e.starts_at)
      const end = e.ends_at ? wall(e.ends_at) : new Date(s.getTime() + 3600_000)
      if (!sameDay(s, d) || !sameDay(end, d) && mins(end) !== 0) continue
      const key = `${e.title.trim().toLowerCase()}|${mins(s)}|${mins(end)}`
      const row = rows.get(key) ?? Array<CalendarEvent | null>(7).fill(null)
      row[i] ??= e
      rows.set(key, row)
    }
  })
  const bands: Band[] = []
  const banded = new Set<string>()
  for (const row of rows.values()) {
    for (let i = 0; i < 7; i++) {
      if (!row[i]) continue
      let j = i
      while (j + 1 < 7 && row[j + 1]) j++
      const first = row[i]!
      // A run of two days or more, or anything on the Daily calendar, is part of the rhythm
      if (j > i || first.kind === 'daily') {
        const s = wall(first.starts_at)
        const end = first.ends_at ? wall(first.ends_at) : new Date(s.getTime() + 3600_000)
        const endMin = mins(end) || 24 * 60
        bands.push({
          events: row.slice(i, j + 1), start: i, len: j - i + 1,
          top: (mins(s) / 60) * HOUR_PX, height: Math.max(14, ((endMin - mins(s)) / 60) * HOUR_PX - 1),
          color: eventColor(first), tint: eventTint(first), title: displayTitle(first.title), time: fmtTime(first.starts_at), long: endMin - mins(s) >= 120,
        })
        for (const e of row.slice(i, j + 1)) banded.add(e!.id)
      }
      i = j
    }
  }
  return { bands: bands.sort((a, b) => a.top - b.top), banded }
}

/** Google-style week on wider screens: hours down the side, one column per day, events at their times; day cards on phones */
export function WeekView(props: { anchor: Date; events: CalendarEvent[]; now: Date; onOpen: (id: string) => void }) {
  return (
    <>
      <div className="ev-week-grid"><WeekGrid {...props} /></div>
      <div className="ev-week-cards"><WeekCards {...props} /></div>
    </>
  )
}

function WeekGrid({ anchor, events, now, onOpen }: {
  anchor: Date; events: CalendarEvent[]; now: Date; onOpen: (id: string) => void
}) {
  const days = weekDays(anchor)
  const byDay = groupByDay(events)
  const scroller = useRef<HTMLDivElement>(null)
  // All-day and multi-day events go in the strip at the top; the rest on the grid
  const isBanner = (e: CalendarEvent) => e.all_day || (!!e.ends_at && wall(e.ends_at).getTime() - wall(e.starts_at).getTime() >= 24 * 3600_000)
  const firstHour = Math.min(7, ...days.flatMap(d => (byDay.get(dayKey(d)) ?? []).filter(e => !isBanner(e) && sameDay(wall(e.starts_at), d)).map(e => wall(e.starts_at).getHours()).filter(h => h >= 5)))

  // Open scrolled to the morning (or the week's earliest event)
  useEffect(() => {
    if (scroller.current) scroller.current.scrollTop = Math.max(0, firstHour * HOUR_PX - 8)
  }, [firstHour, anchor])

  const gridCols = `${GUTTER_PX}px repeat(7, minmax(${DAY_MIN_PX}px, 1fr))`
  const nowTop = ((now.getTime() - startOfDay(now).getTime()) / 3600_000) * HOUR_PX
  const { bands, banded } = findBands(days, byDay, isBanner)
  // Each band's name goes on the first of its days where no one-off event covers it
  const labelDay = (b: Band) => {
    const t0 = b.top / HOUR_PX * 60, t1 = t0 + 20
    const free = b.events.findIndex((_, k) => !(byDay.get(dayKey(days[b.start + k])) ?? []).some(e => {
      if (isBanner(e) || banded.has(e.id)) return false
      const s = wall(e.starts_at)
      if (!sameDay(s, days[b.start + k])) return false
      const sm = s.getHours() * 60 + s.getMinutes()
      const em = e.ends_at ? sm + (wall(e.ends_at).getTime() - s.getTime()) / 60_000 : sm + 60
      return sm < t1 && em > t0
    }))
    return Math.max(0, free)
  }
  // All-day and multi-day events: one bar across the days they cover, packed into as few rows as fit
  const bars: { event: CalendarEvent; start: number; len: number; row: number }[] = []
  const rowEnds: number[] = []
  days.forEach((d, i) => {
    for (const e of (byDay.get(dayKey(d)) ?? []).filter(isBanner)) {
      if (bars.some(b => b.event.id === e.id)) continue
      let len = 1
      while (i + len < 7 && (byDay.get(dayKey(days[i + len])) ?? []).some(x => x.id === e.id)) len++
      let row = rowEnds.findIndex(end => end < i)
      if (row < 0) { row = rowEnds.length; rowEnds.push(0) }
      rowEnds[row] = i + len - 1
      bars.push({ event: e, start: i, len, row })
    }
  })
  const hasBanners = bars.length > 0

  return (
    <div ref={scroller} className="v4-calframe" style={{
      border: 'none', boxShadow: '0 0 0 1px var(--rule-soft)', borderRadius: 20, background: 'var(--surface)',
      overflow: 'auto', maxHeight: 'calc(100vh - 260px)', minHeight: 420, position: 'relative',
    }}>
      <div style={{ minWidth: GUTTER_PX + 7 * DAY_MIN_PX }}>
        {/* Day names, and all-day events, stay on top while scrolling */}
        <div style={{ position: 'sticky', top: 0, zIndex: 3, background: 'var(--surface)', borderBottom: '1px solid var(--rule-soft)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: gridCols }}>
            <div style={{ position: 'sticky', left: 0, background: 'var(--surface)', zIndex: 1 }} />
            {days.map(d => {
              const isToday = sameDay(d, now)
              return (
                <div key={dayKey(d)} style={{ padding: '12px 6px 10px', textAlign: 'center' }}>
                  <div style={{ fontSize: 11, fontWeight: 500, letterSpacing: '0.08em', textTransform: 'uppercase', color: isToday ? 'var(--ink)' : 'var(--ink-4)' }}>
                    {DAY_LABELS[d.getDay()]}
                  </div>
                  <div style={{
                    fontSize: 18, fontWeight: 600, lineHeight: '32px', width: 32, height: 32, margin: '4px auto 0', borderRadius: '50%',
                    color: isToday ? '#fff' : 'var(--ink)', background: isToday ? 'var(--m14)' : 'transparent',
                  }}>{d.getDate()}</div>
                </div>
              )
            })}
          </div>
          {hasBanners && (
            <div style={{ display: 'grid', gridTemplateColumns: gridCols, borderTop: '1px solid var(--rule-soft)', rowGap: 3, padding: '6px 0' }}>
              <div style={{ gridColumn: 1, gridRow: `1 / span ${rowEnds.length}`, position: 'sticky', left: 0, background: 'var(--surface)', fontSize: 11, color: 'var(--ink-4)', padding: '3px 8px', textAlign: 'right' }}>All day</div>
              {bars.map(({ event: e, start, len, row }) => (
                <div key={e.id} style={{ gridColumn: `${start + 2} / span ${len}`, gridRow: row + 1, padding: '0 3px', minWidth: 0 }}>
                  <EventChip event={e} onOpen={onOpen} showTime={false} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* The hours */}
        <div style={{ display: 'grid', gridTemplateColumns: gridCols, position: 'relative' }}>
          <div style={{ position: 'sticky', left: 0, zIndex: 2, background: 'var(--surface)' }}>
            {Array.from({ length: 24 }, (_, h) => (
              <div key={h} style={{ height: HOUR_PX, position: 'relative' }}>
                {h > 0 && (
                  <span style={{ position: 'absolute', top: -7, right: 8, fontSize: 11, color: 'var(--ink-4)', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
                    {fmtDate(new Date(2000, 0, 1, h), 'hour')}
                  </span>
                )}
              </div>
            ))}
          </div>
          {/* The daily rhythm: one band per repeating event, under the day columns */}
          <div style={{ position: 'absolute', left: GUTTER_PX, right: 0, top: 0, height: 24 * HOUR_PX, zIndex: 0 }}>
            {bands.map(b => (
              <button
                key={`${b.title}|${b.top}|${b.start}`}
                onClick={ev => {
                  const r = ev.currentTarget.getBoundingClientRect()
                  const e = b.events[Math.min(b.len - 1, Math.floor(((ev.clientX - r.left) / r.width) * b.len))]
                  if (e) onOpen(e.id)
                }}
                title={`${b.time} ${b.title}${b.len > 1 ? ` · ${DAY_LABELS[days[b.start].getDay()]}–${DAY_LABELS[days[b.start + b.len - 1].getDay()]}` : ''}`}
                className="ev-band"
                style={{
                  position: 'absolute', top: b.top + 1, height: b.height - 2,
                  left: `calc(${(b.start / 7) * 100}% + 4px)`, width: `calc(${(b.len / 7) * 100}% - 8px)`,
                  background: b.long ? `color-mix(in srgb, ${b.tint.bg} 45%, var(--surface))` : b.tint.bg,
                  border: 'none', borderRadius: 10,
                  padding: 0, fontSize: 11, lineHeight: '13px', whiteSpace: 'nowrap', overflow: 'hidden', cursor: 'pointer',
                }}
              >
                <span style={{ position: 'absolute', top: b.height >= 18 ? 3 : 0, left: `calc(${(labelDay(b) / b.len) * 100}% + 8px)`, display: 'flex', gap: 6, color: b.tint.ink }}>
                  <span style={{ fontWeight: 500, opacity: 0.75, fontVariantNumeric: 'tabular-nums' }}>{b.time}</span>
                  <span style={{ fontWeight: 600 }}>{b.title}</span>
                </span>
              </button>
            ))}
          </div>
          {days.map(d => {
            const timed = (byDay.get(dayKey(d)) ?? []).filter(e => !isBanner(e) && !banded.has(e.id))
            const isToday = sameDay(d, now)
            const weekend = d.getDay() === 0 || d.getDay() === 6
            const pastDay = startOfDay(now).getTime() > d.getTime()
            // One-off events sit inset, so the rhythm band beside them stays visible
            const inset = bands.length ? 16 : 4
            return (
              <div key={dayKey(d)} style={{
                position: 'relative', height: 24 * HOUR_PX, borderLeft: '1px solid var(--rule-soft)', pointerEvents: 'none',
                backgroundColor: pastDay ? 'color-mix(in srgb, var(--surface) 45%, transparent)' : weekend ? 'color-mix(in srgb, var(--ink) 2%, transparent)' : undefined,
                backgroundImage: `repeating-linear-gradient(to bottom, var(--rule-soft) 0, var(--rule-soft) 1px, transparent 1px, transparent ${HOUR_PX}px)`,
              }}>
                {placeDay(timed, d).map(({ event: e, top, height, col, cols }) => {
                  const tint = eventTint(e)
                  return (
                    <button
                      key={e.id}
                      onClick={() => onOpen(e.id)}
                      title={`${e.title} · ${fmtEventWhen(e)}`}
                      className={`ev-block ev-block--${e.kind}`}
                      style={{
                        position: 'absolute', top, height, pointerEvents: 'auto',
                        left: `calc(${inset}px + (100% - ${inset + 2}px) * ${col / cols})`, width: `calc((100% - ${inset + 2}px) / ${cols} - 2px)`,
                        textAlign: 'left', cursor: 'pointer', overflow: 'hidden', zIndex: 1,
                        border: 'none', borderRadius: 10, padding: '4px 7px',
                        background: tint.bg, color: tint.ink,
                        boxShadow: `0 0 0 2px var(--surface), inset 0 0 0 1px color-mix(in srgb, ${tint.ink} 14%, transparent)`, opacity: isPast(e, now) ? 0.55 : 1,
                      }}
                    >
                      <div style={{ fontSize: 11, fontWeight: 600, lineHeight: 1.25, overflowWrap: 'break-word', hyphens: 'auto' }}>
                        {e.category && <span aria-hidden className="ev-catdot" style={{ display: 'inline-block', width: 6, height: 6, borderRadius: '50%', background: categoryColor(e.category), marginRight: 3, verticalAlign: 1 }} />}
                        {e.circle && cols <= 2 && <CircleSeal slug={e.circle} size={12} className="ev-seal" />}
                        {displayTitle(e.title)}
                      </div>
                      {height >= 30 && <div className="ev-block__time" style={{ fontSize: 11, fontWeight: 500, opacity: 0.75, lineHeight: 1.3, fontVariantNumeric: 'tabular-nums' }}>{fmtTime(e.starts_at)}{e.ends_at ? ` – ${fmtTime(e.ends_at)}` : ''}</div>}
                      {height >= 52 && e.location && <div style={{ fontSize: 11, opacity: 0.7, lineHeight: 1.3 }}><InlineIcon name="pin" />{e.location}</div>}
                    </button>
                  )
                })}
                {isToday && (
                  <div aria-hidden style={{ position: 'absolute', left: 0, right: 0, top: nowTop, height: 1.5, background: '#dc2626', zIndex: 2 }}>
                    <span style={{ position: 'absolute', left: -4, top: -3.25, width: 8, height: 8, borderRadius: '50%', background: '#dc2626' }} />
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

/** Phones: one card per day with its events listed (the time grid is too wide) */
function WeekCards({ anchor, events, now, onOpen }: {
  anchor: Date; events: CalendarEvent[]; now: Date; onOpen: (id: string) => void
}) {
  const days = weekDays(anchor)
  const byDay = groupByDay(events)

  return (
    <div className="ev-week" style={{ gap: 8 }}>
      {days.map(d => {
        const list = byDay.get(dayKey(d)) ?? []
        const isToday = sameDay(d, now)
        return (
          <div key={dayKey(d)} style={{
            background: 'var(--surface)', borderRadius: 10, minWidth: 0,
            border: `1px solid ${isToday ? 'var(--m14)' : 'var(--rule)'}`,
            padding: 10, minHeight: 120,
          }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: 8 }}>
              <span style={{ fontFamily: 'var(--mono)', fontSize: 10, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--ink-4)' }}>
                {DAY_LABELS[d.getDay()]}
              </span>
              <span style={{ fontSize: 16, fontWeight: 700, color: isToday ? 'var(--m14)' : 'var(--ink)' }}>{d.getDate()}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {list.length === 0 && <div style={{ fontSize: 11, color: 'var(--ink-4)' }}>—</div>}
              {list.map(e => {
                const color = eventColor(e)
                return (
                  <button
                    key={e.id}
                    onClick={() => onOpen(e.id)}
                    className={`ev-wcard ev-wcard--${e.kind}`}
                    style={{
                      textAlign: 'left', cursor: 'pointer', border: 'none', borderLeft: `3px solid ${color}`,
                      background: `color-mix(in srgb, ${color} 9%, var(--surface))`, borderRadius: 6, padding: '6px 8px',
                      opacity: isPast(e, now) ? 0.6 : 1,
                    }}
                  >
                    <div className="ev-wcard__time" style={{ fontSize: 10.5, fontWeight: 600, color }}>
                      {e.all_day ? 'All day' : fmtTime(e.starts_at)}
                    </div>
                    <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--ink)', lineHeight: 1.3, overflowWrap: 'anywhere' }}>{e.title}</div>
                    {e.location && <div style={{ fontSize: 11, color: 'var(--ink-3)', marginTop: 2, overflowWrap: 'anywhere' }}><InlineIcon name="pin" />{e.location}</div>}
                  </button>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}

/** One event as a row with its time, place, circle and RSVPs (List and Day views) */
function EventRow({ event: e, rsvps, userId, onOpen, dim = false }: {
  event: CalendarEvent; rsvps: EventRsvp[]; userId: string | null; onOpen: (id: string) => void
  /** Already over (Day view) */
  dim?: boolean
}) {
  // The design review: a neutral card (CalendarReview.tsx)
  return <EventCard event={e} rsvps={rsvps} userId={userId} onOpen={onOpen} dim={dim} />
}

// ─── Day ─────────────────────────────────────────────────────────────────────

/** One day's events in full; the calendar opens here, on today */
export function DayView({ anchor, events, rsvps, userId, now, onOpen, onPickDay }: {
  anchor: Date; events: CalendarEvent[]; rsvps: EventRsvp[]; userId: string | null; now: Date
  onOpen: (id: string) => void; onPickDay: (d: Date) => void
}) {
  const list = groupByDay(events).get(dayKey(anchor)) ?? []
  if (list.length) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {list.map(e => <EventRow key={e.id} event={e} rsvps={rsvps} userId={userId} onOpen={onOpen} dim={isPast(e, now)} />)}
      </div>
    )
  }
  // Nothing today: point at the next day that has something
  const dayEnd = addDays(anchor, 1).getTime()
  const next = events
    .filter(e => wall(e.starts_at).getTime() >= dayEnd)
    .sort((a, b) => wall(a.starts_at).getTime() - wall(b.starts_at).getTime())[0]
  return (
    <div style={{ background: 'var(--surface)', border: '1px dashed var(--rule)', borderRadius: 10, padding: '32px 20px', textAlign: 'center', fontSize: 13, color: 'var(--ink-3)' }}>
      {sameDay(anchor, now) ? 'Nothing on today.' : 'Nothing on this day.'}
      {next && (
        <div style={{ marginTop: 10 }}>
          <button onClick={() => onPickDay(startOfDay(wall(next.starts_at)))} style={{ fontSize: 13, fontWeight: 600, color: 'var(--m14)', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
            Next: {next.title} · {fmtDayLong(startOfDay(wall(next.starts_at)))} →
          </button>
        </div>
      )}
    </div>
  )
}

// ─── List ────────────────────────────────────────────────────────────────────

export function ListView({ events, rsvps, userId, now, showPast, onOpen }: {
  events: CalendarEvent[]; rsvps: EventRsvp[]; userId: string | null; now: Date
  showPast: boolean; onOpen: (id: string) => void
}) {
  // Upcoming: from the start of today, so today's finished events stay in place, greyed out (Sonia, 20 Nov);
  // Past: everything already over, newest first, greyed out
  const today = startOfDay(now).getTime()
  const visible = events
    .filter(e => showPast ? isPast(e, now) : !isPast(e, now) || wall(e.starts_at).getTime() >= today)
    .sort((a, b) => (showPast ? -1 : 1) * (wall(a.starts_at).getTime() - wall(b.starts_at).getTime()))

  if (visible.length === 0) {
    return (
      <div style={{ background: 'var(--surface)', border: '1px dashed var(--rule)', borderRadius: 10, padding: '32px 20px', textAlign: 'center', fontSize: 13, color: 'var(--ink-3)' }}>
        {showPast ? 'No past events here yet.' : 'Nothing coming up here yet.'}
      </div>
    )
  }

  // Group by the event's start day
  const groups: { day: Date; items: CalendarEvent[] }[] = []
  for (const e of visible) {
    const day = startOfDay(wall(e.starts_at))
    const last = groups[groups.length - 1]
    if (last && sameDay(last.day, day)) last.items.push(e)
    else groups.push({ day, items: [e] })
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {groups.map(g => (
        <div key={dayKey(g.day)}>
          <div className="v4-evday" style={undefined}>
            {sameDay(g.day, now) ? 'Today · ' : ''}{fmtDayLong(g.day)}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {g.items.map(e => <EventRow key={e.id} event={e} rsvps={rsvps} userId={userId} onOpen={onOpen} dim={isPast(e, now)} />)}
          </div>
        </div>
      ))}
    </div>
  )
}
