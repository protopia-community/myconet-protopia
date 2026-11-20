import type { SupabaseClient } from '@supabase/supabase-js'
import Link from 'next/link'
import { Card, Icon, IconTile, PageHeader } from '@/core/components/v4'
import { profileColumns } from '@/core/lib/public-profile'
import { loadCircleRows } from '@/core/lib/circles-server'
import MembersGridV4, { type MemberCard } from './MembersGridV4'
import './members-v4.css'

type Match = { profile: { id: string; username: string | null; first_name: string | null; last_name: string | null; avatar_url: string | null }; score: number; reasons: string[] }
type Activity = { id: string; who: string; act: string; href: string; ts: number }

/**
 * Members in the v4 look (Sonia's prototype, 19 Nov; dashboard on top, 20 Nov). A small dashboard first
 * (your profile, your best matches, your offers and requests, what's new), then everyone as cards you
 * can search and filter by circle (the classic page listed only the newest eight).
 */
export default async function MembersV4({ supabase, userId, memberCount, profileSteps, profileCompleteness, topMatches, activity, hasBio, offersCount, requestsCount }: {
  supabase: SupabaseClient
  userId: string | null
  memberCount: number
  profileSteps: { label: string; complete: boolean }[] | null
  profileCompleteness: number
  topMatches: Match[]
  activity: Activity[]
  hasBio: boolean
  offersCount: number
  requestsCount: number
}) {
  // Read separately and forgivingly: visitors may not see circles, offers or requests
  const [peopleRes, unitsRes, offersRes, requestsRes, circles] = await Promise.all([
    supabase.from('user_profiles').select(profileColumns(!!userId, 'id, username, first_name, last_name, avatar_url, headline')).order('first_name'),
    supabase.from('org_unit_members').select('user_id, org_units(kind, circle)'),
    supabase.from('user_offers').select('user_id, title').order('created_at', { ascending: false }),
    supabase.from('user_requests').select('user_id, title').order('created_at', { ascending: false }),
    loadCircleRows(supabase),
  ])
  const circleBySlug = new Map(circles.map(c => [c.slug, { slug: c.slug, name: c.name, color: c.color ?? 'var(--ink-4)' }]))
  const circlesOf = new Map<string, string[]>()
  for (const r of (unitsRes.error ? [] : unitsRes.data ?? []) as any[]) {
    const u = Array.isArray(r.org_units) ? r.org_units[0] : r.org_units
    if (u?.kind === 'circle' && u.circle) circlesOf.set(r.user_id, [...new Set([...(circlesOf.get(r.user_id) ?? []), u.circle as string])])
  }
  const group = (rows: { user_id: string; title: string }[] | null | undefined) => {
    const m = new Map<string, string[]>()
    for (const r of rows ?? []) m.set(r.user_id, [...(m.get(r.user_id) ?? []), r.title])
    return m
  }
  const offers = group(offersRes.error ? [] : offersRes.data as any)
  const requests = group(requestsRes.error ? [] : requestsRes.data as any)

  const people: MemberCard[] = ((peopleRes.data ?? []) as any[]).map(p => ({
    id: p.id, username: p.username, avatar: p.avatar_url ?? null, headline: p.headline ?? null, you: p.id === userId,
    name: [p.first_name, p.last_name].filter(Boolean).join(' ') || p.username || 'Someone',
    circles: (circlesOf.get(p.id) ?? []).map(s => circleBySlug.get(s)).filter(Boolean) as MemberCard['circles'],
    offers: offers.get(p.id) ?? [], requests: requests.get(p.id) ?? [],
  })).sort((a, b) => Number(b.you) - Number(a.you) || a.name.localeCompare(b.name))
  const missing = (profileSteps ?? []).filter(s => !s.complete).map(s => s.label.toLowerCase())

  const youCard = people.find(p => p.you)

  return (
    <div className="v4-page">
      <PageHeader
        eyebrow="Community"
        title="Members"
        subtitle={<><b>{memberCount} people</b> live and work here. See what they offer and what they’re looking for.</>}
      />

      {!userId && (
        <Card className="v4-note"><IconTile name="users" tone="red" /><span>You’re looking around as a visitor. <Link href="/auth/login">Sign in</Link> or <Link href="/auth/signup">create an account</Link> to see more about each person and find your matches.</span></Card>
      )}

      {userId && (
        <section className="mb4-dash" aria-label="Your overview">
          {/* 1 · Your profile: the one green next step while it isn't finished */}
          {profileSteps && profileCompleteness < 100 ? (
            <Link href="/profile/edit" className="mb4-tile mb4-tile--next">
              <small className="mb4-tile__eye">Your profile</small>
              <b className="mb4-tile__big">{profileCompleteness}%</b>
              <span className="mb4-bar" aria-hidden><i style={{ width: `${profileCompleteness}%` }} /></span>
              <span className="mb4-tile__txt">Still to add: {missing.join(', ')}</span>
              <span className="mb4-tile__go"><Icon name="right" size={16} /></span>
            </Link>
          ) : (
            <Link href={youCard?.username ? `/u/${youCard.username}` : '/members/profile'} className="mb4-tile">
              <small className="mb4-tile__eye">Your profile</small>
              <b className="mb4-tile__big"><Icon name="check" size={20} /> Complete</b>
              <span className="mb4-tile__txt">See how others see you →</span>
            </Link>
          )}

          {/* 2 · Your matches */}
          <Link href={hasBio ? '/members/matches' : '/profile/edit'} className="mb4-tile">
            <small className="mb4-tile__eye">Your matches</small>
            {!hasBio ? (
              <><b className="mb4-tile__mid">Tell us about you</b><span className="mb4-tile__txt">Your values, skills and goals find the people you’d work well with.</span></>
            ) : topMatches.length === 0 ? (
              <><b className="mb4-tile__mid">None yet</b><span className="mb4-tile__txt">You’ll see your matches when others join.</span></>
            ) : (
              <>
                <span className="mb4-stack">
                  {topMatches.slice(0, 4).map(m => {
                    const n = nameOf(m.profile)
                    return m.profile.avatar_url
                      ? <img key={m.profile.id} loading="lazy" decoding="async" src={m.profile.avatar_url} alt="" title={n} className="v4-avatar" />
                      : <span key={m.profile.id} className="v4-avatar" title={n}>{n.slice(0, 1).toUpperCase()}</span>
                  })}
                </span>
                <span className="mb4-tile__txt"><b>{nameOf(topMatches[0].profile)}</b> · {topMatches[0].score}% match{topMatches[0].reasons[0] ? ` · ${topMatches[0].reasons[0]}` : ''}</span>
                <span className="mb4-tile__more">See all matches →</span>
              </>
            )}
          </Link>

          {/* 3 · Your offers and requests */}
          <div className="mb4-tile">
            <small className="mb4-tile__eye">You offer · you’re looking for</small>
            <div className="mb4-counts">
              <Link href="/members/offers"><b className="mb4-tile__big">{offersCount}</b><span>{offersCount === 1 ? 'offer' : 'offers'}</span></Link>
              <Link href="/members/requests"><b className="mb4-tile__big">{requestsCount}</b><span>{requestsCount === 1 ? 'request' : 'requests'}</span></Link>
            </div>
            <span className="mb4-tile__links"><Link href="/members/offers"><Icon name="plus" size={13} />Offer</Link><Link href="/members/requests"><Icon name="plus" size={13} />Request</Link></span>
          </div>

          {/* 4 · Lately */}
          <LatelyTile activity={activity} label="Lately" />
        </section>
      )}

      {!userId && activity.length > 0 && <div className="mb4-visitor-lately"><LatelyTile activity={activity} label="Lately" /></div>}

      <MembersGridV4 people={people} circles={[...circleBySlug.values()]} signedIn={!!userId} />
    </div>
  )
}

function nameOf(p: Match['profile']) {
  return [p.first_name, p.last_name].filter(Boolean).join(' ') || p.username || 'Someone'
}

function LatelyTile({ activity, label }: { activity: Activity[]; label: string }) {
  return (
    <div className="mb4-tile mb4-tile--lately">
      <small className="mb4-tile__eye">{label}</small>
      {activity.length === 0 ? <span className="mb4-tile__txt">Nothing new yet.</span> : (
        <>
          <ul className="mb4-lately">{activity.slice(0, 3).map(a => <LatelyItem key={a.id} a={a} />)}</ul>
          {activity.length > 3 && (
            <details className="mb4-lately__all">
              <summary>Show {activity.length - 3} more</summary>
              <ul className="mb4-lately">{activity.slice(3).map(a => <LatelyItem key={a.id} a={a} />)}</ul>
            </details>
          )}
        </>
      )}
    </div>
  )
}

function LatelyItem({ a }: { a: Activity }) {
  return (
    <li><Link href={a.href}><b>{a.who}</b> {a.act} <small>· {ago(a.ts)}</small></Link></li>
  )
}

function ago(ts: number) {
  const d = Math.floor((Date.now() - ts) / 864e5)
  if (d < 1) return 'today'
  if (d === 1) return 'yesterday'
  if (d < 7) return `${d} days ago`
  return new Date(ts).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}
