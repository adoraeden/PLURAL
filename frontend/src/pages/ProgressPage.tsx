import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLearner } from '../context/LearnerContext'
import { api, ApiError } from '../lib/api'
import { interventionKindLabels, ruleLabels } from '../lib/labels'
import { usePageTitle } from '../lib/usePageTitle'
import type { Progress } from '../lib/types'

function percent(value: number): number {
  return Math.round(value * 100)
}

function formatDate(value: string): string {
  // Stored timestamps are UTC; append Z when the API omits the offset.
  const iso = /[zZ]|[+-]\d{2}:?\d{2}$/.test(value) ? value : `${value}Z`
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) {
    return value
  }
  return new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

export function ProgressPage() {
  usePageTitle('Your progress')
  const { learner } = useLearner()
  const [progress, setProgress] = useState<Progress | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadCount, setReloadCount] = useState(0)

  useEffect(() => {
    if (!learner) {
      return
    }
    let active = true
    setLoading(true)
    setError(null)

    api
      .getProgress(learner.id)
      .then((loaded) => {
        if (active) {
          setProgress(loaded)
        }
      })
      .catch((caught: unknown) => {
        if (active) {
          setError(
            caught instanceof ApiError
              ? caught.message
              : 'Your progress could not be loaded.',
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
  }, [learner, reloadCount])

  if (loading) {
    return (
      <section className="mx-auto w-full max-w-4xl px-5 py-16 sm:px-8">
        <p role="status" className="text-ink-soft">
          Loading your progress…
        </p>
      </section>
    )
  }

  if (error || !progress) {
    return (
      <section className="mx-auto w-full max-w-3xl px-5 py-16 sm:px-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-ink">
          Progress unavailable
        </h1>
        <p role="alert" className="mt-4 text-ink-soft">
          {error ?? 'Your progress could not be loaded.'}
        </p>
        <button
          type="button"
          onClick={() => setReloadCount((count) => count + 1)}
          className="mt-6 font-semibold text-brand underline underline-offset-4"
        >
          Try again
        </button>
      </section>
    )
  }

  const assessed = progress.mastery.filter((item) => item.assessed)
  const started = assessed.length > 0

  return (
    <section
      aria-labelledby="progress-heading"
      className="mx-auto w-full max-w-4xl px-5 py-10 sm:px-8 sm:py-14"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/home"
          className="text-sm font-semibold text-ink-soft underline underline-offset-4 hover:text-ink"
        >
          ← Learning home
        </Link>
        <Link
          to="/next-step"
          className="text-sm font-semibold text-brand underline underline-offset-4 hover:text-brand-dark"
        >
          Go to your next step
        </Link>
      </div>

      <p className="mt-6 text-sm font-bold tracking-[0.16em] text-brand">
        YOUR PROGRESS
      </p>
      <h1
        id="progress-heading"
        className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl"
      >
        What the evidence shows so far
      </h1>
      <p className="mt-4 max-w-2xl text-ink-soft">
        These are mastery estimates from Bayesian Knowledge Tracing, not grades
        and not a diagnosis. A concept starts at a labelled demonstration prior
        and moves as you answer questions. Every change is listed below.
      </p>

      <section aria-labelledby="mastery-heading" className="mt-10">
        <h2 id="mastery-heading" className="text-2xl font-bold text-ink">
          Estimated mastery
        </h2>
        {started ? (
          <ul className="mt-4 grid list-none gap-4 p-0 sm:grid-cols-2">
            {progress.mastery.map((item) => {
              const value = percent(item.p_mastery)
              return (
                <li
                  key={item.concept_id}
                  className="rounded-2xl border border-line bg-surface p-5"
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="text-lg font-bold text-ink">{item.title}</h3>
                    <span className="text-lg font-bold tabular-nums text-ink">
                      {value}%
                    </span>
                  </div>
                  <div
                    role="progressbar"
                    aria-label={`Estimated mastery of ${item.title}`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={value}
                    className="mt-3 h-3 w-full overflow-hidden rounded-full border border-line bg-paper"
                  >
                    <span
                      aria-hidden="true"
                      className="block h-full rounded-full bg-brand"
                      style={{ width: `${value}%` }}
                    />
                  </div>
                  <p className="mt-2 text-sm text-ink-soft">
                    {item.assessed
                      ? `${item.attempts_count} ${
                          item.attempts_count === 1 ? 'answer' : 'answers'
                        } recorded.`
                      : 'Not assessed yet. This is the starting prior.'}
                  </p>
                  <Link
                    to={`/lessons/${item.concept_id}`}
                    className="mt-3 inline-flex text-sm font-semibold text-brand underline underline-offset-4"
                  >
                    Review the lesson
                  </Link>
                </li>
              )
            })}
          </ul>
        ) : (
          <div className="mt-4 rounded-2xl border border-line bg-surface p-6">
            <p className="text-ink-soft">
              No answers yet, so every estimate is still at its starting prior.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                to="/assessment"
                className="inline-flex rounded-lg bg-brand px-5 py-3 font-semibold text-white no-underline hover:bg-brand-dark"
              >
                Take the assessment
              </Link>
              <Link
                to="/home"
                className="inline-flex rounded-lg border border-line bg-paper px-5 py-3 font-semibold text-ink no-underline hover:border-ink-soft"
              >
                Read a lesson first
              </Link>
            </div>
          </div>
        )}
      </section>

      <section aria-labelledby="timeline-heading" className="mt-12">
        <h2 id="timeline-heading" className="text-2xl font-bold text-ink">
          Mastery timeline
        </h2>
        {progress.events.length > 0 ? (
          <ol className="mt-4 list-none space-y-3 p-0">
            {progress.events.map((event) => (
              <li
                key={event.id}
                className="flex flex-col gap-1 rounded-xl border border-line bg-surface p-4 sm:flex-row sm:items-baseline sm:justify-between"
              >
                <p className="text-ink">
                  <span className="font-bold">{event.concept_title}</span>{' '}
                  <span className="text-sm text-ink-soft">
                    after a {event.is_correct ? 'correct' : 'not yet correct'}{' '}
                    answer
                  </span>
                </p>
                <p className="text-sm tabular-nums text-ink-soft">
                  <span className="font-bold text-ink">
                    {percent(event.p_mastery)}%
                  </span>{' '}
                  · {formatDate(event.created_at)}
                </p>
              </li>
            ))}
          </ol>
        ) : (
          <p className="mt-4 rounded-xl border border-line bg-surface p-4 text-ink-soft">
            The timeline fills in as soon as you answer assessment or follow-up
            questions.
          </p>
        )}
      </section>

      <section aria-labelledby="interventions-heading" className="mt-12">
        <h2 id="interventions-heading" className="text-2xl font-bold text-ink">
          Support activities
        </h2>
        {progress.interventions.length > 0 ? (
          <ul className="mt-4 list-none space-y-3 p-0">
            {progress.interventions.map((assignment) => (
              <li
                key={assignment.id}
                className="rounded-xl border border-line bg-surface p-4"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-bold text-ink">
                    {assignment.intervention.title}
                  </h3>
                  <p className="text-sm font-semibold text-ink-soft">
                    {assignment.completed_at
                      ? `Completed ${formatDate(assignment.completed_at)}`
                      : 'Not completed yet'}
                  </p>
                </div>
                <p className="mt-1 text-sm text-ink-soft">
                  {assignment.concept_title} ·{' '}
                  {interventionKindLabels[assignment.intervention.kind] ??
                    assignment.intervention.kind}{' '}
                  ·{' '}
                  {ruleLabels[assignment.rule_id] ?? assignment.rule_id}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                  {assignment.reason}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 rounded-xl border border-line bg-surface p-4 text-ink-soft">
            Support activities appear here after an assessment recommends one.
          </p>
        )}
      </section>
    </section>
  )
}
