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

const roadmap = [
  {
    label: 'Foundation',
    detail: 'Application shell, accessible design tokens, API health check.',
    state: 'In progress',
  },
  {
    label: 'Knowledge tracing',
    detail: 'Tested Bayesian Knowledge Tracing engine and evaluation harness.',
    state: 'Next',
  },
  {
    label: 'Electricity journey',
    detail: 'Lesson, assessment, recommendation, intervention, and progress.',
    state: 'Planned',
  },
  {
    label: 'Adaption evidence',
    detail: 'Reviewed accessible-explanation dataset and documented experiment.',
    state: 'Planned',
  },
] as const

function BrandMark() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 40 32"
      className="h-8 w-10"
      fill="none"
      stroke="currentColor"
    >
      <rect x="2" y="10" width="8" height="20" rx="2" fill="currentColor" stroke="none" />
      <rect x="16" y="4" width="8" height="26" rx="2" fill="currentColor" stroke="none" opacity="0.72" />
      <rect x="30" y="15" width="8" height="15" rx="2" fill="currentColor" stroke="none" opacity="0.45" />
    </svg>
  )
}

export default function App() {
  return (
    <div className="flex min-h-dvh flex-col">
      <a className="skip-link" href="#main">
        Skip to main content
      </a>

      <header className="border-b border-line bg-paper/90">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <a href="/" className="flex items-center gap-3 text-ink no-underline">
            <span className="text-brand">
              <BrandMark />
            </span>
            <span className="text-xl font-bold tracking-[0.14em]">PLURAL</span>
          </a>
          <nav aria-label="Primary">
            <ul className="flex list-none items-center gap-5 p-0 text-sm font-semibold">
              <li>
                <a className="text-ink-soft underline-offset-4 hover:text-ink hover:underline" href="#pillars">
                  How it works
                </a>
              </li>
              <li>
                <a className="text-ink-soft underline-offset-4 hover:text-ink hover:underline" href="#roadmap">
                  Build status
                </a>
              </li>
            </ul>
          </nav>
        </div>
      </header>

      <main id="main" className="flex-1">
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
            PLURAL is a disability-centred adaptive learning platform. It opens STEM ideas in
            multiple formats, estimates understanding concept by concept, and lets students show
            what they know in more than one way.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <a
              href="#pillars"
              className="inline-flex items-center rounded-lg bg-brand px-6 py-3 font-semibold text-white no-underline hover:bg-brand-dark"
            >
              Explore how PLURAL works
            </a>
            <a
              href="#roadmap"
              className="inline-flex items-center rounded-lg border border-line bg-surface px-6 py-3 font-semibold text-ink no-underline hover:border-ink-soft"
            >
              See what is being built
            </a>
          </div>
          <p className="mt-8 max-w-2xl text-sm text-ink-soft">
            Demonstration build in progress. PLURAL does not diagnose disabilities or infer them
            from answers. Support preferences stay voluntary and private.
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
              Accessibility is part of the architecture, not a settings page added at the end.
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
          id="roadmap"
          aria-labelledby="roadmap-heading"
          className="mx-auto w-full max-w-5xl px-5 py-16 sm:px-8"
        >
          <h2 id="roadmap-heading" className="text-2xl font-bold text-ink sm:text-3xl">
            Build status
          </h2>
          <p className="mt-3 max-w-2xl text-ink-soft">
            This page will grow into the complete electricity journey. Progress is committed in
            phases so the working state is always visible.
          </p>
          <ol className="mt-10 list-none space-y-0 p-0">
            {roadmap.map((step, index) => (
              <li
                key={step.label}
                className="grid gap-2 border-t border-line py-5 sm:grid-cols-[3rem_1fr_auto] sm:items-baseline sm:gap-6"
              >
                <span className="text-sm font-bold tabular-nums text-ink-soft">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span>
                  <span className="block font-bold text-ink">{step.label}</span>
                  <span className="block text-[0.95rem] text-ink-soft">{step.detail}</span>
                </span>
                <span className="text-sm font-semibold text-ink-soft">{step.state}</span>
              </li>
            ))}
          </ol>
        </section>
      </main>

      <footer className="border-t border-line bg-surface">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-2 px-5 py-8 text-sm text-ink-soft sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p className="font-semibold text-ink">PLURAL · Learning has no single form.</p>
          <p>Built during Rack It Up 2026. Accessibility is tested, not assumed.</p>
        </div>
      </footer>
    </div>
  )
}
