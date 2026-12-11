import { Link } from 'react-router-dom'
import { usePageTitle } from '../lib/usePageTitle'

const roles = [
  { title: 'Learning Content Teacher', icon: '🧑‍🏫', description: 'Plans lessons and prepares accessible learning materials.', tasks: ['Create and organise subject lessons', 'Review explanations, diagrams and transcripts', 'Prepare practice questions in multiple formats'] },
  { title: 'Learner Support Teacher', icon: '🌱', description: 'Reviews learning evidence and considers supportive next steps.', tasks: ['Review concept-level progress estimates', 'See which support activities were offered', 'Plan a follow-up with the learner'] },
]

export function TeacherDemoPage() {
  usePageTitle('Teacher demo')
  return <main className="teacher-page"><Link to="/demo" className="text-sm font-bold text-brand underline">← Demo profiles</Link><header><span className="section-kicker">EDUCATOR PREVIEW · SAMPLE DATA ONLY</span><h1>Two roles. One supportive learning team.</h1><p>This is a static product concept for the hackathon demo. It does not connect to real student records or provide authenticated teacher access.</p></header><div className="teacher-role-grid">{roles.map((role) => <article key={role.title}><span aria-hidden="true">{role.icon}</span><h2>{role.title}</h2><p>{role.description}</p><ul>{role.tasks.map((task) => <li key={task}>{task}</li>)}</ul><span className="teacher-readonly">Preview · no live student data</span></article>)}</div><Link to="/about" className="landing-primary">How PLURAL works →</Link></main>
}
