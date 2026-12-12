import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useLearner } from '../context/LearnerContext'
import { ProductTour } from './ProductTour'

function BrandMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 52 52" className="h-11 w-11 shrink-0" fill="none">
      <rect x="3" y="3" width="46" height="46" rx="17" fill="url(#plural-mark)" />
      <path d="M15 18.5c0-2.2 1.8-4 4-4h14c2.2 0 4 1.8 4 4v15c0 2.2-1.8 4-4 4H19c-2.2 0-4-1.8-4-4v-15Z" fill="white" fillOpacity=".96" />
      <path d="M21 25.8c0-2.5 2-4.5 4.5-4.5h5M31 26.2c0 2.5-2 4.5-4.5 4.5h-5" stroke="#007A70" strokeWidth="3.2" strokeLinecap="round" />
      <circle cx="34.5" cy="17.5" r="3.5" fill="#F5B800" />
      <defs>
        <linearGradient id="plural-mark" x1="5" y1="4" x2="48" y2="49" gradientUnits="userSpaceOnUse">
          <stop stopColor="#007A70" />
          <stop offset="1" stopColor="#0270B8" />
        </linearGradient>
      </defs>
    </svg>
  )
}

const navClass = ({ isActive }: { isActive: boolean }) =>
  isActive
    ? 'nav-link nav-link-active'
    : 'nav-link'

export function AppLayout() {
  const { learner } = useLearner()
  const location = useLocation()
  const firstRender = useRef(true)
  const [darkMode, setDarkMode] = useState(() => {
    try {
      return window.localStorage.getItem('plural-theme') === 'dark'
    } catch {
      return false
    }
  })

  useEffect(() => {
    document.documentElement.dataset.theme = darkMode ? 'dark' : 'light'
    try {
      window.localStorage.setItem('plural-theme', darkMode ? 'dark' : 'light')
    } catch {
      // Theme still works for the current session when storage is unavailable.
    }
  }, [darkMode])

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
    if (!location.hash) return
    const target = document.querySelector(location.hash)
    if (target instanceof HTMLElement) target.scrollIntoView()
  }, [location.hash, location.pathname])

  return (
    <div className="app-shell flex min-h-dvh flex-col">
      <a className="skip-link" href="#main">Skip to main content</a>
      <header className="site-header">
        <div className="site-header-inner">
          <Link to={learner ? '/home' : '/'} className="brand-lockup" aria-label="PLURAL home">
            <BrandMark />
            <span className="brand-wordmark">plural<span className="brand-period">.</span></span>
          </Link>

          {learner ? (
            <nav aria-label="Main navigation" className={`primary-nav ${learner ? 'learner-nav' : ''}`}>
              <NavLink to="/home" end className={navClass}>Discover</NavLink>
              <NavLink to="/next-step" className={navClass}>My learning</NavLink>
              <NavLink to="/assessment" className={navClass}>Practice</NavLink>
              <NavLink to="/progress" className={navClass}>Progress</NavLink>
              <NavLink to="/accessibility" className={navClass}>Accessibility</NavLink>
              <NavLink to="/about" className={navClass}>About</NavLink>
              <NavLink to="/demo" className={navClass}>Switch demo</NavLink>
            </nav>
          ) : (
            <nav aria-label="Main navigation" className="primary-nav">
              <NavLink to="/#pillars" className={navClass}>How it works</NavLink>
              <NavLink to="/about" className={navClass}>About</NavLink>
              <NavLink to="/demo" className={navClass}>Try a demo</NavLink>
              <Link to="/start" className="nav-cta">Start exploring</Link>
            </nav>
          )}

          <button
            type="button"
            className="theme-toggle"
            onClick={() => setDarkMode((value) => !value)}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-pressed={darkMode}
          >
            <span aria-hidden="true">{darkMode ? '☀' : '☾'}</span>
            <span className="theme-toggle-label">{darkMode ? 'Light' : 'Dark'}</span>
          </button>
        </div>
        <button type="button" className="tour-launch" onClick={() => window.dispatchEvent(new Event("plural:open-tour"))}>ⓘ Help &amp; tour</button>
      </header>

      <main id="main" className="flex-1" tabIndex={-1}>
        <Outlet />
        <ProductTour />
      </main>

      <footer className="site-footer">
        <div className="site-footer-inner">
          <p className="font-bold">plural. <span>Every mind deserves a way to learn.</span></p>
          <p>Different minds. Different ways to learn. Equal room to grow.</p>
        </div>
      </footer>
    </div>
  )
}
