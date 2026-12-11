import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLearner } from '../context/LearnerContext'
import { api, ApiError } from '../lib/api'
import { usePageTitle } from '../lib/usePageTitle'
import type { Concept, LessonSummary } from '../lib/types'

const formatLabels: Record<string, string> = {
  structured: 'Structured explanations',
  simplified: 'Simplified explanations',
  steps: 'Step-by-step explanations',
}

export function HomePage() {
  usePageTitle('Learning home')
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
          setError(
            caught instanceof ApiError
              ? caught.message
              : 'The curriculum could not be loaded.',
          )
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false)
        }
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => load(), [load])

  const conceptById = new Map(concepts.map((concept) => [concept.id, concept]))
  const lessonByConcept = new Map(
    lessons.map((lesson) => [lesson.concept_id, lesson]),
  )
  const supportSummary = learner
    ? [
        formatLabels[learner.profile.preferred_explanation],
        `Text ${learner.profile.text_scale}%`,
        learner.profile.read_aloud ? 'Read aloud available' : 'Read aloud off',
        learner.profile.high_contrast ? 'High contrast' : null,
        learner.profile.reduced_motion ? 'Reduced motion' : null,
      ]
        .filter(Boolean)
        .join(' · ')
    : ''

  return (
    <section
      aria-labelledby="home-heading"
      className="mx-auto w-full max-w-5xl px-5 py-12 sm:px-8 sm:py-16"
    >
      <p className="text-sm font-bold tracking-[0.16em] text-brand">
        ELECTRICITY
      </p>
      <h1
        id="home-heading"
        className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl"
      >
        {learner?.display_name
          ? `Welcome back, ${learner.display_name}.`
          : 'Welcome back.'}
      </h1>
      <p className="mt-4 max-w-2xl text-ink-soft">
        Five concepts, one short assessment, and a next step based on what you
        actually understand. Start anywhere, but the prerequisite notes show the
        foundations.
      </p>

      {learner ? (
        <div className="mt-6 flex flex-col gap-3 rounded-xl border border-line bg-surface p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-ink">Your support settings</p>
            <p className="mt-1 text-sm text-ink-soft">{supportSummary}</p>
          </div>
          <Link
            to="/settings"
            className="font-semibold text-ink underline underline-offset-4 hover:text-brand-dark"
          >
            Adjust settings
          </Link>
        </div>
      ) : null}

      <div className="mt-10 flex flex-wrap items-baseline justify-between gap-4">
        <h2 className="text-2xl font-bold text-ink">Your electricity journey</h2>
        {lessons[0] ? (
          <Link
            to={`/lessons/${lessons[0].concept_id}`}
            className="font-semibold text-brand underline underline-offset-4 hover:text-brand-dark"
          >
            Start with lesson one
          </Link>
        ) : null}
      </div>

      {loading ? (
        <p role="status" className="mt-6 text-ink-soft">
          Loading the electricity concepts…
        </p>
      ) : null}

      {error ? (
        <div
          role="alert"
          className="mt-6 rounded-xl border border-danger bg-danger-soft p-4 text-danger"
        >
          <p>{error}</p>
          <button
            type="button"
            onClick={load}
            className="mt-3 font-semibold underline underline-offset-4"
          >
            Try again
          </button>
        </div>
      ) : null}

      {!loading && !error ? (
        <ol className="mt-4 list-none space-y-0 p-0">
          {concepts.map((concept, index) => {
            const lesson = lessonByConcept.get(concept.id)
            const prerequisiteTitles = concept.prerequisites
              .map((id) => conceptById.get(id)?.title)
              .filter(Boolean)
              .join(', ')
            return (
              <li
                key={concept.id}
                className="grid gap-3 border-t border-line py-6 sm:grid-cols-[3rem_1fr_auto] sm:items-start sm:gap-6"
              >
                <span className="text-sm font-bold tabular-nums text-ink-soft">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3 className="text-xl font-bold text-ink">{concept.title}</h3>
                  <p className="mt-1 max-w-xl text-ink-soft">{concept.summary}</p>
                  <p className="mt-2 text-sm text-ink-soft">
                    <span className="font-semibold text-ink">Builds on:</span>{' '}
                    {prerequisiteTitles || 'No earlier concept'}
                  </p>
                </div>
                <div className="sm:pt-1">
                  {lesson ? (
                    <Link
                      to={`/lessons/${concept.id}`}
                      className="inline-flex rounded-lg border border-line bg-surface px-4 py-2 font-semibold text-ink no-underline hover:border-ink-soft"
                      aria-label={`Open lesson: ${lesson.title}`}
                    >
                      Open lesson
                    </Link>
                  ) : (
                    <span className="text-sm text-ink-soft">Lesson coming soon</span>
                  )}
                </div>
              </li>
            )
          })}
        </ol>
      ) : null}

      <div className="mt-10 grid gap-4 rounded-2xl border border-line bg-surface p-6 sm:grid-cols-[1fr_auto] sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-ink">
            Ready to check what you understand?
          </h2>
          <p className="mt-2 max-w-2xl text-ink-soft">
            The electricity assessment has 10 questions and no timer. Answers are
            marked on the server, and each concept&rsquo;s mastery estimate
            updates separately.
          </p>
        </div>
        <Link
          to="/assessment"
          className="inline-flex justify-self-start rounded-lg bg-brand px-6 py-3 font-semibold text-white no-underline hover:bg-brand-dark sm:justify-self-end"
        >
          Start the assessment
        </Link>
      </div>
    </section>
  )
}
