import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLearner } from '../context/LearnerContext'
import { api, ApiError } from '../lib/api'
import { usePageTitle } from '../lib/usePageTitle'
import type { Concept, LessonSummary } from '../lib/types'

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
    <div className="learning-home">
      <section className="welcome-banner" aria-labelledby="home-heading">
        <div className="welcome-copy">
          <span className="eyebrow-pill"><span aria-hidden="true">✦</span> YOUR SPACE TO EXPLORE</span>
          <h1 id="home-heading">
            {learner?.display_name ? <>Hey {learner.display_name},<br />what are we curious about today?</> : <>What are we<br />curious about today?</>}
          </h1>
          <p>Big ideas, little steps, and lots of ways to make learning yours.</p>
          <a href="#subjects" className="welcome-button">Explore subjects <span aria-hidden="true">↓</span></a>
        </div>
        <div className="welcome-art" aria-hidden="true">
          <div className="art-sun">✦</div>
          <div className="art-orbit orbit-one" />
          <div className="art-orbit orbit-two" />
          <div className="art-book">📚</div>
          <div className="art-spark spark-one">✳</div>
          <div className="art-spark spark-two">✦</div>
          <div className="art-note">LEARN<br />YOUR WAY</div>
        </div>
      </section>

      <section className="learner-preference-strip" aria-label="Your current learning preferences">
        <div><p className="section-kicker">YOUR LEARNING SETUP</p><h2>Set up to learn your way</h2><p>These preferences shape how PLURAL presents lessons and offers support. You can change them whenever you need.</p></div>
        <div className="preference-chips">
          <span>📖 {learner?.profile.preferred_explanation === 'steps' ? 'Step-by-step' : learner?.profile.preferred_explanation === 'simplified' ? 'Simplified' : 'Structured'} explanations</span>
          <span>🔠 {learner?.profile.text_scale ?? 100}% text size</span>
          {learner?.profile.read_aloud ? <span>🔊 Read-aloud available</span> : null}
          {learner?.profile.response_mode === 'voice' ? <span>🎙 Voice answers offered</span> : <span>⌨️ On-screen answers</span>}
          {learner?.profile.high_contrast ? <span>◐ High contrast</span> : null}
        </div>
        <Link to="/accessibility">Adjust preferences →</Link>
      </section>

      <section id="subjects" className="subject-section" aria-labelledby="subjects-heading">
        <div className="section-heading">
          <div>
            <p className="section-kicker">PICK YOUR ADVENTURE</p>
            <h2 id="subjects-heading">What would you like to explore?</h2>
            <p className="section-description">Choose a subject. There is more than one way to understand every idea.</p>
          </div>
          <span className="subject-count">5 subject worlds</span>
        </div>

        <div className="subject-grid">
          {subjects.map((subject) => (
            <article key={subject.name} className={`subject-card ${subject.color}`}>
              <div className="subject-card-top">
                <span className="subject-illustration" aria-hidden="true">{subject.icon}</span>
                <span className={`subject-status ${'active' in subject && subject.active ? 'status-ready' : ''}`}>{subject.status}</span>
              </div>
              <h3>{subject.name}</h3>
              <p>{subject.description}</p>
              <span className="subject-topics">{subject.topics}</span>
              {'href' in subject ? (
                <Link to={subject.href} className="subject-action">Explore biology <span aria-hidden="true">↗</span></Link>
              ) : 'active' in subject && subject.active ? (
                <a href="#physics-learning" className="subject-action">Explore physics <span aria-hidden="true">↗</span></a>
              ) : (
                <span className="subject-action subject-coming">More adventures coming <span aria-hidden="true">✦</span></span>
              )}
            </article>
          ))}
        </div>
      </section>

      <section id="physics-learning" className="featured-learning" aria-labelledby="featured-heading">
        <div className="featured-heading">
          <div>
            <p className="section-kicker">READY WHEN YOU ARE</p>
            <h2 id="featured-heading">Your physics adventure</h2>
            <p>Start with electricity and discover how the world lights up.</p>
          </div>
          <span className="featured-doodle" aria-hidden="true">⚡</span>
        </div>

        {loading ? <p role="status" className="mt-5">Getting your learning activities ready…</p> : null}
        {error ? (
          <div role="alert" className="mt-5 rounded-2xl border border-danger bg-danger-soft p-5 text-danger">
            <p>{error}</p>
            <button type="button" onClick={load} className="mt-2 font-bold underline">Try again</button>
          </div>
        ) : null}

        {!loading && !error ? (
          <>
            {firstLesson ? (
              <div className="continue-card">
                <div className="continue-icon" aria-hidden="true">💡</div>
                <div className="continue-copy">
                  <span className="mini-label">START HERE</span>
                  <h3>{firstLesson.title}</h3>
                  <p>A friendly first step into electricity. Learn at your own pace and choose how explanations work for you.</p>
                </div>
                <Link to={`/lessons/${firstLesson.concept_id}`} className="continue-button">Open learning space <span aria-hidden="true">→</span></Link>
              </div>
            ) : null}

            <div className="concept-grid">
              {concepts.map((concept, index) => {
                const lesson = lessonByConcept.get(concept.id)
                return (
                  <article className="concept-card" key={concept.id}>
                    <span className="concept-number">{String(index + 1).padStart(2, '0')}</span>
                    <div>
                      <h3>{concept.title}</h3>
                      <p>{concept.summary}</p>
                      {lesson ? <Link to={`/lessons/${concept.id}`}>Explore this idea <span aria-hidden="true">↗</span></Link> : <span className="text-sm text-ink-soft">Activity coming soon</span>}
                    </div>
                  </article>
                )
              })}
            </div>
          </>
        ) : null}
      </section>

      <section className="learning-reminder" aria-label="A note about learning">
        <span aria-hidden="true">🌈</span>
        <p><strong>Your pace. Your way.</strong> You can change how PLURAL looks, sounds and responds whenever you need to.</p>
        <Link to="/settings">Make it yours <span aria-hidden="true">→</span></Link>
      </section>
    </div>
  )
}
