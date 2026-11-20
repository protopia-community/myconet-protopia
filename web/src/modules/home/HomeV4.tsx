import Link from 'next/link'
import { createClient } from '@/core/lib/supabase/server'
import { loadBranding } from '@/core/lib/branding-server'
import { loadMenuState } from '@/core/lib/menu-server'
import { menuGroups, type MenuItem } from '@/core/lib/nav'
import { isJoiningOrAbove } from '@/core/lib/roles'
import { COMMUNITY_NAME } from '@/core/lib/instance'
import { Button, Icon, IconTile, NextStep } from '@/core/components/v4'
import { glanceText } from './lib/at-a-glance'
import './home-v4.css'

/**
 * Home in the v4 look: one calm page that says what the community and this portal are for, what you'll find
 * here and how to use it (Sonia, 20 Nov: "now it is overwhelming"; design/orientation-review.md O2, O7).
 * It follows the menu's own groups, so the two never disagree. The long module-by-module tour stays at
 * /home?tour=1 (HomeClient), linked at the foot.
 */

// One line per menu item: what you find there (LEXICON words, sentence case)
const WHAT: Record<string, string> = {
  dashboard: 'Your day: your tasks, the next event and what needs your vote',
  about: 'What we’re building, how we live, and our values',
  members: 'Who’s here, what they offer and what they look for',
  calendar: 'Gatherings, work days and community meetings',
  circles: 'The working circles and subcircles, and who leads what',
  amenities: 'Rooms, cabins, tools and spaces to book or borrow',
  map: 'The land, with every place on it',
  operations: 'Every task and subtask, from idea to done',
  agreements: 'What you give and get when you help on a task',
  meetings: 'Notes and decisions from our meetings',
  governance: 'Proposals, and how we decide together',
}

const TONE: Record<string, 'blue' | 'red' | 'yellow' | 'green' | 'violet' | 'grey'> = {
  dashboard: 'grey', about: 'green', members: 'red', calendar: 'red', circles: 'violet', amenities: 'yellow',
  map: 'green', operations: 'blue', agreements: 'yellow', meetings: 'violet', governance: 'yellow',
}

export default async function HomeV4() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const [{ data: bp }, branding, profileRes] = await Promise.all([
    supabase.from('blueprints').select('answers').eq('is_community', true).maybeSingle(),
    loadBranding(supabase),
    user
      ? supabase.from('user_profiles').select('first_name, role').eq('id', user.id).maybeSingle()
      : Promise.resolve({ data: null as { first_name: string | null; role: string | null } | null }),
  ])
  const answers = ((bp as { answers?: Record<string, unknown> } | null)?.answers ?? {}) as Record<string, unknown>
  // The short name, as in the menu (the Blueprint's project name can be a whole sentence)
  const name = COMMUNITY_NAME
  const role = profileRes.data?.role ?? 'explorer'
  const firstName = profileRes.data?.first_name || null
  const menu = await loadMenuState(supabase, user?.id ?? null, role)

  // What the community is and why, in its own words (the Blueprint's first sentences)
  const first = (keys: string[]) => keys.map(k => glanceText(answers[k], 190)).find(Boolean) ?? null
  const what = first(['community_type', 'mission_statement', 'vision_statement'])
  const why = first(['purpose', 'why_world', 'dream_origin'])

  const canJoinIn = !!user && isJoiningOrAbove(role)
  // Admin stays in the menu only: Home is about the community, not running the portal
  const groups = menuGroups(name).filter(g => g.label !== 'Admin')
  // My dashboard is step 4 of "How to use it"; the groups here are the community's own pages
  const rest = groups.filter(g => g.label !== 'You')

  const row = (item: MenuItem) => {
    const locked = !!item.joiningUp && !canJoinIn
    const inner = (
      <>
        <IconTile name={item.icon} tone={TONE[item.key] ?? 'grey'} />
        <span className="hv4-row__txt">
          <b>{item.name}</b>
          <small>{locked ? 'Opens when you join' : WHAT[item.key] ?? ''}</small>
        </span>
        <span className="hv4-row__go">{locked ? <Icon name="lock" size={14} /> : <Icon name="right" size={15} />}</span>
      </>
    )
    return locked
      ? <span key={item.key} className="hv4-row hv4-row--locked" aria-disabled="true">{inner}</span>
      : <Link key={item.key} href={item.href} className="hv4-row">{inner}</Link>
  }

  return (
    <div className="v4-page hv4">
      {/* 1 · What this is for */}
      <section className="hv4-hero">
        <div className="hv4-hero__txt">
          <div className="v4-eyebrow">MyCoNet · {name}’s portal</div>
          <h1 className="v4-hello">{firstName ? <>Hey <em>{firstName},</em><br />welcome to {name}</> : <>Welcome to <em>{name}</em></>}</h1>
          {(what || why) && (
            <p className="hv4-lead">{[what, why].filter(Boolean).join(' ')}</p>
          )}
          <p className="hv4-lead hv4-lead--portal">
            This portal is where we organise life together: who’s here, what’s on, the work, and how we decide.
            Everything the community knows is in one place, and you can ask it anything.
          </p>
          <div className="hv4-acts">
            <Button href="/about" icon="book">Read about {name}</Button>
            <Button href="/members" variant="secondary" icon="users">Meet the members</Button>
          </div>
          {/* The one green next step lives in the menu; phones don't see the menu, so it shows here there */}
          {menu.next && (
            <div className="hv4-next">
              <NextStep title={menu.next.title} text={menu.next.line} href={menu.next.href} />
              {menu.next.alt && <p className="hv4-alt">Have an account? <Link href={menu.next.alt.href}>{menu.next.alt.label}</Link></p>}
            </div>
          )}
        </div>
        <div className="hv4-hero__pic" style={branding.banner_url ? { backgroundImage: `url(${branding.banner_url})` } : undefined} aria-hidden="true" />
      </section>

      {/* 2 · What you'll find here: the menu's own groups */}
      <section aria-labelledby="hv4-find">
        <h2 className="hv4-h2" id="hv4-find">What you’ll find here</h2>
        <div className="hv4-groups">
          {rest.map(g => (
            <div key={g.label} className="hv4-group">
              <div className="hv4-group__head"><b>{g.label}</b>{g.line && <small>{g.line}</small>}</div>
              <div className="v4-list">{g.items.map(row)}</div>
            </div>
          ))}
        </div>
      </section>

      {/* 3 · How to use it */}
      <section aria-labelledby="hv4-how">
        <h2 className="hv4-h2" id="hv4-how">How to use it</h2>
        <ol className="hv4-how">
          <li>
            <span className="hv4-num">1</span>
            <b>Follow your next step</b>
            <p>The green box at the top of the menu (on a phone, at the top of Home) always shows the one thing to do next.</p>
          </li>
          <li>
            <span className="hv4-num">2</span>
            <b>Find your way with the menu</b>
            <p><em>Community</em> is who we are and what’s here. <em>Working together</em> is how we plan, agree and decide. On a phone: the tabs at the bottom, and Menu for the rest.</p>
          </li>
          <li>
            <span className="hv4-num">3</span>
            <b>Search or ask</b>
            <p>The bar at the top finds people, tasks and events, and answers questions from {name}’s own notes.</p>
          </li>
          <li>
            <span className="hv4-num">4</span>
            <b>Start your day on My dashboard</b>
            <p>Once you’re working on something, your tasks, the next event and open votes wait for you there.</p>
          </li>
        </ol>
      </section>

      <p className="hv4-tour">
        Want the long version? <Link href="/home?tour=1">Take the full tour, one part at a time →</Link>
      </p>
    </div>
  )
}
