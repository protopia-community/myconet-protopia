import Link from 'next/link'

const TABS = [{ id: 'overview', href: '/sales', label: 'Overview' }, { id: 'tracker', href: '/sales/tracker', label: 'Tracker' }, { id: 'money', href: '/sales/money', label: 'Money' }, { id: 'strategy', href: '/sales/strategy', label: 'Strategy' }] as const

/** How it's going, who we talk to, what comes in and goes out, and what we go by */
export default function SalesTabs({ at }: { at: (typeof TABS)[number]['id'] }) {
  return (
    <nav className="v4-seg v4-seg--links sls-tabs" aria-label="Sales">
      {TABS.map(t => <Link key={t.id} href={t.href} prefetch={false} className={at === t.id ? 'on' : undefined} aria-current={at === t.id ? 'page' : undefined}>{t.label}</Link>)}
    </nav>
  )
}
