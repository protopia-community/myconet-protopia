import Link from 'next/link'
import { Icon } from '@/core/components/v4'
import { myStayLine, type MyStay } from './lib/my-stay'
import './stay-card.css'

/**
 * The Dashboard's first card with Stays on (Sonia, 28 Nov): Stay with us for someone with no stay coming up, Your
 * stay (where it stands, dates and room) once they have one.
 */
export function StayCard({ stay }: { stay: MyStay | null }) {
  if (!stay) {
    return (
      <Link href="/book" className="v4-card scd">
        <span className="scd-ic" aria-hidden="true"><Icon name="bed" size={20} /></span>
        <span className="scd-t"><b>Stay with us</b><small>Come for a few days or a few months: pick your dates and a room.</small></span>
        <span className="scd-go">Stay with us <Icon name="right" size={16} /></span>
      </Link>
    )
  }
  const { label, line } = myStayLine(stay)
  return (
    <Link href="/stay/me" className="v4-card scd scd--mine">
      <span className="scd-ic" aria-hidden="true"><Icon name="bed" size={20} /></span>
      <span className="scd-t"><small className="scd-eyebrow">Your stay</small><b>{label}</b><small>{line}</small></span>
      <span className="scd-go">Open <Icon name="right" size={16} /></span>
    </Link>
  )
}
