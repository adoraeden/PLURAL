import { Link } from 'react-router-dom'
import { useLearner } from '../context/LearnerContext'
import { usePageTitle } from '../lib/usePageTitle'

const pillars = [
  {
    name: 'Understand',
    summary:
      'Every concept arrives in more than one form: a structured explanation, a simplified version, and a step-by-step walkthrough. Diagrams get real descriptions of what they show, not just an image tag.',
  },
  {
    name: 'Adapt',
    summary:
      'Bayesian Knowledge Tracing estimates mastery per concept from each answer. When a gap appears, the system checks prerequisites and recommends a reason-linked next step.',
  },
  {
    name: 'Express',
    summary:
      'Students answer with a keyboard-first interface, with an optional spoken answer that is transcribed and confirmed before it counts. No single response method is treated as the default.',
  },
] as const

const journey = [
  'Read the idea in the format that works for you.',
  'Check understanding with a short, untimed assessment.',
  'Receive a recommendation that names the gap and the reason.',
  'Complete a targeted intervention and see the mastery estimate change.',
] as const

export function LandingPage() {
  usePageTitle('Learning has no single form')
  const { learner } = useLearner()

  return (
    <>
      <section
        aria-labelledby="hero-heading"
        className="mx-auto w-full max-w-5xl px-5 pt-16 pb-14 sm:px-8 sm:pt-24 sm:pb-20"
      >
        <p className="mb-5 inline-flex items-center rounded-full border border-line bg-surface px-4 py-1.5 text-sm font-semibold text-ink-soft">
          Rack It Up 2026 · Student Life &amp; Learning
        </p>
        <h1
          id="hero-heading"
          className="max-w-3xl text-4xl font-extrabold tracking-tight text-ink sm:text-6xl"
        >
          Learning has no single form.
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-ink-soft sm:text-xl">
          PLURAL is a disability-centred adaptive learning platform. It opens
          STEM ideas in multiple formats, estimates understanding concept by
          concept, and lets students show what they know in more than one way.
        </p>
        <div className="mt-9 flex flex-wrap items-center gap-4">
          <Link
            to={learner ? '/home' : '/start'}
            className="inline-flex items-center rounded-lg bg-brand px-6 py-3 font-semibold text-white no-underline hover:bg-brand-dark"
          >
            {learner ? 'Continue learning' : 'Start learning'}
          </Link>
          <a
            href="#pillars"
            className="inline-flex items-center rounded-lg border border-line bg-surface px-6 py-3 font-semibold text-ink no-underline hover:border-ink-soft"
          >
            Explore how PLURAL works
          </a>
        </div>
        <p className="mt-8 max-w-2xl text-sm text-ink-soft">
          Demonstration build. PLURAL does not diagnose disabilities or infer
          them from answers. Support preferences stay voluntary and private.
        </p>
      </section>

      <section
        id="pillars"
        aria-labelledby="pillars-heading"
        className="border-y border-line bg-surface"
      >
        <div className="mx-auto w-full max-w-5xl px-5 py-16 sm:px-8">
          <h2 id="pillars-heading" className="text-2xl font-bold text-ink sm:text-3xl">
            Three pillars, one learning journey
          </h2>
          <p className="mt-3 max-w-2xl text-ink-soft">
            Accessibility is part of the architecture, not a settings page added
            at the end.
          </p>
          <ul role="list" className="mt-10 grid list-none gap-5 p-0 md:grid-cols-3">
            {pillars.map((pillar, index) => (
              <li
                key={pillar.name}
                className="rounded-2xl border border-line bg-paper p-6"
              >
                <p className="text-sm font-bold tracking-[0.16em] text-brand">
                  {String(index + 1).padStart(2, '0')}
                </p>
                <h3 className="mt-3 text-xl font-bold tracking-[0.06em] text-ink">
                  {pillar.name.toUpperCase()}
                </h3>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-ink-soft">
                  {pillar.summary}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section
        aria-labelledby="journey-heading"
        className="mx-auto w-full max-w-5xl px-5 py-16 sm:px-8"
      >
        <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <div>
            <h2 id="journey-heading" className="text-2xl font-bold text-ink sm:text-3xl">
              One complete journey, not a feature montage
            </h2>
            <p className="mt-4 text-ink-soft">
              The first subject is basic electricity: current, voltage,
              resistance, Ohm&rsquo;s law, and simple circuits. Every screen has
              one job in the same loop.
            </p>
            <p className="mt-4 text-ink-soft">
              Mastery is an estimate, not a diagnosis. The interface shows what
              changed, why a recommendation was made, and what to try next.
            </p>
          </div>
          <ol className="list-none space-y-0 p-0">
            {journey.map((step, index) => (
              <li
                key={step}
                className="flex gap-4 border-t border-line py-5 first:border-t-0 first:pt-0"
              >
                <span className="text-sm font-bold tabular-nums text-ink-soft">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="text-ink">{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  )
}
