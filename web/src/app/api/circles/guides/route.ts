import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/core/lib/supabase/server'
import { createServiceClient } from '@/core/lib/supabase/service'
import { loadCircleRows } from '@/core/lib/circles-server'
import { listPaths, readFile, saveNote, secondBrainOn } from '@/modules/m18-meetings/lib/second-brain'
import { circleFolderOf, isGuidePath } from '@/modules/m17-org/lib/circle-extras'
import { guideViewer } from '@/modules/m17-org/lib/guide-access'
import { buildGuide, newGuidePath, parseGuide, slugify, type GuideKind, type GuideMeta, type GuideVisibility } from '@/modules/m17-org/lib/guides'

const MAX = 200_000
const str = (v: unknown, n = 200) => (typeof v === 'string' ? v.trim().slice(0, n) : '')
const strs = (v: unknown) => (Array.isArray(v) ? v.map(x => str(x, 120)).filter(Boolean).slice(0, 20) : [])

/**
 * Saves one of a circle's manuals into the second brain (a new note, or an edit). Body:
 * { circle, path?, base?, kind, title, body, visibility, team?, held_by?, status?, roles?, topic? }.
 * `base` is the note as the editor opened it: when the note changed since (someone wrote it in the second brain
 * or another tab), nothing is saved and the answer is 409 with the current note.
 */
export async function POST(req: NextRequest) {
  if (!secondBrainOn()) return NextResponse.json({ error: 'This community hasn’t connected its second brain.' }, { status: 400 })
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Sign in first.' }, { status: 401 })
  const b = await req.json().catch(() => null) as Record<string, unknown> | null
  const circle = str(b?.circle, 80)
  if (!b || !circle) return NextResponse.json({ error: 'Which circle?' }, { status: 400 })

  const me = await guideViewer(supabase, user.id, circle)
  if (!me.isLead) return NextResponse.json({ error: 'Only the circle’s leads, its subcircles’ leads and admins edit its manuals.' }, { status: 403 })

  const rows = await loadCircleRows(supabase)
  const c = rows.find(r => r.slug === circle)
  if (!c) return NextResponse.json({ error: 'No such circle.' }, { status: 404 })
  const folder = await circleFolderOf(supabase, circle)

  const kind = (['role', 'sop', 'guide'].includes(str(b.kind)) ? str(b.kind) : 'guide') as GuideKind
  const title = str(b.title, 120)
  const body = typeof b.body === 'string' ? b.body.slice(0, MAX) : ''
  if (!title) return NextResponse.json({ error: 'Give it a title.' }, { status: 400 })
  if (!body.trim()) return NextResponse.json({ error: 'It’s empty.' }, { status: 400 })
  const visibility = (['members', 'circle', 'leads'].includes(str(b.visibility)) ? str(b.visibility) : 'members') as GuideVisibility

  let path = str(b.path, 400)
  let meta: GuideMeta = { rest: [] }
  if (path) {
    if (!isGuidePath(path, folder)) return NextResponse.json({ error: 'That note isn’t one of this circle’s manuals.' }, { status: 400 })
    const current = await readFile(path)
    if (current == null) return NextResponse.json({ error: 'That note isn’t in the second brain any more.' }, { status: 404 })
    if (typeof b.base === 'string' && b.base !== current) {
      return NextResponse.json({ error: 'Someone changed this note since you opened it. Copy your text, reload, and add your changes again.', current }, { status: 409 })
    }
    meta = parseGuide(current).meta
  } else {
    path = newGuidePath(folder, kind, title, str(b.topic, 60))
    if (!isGuidePath(path, folder)) return NextResponse.json({ error: 'That title can’t be a file name.' }, { status: 400 })
    if ((await listPaths()).has(path)) return NextResponse.json({ error: `There’s already a note called “${title}” here. Open it and edit it instead.` }, { status: 409 })
  }

  const isRole = kind === 'role'
  const next: GuideMeta = {
    ...meta,
    title, type: kind, visibility,
    team: isRole ? str(b.team, 120) || undefined : undefined,
    status: isRole ? (['active', 'shared', 'vacant'].includes(str(b.status)) ? str(b.status) : 'active') : undefined,
    held_by: isRole ? strs(b.held_by) : undefined,
    roles: kind === 'sop' ? strs(b.roles).map(slugify) : undefined,
    updated: new Date().toISOString().slice(0, 10),
    updated_by: me.name,
  }
  // The portal writes the source the first time; a note people wrote keeps its own
  if (!next.rest.some(l => /^source:/.test(l))) next.rest = [...next.rest, 'source: myconet-portal']
  if (!next.rest.some(l => /^circle:/.test(l))) next.rest = [`circle: ${circle}`, ...next.rest]
  // A link back to the note in the portal, like a meeting note's `meeting:`
  const appUrl = process.env.NEXT_PUBLIC_APP_URL
  if (appUrl && !next.rest.some(l => /^portal:/.test(l))) next.rest = [...next.rest, `portal: ${appUrl}/circles/guide?c=${encodeURIComponent(circle)}&path=${encodeURIComponent(path)}`]

  const isNew = !str(b.path, 400)
  let url: string
  try {
    ;({ url } = await saveNote(path, buildGuide(next, body), `${c.name} › ${title}: ${isNew ? 'added' : 'edited'} by ${me.name} in the portal`))
  } catch (e) {
    return NextResponse.json({ error: `The second brain didn’t take it: ${(e as Error).message}` }, { status: 502 })
  }

  // Seen and undone: the commit is in the second brain's history; the log says who and what
  await createServiceClient().from('agent_actions').insert({
    actor: 'portal-guides', requested_by: user.id, action: isNew ? 'guide_add' : 'guide_edit',
    detail: { circle, path, kind, title, url, summary: `${isNew ? 'Added' : 'Edited'} ${kind === 'sop' ? 'the SOP' : kind === 'role' ? 'the role manual' : 'the guide'} “${title}” (${c.name})` },
  })
  return NextResponse.json({ path, url })
}
