import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react'
import { Link } from 'react-router-dom'
import { VoiceAnswer } from '../components/VoiceAnswer'
import { useLearner } from '../context/LearnerContext'
import { api, ApiError } from '../lib/api'
import { speechRecognitionSupported } from '../lib/speech'
import { usePageTitle } from '../lib/usePageTitle'
import type { Assessment, AssessmentResult, Question } from '../lib/types'

function percent(value: number): number {
  return Math.round(value * 100)
}

export function AssessmentPage() {
  usePageTitle('Electricity assessment')
  const { learner } = useLearner()

  const [assessment, setAssessment] = useState<Assessment | null>(null)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [result, setResult] = useState<AssessmentResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showMissing, setShowMissing] = useState(false)

  const missingRef = useRef<HTMLDivElement | null>(null)
  const resultsHeadingRef = useRef<HTMLHeadingElement | null>(null)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(null)

    api
      .getAssessment()
      .then((loaded) => {
        if (active) {
          setAssessment(loaded)
        }
      })
      .catch((caught: unknown) => {
        if (active) {
          setError(
            caught instanceof ApiError
              ? caught.message
              : 'The assessment could not be loaded.',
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

  useEffect(() => {
    if (!result) {
      return
    }
    window.scrollTo({ top: 0, behavior: 'auto' })
    resultsHeadingRef.current?.focus()
  }, [result])

  const conceptTitleById = useMemo(() => {
    const map = new Map<string, string>()
    for (const concept of assessment?.concepts ?? []) {
      map.set(concept.id, concept.title)
    }
    return map
  }, [assessment])

  const groups = useMemo(() => {
    if (!assessment) {
      return []
    }
    return assessment.concepts
      .map((concept) => ({
        concept,
        questions: assessment.questions.filter(
          (question) => question.concept_id === concept.id,
        ),
      }))
      .filter((group) => group.questions.length > 0)
  }, [assessment])

  const questionNumber = useMemo(() => {
    const map = new Map<string, number>()
    assessment?.questions.forEach((question, index) => {
      map.set(question.id, index + 1)
    })
    return map
  }, [assessment])

  const total = assessment?.questions.length ?? 0
  const answered = Object.keys(answers).length

  const voicePreferred = learner?.profile.response_mode === 'voice'
  const voiceAvailable = voicePreferred && speechRecognitionSupported()

  function selectAnswer(questionId: string, optionId: string) {
    setAnswers((current) => ({ ...current, [questionId]: optionId }))
  }

  function handleQuestionKey(
    event: KeyboardEvent<HTMLFieldSetElement>,
    question: Question,
  ) {
    const index = Number.parseInt(event.key, 10)
    if (
      !Number.isInteger(index) ||
      index < 1 ||
      index > question.options.length
    ) {
      return
    }
    event.preventDefault()
    selectAnswer(question.id, question.options[index - 1].id)
  }

  async function handleSubmit() {
    if (!learner || !assessment) {
      return
    }

    const missing = assessment.questions.filter((question) => !answers[question.id])
    if (missing.length > 0) {
      setShowMissing(true)
      requestAnimationFrame(() => missingRef.current?.focus())
      return
    }

    setSubmitting(true)
    setError(null)
    try {
      const payload = assessment.questions.map((question) => ({
        question_id: question.id,
        selected_option_id: answers[question.id],
      }))
      const submitted = await api.submitAssessment(
        learner.id,
        payload,
        learner.profile.response_mode,
      )
      setResult(submitted)
      setShowMissing(false)
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? caught.message
          : 'Your answers could not be saved. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <section className="mx-auto w-full max-w-3xl px-5 py-16 sm:px-8">
        <p role="status" className="text-ink-soft">
          Loading the assessment…
        </p>
      </section>
    )
  }

  if (!assessment) {
    return (
      <section className="mx-auto w-full max-w-3xl px-5 py-16 sm:px-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-ink">
          Assessment unavailable
        </h1>
        <p role="alert" className="mt-4 text-ink-soft">
          {error ?? 'The assessment could not be loaded.'}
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

  if (result) {
    const correctCount = result.results.filter((item) => item.is_correct).length
    const startingMastery = new Map<string, number>()
    for (const item of result.results) {
      if (!startingMastery.has(item.concept_id)) {
        startingMastery.set(item.concept_id, item.previous_mastery)
      }
    }

    return (
      <section
        aria-labelledby="results-heading"
        className="mx-auto w-full max-w-4xl px-5 py-12 sm:px-8 sm:py-16"
      >
        <p className="text-sm font-bold tracking-[0.16em] text-brand">
          ASSESSMENT COMPLETE
        </p>
        <h1
          id="results-heading"
          ref={resultsHeadingRef}
          tabIndex={-1}
          className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl"
        >
          {correctCount} of {total} answers correct
        </h1>
        <p className="mt-4 max-w-2xl text-ink-soft">
          Mastery is an estimate based on these answers, not a grade and not a
          diagnosis. Each concept starts with a demonstration prior and moves as
          you answer questions.
        </p>

        <section aria-labelledby="mastery-heading" className="mt-10">
          <h2 id="mastery-heading" className="text-2xl font-bold text-ink">
            Estimated mastery
          </h2>
          <ul className="mt-4 grid list-none gap-4 p-0 sm:grid-cols-2">
            {result.mastery.map((item) => {
              const value = percent(item.p_mastery)
              const start = percent(startingMastery.get(item.concept_id) ?? 0.25)
              const change = value - start
              const direction =
                change > 0 ? 'up' : change < 0 ? 'down' : 'unchanged'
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
                    {direction === 'unchanged'
                      ? `Unchanged from the ${start}% starting estimate.`
                      : `${direction === 'up' ? 'Up' : 'Down'} ${Math.abs(
                          change,
                        )} points from the ${start}% starting estimate.`}{' '}
                    {item.attempts_count}{' '}
                    {item.attempts_count === 1 ? 'answer' : 'answers'} recorded.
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
        </section>

        <section aria-labelledby="feedback-heading" className="mt-12">
          <h2 id="feedback-heading" className="text-2xl font-bold text-ink">
            Answer feedback
          </h2>
          <ol className="mt-4 list-none space-y-4 p-0">
            {assessment.questions.map((question, index) => {
              const feedback = result.results.find(
                (item) => item.question_id === question.id,
              )
              if (!feedback) {
                return null
              }
              const selected = question.options.find(
                (option) => option.id === feedback.selected_option_id,
              )
              const correct = question.options.find(
                (option) => option.id === feedback.correct_option_id,
              )
              return (
                <li
                  key={question.id}
                  className="rounded-2xl border border-line bg-surface p-5"
                >
                  <p className="text-sm font-semibold text-ink-soft">
                    Question {index + 1} ·{' '}
                    {conceptTitleById.get(question.concept_id)}
                  </p>
                  <p className="mt-1 font-bold text-ink">{question.prompt}</p>
                  <p
                    className={`mt-3 text-sm font-bold ${
                      feedback.is_correct ? 'text-success' : 'text-danger'
                    }`}
                  >
                    <span aria-hidden="true">
                      {feedback.is_correct ? '✓ ' : '✗ '}
                    </span>
                    {feedback.is_correct ? 'Correct' : 'Not yet'}
                  </p>
                  <p className="mt-2 text-sm text-ink-soft">
                    <span className="font-semibold text-ink">Your answer:</span>{' '}
                    {selected?.text ?? 'No answer'}
                  </p>
                  {!feedback.is_correct ? (
                    <p className="mt-1 text-sm text-ink-soft">
                      <span className="font-semibold text-ink">
                        Correct answer:
                      </span>{' '}
                      {correct?.text}
                    </p>
                  ) : null}
                  <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                    {feedback.explanation}
                  </p>
                </li>
              )
            })}
          </ol>
        </section>

        <div className="mt-10 flex flex-wrap items-center gap-4">
          <Link
            to="/next-step"
            className="inline-flex rounded-lg bg-brand px-6 py-3 font-semibold text-white no-underline hover:bg-brand-dark"
          >
            See your next step
          </Link>
          <Link
            to="/progress"
            className="inline-flex rounded-lg border border-line bg-surface px-6 py-3 font-semibold text-ink no-underline hover:border-ink-soft"
          >
            View progress
          </Link>
          <Link
            to="/home"
            className="font-semibold text-ink-soft underline underline-offset-4 hover:text-ink"
          >
            Back to learning home
          </Link>
        </div>
      </section>
    )
  }

  return (
    <section
      aria-labelledby="assessment-heading"
      className="mx-auto w-full max-w-4xl px-5 py-10 sm:px-8 sm:py-14"
    >
      <Link
        to="/home"
        className="text-sm font-semibold text-ink-soft underline underline-offset-4 hover:text-ink"
      >
        ← Learning home
      </Link>

      <p className="mt-6 text-sm font-bold tracking-[0.16em] text-brand">
        ASSESSMENT
      </p>
      <h1
        id="assessment-heading"
        className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl"
      >
        {assessment.title}
      </h1>
      <p className="mt-4 max-w-2xl text-ink-soft">{assessment.instructions}</p>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface p-4">
        <p className="text-sm font-semibold text-ink">
          Answered <span className="tabular-nums">{answered}</span> of{' '}
          <span className="tabular-nums">{total}</span> questions
        </p>
        <p aria-live="polite" className="text-sm text-ink-soft">
          {answered === total
            ? 'All questions answered. Submit when you are ready.'
            : 'There is no timer.'}
        </p>
      </div>

      {voicePreferred ? (
        <div className="mt-4 rounded-xl border border-line bg-surface p-4 text-sm">
          <p className="font-semibold text-ink">
            {voiceAvailable
              ? 'Voice answers are on'
              : 'Voice answers are not available in this browser'}
          </p>
          <p className="mt-1 text-ink-soft">
            {voiceAvailable
              ? 'Each question has an “Answer by voice” button. Say the option number, confirm the match, and the answer is recorded only after you confirm. Selection and keyboard answers still work everywhere.'
              : 'This browser does not provide speech recognition. Every question still works with the on-screen options, arrow keys, and number shortcuts.'}
          </p>
        </div>
      ) : null}

      {showMissing ? (
        <div
          role="alert"
          tabIndex={-1}
          ref={missingRef}
          className="mt-4 rounded-xl border border-danger bg-danger-soft p-4 text-danger"
        >
          <p className="font-bold">Some questions still need an answer.</p>
          <p className="mt-1 text-sm">
            Answer every question before submitting. The first unanswered
            question is marked below.
          </p>
        </div>
      ) : null}

      {error ? (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-danger bg-danger-soft p-4 text-danger"
        >
          {error}
        </div>
      ) : null}

      <form
        className="mt-8"
        onSubmit={(event) => {
          event.preventDefault()
          void handleSubmit()
        }}
        noValidate
      >
        {groups.map((group) => (
          <section
            key={group.concept.id}
            aria-labelledby={`concept-heading-${group.concept.id}`}
            className="mt-10 first:mt-0"
          >
            <h2
              id={`concept-heading-${group.concept.id}`}
              className="text-xl font-bold text-ink"
            >
              {group.concept.title}
            </h2>
            <div className="mt-4 space-y-5">
              {group.questions.map((question) => {
                const number = questionNumber.get(question.id) ?? 1
                const current = answers[question.id]
                const unanswered = showMissing && !current
                return (
                  <fieldset
                    key={question.id}
                    id={`question-${question.id}`}
                    onKeyDown={(event) => handleQuestionKey(event, question)}
                    aria-describedby={`question-meta-${question.id}`}
                    className={`rounded-2xl border bg-surface p-5 ${
                      unanswered ? 'border-danger' : 'border-line'
                    }`}
                  >
                    <legend className="px-1 text-lg font-bold text-ink">
                      <span className="mb-1 block text-sm font-semibold text-ink-soft">
                        Question {number} of {total}
                      </span>
                      {question.prompt}
                    </legend>
                    <p
                      id={`question-meta-${question.id}`}
                      className="mt-2 text-sm text-ink-soft"
                    >
                      Press a number key, 1 to {question.options.length}, or use
                      the arrow keys and Space, to choose an answer. You can
                      change it before submitting.
                    </p>
                    <div className="mt-4 grid gap-2">
                      {question.options.map((option, index) => (
                        <label
                          key={option.id}
                          className="flex cursor-pointer items-start gap-3 rounded-xl border border-line px-4 py-3 text-ink has-[:checked]:border-brand has-[:checked]:bg-brand-soft"
                        >
                          <input
                            type="radio"
                            name={`answer-${question.id}`}
                            value={option.id}
                            checked={current === option.id}
                            onChange={() => selectAnswer(question.id, option.id)}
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
                        options={question.options}
                        onSelect={(optionId) =>
                          selectAnswer(question.id, optionId)
                        }
                      />
                    ) : null}
                    {unanswered ? (
                      <p className="mt-3 text-sm font-bold text-danger">
                        Choose an answer before submitting.
                      </p>
                    ) : null}
                  </fieldset>
                )
              })}
            </div>
          </section>
        ))}

        <div className="mt-10 flex flex-wrap items-center gap-4 border-t border-line pt-6">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex rounded-lg bg-brand px-6 py-3 font-semibold text-white hover:bg-brand-dark disabled:cursor-not-allowed disabled:bg-ink-soft"
          >
            {submitting ? 'Submitting…' : 'Submit answers'}
          </button>
          <p className="text-sm text-ink-soft">
            Answers are marked on the server and update your mastery estimates.
          </p>
        </div>
      </form>
    </section>
  )
}
