import Link from 'next/link'
import { Icon } from '@/core/components/v4'

export type ResponsibilityItem = {
  path: string; href: string; title: string; summary: string; heldBy: string[]; timeDaily: string | null; timeWeekly: string | null; when: string | null
}

/**
 * A role's responsibilities, one row each: its name and what it is, who holds it, and the time it takes a day
 * and/or a week (else when it happens). Used on the circle's Manuals & guides tab and on the role's own page.
 */
export default function ResponsibilityList({ items }: { items: ResponsibilityItem[] }) {
  return (
    <div className="v4-list cv4-resps">
      {items.map(r => (
        <Link key={r.path} href={r.href} className="v4-row v4-row--click cv4-resp">
          <span className="v4-row__lead"><span className="v4-tile v4-tile--blue"><Icon name="list" /></span></span>
          <span className="v4-row__main">
            <b>{r.title}</b>
            {r.summary && <small className="cv4-resp__what">{r.summary}</small>}
            <span className="cv4-resp__facts">
              <span><Icon name="user" size={13} />{r.heldBy.length ? r.heldBy.join(', ') : 'Nobody yet'}</span>
              {r.timeDaily && <span><Icon name="clock" size={13} />{r.timeDaily} a day</span>}
              {r.timeWeekly && <span><Icon name="clock" size={13} />{r.timeWeekly} a week</span>}
              {!r.timeDaily && !r.timeWeekly && r.when && <span><Icon name="clock" size={13} />{r.when}</span>}
            </span>
          </span>
          <span className="v4-row__trail"><Icon name="right" size={14} /></span>
        </Link>
      ))}
    </div>
  )
}
