// LOCAL PREVIEW ONLY, never committed: the manuals screens with the kitchen notes from the brain branch on disk.
import { readFileSync, readdirSync } from 'fs'
import Link from 'next/link'
import { Button, Icon, SectionHead } from '@/core/components/v4'
import { noteHref, parseGuide, ROLE_STATUS } from '@/modules/m17-org/lib/guides'
import { readableName } from '@/modules/m17-org/lib/circle-extras'
import GuideText from '@/modules/m17-org/GuideText'
import GuideEditor from '@/modules/m17-org/GuideEditor'
import '@/modules/m17-org/circles-v4.css'

const B = '/Users/soniawendorff/Coding repos/protopia-second-brain/.claude/worktrees/role-manuals/'
const read = (p: string) => readFileSync(B + p, 'utf8')
const ls = (d: string) => readdirSync(B + d).filter(f => f.endsWith('.md')).map(f => `${d}/${f}`)

export default async function Preview({ searchParams }: { searchParams: Promise<{ v?: string; p?: string }> }) {
  const { v = 'tab', p = 'kitchen/roles/kitchen-lead.md' } = await searchParams
  const roles = ls('kitchen/roles'), sops = ls('kitchen/sops'), top = ['kitchen/food-and-sourcing.md', 'kitchen/kitchen-routines.md']
  const paths = [...roles, ...sops, ...top]
  const circles = [{ slug: 'kitchen', folder: 'kitchen' }]
  const linkTo = (t: string) => noteHref(t, p, paths, circles)?.replace('/circles/guide?c=kitchen&path=', '/dev-guides-preview?v=note&p=') ?? null

  if (v === 'tab') {
    const groups: [string, string[], string][] = [['Roles', roles, 'role'], ['SOPs', sops, 'sop'], ['Guides', top, 'guide']]
    return (
      <div className="v4-page cv4">
        <SectionHead title="Manuals & guides" />
        <p className="v4-hint cv4-gap">How the Kitchen circle works, by role: each <b>role manual</b> says what the role looks after, its first week and how to hand it over, and lists its <b>SOPs</b>, step by step. They’re notes in the second brain (folder <code>kitchen/</code>): write them here or there.</p>
        <div className="cv4-gap" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Button size="sm" icon="plus" href="/dev-guides-preview?v=new">Role manual</Button>
          <Button size="sm" variant="secondary" icon="plus" href="#">SOP</Button>
          <Button size="sm" variant="secondary" icon="plus" href="#">Other guide</Button>
        </div>
        {groups.map(([g, list, kind]) => (
          <div key={g}>
            <h3 className="cv4-gtitle">{g}</h3>
            <div className="v4-list">
              {list.map(x => (
                <Link key={x} href={`/dev-guides-preview?v=note&p=${encodeURIComponent(x)}`} className="v4-row v4-row--click">
                  <span className="v4-row__lead"><span className={`v4-tile ${kind === 'role' ? 'v4-tile--violet' : kind === 'sop' ? 'v4-tile--blue' : 'v4-tile--grey'}`}><Icon name={kind === 'role' ? 'badge' : kind === 'sop' ? 'list' : 'book'} /></span></span>
                  <span className="v4-row__main"><b>{readableName(x.split('/').pop()!)}</b></span>
                  <span className="v4-row__trail"><Icon name="right" size={14} /></span>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    )
  }

  const { meta, body: full } = parseGuide(read(p))
  if (v === 'edit' || v === 'new') {
    return (
      <div className="v4-page cv4">
        <header className="v4-ph"><div className="v4-ph__row"><div><h1 className="v4-ph__title">{v === 'new' ? 'New manual' : 'Edit'}</h1>
          <p className="v4-ph__sub">🍳 Kitchen. Saved as a note in the circle’s folder of the second brain (<code>kitchen/</code>), where people and agents can also write it.</p></div></div></header>
        <GuideEditor circle="kitchen" circleName="Kitchen" path={v === 'new' ? null : p} base={null} teams={['Inventory tracking', 'Set up & follow up with dinner team']} roles={[{ slug: 'kitchen-lead', name: 'Kitchen lead' }, { slug: 'kitchen-closer', name: 'Kitchen closer' }]}
          initial={v === 'new' ? { kind: 'role', title: '', body: '', visibility: 'members', team: '', status: 'active', heldBy: '', roles: [] }
            : { kind: meta.type ?? 'role', title: meta.title ?? '', body: full, visibility: meta.visibility ?? 'members', team: meta.team ?? '', status: meta.status ?? 'active', heldBy: (meta.held_by ?? []).join(', '), roles: meta.roles ?? [] }} />
      </div>
    )
  }

  const body = full.replace(/^\s*#\s+.+\r?\n/, '')
  const kind = meta.type ?? 'guide'
  const slug = p.split('/').pop()!.replace(/\.md$/, '')
  const mySops = kind === 'role' ? sops.map(s => ({ s, m: parseGuide(read(s)).meta })).filter(x => x.m.roles?.includes(slug)) : []
  return (
    <div className="v4-page cv4">
      <Link href="/dev-guides-preview" className="v4-back"><Icon name="left" size={14} />🍳 Kitchen · Manuals & guides</Link>
      <header className="v4-ph"><div className="v4-ph__row"><div>
        <div className="v4-tags cv4-gap"><span className="v4-tag"><Icon name={kind === 'role' ? 'badge' : kind === 'sop' ? 'list' : 'book'} size={14} />{kind === 'role' ? 'Role manual' : kind === 'sop' ? 'SOP' : 'Guide'}</span></div>
        <h1 className="v4-ph__title">{meta.title}</h1>
        <p className="v4-ph__sub">Updated {meta.updated}</p>
      </div><div className="v4-ph__actions"><Button variant="secondary" icon="pencil" href={`/dev-guides-preview?v=edit&p=${encodeURIComponent(p)}`}>Edit</Button></div></div></header>
      {kind === 'role' && <div className="v4-card cv4-rolefacts"><div><small>Held by</small><b>{meta.held_by?.length ? meta.held_by.join(', ') : 'Nobody yet'}</b></div><div><small>Status</small><b>{ROLE_STATUS[meta.status ?? '']}</b></div><div><small>SOPs</small><b>{mySops.length}</b></div></div>}
      {kind === 'sop' && <p className="v4-hint cv4-gap">Done by: {(meta.roles ?? []).map(r => <Link key={r} href={`/dev-guides-preview?v=note&p=kitchen/roles/${r}.md`}>{readableName(r)}</Link>)}</p>}
      <article className="v4-card cv4-guide"><GuideText text={body} linkTo={linkTo} /></article>
      {kind === 'role' && <section className="v4-mt"><h2 className="cv4-gtitle">SOPs for this role</h2><div className="v4-list">{mySops.map(({ s, m }) => (
        <Link key={s} href={`/dev-guides-preview?v=note&p=${encodeURIComponent(s)}`} className="v4-row v4-row--click"><span className="v4-row__lead"><span className="v4-tile v4-tile--grey"><Icon name="list" /></span></span><span className="v4-row__main"><b>{m.title}</b></span><span className="v4-row__trail"><Icon name="right" size={14} /></span></Link>
      ))}</div><p className="v4-mt"><Button size="sm" variant="secondary" icon="plus" href="#">New SOP for this role</Button></p></section>}
    </div>
  )
}
