'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { fmtDate, plural } from '@/core/lib/format'
import type { Viewer } from './PlanView'
import { ahead, type Ctx } from './lib'

/** One switch for the whole plan: everything can be planned and approved while it's off, and nothing leaves (Roux, 2 Jan 2027) */
export default function PostingSwitch({ ctx, now, admin, postiz, disabled, onSend }: { ctx: Ctx; now: string; disabled: boolean; onSend: (ids: string[]) => Promise<void> } & Viewer) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const on = !!ctx.posting?.at(-1)?.is_on, go = ahead(ctx, now), inPostiz = ctx.posts.filter(p => p.state === 'scheduled' || p.state === 'sending').length

  async function turn() {
    const first = go[0]
    const ask = on
      ? `Turn automated posting off? Nothing goes out any more.${inPostiz ? ` ${plural(inPostiz, 'post')} come out of the schedule. In the plan they stay approved.` : ''}`
      : `Turn automated posting on? Approved posts then go out by themselves at their times.${first ? ` ${plural(go.length, 'post')} go into the schedule now, the first for ${fmtDate(first.day, 'weekday')}, ${first.at}.` : ''} What’s over by now stays here.${go.filter(r => r.note).map(r => `\n\n${fmtDate(r.day, 'weekday')}, ${r.topic ?? r.at}: ${r.note}`).join('')}`
    if (!window.confirm(ask)) return
    setBusy(true); setError('')
    const res = await fetch('/api/marketing/posts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'posting', on: !on }) }).catch(() => null)
    const said = await res?.json().catch(() => null) as { error?: string; left?: number } | null
    if (!res?.ok) setError(said?.error ?? 'The connection dropped. Look again before you try once more.')
    else if (said?.left) setError(`It’s off, but ${plural(said.left, 'post')} couldn’t be taken out of Postiz yet. The portal tries again within the hour. To be sure, take them out in Postiz itself.`)
    else if (!on && go.length) await onSend(go.map(r => r.id))
    setBusy(false)
    router.refresh()
  }

  return (
    <section className="v4-card pln-switch" aria-label="Automated posting">
      <span><b>{on ? 'Automated posting is on' : 'Automated posting is off'}</b>
        <small>{on ? (postiz ? <>Approved posts go out by themselves at their times.</> : <>Our channels aren’t connected to the portal, so nothing goes out.</>)
          : <>Plan and approve as you like. Nothing goes out until an admin turns it on.{!postiz && <> That works once our channels are connected.</>}</>}</small></span>
      {admin && <button type="button" role="switch" aria-checked={on} aria-label="Automated posting" disabled={busy || disabled || (!on && !postiz)} onClick={() => void turn()}><i /></button>}
      {error && <p className="v4-error-box" role="alert">{error}</p>}
    </section>
  )
}
