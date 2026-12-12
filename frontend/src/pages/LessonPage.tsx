import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CircuitDiagram } from '../components/CircuitDiagram'
import { CircuitLab } from '../components/CircuitLab'
import { ReadAloud } from '../components/ReadAloud'
import { useLearner } from '../context/LearnerContext'
import { api, ApiError } from '../lib/api'
import { usePageTitle } from '../lib/usePageTitle'
import type {
  Concept,
  ExplanationFormat,
  LessonDetail,
} from '../lib/types'

const formatOptions: {
  value: ExplanationFormat
  label: string
}[] = [
  { value: 'structured', label: 'Structured' },
  { value: 'simplified', label: 'Simplified' },
  { value: 'steps', label: 'Step by step' },
]

export function LessonPage() {
  const { conceptId } = useParams<{ conceptId: string }>()
  const { learner } = useLearner()
  const [lesson, setLesson] = useState<LessonDetail | null>(null)
  const [concepts, setConcepts] = useState<Concept[]>([])
  const [format, setFormat] = useState<ExplanationFormat>('structured')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  usePageTitle(lesson ? lesson.lesson.title : 'Lesson')

  useEffect(() => {
    if (learner) {
      setFormat(learner.profile.preferred_explanation)
    }
  }, [learner?.id, learner?.profile.preferred_explanation, learner])

  useEffect(() => {
    if (!conceptId) {
      return
    }

    let active = true
    setLoading(true)
    setError(null)

    Promise.all([api.getLesson(conceptId), api.getConcepts()])
      .then(([loadedLesson, loadedConcepts]) => {
        if (active) {
          setLesson(loadedLesson)
          setConcepts(loadedConcepts)
        }
      })
      .catch((caught: unknown) => {
        if (active) {
          setError(
            caught instanceof ApiError && caught.status === 404
              ? 'That lesson does not exist. Return to the learning home to choose a concept.'
              : caught instanceof ApiError
                ? caught.message
                : 'The lesson could not be loaded.',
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
  }, [conceptId])

  if (loading) {
    return (
      <section className="mx-auto w-full max-w-5xl px-5 py-16 sm:px-8">
        <p role="status" className="text-ink-soft">
          Loading the lesson…
        </p>
      </section>
    )
  }

  if (error || !lesson) {
    return (
      <section className="mx-auto w-full max-w-3xl px-5 py-16 sm:px-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-ink">
          Lesson unavailable
        </h1>
        <p role="alert" className="mt-4 text-ink-soft">
          {error ?? 'The lesson could not be loaded.'}
        </p>
        <Link
          to="/home"
          className="mt-6 inline-flex font-semibold text-brand underline underline-offset-4"
        >
          Back to learning home
        </Link>
      </section>
    )
  }

  const content = lesson.lesson.content
  const showReadAloud = learner?.profile.read_aloud ?? false
  const conceptById = new Map(concepts.map((concept) => [concept.id, concept]))
  const prerequisites = lesson.concept.prerequisites
    .map((id) => conceptById.get(id))
    .filter((concept): concept is Concept => Boolean(concept))

  const bodyText =
    format === 'structured'
      ? content.structured
      : format === 'simplified'
        ? content.simplified
        : content.steps
            .map((step, index) => `Step ${index + 1}. ${step}`)
            .join(' ')

  const readAloudText = `${lesson.lesson.title}. ${bodyText} Key points. ${content.key_points.join(' ')}`

  return (
    <article
      aria-labelledby="lesson-heading"
      className="mx-auto w-full max-w-5xl px-5 py-10 sm:px-8 sm:py-14"
    >
      <Link
        to="/home"
        className="text-sm font-semibold text-ink-soft underline underline-offset-4 hover:text-ink"
      >
        ← Learning home
      </Link>

      <p className="mt-6 text-sm font-bold tracking-[0.16em] text-brand">
        {lesson.concept.title.toUpperCase()}
      </p>
      <h1
        id="lesson-heading"
        className="mt-3 max-w-3xl text-3xl font-extrabold tracking-tight text-ink sm:text-4xl"
      >
        {lesson.lesson.title}
      </h1>
      <p className="mt-4 max-w-2xl text-lg text-ink-soft">{lesson.concept.summary}</p>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_17rem]">
        <div>
          <fieldset className="rounded-xl border border-line bg-surface p-4">
            <legend className="px-1 text-sm font-bold text-ink">
              Explanation format
            </legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {formatOptions.map((option) => (
                <label
                  key={option.value}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm font-semibold text-ink has-[:checked]:border-brand has-[:checked]:bg-brand-soft"
                >
                  <input
                    type="radio"
                    name="lesson-format"
                    value={option.value}
                    checked={format === option.value}
                    onChange={() => setFormat(option.value)}
                    className="h-4 w-4 accent-brand"
                  />
                  {option.label}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <h2 className="text-2xl font-bold text-ink">Explanation</h2>
            {showReadAloud ? <ReadAloud text={readAloudText} /> : null}
          </div>

          <div className="mt-4 lesson-content">
            {format === 'steps' ? (
              <ol className="space-y-4">
                {content.steps.map((step, index) => (
                  <li key={step} className="flex gap-4">
                    <span
                      aria-hidden="true"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-sm font-bold text-ink"
                    >
                      {index + 1}
                    </span>
                    <p className="pt-0.5 text-lg leading-relaxed text-ink">
                      {step}
                    </p>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-lg leading-relaxed text-ink">{bodyText}</p>
            )}
          </div>

          {conceptId === 'ohms_law' ? <div className="mt-10"><CircuitLab /></div> : null}

          {content.diagram ? (
            <div className="mt-10">
              <CircuitDiagram
                conceptId={lesson.concept.id}
                diagram={content.diagram}
                showReadAloud={showReadAloud}
              />
            </div>
          ) : null}
        </div>

        <aside aria-label="Lesson support" className="space-y-6">
          <section className="rounded-2xl border border-line bg-surface p-5">
            <h2 className="text-lg font-bold text-ink">Key points</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-ink-soft">
              {content.key_points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border border-line bg-surface p-5">
            <h2 className="text-lg font-bold text-ink">Builds on</h2>
            {prerequisites.length > 0 ? (
              <ul className="mt-3 list-none space-y-2 p-0 text-sm">
                {prerequisites.map((prerequisite) => (
                  <li key={prerequisite.id}>
                    <Link
                      to={`/lessons/${prerequisite.id}`}
                      className="font-semibold text-brand underline underline-offset-4 hover:text-brand-dark"
                    >
                      {prerequisite.title}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-ink-soft">
                This is a starting concept with no earlier requirement.
              </p>
            )}
          </section>

          <section className="rounded-2xl border border-line bg-surface p-5">
            <h2 className="text-lg font-bold text-ink">Next step</h2>
            <p className="mt-3 text-sm text-ink-soft">
              Check what you understand, then let the visible rules choose a
              review activity from your mastery estimates.
            </p>
            <Link
              to="/next-step"
              className="mt-4 inline-flex rounded-lg border border-line bg-paper px-4 py-2 text-sm font-semibold text-ink no-underline hover:border-ink-soft"
            >
              Choose your next step
            </Link>
          </section>
        </aside>
      </div>
    </article>
  )
}
