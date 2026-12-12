import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react'
import { Link } from 'react-router-dom'
import { ReadAloud } from '../components/ReadAloud'
import { Pip } from '../components/Pip'
import { VoiceAnswer } from '../components/VoiceAnswer'
import { useLearner } from '../context/LearnerContext'
import { api, ApiError } from '../lib/api'
import { speechRecognitionSupported } from '../lib/speech'
import { usePageTitle } from '../lib/usePageTitle'
import { ruleLabels } from '../lib/labels'
import type {
  Assignment,
  AttemptFeedback,
  FollowUp,
  Recommendation,
} from '../lib/types'

function percent(value: number): number {
  return Math.round(value * 100)
}

export function NextStepPage() {
  usePageTitle('Your next step')
  const { learner } = useLearner()

  const [recommendation, setRecommendation] = useState<Recommendation | null>(
    null,
  )
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [assignment, setAssignment] = useState<Assignment | null>(null)
  const [completing, setCompleting] = useState(false)
  const [completeError, setCompleteError] = useState<string | null>(null)

  const [followUp, setFollowUp] = useState<FollowUp | null>(null)
  const [answer, setAnswer] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<AttemptFeedback | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [answerError, setAnswerError] = useState<string | null>(null)
  const [needsAnswer, setNeedsAnswer] = useState(false)

  const feedbackHeadingRef = useRef<HTMLHeadingElement | null>(null)
  const followUpHeadingRef = useRef<HTMLHeadingElement | null>(null)

  useEffect(() => {
    if (!learner) {
      return
    }
    let active = true
    setLoading(true)
    setError(null)

    api
      .getRecommendation(learner.id)
      .then((loaded) => {
        if (active) {
          setRecommendation(loaded)
          setAssignment(loaded.assignment)
        }
      })
      .catch((caught: unknown) => {
        if (active) {
          setError(
            caught instanceof ApiError
              ? caught.message
              : 'The next step could not be loaded.',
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
  }, [learner])

  useEffect(() => {
    if (followUp) {
      followUpHeadingRef.current?.focus()
    }
  }, [followUp])

  useEffect(() => {
    if (feedback) {
      window.scrollTo({ top: 0, behavior: 'auto' })
      feedbackHeadingRef.current?.focus()
    }
  }, [feedback])

  async function handleComplete() {
    if (!learner || !assignment) {
      return
    }
    setCompleting(true)
    setCompleteError(null)
    try {
      const completed = await api.completeIntervention(learner.id, assignment.id)
      setAssignment(completed)
      const loaded = await api.getFollowUp(learner.id, assignment.id)
      setFollowUp(loaded)
    } catch (caught) {
      setCompleteError(
        caught instanceof ApiError
          ? caught.message
          : 'The activity could not be marked complete. Please try again.',
      )
    } finally {
      setCompleting(false)
    }
  }

  function handleFollowUpKey(
    event: KeyboardEvent<HTMLFieldSetElement>,
  ): void {
    if (!followUp) {
      return
    }
    const index = Number.parseInt(event.key, 10)
    if (
      !Number.isInteger(index) ||
      index < 1 ||
      index > followUp.question.options.length
    ) {
      return
    }
    event.preventDefault()
    setAnswer(followUp.question.options[index - 1].id)
    setNeedsAnswer(false)
  }

  async function handleFollowUpSubmit() {
    if (!learner || !followUp) {
      return
    }
    if (!answer) {
      setNeedsAnswer(true)
      return
    }
    setSubmitting(true)
    setAnswerError(null)
    try {
      const result = await api.submitAttempt(
        learner.id,
        followUp.question.id,
        answer,
        learner.profile.response_mode,
      )
      setFeedback(result)
      setNeedsAnswer(false)
    } catch (caught) {
      setAnswerError(
        caught instanceof ApiError
          ? caught.message
          : 'Your answer could not be saved. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <section className="mx-auto w-full max-w-3xl px-5 py-16 sm:px-8">
        <p role="status" className="text-ink-soft">
          Choosing your next step…
        </p>
      </section>
    )
  }

  if (error || !recommendation) {
    return (
      <section className="mx-auto w-full max-w-3xl px-5 py-16 sm:px-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-ink">
          Next step unavailable
        </h1>
        <p role="alert" className="mt-4 text-ink-soft">
          {error ?? 'The next step could not be loaded.'}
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

  if (recommendation.kind === 'assessment') {
    return (
      <section
        aria-labelledby="next-heading"
        className="mx-auto w-full max-w-3xl px-5 py-12 sm:px-8 sm:py-16"
      >
        <Link
          to="/home"
          className="text-sm font-semibold text-ink-soft underline underline-offset-4 hover:text-ink"
        >
          ← Learning home
        </Link>
        <p className="mt-6 text-sm font-bold tracking-[0.16em] text-brand">
          YOUR NEXT STEP
        </p>
        <h1
          id="next-heading"
          className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl"
        >
          Start with a short assessment
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-ink-soft">
          {recommendation.reason}
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <Link
            to="/assessment"
            className="inline-flex rounded-lg bg-brand px-6 py-3 font-semibold text-white no-underline hover:bg-brand-dark"
          >
            Start the assessment
          </Link>
          <Link
            to="/progress"
            className="inline-flex rounded-lg border border-line bg-surface px-6 py-3 font-semibold text-ink no-underline hover:border-ink-soft"
          >
            View your progress
          </Link>
        </div>
      </section>
    )
  }

  const intervention = assignment?.intervention
  const conceptTitle =
    recommendation.concept?.title ?? assignment?.concept_title ?? 'this concept'
  const mastery = recommendation.p_mastery
  const voiceAvailable =
    learner?.profile.response_mode === 'voice' && speechRecognitionSupported()

  const spokenText = intervention
    ? [
        intervention.title,
        intervention.content.title,
        intervention.content.summary,
        intervention.content.body,
        ...(intervention.content.key_points ?? []),
        ...(intervention.content.steps ?? []),
      ]
        .filter(Boolean)
        .join('. ')
    : ''

  return (
    <section
      aria-labelledby="next-heading"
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
          to="/progress"
          className="text-sm font-semibold text-brand underline underline-offset-4 hover:text-brand-dark"
        >
          See your progress
        </Link>
      </div>

      <p className="mt-6 text-sm font-bold tracking-[0.16em] text-brand">
        YOUR NEXT STEP
      </p>
      <h1
        id="next-heading"
        className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl"
      >
        {intervention?.title ?? `A next step for ${conceptTitle}`}
      </h1>

      <div className="mt-6 rounded-2xl border border-line bg-surface p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="text-lg font-bold text-ink">{conceptTitle}</h2>
          <p className="text-sm font-semibold text-ink-soft">
            Estimated mastery:{' '}
            <span className="text-lg font-bold tabular-nums text-ink">
              {mastery === null ? 'not yet assessed' : `${percent(mastery)}%`}
            </span>
          </p>
        </div>
        <p className="mt-3 leading-relaxed text-ink">
          <span className="font-bold">Why this step: </span>
          {assignment?.reason ?? recommendation.reason}
        </p>
        <details className="mt-4 rounded-xl border border-line bg-paper p-4">
          <summary className="cursor-pointer text-sm font-semibold text-ink">
            How PLURAL chose this
          </summary>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">
            This is a transparent rule, not a hidden model. Bayesian Knowledge
            Tracing turns your answers into a mastery estimate for each concept.
            The rules then pick the lowest assessed concept, check its
            prerequisites, and choose one activity. The rule that fired here is{' '}
            <span className="font-semibold text-ink">
              {ruleLabels[recommendation.rule_id] ?? recommendation.rule_id}
            </span>
            . No diagnosis, disability inference, or medical data is involved.
          </p>
        </details>
      </div>

      {answerError ? (
        <div
          role="alert"
          className="mt-6 rounded-xl border border-danger bg-danger-soft p-4 text-danger"
        >
          {answerError}
        </div>
      ) : null}

      {feedback ? (
        <div className="mt-6"><Pip mood={feedback.is_correct ? 'celebrating' : 'gentle'} message={feedback.is_correct ? 'You worked that out. Keep building on it!' : 'That answer gives us a clue about what to practise next.'} /></div>
      ) : followUp ? (
        <div className="mt-6"><Pip mood="thinking" message="One more question will help check whether the activity made the idea clearer." /></div>
      ) : null}

      {feedback ? (
        <div className="mt-8">
          <h2
            ref={feedbackHeadingRef}
            tabIndex={-1}
            className="text-2xl font-bold text-ink"
          >
            Follow-up answer recorded
          </h2>
          <div
            className={`mt-4 rounded-2xl border p-5 ${
              feedback.is_correct
                ? 'border-line bg-surface'
                : 'border-danger bg-danger-soft'
            }`}
          >
            <p
              className={`text-sm font-bold ${
                feedback.is_correct ? 'text-success' : 'text-danger'
              }`}
            >
              <span aria-hidden="true">
                {feedback.is_correct ? '✓ ' : '✗ '}
              </span>
              {feedback.is_correct ? 'Correct' : 'Not yet'}
            </p>
            <p className="mt-2 leading-relaxed text-ink">
              {feedback.explanation}
            </p>
            <p className="mt-3 text-sm text-ink-soft">
              Estimated mastery of {conceptTitle} is now{' '}
              <span className="text-base font-bold tabular-nums text-ink">
                {percent(feedback.p_mastery)}%
              </span>
              , changed from{' '}
              <span className="font-semibold text-ink">
                {percent(feedback.previous_mastery)}%
              </span>
              . The estimate moves with evidence, not with a single answer
              alone.
            </p>
          </div>
          <div className="mt-6 flex flex-wrap gap-4">
            <Link
              to="/progress"
              className="inline-flex rounded-lg bg-brand px-6 py-3 font-semibold text-white no-underline hover:bg-brand-dark"
            >
              View your progress
            </Link>
            <Link
              to="/home"
              className="inline-flex rounded-lg border border-line bg-surface px-6 py-3 font-semibold text-ink no-underline hover:border-ink-soft"
            >
              Back to learning home
            </Link>
          </div>
        </div>
      ) : followUp ? (
        <div className="mt-8">
          <h2
            ref={followUpHeadingRef}
            tabIndex={-1}
            className="text-2xl font-bold text-ink"
          >
            One quick follow-up
          </h2>
          <p className="mt-2 max-w-2xl text-ink-soft">
            This checks whether the activity helped. It is one question about{' '}
            {conceptTitle.toLowerCase()}, and it updates your mastery estimate.
          </p>
          <form
            className="mt-5"
            onSubmit={(event) => {
              event.preventDefault()
              void handleFollowUpSubmit()
            }}
            noValidate
          >
            <fieldset
              onKeyDown={handleFollowUpKey}
              aria-describedby="follow-up-hint"
              className={`rounded-2xl border bg-surface p-5 ${
                needsAnswer ? 'border-danger' : 'border-line'
              }`}
            >
              <legend className="px-1 text-lg font-bold text-ink">
                {followUp.question.prompt}
              </legend>
              <p id="follow-up-hint" className="mt-2 text-sm text-ink-soft">
                Press a number key, 1 to {followUp.question.options.length}, or
                use the arrow keys and Space.
              </p>
              <div className="mt-4 grid gap-2">
                {followUp.question.options.map((option, index) => (
                  <label
                    key={option.id}
                    className="flex cursor-pointer items-start gap-3 rounded-xl border border-line px-4 py-3 text-ink has-[:checked]:border-brand has-[:checked]:bg-brand-soft"
                  >
                    <input
                      type="radio"
                      name="follow-up-answer"
                      value={option.id}
                      checked={answer === option.id}
                      onChange={() => {
                        setAnswer(option.id)
                        setNeedsAnswer(false)
                      }}
                      className="mt-1 h-5 w-5 shrink-0 accent-brand"
                    />
                    <span className="flex items-start gap-2">
                      <span
                        aria-hidden="true"
                        className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border border-line text-xs font-bold text-ink-soft"
                      >
                        {index + 1}
                      </span>
                      <span>{option.text}</span>
                    </span>
                  </label>
                ))}
              </div>
              {voiceAvailable ? (
                <VoiceAnswer
                  options={followUp.question.options}
                  onSelect={(optionId) => {
                    setAnswer(optionId)
                    setNeedsAnswer(false)
                  }}
                />
              ) : null}
              {needsAnswer ? (
                <p className="mt-3 text-sm font-bold text-danger">
                  Choose an answer before submitting.
                </p>
              ) : null}
            </fieldset>
            <button
              type="submit"
              disabled={submitting}
              className="mt-5 inline-flex rounded-lg bg-brand px-6 py-3 font-semibold text-white hover:bg-brand-dark disabled:cursor-not-allowed disabled:bg-ink-soft"
            >
              {submitting ? 'Saving…' : 'Submit follow-up answer'}
            </button>
          </form>
        </div>
      ) : (
        <>
          <article className="mt-8" aria-labelledby="activity-heading">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="activity-heading" className="text-2xl font-bold text-ink">
                Activity
              </h2>
              {learner?.profile.read_aloud && spokenText ? (
                <ReadAloud text={spokenText} label="Read this activity aloud" />
              ) : null}
            </div>

            {intervention?.kind === 'simplified' ||
            intervention?.kind === 'prerequisite' ? (
              <div className="mt-4">
                {intervention.content.title ? (
                  <p className="font-bold text-ink">
                    {intervention.content.title}
                  </p>
                ) : null}
                {intervention.content.summary ? (
                  <p className="mt-2 text-ink-soft">
                    {intervention.content.summary}
                  </p>
                ) : null}
                <p className="mt-3 text-lg leading-relaxed text-ink">
                  {intervention.content.body}
                </p>
                {intervention.content.key_points?.length ? (
                  <ul className="mt-4 list-disc space-y-2 pl-5 text-ink-soft">
                    {intervention.content.key_points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ) : intervention?.kind === 'steps' ? (
              <ol className="mt-4 space-y-4">
                {(intervention.content.steps ?? []).map((step, index) => (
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
              <p className="mt-4 text-lg leading-relaxed text-ink">
                {intervention?.content.body}
              </p>
            )}
          </article>

          <div className="mt-8 rounded-2xl border border-line bg-surface p-5">
            <h2 className="text-lg font-bold text-ink">
              Finished this activity?
            </h2>
            <p className="mt-2 text-sm text-ink-soft">
              Marking it complete unlocks one follow-up question, so you can see
              whether the idea is clearer.
            </p>
            {completeError ? (
              <p role="alert" className="mt-3 text-sm font-bold text-danger">
                {completeError}
              </p>
            ) : null}
            <button
              type="button"
              onClick={() => void handleComplete()}
              disabled={completing || !assignment}
              className="mt-4 inline-flex rounded-lg bg-brand px-6 py-3 font-semibold text-white hover:bg-brand-dark disabled:cursor-not-allowed disabled:bg-ink-soft"
            >
              {completing
                ? 'Opening the follow-up…'
                : 'Mark complete and continue'}
            </button>
          </div>
        </>
      )}
    </section>
  )
}
