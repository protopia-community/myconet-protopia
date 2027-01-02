import Link from 'next/link'

const TABS = [{ id: 'assets', href: '/marketing', label: 'Assets' }, { id: 'plan', href: '/marketing/plan', label: 'Posting plan' }, { id: 'videos', href: '/marketing/videos', label: 'Videos' }] as const

/** What we have, when it goes out, and what is filmed next */
export default function PlanTabs({ at }: { at: (typeof TABS)[number]['id'] }) {
  return (
    <nav className="mkt-tabs v4-seg v4-seg--links" aria-label="Marketing">
      {TABS.map(t => <Link key={t.id} href={t.href} prefetch={false} className={at === t.id ? 'on' : undefined} aria-current={at === t.id ? 'page' : undefined}>{t.label}</Link>)}
    </nav>
  )
}
