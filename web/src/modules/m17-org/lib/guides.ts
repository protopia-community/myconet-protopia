/**
 * A circle's manuals, organised by role (client and server). Every manual is a note in the circle's folder of the
 * second brain, so people and agents can write it there (Obsidian, Claude, GitHub) or in the portal, and both see
 * the same thing:
 *
 *   <circle folder>/roles/<role>.md   a role manual: purpose, responsibilities, its SOPs, first week, handing over
 *   <circle folder>/sops/<sop>.md     an SOP: one procedure, step by step; `roles:` names the roles that do it
 *   <circle folder>/<topic>/…md       any other guide (reference, plans), grouped by its first folder
 *
 * The front matter says what the note is (`type: role | sop | guide`), who may read it (`visibility`), and for a
 * role its subcircle (`team`), who holds it (`held_by`) and its `status`. The portal reads it, never a database
 * copy, so the second brain stays the one place the knowledge lives.
 */

export type GuideKind = 'role' | 'sop' | 'guide'
export type GuideVisibility = 'members' | 'circle' | 'leads'

export const GUIDE_KINDS: { id: GuideKind; label: string; folder: string; help: string }[] = [
  { id: 'role', label: 'Role manual', folder: 'roles', help: 'One role, such as Kitchen lead: what it looks after, what to do each day and week, its SOPs, the first week and handing over.' },
  { id: 'sop', label: 'SOP', folder: 'sops', help: 'One procedure, step by step, such as the dinner check-in or changing the gas. Linked to the roles that do it.' },
  { id: 'guide', label: 'Other guide', folder: '', help: 'Background a circle keeps: references, plans, how something works.' },
]

export const VISIBILITY: { id: GuideVisibility; label: string; help: string }[] = [
  { id: 'members', label: 'Members', help: 'Everyone who has joined' },
  { id: 'circle', label: 'This circle', help: 'The circle’s people and admins' },
  { id: 'leads', label: 'Leads only', help: 'The circle’s leads and admins' },
]

export const ROLE_STATUS: Record<string, string> = { active: 'Held', shared: 'Shared', vacant: 'Open' }

/** "Kitchen lead" → "kitchen-lead" (the note's file name) */
export const slugify = (s: string) => s.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'note'

export interface GuideMeta {
  title?: string
  type?: GuideKind
  visibility?: GuideVisibility
  /** Role: the subcircle it belongs to (its name) */
  team?: string
  /** Role: who holds it now, as written */
  held_by?: string[]
  /** Role: active · shared · vacant */
  status?: string
  /** SOP: the roles (file names, without .md) that do it */
  roles?: string[]
  updated?: string
  updated_by?: string
  /** Everything else in the front matter, kept as it was */
  rest: string[]
}

const unquote = (v: string) => v.trim().replace(/^["']|["']$/g, '')
const list = (v: string) => {
  const t = v.trim()
  if (!t) return []
  if (t.startsWith('[')) return t.slice(1, -1).split(',').map(unquote).filter(Boolean)
  return [unquote(t)].filter(Boolean)
}
const KNOWN = ['title', 'type', 'visibility', 'team', 'held_by', 'status', 'roles', 'updated', 'updated_by'] as const

/** Splits a note into its front matter and body. A YAML list under a key (`roles:` then `- x`) is read too. */
export function parseGuide(raw: string): { meta: GuideMeta; body: string } {
  const fm = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/)
  const meta: GuideMeta = { rest: [] }
  if (!fm) return { meta, body: raw }
  const lines = fm[1].split(/\r?\n/)
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^([A-Za-z_]+):\s*(.*)$/)
    const key = m?.[1] as typeof KNOWN[number] | undefined
    if (!m || !key || !(KNOWN as readonly string[]).includes(key)) { meta.rest.push(lines[i]); continue }
    let value = m[2]
    const items: string[] = []
    while (!value.trim() && i + 1 < lines.length && /^\s+-\s+/.test(lines[i + 1])) items.push(unquote(lines[++i].replace(/^\s+-\s+/, '')))
    if (key === 'held_by' || key === 'roles') meta[key] = items.length ? items : list(value)
    else {
      value = unquote(items[0] ?? value)
      if (key === 'type') meta.type = (['role', 'sop', 'guide'].includes(value) ? value : undefined) as GuideKind | undefined
      else if (key === 'visibility') meta.visibility = (['members', 'circle', 'leads'].includes(value.toLowerCase()) ? value.toLowerCase() : undefined) as GuideVisibility | undefined
      else meta[key] = value || undefined
    }
  }
  return { meta, body: raw.slice(fm[0].length) }
}

const yamlList = (xs: string[]) => `[${xs.map(x => JSON.stringify(x)).join(', ')}]`

/** The note again, front matter first. Keys the portal doesn't know stay as they were. */
export function buildGuide(meta: GuideMeta, body: string): string {
  const out = ['---']
  if (meta.title) out.push(`title: ${JSON.stringify(meta.title)}`)
  if (meta.type) out.push(`type: ${meta.type}`)
  out.push(...meta.rest.filter(l => l.trim()))
  if (meta.visibility) out.push(`visibility: ${meta.visibility}`)
  if (meta.team) out.push(`team: ${JSON.stringify(meta.team)}`)
  if (meta.status) out.push(`status: ${meta.status}`)
  if (meta.held_by?.length) out.push(`held_by: ${yamlList(meta.held_by)}`)
  if (meta.roles?.length) out.push(`roles: ${yamlList(meta.roles)}`)
  if (meta.updated) out.push(`updated: ${meta.updated}`)
  if (meta.updated_by) out.push(`updated_by: ${JSON.stringify(meta.updated_by)}`)
  out.push('---', '')
  return `${out.join('\n')}${body.replace(/^\s+/, '').replace(/\s*$/, '\n')}`
}

/** What kind a note is: its front matter, else its folder */
export function kindOf(path: string, folder: string, meta?: Pick<GuideMeta, 'type'>): GuideKind {
  if (meta?.type) return meta.type
  const first = path.slice(folder.length + 1).split('/')[0]
  return first === 'roles' ? 'role' : first === 'sops' ? 'sop' : 'guide'
}

/** Where a new note goes */
export function newGuidePath(folder: string, kind: GuideKind, title: string, topic?: string): string {
  const sub = kind === 'guide' ? (topic ? slugify(topic) : '') : GUIDE_KINDS.find(k => k.id === kind)!.folder
  return [folder, sub, `${slugify(title)}.md`].filter(Boolean).join('/')
}

/**
 * Where a link inside a note goes in the portal. `target` is a relative markdown link (`sops/x.md`, `../x.md`) or an
 * Obsidian wikilink (`x`, `kitchen/sops/x`, `Protopia second brain/kitchen/sops/x`). A note in a circle's folder
 * opens as that circle's guide; anything else stays plain text (the second brain itself may be private).
 */
export function noteHref(target: string, from: string, paths: Iterable<string>, circles: { slug: string; folder: string }[]): string | null {
  const all = [...paths]
  const t = target.split('#')[0].trim()
  if (!t || /^[a-z]+:/i.test(t)) return null
  let path: string | undefined
  if (/\.md$/i.test(t) || t.includes('../') || t.startsWith('./')) {
    const parts = from.split('/').slice(0, -1)
    for (const seg of t.split('/')) { if (seg === '..') parts.pop(); else if (seg && seg !== '.') parts.push(seg) }
    const p = parts.join('/')
    path = all.find(x => x === p || x === `${p}.md`)
  }
  if (!path) {
    const name = t.replace(/\.md$/i, '').replace(/^\/+/, '')
    const here = from.split('/')[0]
    const hits = all.filter(x => x.endsWith('.md') && (x === `${name}.md` || `/${x}`.endsWith(`/${name}.md`)))
    path = hits.find(x => x.startsWith(`${here}/`)) ?? hits[0]
    // Obsidian links that start with the vault's name
    if (!path && name.includes('/')) return noteHref(name.split('/').slice(1).join('/'), from, all, circles)
  }
  if (!path) return null
  const c = circles.filter(x => path!.startsWith(`${x.folder}/`)).sort((a, b) => b.folder.length - a.folder.length)[0]
  return c ? `/circles/guide?c=${encodeURIComponent(c.slug)}&path=${encodeURIComponent(path)}` : null
}

/** The first text of a new note, so every role manual and SOP has the same parts */
export function template(kind: GuideKind, title: string, circleName: string): string {
  if (kind === 'role') return `# ${title}

_${circleName} circle. What this role looks after, in one or two sentences._

## Responsibilities

### Every day
- [ ]

### Every week
- [ ]

### As needed
- [ ]

## SOPs

_The SOPs that name this role show here by themselves. Add links to others the role uses._

## Your first week

- [ ] Read this manual and the SOPs below
- [ ] Shadow the person who held the role, or someone in the circle
- [ ] Meet the circle’s lead and agree how you’ll check in

## Handing over

Before you leave the role:
- [ ] Update this manual: what changed, what you learned
- [ ] Walk the next person through the SOPs
- [ ] Change **Held by** (at the top, with Edit)

## Who to ask

-

## Open questions

- [ ]

## History

- ${new Date().toISOString().slice(0, 10)}: manual started
`
  if (kind === 'sop') return `# ${title}

**Who does it:** · **When:** · **Takes about:**

## Steps

1.
2.
3.

## Done when

-

## If something goes wrong

-

## Open questions

- [ ]
`
  return `# ${title}

`
}
