'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button, Icon, NextStep, PageHeader, type IconName } from '@/core/components/v4'
import { createClient } from '@/core/lib/supabase/client'
import { isFullMember, isJoiningOrAbove } from '@/core/lib/roles'
import { JOIN_REVIEWER, joinSteps, type JoinStepKey } from '@/core/lib/join-path'
import { JoinPathView } from './JoinPathView'
import './join-review.css'

/**
 * Join with the design review (design/ux-review-2026-11-22.html › Join): "Start joining" as three steps,
 * Values · Profile · Application, with the track on top and the open step under it. The same steps as the
 * menu's next step and My dashboard (core/lib/join-path.ts). No module numbers, no badges; words: LEXICON.md.
 * The old page (JoinClient) stays for communities without "designReview".
 */

interface Value { id: string; title: string; description: string }
interface Profile { first_name: string | null; last_name: string | null; headline: string | null; avatar_url?: string | null }

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

// What each stage opens (LEXICON.md roles), shown as three columns, the current one marked
const STAGES: { role: string; name: string; how: string; opens: [IconName, string][] }[] = [
  { role: 'explorer', name: 'Explorer', how: 'Create an account', opens: [['book', 'Read about the community'], ['users', 'Meet the members'], ['calendar', 'See what’s on']] },
  { role: 'joining', name: 'Joining member', how: 'Your application is accepted', opens: [['handshake', 'Offer help on tasks'], ['circles', 'Ask to join a circle'], ['chat', 'Agreements and meeting notes']] },
  { role: 'member', name: 'Member', how: 'Your first agreement is accepted', opens: [['vote', 'Vote on proposals'], ['plus', 'Suggest tasks and proposals'], ['star', 'Lead a task']] },
]

export default function JoinReview({ userId, role, values, initialSigned, questions, profile, application, initialStep }: {
  userId: string | null
  role: string
  values: Value[]
  initialSigned: string[]
  questions: string[]
  profile: Profile | null
  application: { status: string; created_at: string } | null
  initialStep: JoinStepKey | null
}) {
  const router = useRouter()
  const supabase = createClient()
  const [signed, setSigned] = useState<Set<string>>(new Set(initialSigned))
  const [appStatus, setAppStatus] = useState<string | null>(application?.status ?? null)
  const joined = !!userId && isJoiningOrAbove(role)
  const path = joinSteps({
    valuesSigned: values.filter(v => signed.has(v.id)).length,
    valuesTotal: values.length,
    hasPhoto: !!profile?.avatar_url,
    hasHeadline: !!profile?.headline,
    application: appStatus,
    joined,
  })
  const [open, setOpen] = useState<JoinStepKey | null>(userId && !joined ? (initialStep ?? path.next?.key ?? null) : null)
  const waiting = appStatus === 'pending' || appStatus === 'reviewing'

  async function toggle(id: string) {
    if (!userId) return
    const was = signed.has(id)
    const flip = (on: boolean) => setSigned(prev => { const n = new Set(prev); if (on) n.add(id); else n.delete(id); return n })
    flip(!was)
    const { error } = was
      ? await supabase.from('value_signatures').delete().match({ user_id: userId, value_id: id })
      : await supabase.from('value_signatures').insert({ user_id: userId, value_id: id })
    if (error) flip(was)
  }

  const go = (key: JoinStepKey | null) => { setOpen(key); if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' }) }

  return (
    <div className="v4-page jr">
      <PageHeader
        title={joined ? 'Joining' : 'Start joining'}
        subtitle={joined
          ? (isFullMember(role) ? 'You’re a member. Here’s what each stage opens.' : 'You’re a joining member. One accepted agreement makes you a member.')
          : `Three short steps. ${cap(JOIN_REVIEWER)} reads your application and answers within a week.`}
      />

      <section className="v4-card jr-card" aria-label="Your way in">
        <JoinPathView path={path} current={open} onPick={userId && !joined && !waiting ? k => go(k) : undefined} />

        {/* Signed out: one quiet line where it's needed, no banner (the menu holds the next step) */}
        {!userId && (
          <p className="jr-line"><Icon name="lock" size={16} /><span><Link href="/auth/signup">Create an account</Link> to start · Have one? <Link href="/auth/login">Sign in</Link></span></p>
        )}

        {userId && !joined && waiting && (
          <div className="jr-state">
            <span className="jr-result"><Icon name="clock" size={16} />Sent {fmt(application?.created_at)}</span>
            <p>{cap(JOIN_REVIEWER)} reads it and answers within a week. You can keep looking around meanwhile.</p>
          </div>
        )}

        {userId && !joined && !waiting && open === 'values' && (
          <ValuesStep values={values} signed={signed} onToggle={toggle} onNext={() => go('profile')} />
        )}
        {userId && !joined && !waiting && open === 'profile' && (
          <ProfileStep profile={profile} onNext={() => go('application')} />
        )}
        {userId && !joined && !waiting && open === 'application' && (
          <ApplicationStep userId={userId} questions={questions} rejected={appStatus === 'rejected'} unsignedValues={values.length - values.filter(v => signed.has(v.id)).length}
            onBackToValues={() => go('values')}
            onSent={() => { setAppStatus('pending'); setOpen(null); router.refresh() }} />
        )}
      </section>

      {joined && !isFullMember(role) && (
        <NextStep title="Your first agreement" text="Offer help on a task. Once it’s accepted, you’re a member." href="/operations" />
      )}

      <section aria-labelledby="jr-opens">
        <h2 id="jr-opens" className="jr-h">What joining opens</h2>
        <div className="jr-stages">
          {STAGES.map(st => {
            const here = (userId ? (isFullMember(role) ? 'member' : role) : null) === st.role
            return (
              <div key={st.role} className={`v4-card jr-stage${here ? ' here' : ''}`}>
                <div className="jr-stage__head"><b>{st.name}</b>{here && <span className="jr-you">You</span>}</div>
                <small>{st.how}</small>
                <ul>{st.opens.map(([icon, text]) => <li key={text}><Icon name={icon} size={16} />{text}</li>)}</ul>
              </div>
            )
          })}
        </div>
        <p className="jr-foot">Task leads, circle leads and admins are asked by an admin.</p>
      </section>
    </div>
  )
}

function fmt(iso: string | undefined | null) {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

function ValuesStep({ values, signed, onToggle, onNext }: { values: Value[]; signed: Set<string>; onToggle: (id: string) => void; onNext: () => void }) {
  const left = values.filter(v => !signed.has(v.id)).length
  return (
    <div className="jr-step">
      <h2 className="jr-h">Sign the values</h2>
      {values.length === 0
        ? <p className="jr-hint">No values written yet. An admin adds them to the Blueprint.</p>
        : (
          <div className="jr-values">
            {values.map(v => {
              const on = signed.has(v.id)
              return (
                <button key={v.id} type="button" className={`jr-value${on ? ' on' : ''}`} aria-pressed={on} onClick={() => onToggle(v.id)}>
                  <span className="jr-box" aria-hidden="true">{on && <Icon name="check" size={16} />}</span>
                  <span><b>{v.title}</b>{v.description && <small>{v.description}</small>}</span>
                </button>
              )
            })}
          </div>
        )}
      <div className="jr-acts">
        <Button onClick={onNext} disabled={left > 0}>{left > 0 ? `${left} left to sign` : 'Continue'}</Button>
      </div>
    </div>
  )
}

function ProfileStep({ profile, onNext }: { profile: Profile | null; onNext: () => void }) {
  const name = [profile?.first_name, profile?.last_name].filter(Boolean).join(' ') || 'You'
  const items: [string, boolean][] = [['A photo', !!profile?.avatar_url], ['A line about you', !!profile?.headline]]
  const done = items.every(([, ok]) => ok)
  return (
    <div className="jr-step">
      <h2 className="jr-h">Your profile</h2>
      <div className="jr-me">
        {profile?.avatar_url ? <img src={profile.avatar_url} alt="" className="jr-av" /> : <span className="jr-av">{name.slice(0, 1).toUpperCase()}</span>}
        <span><b>{name}</b><small>{profile?.headline || 'No line about you yet'}</small></span>
      </div>
      <ul className="jr-checks">
        {items.map(([label, ok]) => <li key={label} className={ok ? 'on' : undefined}><Icon name={ok ? 'check-circle' : 'plus'} size={16} />{label}</li>)}
      </ul>
      <div className="jr-acts">
        <Button href="/profile/edit" variant={done ? 'secondary' : 'primary'} icon="pencil">Edit profile</Button>
        <Button variant={done ? 'primary' : 'quiet'} onClick={onNext}>{done ? 'Continue' : 'Later'}</Button>
      </div>
    </div>
  )
}

function ApplicationStep({ userId, questions, rejected, unsignedValues, onBackToValues, onSent }: {
  userId: string; questions: string[]; rejected: boolean; unsignedValues: number; onBackToValues: () => void; onSent: () => void
}) {
  const supabase = createClient()
  const [answers, setAnswers] = useState<string[]>(() => questions.map(() => ''))
  const [extra, setExtra] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  async function send() {
    setSending(true); setError('')
    // q0, q1… match the Blueprint's questions; _questions keeps their wording in case they're edited later (same as JoinClient)
    const payload: Record<string, unknown> = { extra, _questions: questions }
    questions.forEach((_, i) => { payload[`q${i}`] = answers[i]?.trim() ?? '' })
    const { error: err } = await supabase.from('applications').upsert({ user_id: userId, answers: payload, status: 'pending' }, { onConflict: 'user_id' })
    if (err) { setError(err.message); setSending(false); return }
    onSent()
  }

  return (
    <div className="jr-step">
      <h2 className="jr-h">{rejected ? 'A new application' : 'Your application'}</h2>
      {rejected && <p className="jr-hint">Your last application wasn’t accepted. You can send a new one.</p>}
      {unsignedValues > 0 && <p className="jr-hint"><button type="button" className="jr-link" onClick={onBackToValues}>{unsignedValues} value{unsignedValues > 1 ? 's' : ''} left to sign</button></p>}
      {questions.length === 0 && <p className="jr-hint">No questions written yet. Tell the community about yourself below.</p>}
      {questions.map((q, i) => (
        <label key={i} className="jr-field">
          <span>{q}</span>
          <textarea rows={3} value={answers[i] ?? ''} onChange={e => setAnswers(a => a.map((x, j) => (j === i ? e.target.value : x)))} />
        </label>
      ))}
      <label className="jr-field">
        <span>Anything else? <small>Optional</small></span>
        <textarea rows={3} value={extra} onChange={e => setExtra(e.target.value)} />
      </label>
      {error && <p className="jr-error" role="alert">{error}</p>}
      <div className="jr-acts">
        <Button variant="next" onClick={send} disabled={sending || unsignedValues > 0}>{sending ? 'Sending…' : 'Send application'}</Button>
      </div>
    </div>
  )
}
