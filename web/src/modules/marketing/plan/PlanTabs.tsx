import Link from 'next/link'

const TABS = [{ id: 'assets', href: '/marketing', label: 'Assets' }, { id: 'strategy', href: '/marketing/strategy', label: 'Strategy' }, { id: 'calendar', href: '/marketing/calendar', label: 'Calendar' }, { id: 'plan', href: '/marketing/plan', label: 'Plan' }, { id: 'videos', href: '/marketing/videos', label: 'Videos' }, { id: 'library', href: '/marketing/library', label: 'Library' }] as const

/** What we have, what we go by, what each day is meant to be about, when it goes out, what is filmed next, and what is finished */
export default function PlanTabs({ at }: { at: (typeof TABS)[number]['id'] }) {
  return (
    <nav className="mkt-tabs v4-seg v4-seg--links" aria-label="Marketing">
      {TABS.map(t => <Link key={t.id} href={t.href} prefetch={false} className={at === t.id ? 'on' : undefined} aria-current={at === t.id ? 'page' : undefined}>{t.label}</Link>)}
    </nav>
  )
}
