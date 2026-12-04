import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/core/lib/supabase/server'
import { loadCircleRows } from '@/core/lib/circles-server'
import { Icon } from '@/core/components/v4'
import { listPaths, readFile, secondBrainOn } from '@/modules/m18-meetings/lib/second-brain'
import { circleFolderOf, isGuidePath, readableName } from '@/modules/m17-org/lib/circle-extras'
import { guideViewer } from '@/modules/m17-org/lib/guide-access'
import { kindOf, parseGuide, roleOf, type GuideKind } from '@/modules/m17-org/lib/guides'
import GuideEditor from '@/modules/m17-org/GuideEditor'
import '@/modules/m17-org/circles-v4.css'

/**
 * Write or change one of a circle's manuals (a role, one of its responsibilities, or another guide), for the
 * circle's leads, its subcircles' leads and admins. /circles/guide/edit?c=<circle>&path=<note> edits; without a path
 * it starts a new one (?kind=role|responsibility|guide, ?role=<role> for a new responsibility of that role). Saving
 * writes the note into the circle's folder of the second brain (api/circles/guides).
 */
export default async function GuideEditPage({ searchParams }: { searchParams: Promise<{ c?: string; path?: string; kind?: string; role?: string }> }) {
  const { c, path, kind, role } = await searchParams
  if (!c || !secondBrainOn()) notFound()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const here = `/circles/guide/edit?c=${encodeURIComponent(c)}${path ? `&path=${encodeURIComponent(path)}` : ''}`
  if (!user) redirect(`/auth/login?next=${encodeURIComponent(here)}`)
  const me = await guideViewer(supabase, user.id, c)
  if (!me.isLead) notFound()

  const rows = await loadCircleRows(supabase)
  const circle = rows.find(r => r.slug === c)
  if (!circle) notFound()
  const folder = await circleFolderOf(supabase, c)
  if (path && !isGuidePath(path, folder)) notFound()

  const [raw, paths, { data: teams }] = await Promise.all([
    path ? readFile(path) : Promise.resolve(null),
    listPaths().catch(() => new Set<string>()),
    supabase.from('org_units').select('name').eq('circle', c).eq('kind', 'team').order('sort_order'),
  ])
  if (path && raw == null) notFound()

  const parsed = raw != null ? parseGuide(raw) : null
  // The circle's roles: a folder in roles/ with a README
  const roles = [...paths].filter(p => /\/README\.md$/i.test(p) && p.startsWith(`${folder}/roles/`) && p.split('/').length === folder.split('/').length + 3)
    .map(p => { const slug = p.split('/').slice(-2, -1)[0]; return { slug, name: readableName(slug) } })
  await Promise.all(roles.map(async r => { const t = parseGuide((await readFile(`${folder}/roles/${r.slug}/README.md`)) ?? '').meta.title; if (t) r.name = t }))
  roles.sort((a, b) => a.name.localeCompare(b.name))
  const startKind: GuideKind = path ? kindOf(path, folder, parsed?.meta) : (['role', 'responsibility', 'guide'].includes(kind ?? '') ? kind as GuideKind : 'role')
  const title = parsed?.meta.title || parsed?.body.match(/^\s*#\s+(.+)/m)?.[1]?.trim() || (path ? readableName(path.split('/').pop()!) : '')
  const circleLabel = `${circle.emoji ?? ''} ${circle.name}`.trim()

  return (
    <div className="v4-page cv4">
      <Link href={path ? `/circles/guide?c=${encodeURIComponent(c)}&path=${encodeURIComponent(path)}` : `/circles?c=${encodeURIComponent(c)}&tab=guides`} className="v4-back">
        <Icon name="left" size={14} />{path ? title : `${circleLabel} · Manuals & guides`}
      </Link>
      <header className="v4-ph"><div className="v4-ph__row"><div>
        <h1 className="v4-ph__title">{path ? 'Edit' : startKind === 'responsibility' ? 'New responsibility' : startKind === 'guide' ? 'New guide' : 'New role'}</h1>
        <p className="v4-ph__sub">{circleLabel}. Saved as a note in the circle’s folder of the second brain (<code>{folder}/</code>), where people and agents can also write it.</p>
      </div></div></header>
      <GuideEditor
        circle={c}
        circleName={circle.name}
        path={path ?? null}
        base={raw}
        initial={{
          kind: startKind,
          title,
          body: parsed?.body ?? '',
          visibility: parsed?.meta.visibility ?? 'members',
          team: parsed?.meta.team ?? '',
          status: parsed?.meta.status ?? (startKind === 'role' ? 'active' : ''),
          heldBy: (parsed?.meta.held_by ?? []).join(', '),
          role: parsed?.meta.role || (path ? roleOf(path, folder) ?? '' : role ?? ''),
          timeDaily: parsed?.meta.time_daily ?? '',
          timeWeekly: parsed?.meta.time_weekly ?? '',
          when: parsed?.meta.when ?? '',
        }}
        teams={(teams ?? []).map(t => t.name as string)}
        roles={roles}
      />
    </div>
  )
}
