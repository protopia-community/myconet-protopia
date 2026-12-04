import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/core/lib/supabase/server'
import { isJoiningOrAbove } from '@/core/lib/roles'
import { loadCircleRows } from '@/core/lib/circles-server'
import { Button, Icon, Result } from '@/core/components/v4'
import { listPaths, readFile, secondBrainOn } from '@/modules/m18-meetings/lib/second-brain'
import { circleFolderOf, circleFolders, isGuidePath, readableName } from '@/modules/m17-org/lib/circle-extras'
import { guideViewer, mayReadGuide } from '@/modules/m17-org/lib/guide-access'
import {
  KIND_ICON, KIND_LABEL, ROLE_STATUS, isResponsibilitiesSection, joinSections, kindOf, linkedOrder, noteHref, parseGuide, roleOf, rolePath,
  splitSections, summaryOf,
} from '@/modules/m17-org/lib/guides'
import GuideText from '@/modules/m17-org/GuideText'
import ResponsibilityList from '@/modules/m17-org/ResponsibilityList'
import '@/modules/m17-org/circles-v4.css'

const fileSlug = (path: string) => path.split('/').pop()!.replace(/\.md$/i, '')

/**
 * One of a circle's manuals (v4.63.0; roles and responsibilities, editing in the portal): a note from the circle's
 * folder in the second brain, read through the portal so people don't need access to the repo. Joining members and
 * up read it; a note whose front matter says `visibility: circle` only the circle's people (and admins),
 * `visibility: leads` only its leads. A role shows its description first, then its responsibilities (each with who
 * holds it and its time), then the rest of its note. A responsibility shows its role, who holds it, the time it
 * takes, and its steps. The circle's leads, its subcircles' leads and admins edit them here.
 */
export default async function CircleGuidePage({ searchParams }: { searchParams: Promise<{ c?: string; path?: string; saved?: string }> }) {
  const { c, path, saved } = await searchParams
  if (!c || !path || !secondBrainOn()) notFound()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect(`/auth/login?next=${encodeURIComponent(`/circles/guide?c=${c}&path=${path}`)}`)
  const me = await guideViewer(supabase, user.id, c)
  if (!isJoiningOrAbove(me.role)) notFound()

  const folder = await circleFolderOf(supabase, c)
  if (!isGuidePath(path, folder)) notFound()
  const [raw, paths, folders, rows] = await Promise.all([readFile(path), listPaths().catch(() => new Set<string>()), circleFolders(supabase), loadCircleRows(supabase)])
  if (raw == null) notFound()

  const { meta, body } = parseGuide(raw)
  if (!mayReadGuide(meta.visibility, me)) notFound()
  const kind = kindOf(path, folder, meta)
  const parts = splitSections(body)
  const linkTo = (target: string) => noteHref(target, path, paths, folders)
  const guideHref = (p: string) => `/circles/guide?c=${encodeURIComponent(c)}&path=${encodeURIComponent(p)}`
  const editHref = (q: string) => `/circles/guide/edit?c=${encodeURIComponent(c)}&${q}`

  // A role's responsibilities: the notes beside its README, in the order the README lists them
  const role = roleOf(path, folder)
  const respPaths = kind === 'role' && role ? [...paths].filter(p => p.startsWith(`${folder}/roles/${role}/`) && !/\/README\.md$/i.test(p) && p.endsWith('.md')).slice(0, 40) : []
  const order = linkedOrder(parts.sections.find(x => isResponsibilitiesSection(x.title))?.text ?? '')
  const at = (s: string) => { const i = order.indexOf(s); return i < 0 ? 999 : i }
  const responsibilities = (await Promise.all(respPaths.map(async p => {
    const r = await readFile(p)
    if (!r) return null
    const s = parseGuide(r)
    if (!mayReadGuide(s.meta.visibility, me)) return null
    const slug = fileSlug(p)
    return {
      path: p, slug, title: s.meta.title || s.body.match(/^\s*#\s+(.+)/m)?.[1]?.trim() || readableName(slug), summary: summaryOf(splitSections(s.body).intro, 160),
      heldBy: s.meta.held_by ?? [], timeDaily: s.meta.time_daily ?? null, timeWeekly: s.meta.time_weekly ?? null, when: s.meta.when ?? null,
    }
  }))).filter((x): x is NonNullable<typeof x> => !!x).sort((a, b) => at(a.slug) - at(b.slug) || a.title.localeCompare(b.title))

  // A responsibility's role
  const roleNote = kind === 'responsibility' && (meta.role || role) ? rolePath(folder, meta.role || role!) : null
  const roleTitle = roleNote && paths.has(roleNote) ? (parseGuide((await readFile(roleNote)) ?? '').meta.title || readableName(meta.role || role!)) : null

  const circle = rows.find(r => r.slug === c)
  const file = path.split('/').pop()!
  const name = meta.title || parts.h1 || (/^README\.md$/i.test(file) ? readableName(path.split('/').slice(-2, -1)[0] ?? 'Guide') : readableName(file))
  const repo = process.env.KNOWLEDGE_REPO
  const branch = process.env.KNOWLEDGE_BRANCH || 'main'
  const ghPath = path.split('/').map(encodeURIComponent).join('/')
  // The role's own text without its Responsibilities list: the cards show that
  const restText = joinSections({ h1: null, intro: '', sections: parts.sections.filter(x => !(kind === 'role' && isResponsibilitiesSection(x.title))) })
  const back = roleNote && roleTitle
    ? { href: guideHref(roleNote), label: roleTitle }
    : { href: `/circles?c=${encodeURIComponent(c)}&tab=guides`, label: `${circle ? `${circle.emoji ?? ''} ${circle.name}`.trim() : 'Circle'} · Manuals & guides` }

  return (
    <div className="v4-page cv4">
      <Link href={back.href} className="v4-back"><Icon name="left" size={14} />{back.label}</Link>
      <header className="v4-ph">
        <div className="v4-ph__row"><div>
          <div className="v4-tags cv4-gap">
            <span className="v4-tag"><Icon name={KIND_ICON[kind]} size={14} />{KIND_LABEL[kind]}</span>
            {roleNote && roleTitle && <Link className="cv4-taglink" href={guideHref(roleNote)}><span className="v4-tag"><Icon name="badge" size={14} />{roleTitle}</span></Link>}
            {kind === 'role' && meta.team && <span className="v4-tag"><Icon name="circles" size={14} />{meta.team}</span>}
            {meta.visibility && meta.visibility !== 'members' && <span className="v4-tag"><Icon name="lock" size={14} />{meta.visibility === 'leads' ? 'Leads only' : 'Circle only'}</span>}
          </div>
          <h1 className="v4-ph__title">{name}</h1>
          {(meta.updated || meta.updated_by) && <p className="v4-ph__sub">Updated{meta.updated ? ` ${meta.updated}` : ''}{meta.updated_by ? ` by ${meta.updated_by}` : ''}</p>}
        </div>
        {me.isLead && <div className="v4-ph__actions"><Button variant="secondary" icon="pencil" href={editHref(`path=${encodeURIComponent(path)}`)}>Edit</Button></div>}
        </div>
      </header>
      {saved && <p className="cv4-gap" role="status"><Result tone="good">Saved in the second brain</Result></p>}

      {kind === 'role' && (
        <>
          {parts.intro && <div className="v4-card cv4-guide cv4-intro"><GuideText text={parts.intro} linkTo={linkTo} /></div>}
          <div className="v4-card cv4-rolefacts">
            <div><small>Status</small><b>{ROLE_STATUS[meta.status ?? ''] ?? (meta.held_by?.length ? 'Held' : 'Open')}</b></div>
            <div><small>Held by</small><b>{meta.held_by?.length ? meta.held_by.join(', ') : meta.status === 'shared' ? 'See each responsibility' : 'Nobody yet'}</b></div>
            <div><small>Responsibilities</small><b>{responsibilities.length}</b></div>
          </div>
          <section className="v4-mt">
            <h2 className="cv4-gtitle">Responsibilities</h2>
            {responsibilities.length
              ? <ResponsibilityList items={responsibilities.map(r => ({ ...r, href: guideHref(r.path) }))} />
              : <p className="v4-hint">No responsibilities yet. Each one is a part of the role one person can hold: what it is, the time it takes, and how to do it.</p>}
            {me.isLead && role && <p className="v4-mt"><Button size="sm" variant="secondary" icon="plus" href={editHref(`kind=responsibility&role=${encodeURIComponent(role)}`)}>Responsibility</Button></p>}
          </section>
          {restText.trim() && <article className="v4-card cv4-guide v4-mt"><GuideText text={restText} linkTo={linkTo} /></article>}
        </>
      )}

      {kind === 'responsibility' && (
        <>
          <div className="v4-card cv4-rolefacts">
            <div><small>Held by</small><b>{meta.held_by?.length ? meta.held_by.join(', ') : 'Nobody yet'}</b></div>
            <div><small>A day</small><b>{meta.time_daily || '—'}</b></div>
            <div><small>A week</small><b>{meta.time_weekly || '—'}</b></div>
          </div>
          {meta.when && <p className="v4-hint cv4-gap cv4-when"><Icon name="clock" size={14} />{meta.when}</p>}
          <article className="v4-card cv4-guide"><GuideText text={joinSections({ h1: null, intro: parts.intro, sections: parts.sections })} linkTo={linkTo} /></article>
        </>
      )}

      {kind !== 'role' && kind !== 'responsibility' && (
        <article className="v4-card cv4-guide"><GuideText text={joinSections({ h1: null, intro: parts.intro, sections: parts.sections })} linkTo={linkTo} /></article>
      )}

      {repo && <p className="v4-hint v4-mt">
        <a href={`https://github.com/${repo}/blob/${encodeURIComponent(branch)}/${ghPath}`} target="_blank" rel="noreferrer">Open in the second brain ↗</a>
        {' · '}<a href={`https://github.com/${repo}/commits/${encodeURIComponent(branch)}/${ghPath}`} target="_blank" rel="noreferrer">Every change ↗</a>
      </p>}
    </div>
  )
}
