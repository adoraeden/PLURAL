import { Link } from 'react-router-dom'
import { useLearner } from '../context/LearnerContext'
import { usePageTitle } from '../lib/usePageTitle'

const pillars = [
  { name: 'Understand', icon: '🔎', color: 'pillar-lilac', summary: 'Explore ideas through clear explanations, visual models, step-by-step journeys and audio support.' },
  { name: 'Adapt', icon: '🌱', color: 'pillar-mint', summary: 'PLURAL notices which concepts may need another look and suggests a different way to practise.' },
  { name: 'Express', icon: '💬', color: 'pillar-peach', summary: 'Show what you know in different ways, with choices that support how you communicate.' },
]

const subjects = [
  { name: 'Science', icon: '🌍', color: 'landing-subject-mint' },
  { name: 'Biology', icon: '🌿', color: 'landing-subject-peach' },
  { name: 'Physics', icon: '⚡', color: 'landing-subject-lilac' },
  { name: 'Mathematics', icon: '🧩', color: 'landing-subject-sky' },
]

export function LandingPage() {
  usePageTitle('Learning has no single form')
  const { learner } = useLearner()

  return (
    <div className="landing-page">
      <section className="landing-hero">
        <div className="landing-hero-copy">
          <span className="landing-eyebrow"><span aria-hidden="true">✦</span> A DIFFERENT KIND OF LEARNING SPACE</span>
          <h1 id="hero-heading">Your mind.<br /><span>Your way.</span><br />Your next big idea.</h1>
          <p>Some people learn by seeing. Some by listening. Some by trying it out. PLURAL makes room for more than one way to understand, practise and express what you know.</p>
          <div className="landing-actions">
            <Link to={learner ? '/home' : '/start'} className="landing-primary">{learner ? 'Keep exploring' : 'Come on in'} <span aria-hidden="true">→</span></Link>
            <a href="#how-plural-works" className="landing-secondary">See how it works</a>
          </div>
          <p className="landing-reassurance">No labels. No one-size-fits-all. Just more ways to learn.</p>
        </div>
        <div className="landing-illustration" aria-label="Illustration of books, a lightbulb and a growing plant">
          <div className="landing-blob" />
          <span className="landing-sticker sticker-book" aria-hidden="true">📚</span>
          <span className="landing-sticker sticker-bulb" aria-hidden="true">💡</span>
          <span className="landing-sticker sticker-plant" aria-hidden="true">🪴</span>
          <span className="landing-sticker sticker-star" aria-hidden="true">✦</span>
          <span className="landing-sticker sticker-spark" aria-hidden="true">✳</span>
          <div className="landing-note">CURIOUS<br />MINDS CLUB</div>
        </div>
      </section>

      <section className="landing-subjects" aria-labelledby="subjects-heading">
        <div className="landing-section-heading"><div><span className="section-kicker">A WORLD OF IDEAS</span><h2 id="subjects-heading">There's so much to discover.</h2></div><p>From tiny cells to giant questions, find a topic that makes you curious.</p></div>
        <div className="landing-subject-grid">
          {subjects.map((subject) => <div className={`landing-subject ${subject.color}`} key={subject.name}><span aria-hidden="true">{subject.icon}</span><strong>{subject.name}</strong></div>)}
        </div>
      </section>

      <section id="how-plural-works" className="landing-pillars" aria-labelledby="pillars-heading">
        <div className="landing-section-heading"><div><span className="section-kicker">THREE WAYS WE MAKE ROOM</span><h2 id="pillars-heading">Learning is more than one thing.</h2></div><p>Three connected parts work together throughout your learning journey.</p></div>
        <div className="landing-pillar-grid">
          {pillars.map((pillar, index) => <article className={`landing-pillar ${pillar.color}`} key={pillar.name}><span className="pillar-icon" aria-hidden="true">{pillar.icon}</span><span className="pillar-number">0{index + 1}</span><h3>{pillar.name}</h3><p>{pillar.summary}</p></article>)}
        </div>
      </section>

      <section className="landing-last">
        <div><span className="section-kicker">MAKE SPACE FOR YOUR KIND OF BRILLIANT</span><h2>Ready to find your way in?</h2><p>Pick a subject, explore an idea and discover what works for you.</p></div>
        <Link to={learner ? '/home' : '/start'} className="landing-primary">Start exploring <span aria-hidden="true">→</span></Link>
      </section>
      <p className="landing-disclaimer">PLURAL is a learning support tool, not a diagnostic service. Support preferences are voluntary and can be changed at any time.</p>
    </div>
  )
}
