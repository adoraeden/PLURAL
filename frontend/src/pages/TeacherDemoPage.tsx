import { useState } from 'react'
import { Link } from 'react-router-dom'
import { usePageTitle } from '../lib/usePageTitle'

const roles = [
  { id: 'content', title: 'Learning Content Teacher', icon: '🧑‍🏫', description: 'Plans lessons and prepares accessible learning materials.', tasks: ['Create and organise subject lessons', 'Review explanations, diagrams and transcripts', 'Prepare practice questions in multiple formats'], focus: 'Content workspace', summary: 'A preview of a teacher workspace for preparing clear, multi-format STEM materials.', metrics: [{ label: 'Lesson formats', value: '3' }, { label: 'Subject collections', value: '4' }, { label: 'Review queue', value: '6 items' }] },
  { id: 'support', title: 'Learner Support Teacher', icon: '🌱', description: 'Reviews learning evidence and considers supportive next steps.', tasks: ['Review concept-level progress estimates', 'See which support activities were offered', 'Plan a follow-up with the learner'], focus: 'Learner support workspace', summary: 'A preview of a support workspace for reviewing learning evidence and planning a conversation with a student.', metrics: [{ label: 'Learner overview', value: '3 profiles' }, { label: 'Concepts to revisit', value: '5' }, { label: 'Follow-ups', value: '2' }] },
]

export function TeacherDemoPage() {
  usePageTitle('Teacher demo')
  const [selected, setSelected] = useState('content')
  const role = roles.find((item) => item.id === selected) ?? roles[0]
  return <div className="teacher-page">
    <Link to="/demo" className="text-sm font-bold text-brand underline">← Demo profiles</Link>
    <header><span className="section-kicker">EDUCATOR PREVIEW · SAMPLE DATA ONLY</span><h1>Two roles. One supportive learning team.</h1><p>Choose a teacher profile to preview its responsibilities and workspace. This is demonstration content only; it does not connect to real student records or provide authenticated teacher access.</p></header>
    <div className="teacher-role-picker" aria-label="Choose a teacher demo profile">{roles.map((item) => <button type="button" key={item.id} aria-pressed={selected === item.id} onClick={() => setSelected(item.id)}><span aria-hidden="true">{item.icon}</span><strong>{item.title}</strong><small>{item.description}</small></button>)}</div>
    <section className="teacher-workspace" aria-live="polite"><div className="teacher-workspace-heading"><div><span className="section-kicker">{role.focus}</span><h2>{role.title}</h2><p>{role.summary}</p></div><span className="teacher-readonly">Sample workspace</span></div>
      <div className="teacher-metrics">{role.metrics.map((metric) => <article key={metric.label}><small>{metric.label}</small><strong>{metric.value}</strong></article>)}</div>
      <h3>What this role can do</h3><ul>{role.tasks.map((task) => <li key={task}>{task}</li>)}</ul>
      <p className="teacher-disclaimer">Illustrative interface only. These counts are sample placeholders, not live analytics or real learner records.</p>
    </section>
    <Link to="/about" className="landing-primary">How PLURAL works →</Link>
  </div>
}
