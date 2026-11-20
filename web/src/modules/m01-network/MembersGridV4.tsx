'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Chip, ChipRow, EmptyState, Icon } from '@/core/components/v4'
import './members-v4.css'

export type MemberCard = {
  id: string; username: string | null; name: string; avatar: string | null; headline: string | null
  circles: { slug: string; name: string; color: string }[]; offers: string[]; requests: string[]; you: boolean
}

/** Members in the v4 look (Sonia's prototype): everyone as cards, filtered by circle or searched. */
export default function MembersGridV4({ people, circles, signedIn }: { people: MemberCard[]; circles: { slug: string; name: string; color: string }[]; signedIn: boolean }) {
  const [circle, setCircle] = useState<string | null>(null)
  const [q, setQ] = useState('')
  const query = q.trim().toLowerCase()
  const shown = people
    .filter(p => !circle || p.circles.some(c => c.slug === circle))
    .filter(p => !query || [p.name, p.username ?? '', p.headline ?? '', ...p.offers, ...p.requests, ...p.circles.map(c => c.name)].some(s => s.toLowerCase().includes(query)))
  const inCircle = (slug: string) => people.filter(p => p.circles.some(c => c.slug === slug)).length

  return (
    <section className="mb4-people" aria-label="Everyone">
      <div className="mb4-find">
        <label className="mb4-search">
          <Icon name="search" size={18} />
          <input type="search" className="mb4-search__input" value={q} onChange={e => setQ(e.target.value)} placeholder="Search by name, skill, offer or circle" aria-label="Search members" />
          {q && <button type="button" className="mb4-search__clear" onClick={() => setQ('')} aria-label="Clear search"><Icon name="x" size={14} /></button>}
        </label>
        <ChipRow>
          <Chip on={circle === null} onClick={() => setCircle(null)} count={people.length}>Everyone</Chip>
          {circles.filter(c => inCircle(c.slug) > 0).map(c => (
            <Chip key={c.slug} on={circle === c.slug} onClick={() => setCircle(c.slug)} count={inCircle(c.slug)}>{c.name}</Chip>
          ))}
        </ChipRow>
      </div>
      {(query || circle) && <p className="mb4-count">{shown.length} of {people.length} people</p>}

      {shown.length === 0 ? (
        <EmptyState icon="users" title="Nobody matches that" text="Try another circle or clear the search." />
      ) : (
        <div className="v4-grid mb4-grid">
          {shown.map(p => (
            <Link key={p.id} href={p.username ? `/u/${p.username}` : '#'} className={`v4-card v4-card--link mb4-card${p.you ? ' mb4-card--you' : ''}`}>
              <div className="mb4-card__head">
                {p.avatar
                  ? <img loading="lazy" decoding="async" src={p.avatar} alt="" className="v4-avatar mb4-card__av" />
                  : <span className="v4-avatar mb4-card__av">{p.name.slice(0, 1).toUpperCase()}</span>}
                <div className="mb4-card__who">
                  <b>{p.name}{p.you && <span className="mb4-you">you</span>}</b>
                  <small>{p.headline || (p.username ? `@${p.username}` : '')}</small>
                </div>
              </div>
              {p.circles.length > 0 && (
                <div className="mb4-circles">
                  {p.circles.slice(0, 3).map(c => <span key={c.slug}><i style={{ background: c.color }} />{c.name}</span>)}
                  {p.circles.length > 3 && <span className="mb4-more">+{p.circles.length - 3}</span>}
                </div>
              )}
              {/* Visitors can't read offers and requests, so for them an empty list says nothing */}
              {(signedIn || p.offers.length > 0 || p.requests.length > 0) && (
                <div className="mb4-give">
                  <Line label="Offers" icon="gift" tone="offer" items={p.offers} />
                  <Line label="Looking for" icon="hand" tone="need" items={p.requests} />
                  {p.offers.length === 0 && p.requests.length === 0 && <small className="mb4-none">No offers or requests yet</small>}
                </div>
              )}
            </Link>
          ))}
        </div>
      )}
    </section>
  )
}

function Line({ label, icon, tone, items }: { label: string; icon: 'gift' | 'hand'; tone: 'offer' | 'need'; items: string[] }) {
  if (items.length === 0) return null
  return (
    <div className={`mb4-line mb4-line--${tone}`}>
      <small><Icon name={icon} size={13} />{label}</small>
      <ul>
        {items.slice(0, 2).map(o => <li key={o}>{o}</li>)}
        {items.length > 2 && <li className="mb4-more">+{items.length - 2} more</li>}
      </ul>
    </div>
  )
}
