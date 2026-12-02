import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/core/lib/supabase/server'
import { isJoiningOrAbove } from '@/core/lib/roles'
import { loadCircleRows } from '@/core/lib/circles-server'
import { Button, Icon, Result } from '@/core/components/v4'
import { listPaths, readFile, secondBrainOn } from '@/modules/m18-meetings/lib/second-brain'
import { circleFolderOf, circleFolders, isGuidePath, readableName } from '@/modules/m17-org/lib/circle-extras'
import { guideViewer, mayReadGuide } from '@/modules/m17-org/lib/guide-access'
import { kindOf, noteHref, parseGuide, ROLE_STATUS } from '@/modules/m17-org/lib/guides'
import GuideText from '@/modules/m17-org/GuideText'
import '@/modules/m17-org/circles-v4.css'

const fileSlug = (path: string) => path.split('/').pop()!.replace(/\.md$/i, '')

/**
 * One of a circle's manuals (v4.63.0; roles and SOPs, editing in the portal): a note from the circle's folder in the
 * second brain, read through the portal so people don't need access to the repo. Joining members and up read it; a
 * note whose front matter says `visibility: circle` only the circle's people (and admins), `visibility: leads` only
 * its leads. A role manual shows who holds it and the SOPs that name it; an SOP shows the roles that do it. The
 * circle's leads, its subcircles' leads and admins edit it here.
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

  const { meta, body: full } = parseGuide(raw)
  if (!mayReadGuide(meta.visibility, me)) notFound()
  const kind = kindOf(path, folder, meta)
  let body = full
  // The note's own first heading is its title; don't show it twice
  const h1 = body.match(/^\s*#\s+(.+)\r?\n/)
  if (h1) body = body.slice(h1[0].length)
  const linkTo = (target: string) => noteHref(target, path, paths, folders)

  // A role's SOPs: the SOPs in this circle whose front matter names the role. An SOP's roles: its `roles:`
  const roleSlug = fileSlug(path)
  const sopPaths = kind === 'role' ? [...paths].filter(p => p.startsWith(`${folder}/sops/`) && p.endsWith('.md') && isGuidePath(p, folder)).slice(0, 40) : []
  const sops = (await Promise.all(sopPaths.map(async p => {
    const r = await readFile(p)
    if (!r) return null
    const s = parseGuide(r)
    if (!s.meta.roles?.includes(roleSlug) || !mayReadGuide(s.meta.visibility, me)) return null
    return { path: p, title: s.meta.title || s.body.match(/^\s*#\s+(.+)/m)?.[1]?.trim() || readableName(fileSlug(p)) }
  }))).filter((x): x is { path: string; title: string } => !!x).sort((a, b) => a.title.localeCompare(b.title))
  const roleLinks = kind === 'sop' ? (meta.roles ?? []).map(r => {
    const p = `${folder}/roles/${r}.md`
    return { slug: r, path: paths.has(p) ? p : null, name: readableName(r) }
  }) : []

  const circle = rows.find(r => r.slug === c)
  const file = path.split('/').pop()!
  const name = meta.title || h1?.[1].trim() || (/^README\.md$/i.test(file) ? readableName(path.split('/').slice(-2, -1)[0] ?? 'Guide') : readableName(file))
  const repo = process.env.KNOWLEDGE_REPO
  const branch = process.env.KNOWLEDGE_BRANCH || 'main'
  const ghPath = path.split('/').map(encodeURIComponent).join('/')
  const guideHref = (p: string) => `/circles/guide?c=${encodeURIComponent(c)}&path=${encodeURIComponent(p)}`
  const kindLabel = kind === 'role' ? 'Role manual' : kind === 'sop' ? 'SOP' : 'Guide'

  return (
    <div className="v4-page cv4">
      <Link href={`/circles?c=${encodeURIComponent(c)}&tab=guides`} className="v4-back"><Icon name="left" size={14} />{circle ? `${circle.emoji ?? ''} ${circle.name}`.trim() : 'Circle'} · Manuals & guides</Link>
      <header className="v4-ph">
        <div className="v4-ph__row"><div>
          <div className="v4-tags cv4-gap">
            <span className="v4-tag"><Icon name={kind === 'role' ? 'badge' : kind === 'sop' ? 'list' : 'book'} size={14} />{kindLabel}</span>
            {kind === 'role' && meta.team && <span className="v4-tag"><Icon name="circles" size={14} />{meta.team}</span>}
            {meta.visibility && meta.visibility !== 'members' && <span className="v4-tag"><Icon name="lock" size={14} />{meta.visibility === 'leads' ? 'Leads only' : 'Circle only'}</span>}
          </div>
          <h1 className="v4-ph__title">{name}</h1>
          {(meta.updated || meta.updated_by) && <p className="v4-ph__sub">Updated{meta.updated ? ` ${meta.updated}` : ''}{meta.updated_by ? ` by ${meta.updated_by}` : ''}</p>}
        </div>
        {me.isLead && <div className="v4-ph__actions"><Button variant="secondary" icon="pencil" href={`/circles/guide/edit?c=${encodeURIComponent(c)}&path=${encodeURIComponent(path)}`}>Edit</Button></div>}
        </div>
      </header>
      {saved && <p className="cv4-gap" role="status"><Result tone="good">Saved in the second brain</Result></p>}

      {kind === 'role' && (
        <div className="v4-card cv4-rolefacts">
          <div><small>Held by</small><b>{meta.held_by?.length ? meta.held_by.join(', ') : 'Nobody yet'}</b></div>
          <div><small>Status</small><b>{ROLE_STATUS[meta.status ?? ''] ?? (meta.held_by?.length ? 'Held' : 'Open')}</b></div>
          <div><small>SOPs</small><b>{sops.length}</b></div>
        </div>
      )}
      {kind === 'sop' && roleLinks.length > 0 && (
        <p className="v4-hint cv4-gap">Done by: {roleLinks.map((r, i) => <span key={r.slug}>{i > 0 && ', '}{r.path ? <Link href={guideHref(r.path)}>{r.name}</Link> : r.name}</span>)}</p>
      )}

      <article className="v4-card cv4-guide"><GuideText text={body} linkTo={linkTo} /></article>

      {kind === 'role' && (
        <section className="v4-mt">
          <h2 className="cv4-gtitle">SOPs for this role</h2>
          {sops.length ? (
            <div className="v4-list">
              {sops.map(s => (
                <Link key={s.path} href={guideHref(s.path)} className="v4-row v4-row--click">
                  <span className="v4-row__lead"><span className="v4-tile v4-tile--grey"><Icon name="list" /></span></span>
                  <span className="v4-row__main"><b>{s.title}</b></span>
                  <span className="v4-row__trail"><Icon name="right" size={14} /></span>
                </Link>
              ))}
            </div>
          ) : <p className="v4-hint">No SOP names this role yet. An SOP shows here when its <b>Done by</b> includes {name}.</p>}
          {me.isLead && <p className="v4-mt"><Button size="sm" variant="secondary" icon="plus" href={`/circles/guide/edit?c=${encodeURIComponent(c)}&kind=sop&role=${encodeURIComponent(roleSlug)}`}>New SOP for this role</Button></p>}
        </section>
      )}

      {repo && <p className="v4-hint v4-mt">
        <a href={`https://github.com/${repo}/blob/${encodeURIComponent(branch)}/${ghPath}`} target="_blank" rel="noreferrer">Open in the second brain ↗</a>
        {' · '}<a href={`https://github.com/${repo}/commits/${encodeURIComponent(branch)}/${ghPath}`} target="_blank" rel="noreferrer">Every change ↗</a>
      </p>}
    </div>
  )
}
