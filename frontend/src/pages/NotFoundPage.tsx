import { Link } from 'react-router-dom'
import { usePageTitle } from '../lib/usePageTitle'

export function NotFoundPage() {
  usePageTitle('Page not found')

  return (
    <section className="mx-auto w-full max-w-3xl px-5 py-16 sm:px-8">
      <h1 className="text-3xl font-extrabold tracking-tight text-ink">
        Page not found
      </h1>
      <p className="mt-4 text-ink-soft">
        That address does not match a PLURAL screen. The learning home is the
        best place to continue.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex font-semibold text-brand underline underline-offset-4"
      >
        Return to the start
      </Link>
    </section>
  )
}
