import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLearner } from '../context/LearnerContext'
import { api, ApiError } from '../lib/api'
import { usePageTitle } from '../lib/usePageTitle'
import type { Concept, LessonSummary } from '../lib/types'
import { Pip } from '../components/Pip'

const subjects = [
  {
    name: 'Science',
    description: 'Discover the world around you.',
    icon: '🌱',
    color: 'subject-mint',
    topics: 'Plants · Living things · Our planet',
    status: 'Explore soon',
  },
  {
    name: 'Physics',
    description: 'See how things move, work and connect.',
    icon: '⚡',
    color: 'subject-lilac',
    topics: 'Electricity · Forces · Light',
    status: 'Ready to explore',
    active: true,
  },
  {
    name: 'Mathematics',
    description: 'Play with patterns, numbers and shapes.',
    icon: '🧩',
    color: 'subject-peach',
    topics: 'Numbers · Fractions · Geometry',
    status: 'Explore soon',
  },
  {
    name: 'Biology',
    description: 'Meet the tiny and mighty parts of life.',
    icon: '🦋',
    color: 'subject-sky',
    topics: 'Photosynthesis · Cells · Human body',
    status: 'Explore soon',
    href: '/learn/photosynthesis',
  },
  {
    name: 'Chemistry',
    description: 'Find out what everything is made of.',
    icon: '🧪',
    color: 'subject-lemon',
    topics: 'Atoms · Materials · Reactions',
    status: 'Explore soon',
  },
] as const

export function HomePage() {
  usePageTitle('Discover and learn')
  const { learner } = useLearner()
  const [concepts, setConcepts] = useState<Concept[]>([])
  const [lessons, setLessons] = useState<LessonSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(() => {
    let active = true
    setLoading(true)
    setError(null)
    Promise.all([api.getConcepts(), api.getLessons()])
      .then(([loadedConcepts, loadedLessons]) => {
        if (active) {
          setConcepts(loadedConcepts)
          setLessons(loadedLessons)
        }
      })
      .catch((caught: unknown) => {
        if (active) {
          setError(caught instanceof ApiError ? caught.message : 'The learning library could not be loaded.')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  useEffect(() => load(), [load])

  const lessonByConcept = new Map(lessons.map((lesson) => [lesson.concept_id, lesson]))
  const firstLesson = lessons[0]

  return (
    <div className="plural-dashboard">
      <header className="dashboard-topline">
        <div>
          <p className="dashboard-breadcrumb">LEARNER SPACE <span>/</span> DISCOVER</p>
          <h1 id="home-heading">{learner?.display_name ? `Welcome back, ${learner.display_name}` : 'A space to learn your way'}</h1>
          <p className="dashboard-intro">Explore ideas, choose how you learn, and take the next step at your own pace.</p>
        </div>
        <Link to="/accessibility" className="dashboard-profile-link" aria-label="Open accessibility and learning preferences">◉ <span>Your preferences</span></Link>
      </header>

      <section className="dashboard-welcome" aria-label="PLURAL learning approach">
        <div className="dashboard-welcome-copy">
          <span className="dashboard-kicker">EVERY MIND DESERVES A WAY TO LEARN</span>
          <h2>Understand it.<br /><em>In your own way.</em></h2>
          <p>Learning can look different from one person to another. PLURAL gives you choices in how you explore, practise and express what you know.</p>
          <a href="#dashboard-subjects" className="dashboard-primary-action">Explore learning <span aria-hidden="true">→</span></a>
        </div>
        <div className="dashboard-welcome-art" aria-hidden="true">
          <div className="dashboard-orbit orbit-a" /><div className="dashboard-orbit orbit-b" />
          <span className="dashboard-art-spark spark-a">✳</span><span className="dashboard-art-spark spark-b">✦</span>
          <div className="dashboard-art-core"><span>✺</span><small>YOUR<br />POTENTIAL</small></div>
          <div className="dashboard-art-note">CURIOUS<br />MINDS WELCOME</div>
        </div>
      </section>

      <section className="dashboard-pillars" aria-label="How PLURAL supports learning">
        <article><span className="pillar-symbol understand-symbol">◉</span><div><h3>Understand</h3><p>Clear explanations in different formats.</p></div></article>
        <article><span className="pillar-symbol adapt-symbol">↗</span><div><h3>Adapt</h3><p>Support that responds to your progress.</p></div></article>
        <article><span className="pillar-symbol express-symbol">✎</span><div><h3>Express</h3><p>Different ways to show what you know.</p></div></article>
      </section>

      <section id="dashboard-subjects" className="dashboard-subject-section" aria-labelledby="subjects-heading">
        <div className="dashboard-section-heading">
          <div><span className="dashboard-kicker">FIND YOUR NEXT CURIOSITY</span><h2 id="subjects-heading">Explore subjects</h2><p>Start with an idea that interests you. You can move at your own pace.</p></div>
          <Link to="/home#physics-learning">View learning topics <span aria-hidden="true">→</span></Link>
        </div>
        <div className="dashboard-subject-grid">
          {subjects.map((subject) => (
            <article key={subject.name} className={`dashboard-subject-card ${subject.color}`}>
              <div className="dashboard-subject-top"><span className="dashboard-subject-icon" aria-hidden="true">{subject.icon}</span><span className="dashboard-subject-status">{'active' in subject && subject.active ? 'AVAILABLE' : 'COMING LATER'}</span></div>
              <h3>{subject.name}</h3><p>{subject.description}</p>
              <span className="dashboard-subject-topics">{subject.topics}</span>
              {'href' in subject ? <Link to={subject.href} className="dashboard-subject-link">Explore preview <span aria-hidden="true">↗</span></Link> : 'active' in subject && subject.active && firstLesson ? <Link to={`/lessons/${firstLesson.concept_id}`} className="dashboard-subject-link">Start exploring <span aria-hidden="true">↗</span></Link> : <span className="dashboard-subject-link dashboard-disabled">In the PLURAL roadmap</span>}
            </article>
          ))}
        </div>
      </section>

      <section className="dashboard-learning-section" id="physics-learning" aria-labelledby="featured-heading">
        <div className="dashboard-section-heading"><div><span className="dashboard-kicker">YOUR LEARNING PATH</span><h2 id="featured-heading">Electricity, step by step</h2><p>Build an understanding of the ideas behind simple electric circuits.</p></div><span className="dashboard-subject-tag">⚡ PHYSICS</span></div>
        {loading ? <p role="status">Preparing your learning activities…</p> : null}
        {error ? <div role="alert" className="dashboard-error"><p>{error}</p><button type="button" onClick={load}>Try again</button></div> : null}
        {!loading && !error ? <>
          {firstLesson ? <article className="dashboard-featured-lesson"><div className="featured-lesson-icon" aria-hidden="true">💡</div><div className="featured-lesson-copy"><span className="dashboard-kicker">A GOOD PLACE TO BEGIN</span><h3>{firstLesson.title}</h3><p>Explore the core idea with accessible explanations and activities. You can change your learning preferences at any time.</p></div><Link to={`/lessons/${firstLesson.concept_id}`} className="dashboard-primary-action">Open lesson <span aria-hidden="true">→</span></Link></article> : <p>No lessons are available yet.</p>}
          <div className="dashboard-concepts">{concepts.map((concept,index)=>{const lesson=lessonByConcept.get(concept.id);return <article key={concept.id}><span>{String(index+1).padStart(2,'0')}</span><div><h3>{concept.title}</h3><p>{concept.summary}</p>{lesson?<Link to={`/lessons/${concept.id}`}>Explore this idea ↗</Link>:<small>Activity coming soon</small>}</div></article>})}</div>
        </> : null}
      </section>

      <section className="dashboard-preferences"><div><span className="dashboard-kicker">YOUR LEARNING SETUP</span><h2>Make this space work for you</h2><p>Preferences are choices, not labels. Change them whenever you want.</p><div className="dashboard-preference-chips"><span>📖 {learner?.profile.preferred_explanation === 'steps' ? 'Step-by-step' : learner?.profile.preferred_explanation === 'simplified' ? 'Simplified' : 'Structured'} explanations</span><span>🔠 {learner?.profile.text_scale ?? 100}% text size</span>{learner?.profile.read_aloud ? <span>🔊 Read-aloud available</span> : null}<span>{learner?.profile.response_mode === 'voice' ? '🎙 Voice answers offered' : '⌨ On-screen answers'}</span>{learner?.profile.high_contrast ? <span>◐ High contrast</span> : null}</div></div><Link to="/accessibility">Adjust preferences →</Link></section>
    </div>
  )
}
