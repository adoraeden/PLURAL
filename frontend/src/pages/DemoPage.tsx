import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useLearner } from '../context/LearnerContext'
import { usePageTitle } from '../lib/usePageTitle'
import type { ExplanationFormat, ProfileUpdate, ResponseMode } from '../lib/types'

const profiles: { id: string; name: string; icon: string; intro: string; preferences: string[]; profile: ProfileUpdate }[] = [
  { id: 'visual', name: 'Aarav · Visual explorer', icon: '🎨', intro: 'Learns by seeing relationships, moving parts and trying interactive examples.', preferences: ['Step-by-step explanations', 'Larger text', 'Reduced motion'], profile: { preferred_explanation: 'steps' as ExplanationFormat, text_scale: 115, reduced_motion: true, read_aloud: false, high_contrast: false, response_mode: 'select' as ResponseMode } },
  { id: 'reading', name: 'Mira · Reading explorer', icon: '📖', intro: 'Prefers clearly structured reading, extra visual space and a calm presentation.', preferences: ['Structured explanations', 'Largest text', 'High contrast'], profile: { preferred_explanation: 'structured' as ExplanationFormat, text_scale: 130, reduced_motion: false, read_aloud: false, high_contrast: true, response_mode: 'select' as ResponseMode } },
  { id: 'audio', name: 'Kabir · Audio and choice explorer', icon: '🎧', intro: 'Likes listening to explanations and having voice input available alongside on-screen choices.', preferences: ['Simplified explanations', 'Read-aloud controls', 'Voice answer option'], profile: { preferred_explanation: 'simplified' as ExplanationFormat, text_scale: 115, reduced_motion: false, read_aloud: true, high_contrast: false, response_mode: 'voice' as ResponseMode } },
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
    } catch {
      setError('The demo learner could not be created. Check that the PLURAL learning service is running, then try again.')
    } finally {
      setBusy(null)
    }
  }

  return <main className="demo-page">
    <Link to="/" className="text-sm font-bold text-brand underline">← Back to PLURAL</Link>
    <header className="demo-heading"><span className="section-kicker">STEP INTO THE LEARNER EXPERIENCE</span><h1>Choose a demo learner.</h1><p>Explore the same learning space through three different sets of preferences. These profiles demonstrate possible supports, not fixed assumptions about any diagnosis. You can change preferences at any time.</p></header>
    <div className="demo-profile-grid">{profiles.map((profile) => <article className={`demo-profile demo-${profile.id}`} key={profile.id}>
      <span className="demo-profile-icon" aria-hidden="true">{profile.icon}</span><h2>{profile.name}</h2><p>{profile.intro}</p>
      <ul>{profile.preferences.map((item) => <li key={item}>{item}</li>)}</ul>
      <button type="button" disabled={Boolean(busy)} onClick={() => void enterProfile(profile)}>{busy === profile.id ? 'Setting up demo…' : 'Explore this learner'} <span aria-hidden="true">→</span></button>
    </article>)}</div>
    <section className="teacher-demo-strip"><div><span className="section-kicker">FOR EDUCATORS</span><h2>Explore the teacher view.</h2><p>See how different teaching roles could use learner progress and accessible content in a demonstration workspace.</p></div><Link to="/teacher-demo">Open teacher demo →</Link></section>
    {error ? <p role="alert" className="demo-error">{error}</p> : null}
  </main>
}
