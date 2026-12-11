import { useEffect, useRef } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useLearner } from '../context/LearnerContext'

function BrandMark() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 40 32"
      className="h-8 w-10"
      fill="currentColor"
    >
      <rect x="2" y="10" width="8" height="20" rx="2" />
      <rect x="16" y="4" width="8" height="26" rx="2" opacity="0.72" />
      <rect x="30" y="15" width="8" height="15" rx="2" opacity="0.45" />
    </svg>
  )
}

const navClass = ({ isActive }: { isActive: boolean }) =>
  isActive
    ? 'font-bold text-ink underline decoration-2 underline-offset-4'
    : 'text-ink-soft underline-offset-4 hover:text-ink hover:underline'

export function AppLayout() {
  const { learner } = useLearner()
  const location = useLocation()
  const firstRender = useRef(true)

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    window.scrollTo({ top: 0, behavior: 'auto' })
    const heading = document.querySelector<HTMLElement>('#main h1')
    if (heading) {
      heading.setAttribute('tabindex', '-1')
      heading.focus()
    }
  }, [location.pathname])

  useEffect(() => {
    if (!location.hash) {
      return
    }
    const target = document.querySelector(location.hash)
    if (target instanceof HTMLElement) {
      target.scrollIntoView()
    }
  }, [location.hash, location.pathname])

  return (
    <div className="flex min-h-dvh flex-col">
      <a className="skip-link" href="#main">
        Skip to main content
      </a>

      <header className="border-b border-line bg-paper/90">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Link to="/" className="flex items-center gap-3 text-ink no-underline">
            <span className="text-brand">
              <BrandMark />
            </span>
            <span className="text-xl font-bold tracking-[0.14em]">PLURAL</span>
          </Link>
          <nav aria-label="Primary">
            <ul className="flex list-none flex-wrap items-center justify-end gap-x-4 gap-y-1 p-0 text-sm font-semibold sm:gap-x-6">
              {learner ? (
                <>
                  <li>
                    <NavLink to="/home" className={navClass}>
                      Learning home
                    </NavLink>
                  </li>
                  <li>
                    <NavLink to="/next-step" className={navClass}>
                      Next step
                    </NavLink>
                  </li>
                  <li>
                    <NavLink to="/progress" className={navClass}>
                      Progress
                    </NavLink>
                  </li>
                  <li>
                    <NavLink to="/settings" className={navClass}>
                      Support settings
                    </NavLink>
                  </li>
                </>
              ) : (
                <>
                  <li className="hidden sm:block">
                    <Link
                      to="/#pillars"
                      className="text-ink-soft underline-offset-4 hover:text-ink hover:underline"
                    >
                      How it works
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/start"
                      className="rounded-lg bg-brand px-4 py-2 text-white no-underline hover:bg-brand-dark"
                    >
                      Start learning
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </nav>
        </div>
      </header>

      <main id="main" className="flex-1" tabIndex={-1}>
        <Outlet />
      </main>

      <footer className="border-t border-line bg-surface">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-2 px-5 py-8 text-sm text-ink-soft sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p className="font-semibold text-ink">
            PLURAL · Learning has no single form.
          </p>
          <p>Built during Rack It Up 2026. Accessibility is tested, not assumed.</p>
        </div>
      </footer>
    </div>
  )
}
