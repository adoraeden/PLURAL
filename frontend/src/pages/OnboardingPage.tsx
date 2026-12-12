import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ApiError } from '../lib/api'
import { useLearner } from '../context/LearnerContext'
import { usePageTitle } from '../lib/usePageTitle'
import type {
  ExplanationFormat,
  ProfileUpdate,
  ResponseMode,
} from '../lib/types'

const formatOptions: {
  value: ExplanationFormat
  label: string
  description: string
}[] = [
  {
    value: 'structured',
    label: 'Structured',
    description: 'A complete explanation with the scientific detail.',
  },
  {
    value: 'simplified',
    label: 'Simplified',
    description: 'The same idea in shorter, plainer language.',
  },
  {
    value: 'steps',
    label: 'Step by step',
    description: 'One idea at a time, in a numbered order.',
  },
]

const textSizes = [
  { value: 100, label: 'Standard' },
  { value: 115, label: 'Larger' },
  { value: 130, label: 'Largest' },
] as const

const responseOptions: {
  value: ResponseMode
  label: string
  description: string
}[] = [
  {
    value: 'select',
    label: 'Choose on screen',
    description:
      'Select an answer with a pointer, or use the number and arrow keys. This works in every browser.',
  },
  {
    value: 'voice',
    label: 'Offer voice answers',
    description:
      'Adds a speak-an-answer button to each question. You always confirm the match before the answer counts, and on-screen selection still works.',
  },
]

export function OnboardingPage() {
  const { learner, loading, createLearner, saveProfile, clearLearner } =
    useLearner()
  const navigate = useNavigate()
  const editing = Boolean(learner)

  usePageTitle(editing ? 'Support settings' : 'Set up your learning space')

  const [displayName, setDisplayName] = useState('')
  const [format, setFormat] = useState<ExplanationFormat>('structured')
  const [textScale, setTextScale] = useState<number>(100)
  const [readAloud, setReadAloud] = useState(false)
  const [highContrast, setHighContrast] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)
  const [responseMode, setResponseMode] = useState<ResponseMode>('select')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!learner) {
      return
    }
    setDisplayName(learner.display_name ?? '')
    setFormat(learner.profile.preferred_explanation)
    setTextScale(learner.profile.text_scale)
    setReadAloud(learner.profile.read_aloud)
    setHighContrast(learner.profile.high_contrast)
    setReducedMotion(learner.profile.reduced_motion)
    setResponseMode(learner.profile.response_mode)
  }, [learner])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitting(true)
    setError(null)

    const profile: ProfileUpdate = {
      preferred_explanation: format,
      text_scale: textScale,
      read_aloud: readAloud,
      high_contrast: highContrast,
      reduced_motion: reducedMotion,
      response_mode: responseMode,
    }

    try {
      if (learner) {
        await saveProfile(profile)
      } else {
        await createLearner(displayName.trim() || null, profile)
      }
      navigate('/home', { replace: true, state: { startTour: !editing } })
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? caught.message
          : 'Your preferences could not be saved. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  function handleClear() {
    const confirmed = window.confirm(
      'Remove this demonstration learner profile from this browser? Your saved preferences will be deleted.',
    )
    if (confirmed) {
      clearLearner()
      navigate('/', { replace: true })
    }
  }

  if (loading) {
    return (
      <section className="mx-auto w-full max-w-3xl px-5 py-16 sm:px-8">
        <p role="status" className="text-ink-soft">
          Loading your saved profile…
        </p>
      </section>
    )
  }

  return (
    <section
      aria-labelledby="onboarding-heading"
      className="mx-auto w-full max-w-3xl px-5 py-12 sm:px-8 sm:py-16"
    >
      <p className="text-sm font-bold tracking-[0.16em] text-brand">
        {editing ? 'SUPPORT SETTINGS' : 'GETTING STARTED'}
      </p>
      <h1
        id="onboarding-heading"
        className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl"
      >
        {editing ? 'Adjust how PLURAL works for you' : 'Set up your learning space'}
      </h1>
      <p className="mt-4 max-w-2xl text-ink-soft">
        Choose presentation and support options that help you. These are
        preferences, not a diagnosis, and you can change them at any time.
      </p>

      <div className="mt-6 rounded-xl border border-line bg-surface p-5 text-sm text-ink-soft">
        <p className="font-semibold text-ink">What is stored</p>
        <p className="mt-2">
          A demonstration learner ID, an optional display name, and the
          presentation preferences on this page. PLURAL does not ask for a
          disability label, medical history, or an email address. The ID is
          pseudonymous and saved in this browser so you can return to your
          progress.
        </p>
      </div>

      <form className="mt-8 space-y-9" onSubmit={handleSubmit} noValidate>
        <fieldset className="space-y-4">
          <legend className="text-lg font-bold text-ink">Your name</legend>
          {editing ? (
            <p className="text-ink-soft">
              Signed in as{' '}
              <strong className="text-ink">
                {learner?.display_name || 'a demonstration learner'}
              </strong>
              .
            </p>
          ) : (
            <>
              <label htmlFor="display-name" className="block font-semibold text-ink">
                Display name <span className="font-normal text-ink-soft">(optional)</span>
              </label>
              <input
                id="display-name"
                name="displayName"
                type="text"
                value={displayName}
                maxLength={80}
                autoComplete="nickname"
                onChange={(event) => setDisplayName(event.target.value)}
                aria-describedby="display-name-hint"
                className="w-full rounded-lg border border-line bg-surface px-4 py-3 text-ink"
              />
              <p id="display-name-hint" className="text-sm text-ink-soft">
                A nickname is enough. You can leave this blank.
              </p>
            </>
          )}
        </fieldset>

        <fieldset className="space-y-3">
          <legend className="text-lg font-bold text-ink">
            How should explanations open?
          </legend>
          <p className="text-sm text-ink-soft">
            Every lesson keeps all three formats. This only chooses the first one
            you see.
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            {formatOptions.map((option) => (
              <label
                key={option.value}
                className="flex cursor-pointer flex-col gap-2 rounded-xl border border-line bg-surface p-4 has-[:checked]:border-brand has-[:checked]:bg-brand-soft"
              >
                <span className="flex items-center gap-3 font-semibold text-ink">
                  <input
                    type="radio"
                    name="format"
                    value={option.value}
                    checked={format === option.value}
                    onChange={() => setFormat(option.value)}
                    className="h-5 w-5 accent-brand"
                  />
                  {option.label}
                </span>
                <span className="text-sm text-ink-soft">{option.description}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="space-y-3">
          <legend className="text-lg font-bold text-ink">Text size</legend>
          <div className="grid gap-3 sm:grid-cols-3">
            {textSizes.map((size) => (
              <label
                key={size.value}
                className="flex cursor-pointer items-center gap-3 rounded-xl border border-line bg-surface p-4 font-semibold text-ink has-[:checked]:border-brand has-[:checked]:bg-brand-soft"
              >
                <input
                  type="radio"
                  name="textScale"
                  value={size.value}
                  checked={textScale === size.value}
                  onChange={() => setTextScale(size.value)}
                  className="h-5 w-5 accent-brand"
                />
                {size.label}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="space-y-4">
          <legend className="text-lg font-bold text-ink">Support options</legend>
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-surface p-4 has-[:checked]:border-brand">
            <input
              type="checkbox"
              checked={readAloud}
              onChange={(event) => setReadAloud(event.target.checked)}
              className="mt-1 h-5 w-5 accent-brand"
            />
            <span>
              <span className="block font-semibold text-ink">
                Show read-aloud controls
              </span>
              <span className="block text-sm text-ink-soft">
                Adds a button that reads explanations and diagram descriptions
                with the browser voice. Nothing plays automatically.
              </span>
            </span>
          </label>
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-surface p-4 has-[:checked]:border-brand">
            <input
              type="checkbox"
              checked={highContrast}
              onChange={(event) => setHighContrast(event.target.checked)}
              className="mt-1 h-5 w-5 accent-brand"
            />
            <span>
              <span className="block font-semibold text-ink">High contrast</span>
              <span className="block text-sm text-ink-soft">
                Stronger text and border contrast throughout the interface.
              </span>
            </span>
          </label>
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-surface p-4 has-[:checked]:border-brand">
            <input
              type="checkbox"
              checked={reducedMotion}
              onChange={(event) => setReducedMotion(event.target.checked)}
              className="mt-1 h-5 w-5 accent-brand"
            />
            <span>
              <span className="block font-semibold text-ink">Reduce motion</span>
              <span className="block text-sm text-ink-soft">
                Removes smooth scrolling and interface transitions.
              </span>
            </span>
          </label>
        </fieldset>

        <fieldset className="space-y-3">
          <legend className="text-lg font-bold text-ink">
            How do you prefer to answer?
          </legend>
          <p className="text-sm text-ink-soft">
            This changes what the assessment offers first. Every question keeps
            the on-screen options, so you are never locked into one method.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {responseOptions.map((option) => (
              <label
                key={option.value}
                className="flex cursor-pointer flex-col gap-2 rounded-xl border border-line bg-surface p-4 has-[:checked]:border-brand has-[:checked]:bg-brand-soft"
              >
                <span className="flex items-center gap-3 font-semibold text-ink">
                  <input
                    type="radio"
                    name="responseMode"
                    value={option.value}
                    checked={responseMode === option.value}
                    onChange={() => setResponseMode(option.value)}
                    className="h-5 w-5 accent-brand"
                  />
                  {option.label}
                </span>
                <span className="text-sm text-ink-soft">{option.description}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="rounded-xl border border-line bg-surface p-5 text-sm text-ink-soft">
          <p className="font-semibold text-ink">About voice answers</p>
          <p className="mt-2">
            Voice answers use the speech recognition built into your browser.
            The microphone only listens after you press the button, and nothing
            is submitted until you confirm what was heard. If speech recognition
            is unavailable, the written options still work. PLURAL does not
            record audio, and this is not a substitute for a communication aid
            or an AAC system.
          </p>
        </div>

        {error ? (
          <div
            role="alert"
            className="rounded-xl border border-danger bg-danger-soft p-4 text-danger"
          >
            {error}
          </div>
        ) : null}

        <div className="flex flex-wrap items-center gap-4">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center rounded-lg bg-brand px-6 py-3 font-semibold text-white hover:bg-brand-dark disabled:cursor-not-allowed disabled:bg-ink-soft"
          >
            {submitting
              ? 'Saving…'
              : editing
                ? 'Save support settings'
                : 'Save and start learning'}
          </button>
          <Link
            to={editing ? '/home' : '/'}
            className="font-semibold text-ink underline underline-offset-4 hover:text-brand-dark"
          >
            Cancel
          </Link>
        </div>

        {editing ? (
          <div className="border-t border-line pt-6">
            <button
              type="button"
              onClick={handleClear}
              className="font-semibold text-danger underline underline-offset-4"
            >
              Remove this demonstration profile
            </button>
            <p className="mt-2 text-sm text-ink-soft">
              This clears the learner ID from this browser. The journey will
              start fresh.
            </p>
          </div>
        ) : null}
      </form>
    </section>
  )
}
