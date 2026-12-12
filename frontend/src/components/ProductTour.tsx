import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'

const steps = [
  { title: 'Welcome to PLURAL', body: 'A learning space designed with disabled and neurodivergent students in mind. This quick tour shows where to find the main parts of the experience.', target: 'main' },
  { title: 'Discover subjects', body: 'Start with a subject and open a lesson. The current prototype includes electricity and an interactive photosynthesis exploration.', target: 'discover' },
  { title: 'Choose how to learn', body: 'Lessons offer structured, simplified and step-by-step explanations. Learner preferences can choose a starting format, while other formats remain available.', target: 'learning' },
  { title: 'Practise and respond', body: 'Complete accessible assessments with on-screen choices or optional voice input where the browser supports it. Written choices remain available.', target: 'practice' },
  { title: 'Get adaptive support', body: 'PLURAL uses Bayesian Knowledge Tracing to estimate concept mastery and transparent rules to recommend a next activity. Estimates are not grades or diagnoses.', target: 'adapt' },
  { title: 'Make the space yours', body: 'Open Accessibility to adjust reading presentation, visual comfort, pacing and interaction preferences. You can revisit this tour from Help at any time.', target: 'accessibility' },
]

export function ProductTour() {
  const location = useLocation()
  const [step, setStep] = useState<number | null>(null)
  const nextButtonRef = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    if (location.pathname === '/home' && location.state?.startTour) setStep(0)
  }, [location.pathname, location.state])

  useEffect(() => {
    if (step === null) return
    try { window.localStorage.setItem('plural-tour-seen', 'yes') } catch { /* Tour remains usable without storage. */ }
  }, [step])

  useEffect(() => {
    function openTour(event: Event) {
      event.preventDefault()
      setStep(0)
    }
    window.addEventListener('plural:open-tour', openTour)
    return () => window.removeEventListener('plural:open-tour', openTour)
  }, [])

  useEffect(() => {
    if (step === null) return
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    nextButtonRef.current?.focus()
    return () => previousFocus?.focus()
  }, [step])

  useEffect(() => {
    if (step === null) return
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setStep(null)
      if (event.key === 'ArrowRight') setStep((current) => current === null ? null : Math.min(steps.length - 1, current + 1))
      if (event.key === 'ArrowLeft') setStep((current) => current === null ? null : Math.max(0, current - 1))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [step])

  if (step === null) return null
  const current = steps[step]
  return <div className="tour-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setStep(null) }}>
    <section className="tour-dialog" role="dialog" aria-modal="true" aria-labelledby="tour-title" aria-describedby="tour-description" onKeyDown={(event) => { if (event.key === "Tab") { const controls = event.currentTarget.querySelectorAll<HTMLElement>("button:not(:disabled)"); const first = controls[0]; const last = controls[controls.length - 1]; if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() } else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() } } }}>
      <div className="tour-topline"><span>YOUR PLURAL TOUR</span><span>{step + 1} / {steps.length}</span></div>
      <div className="tour-progress" aria-hidden="true"><span style={{ width: `${((step + 1) / steps.length) * 100}%` }} /></div>
      <p className="tour-step-label">STEP {String(step + 1).padStart(2, '0')}</p>
      <h2 id="tour-title">{current.title}</h2>
      <p id="tour-description">{current.body}</p>
      <div className="tour-actions">
        <button type="button" className="tour-skip" onClick={() => setStep(null)}>Skip tour</button>
        <div><button type="button" className="tour-back" disabled={step === 0} onClick={() => setStep((value) => value === null ? null : value - 1)}>Back</button><button ref={nextButtonRef} type="button" className="tour-next" onClick={() => step === steps.length - 1 ? setStep(null) : setStep(step + 1)}>{step === steps.length - 1 ? 'Finish' : 'Next →'}</button></div>
      </div>
      <p className="tour-keyboard-hint">Tip: use the left and right arrow keys to move through the tour. Press Escape to close.</p>
    </section>
  </div>
}
