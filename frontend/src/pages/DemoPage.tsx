import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useLearner } from '../context/LearnerContext'
import { usePageTitle } from '../lib/usePageTitle'
import type { ExplanationFormat, ProfileUpdate, ResponseMode } from '../lib/types'

const profiles: { id: string; name: string; icon: string; intro: string; preferences: string[]; profile: ProfileUpdate }[] = [
  { id: 'visual', name: 'Aarav · See it & try it', icon: '🎨', intro: 'Explores ideas through diagrams, hands-on models and short chunks of information.', preferences: ['Interactive examples', 'Step-by-step guidance', 'Reduced motion'], profile: { preferred_explanation: 'steps' as ExplanationFormat, text_scale: 115, reduced_motion: true, read_aloud: false, high_contrast: false, response_mode: 'select' as ResponseMode } },
  { id: 'reading', name: 'Mira · Read & focus', icon: '📖', intro: 'Uses clear language, generous spacing and a quieter screen to focus on one idea at a time.', preferences: ['Clear structured text', 'Larger text and spacing', 'High contrast'], profile: { preferred_explanation: 'structured' as ExplanationFormat, text_scale: 130, reduced_motion: false, read_aloud: false, high_contrast: true, response_mode: 'select' as ResponseMode } },
  { id: 'audio', name: 'Kabir · Listen & respond', icon: '🎧', intro: 'Follows spoken explanations and can respond by voice or choose an answer on screen.', preferences: ['Plain-language explanations', 'Read-aloud with text', 'Voice and on-screen answers'], profile: { preferred_explanation: 'simplified' as ExplanationFormat, text_scale: 115, reduced_motion: false, read_aloud: true, high_contrast: false, response_mode: 'voice' as ResponseMode } },
]

export function DemoPage() {
  usePageTitle('Explore demo profiles')
  const { createLearner } = useLearner()
  const navigate = useNavigate()
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function enterProfile(profile: typeof profiles[number]) {
    setBusy(profile.id)
    setError(null)
    try {
      await createLearner(profile.name.split(' · ')[0], profile.profile)
      navigate('/home', { replace: true, state: { startTour: true } })
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'The demo learner could not be created. Please try again.')
    } finally {
      setBusy(null)
    }
  }

  return <div className="demo-page">
    <Link to="/" className="text-sm font-bold text-brand underline">← Back to PLURAL</Link>
    <header className="demo-heading"><span className="section-kicker">STEP INTO THE LEARNER EXPERIENCE</span><h1>Choose a way to explore.</h1><p>Each profile combines different learning and access supports. They are starting points, not labels or assumptions. Change anything at any time.</p></header>
    <div className="demo-profile-grid">{profiles.map((profile) => <article className={`demo-profile demo-${profile.id}`} key={profile.id}>
      <span className="demo-profile-icon" aria-hidden="true">{profile.icon}</span><h2>{profile.name}</h2><p>{profile.intro}</p>
      <ul>{profile.preferences.map((item) => <li key={item}>{item}</li>)}</ul>
      <button type="button" disabled={Boolean(busy)} onClick={() => void enterProfile(profile)}>{busy === profile.id ? 'Setting up demo…' : 'Try this setup'} <span aria-hidden="true">→</span></button>
    </article>)}</div>
    <section className="teacher-demo-strip"><div><span className="section-kicker">FOR EDUCATORS</span><h2>Explore the teacher view.</h2><p>See how different teaching roles could use learner progress and accessible content in a demonstration workspace.</p></div><Link to="/teacher-demo">Open teacher demo →</Link></section>
    {error ? <p role="alert" className="demo-error">{error}</p> : null}
  </div>
}
