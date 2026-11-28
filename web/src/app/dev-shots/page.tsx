'use client'
// TEMPORARY screenshot harness with made-up people and tasks. Never commit.
import { useState } from 'react'
import { TaskModal } from '@/modules/m07-ops/TaskModal'
import { ProjectModal } from '@/modules/m07-ops/ProjectModal'
import { TagPills } from '@/modules/m07-ops/TagPicker'
import { PersonAvatar } from '@/modules/m07-ops/PersonPicker'
import type { Deliverable, Project } from '@/modules/m07-ops/types'
import '@/modules/m07-ops/ops-v4.css'

const ME = '00000000-0000-0000-0000-000000000001'
const people = [
  { id: ME, name: 'Robin Example', username: 'robin' },
  { id: '00000000-0000-0000-0000-000000000002', name: 'Mara Lindqvist', username: 'mara' },
  { id: '00000000-0000-0000-0000-000000000003', name: 'Tomás Rivera', username: 'tomas' },
  { id: '00000000-0000-0000-0000-000000000004', name: 'Jo Okafor', username: 'jo' },
  { id: '00000000-0000-0000-0000-000000000005', name: 'Lena Park', username: 'lena' },
]
const project: Project = {
  id: 'p1', title: 'Kitchen upkeep and readiness', description: 'Keep the kitchen stocked, clean and ready for the Thursday meal.',
  status: 'in_progress', open_for_collaborators: false, circle: 'kitchen', team_id: null, deadline: '2026-12-12',
  created_at: '2026-11-20T10:00:00Z', created_by: ME, lead_user_id: ME, tags: ['Shopping list'],
}
const subs: Deliverable[] = [
  { id: 's1', project_id: 'p1', title: 'Buy oats, rice and lentils in town', status: 'in_progress', due_date: '2026-12-01', assignee_id: people[1].id, progress: 0, tags: ['Shopping list'] },
  { id: 's2', project_id: 'p1', title: 'Deep-clean the fridge', status: 'backlog', due_date: null, assignee_id: people[2].id, progress: 0 },
  { id: 's3', project_id: 'p1', title: 'Compare bulk suppliers for spices', status: 'review', due_date: '2026-11-25', assignee_id: null, assignee_name: 'Ana', progress: 0, tags: ['Research'] },
  { id: 's4', project_id: 'p1', title: 'Label the pantry shelves', status: 'done', due_date: null, assignee_id: ME, progress: 1 },
]
const task: Deliverable = {
  id: 't1', project_id: null, title: 'Prepare a manual SOP for the kitchen lead', status: 'backlog', due_date: null, assignee_id: people[3].id,
  progress: 0, circle: 'kitchen', priority: 'medium', notes: '- what responsibilities there are\n- how to do each step', tags: ['Research'],
  created_by: ME, source: 'person', created_at: '2026-11-28T09:00:00Z',
}
const draft: Deliverable = { ...task, id: 't2', title: 'Order a second rice cooker', source: 'meeting', needs_review: true, created_by: null, tags: [] }

export default function Shots() {
  const [which, setWhich] = useState<string>(() => (typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('w') ?? 'project' : 'project'))
  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {['project', 'task', 'draft', 'readonly', 'card'].map(w => <button key={w} onClick={() => setWhich(w)}>{w}</button>)}
      </div>
      {which === 'card' && (
        <div style={{ width: 230 }}>
          <div className="ops-card ops4-card"><b className="ops4-title">{project.title}</b><div className="ops4-tags"><TagPills tags={['Shopping list', 'Research']} /></div><small>1/4 subtasks</small></div>
          <div style={{ display: 'flex', gap: 6, marginTop: 12 }}>{people.map(p => <PersonAvatar key={p.id} name={p.name} size={28} />)}</div>
        </div>
      )}
      {which === 'project' && <ProjectModal project={project} subtasks={subs} userId={ME} userRole="admin" leadCircles={['kitchen']} people={people} teams={[]}
        tagSuggestions={['Shopping list', 'Research', 'Repairs']} onClose={() => {}} onSaved={() => {}} onOpenSubtask={() => setWhich('task')} onNotice={() => {}} />}
      {which === 'task' && <TaskModal task={task} canManage userId={ME} people={people} projects={[]} teams={[]} tagSuggestions={['Shopping list', 'Research', 'Repairs']}
        onClose={() => {}} onSaved={() => {}} onDeleted={() => {}} />}
      {which === 'draft' && <TaskModal task={draft} canManage userId={ME} people={people} projects={[]} teams={[]} onClose={() => {}} onSaved={() => {}} onDeleted={() => {}} />}
      {which === 'readonly' && <TaskModal task={task} canManage={false} userId={null} people={people} projects={[]} teams={[]} onClose={() => {}} onSaved={() => {}} onDeleted={() => {}} />}
    </div>
  )
}
