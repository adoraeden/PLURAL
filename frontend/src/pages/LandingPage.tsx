import { Link } from 'react-router-dom'
import { useLearner } from '../context/LearnerContext'
import { usePageTitle } from '../lib/usePageTitle'

const pillars = [
  { name: 'Understand', icon: '🔎', color: 'pillar-lilac', summary: 'Explore ideas through interactive visuals, clear explanations, guided steps and audio-supported learning.' },
  { name: 'Adapt', icon: '🌱', color: 'pillar-mint', summary: 'Get support that responds to the concepts you understand, the ones you are practising and the approaches you prefer.' },
  { name: 'Express', icon: '💬', color: 'pillar-peach', summary: 'Take part and show what you know through different accessible ways to communicate and respond.' },
]

const subjects = [
  { name: 'Science', icon: '🌍', color: 'landing-subject-mint' },
  { name: 'Biology', icon: '🌿', color: 'landing-subject-peach' },
  { name: 'Physics', icon: '⚡', color: 'landing-subject-lilac' },
  { name: 'Mathematics', icon: '🧩', color: 'landing-subject-sky' },
]

export function LandingPage() {
  usePageTitle('Inclusive learning has no single form')
  const { learner } = useLearner()
  const destination = learner ? '/home' : '/start'
  const understandDestination = learner ? '/home#subjects' : '/demo'
  const adaptDestination = learner ? '/next-step' : '/start'
  const expressDestination = learner ? '/assessment' : '/start'

  return (
    <div className="landing-page">
      <section className="landing-hero" aria-labelledby="hero-heading">
        <div className="landing-hero-copy">
          <span className="landing-eyebrow"><span aria-hidden="true">✦</span> BUILT FOR DIFFERENT WAYS OF LEARNING</span>
          <p className="landing-audience">A learning space designed with disabled and neurodivergent students in mind.</p>
          <h1 id="hero-heading">Big ideas.<br /><span>Many ways</span><br />to learn.</h1>
          <p>Learning should not depend on one way of reading, listening, responding or keeping pace. PLURAL helps students explore ideas, find the support that works and show what they know.</p>
          <div className="landing-actions">
            <Link to={destination} className="landing-primary">{learner ? 'Keep exploring' : 'Start learning'} <span aria-hidden="true">→</span></Link>
            <Link to="/demo" className="landing-secondary">Try a demo profile</Link>
          </div>
          <p className="landing-reassurance">Your preferences. Your pace. More than one way forward.</p>
        </div>
        <div className="landing-illustration" role="img" aria-label="Playful illustration representing books, ideas and growing knowledge">
          <div className="landing-blob" />
          <span className="landing-sticker sticker-book" aria-hidden="true">📚</span>
          <span className="landing-sticker sticker-bulb" aria-hidden="true">💡</span>
          <span className="landing-sticker sticker-plant" aria-hidden="true">🪴</span>
          <span className="landing-sticker sticker-star" aria-hidden="true">✦</span>
          <span className="landing-sticker sticker-spark" aria-hidden="true">✳</span>
          <div className="landing-note">ROOM TO<br />LEARN YOUR WAY</div>
        </div>
      </section>

      <section className="landing-subjects" aria-labelledby="subjects-heading">
        <div className="landing-section-heading"><div><span className="section-kicker">A WORLD OF IDEAS</span><h2 id="subjects-heading">Curiosity comes in every shape.</h2></div><p>Explore different subjects, discover new interests and find approaches that make ideas click.</p></div>
        <div className="landing-subject-grid">
          {subjects.map((subject) => <Link to={destination} className={`landing-subject ${subject.color}`} key={subject.name}><span aria-hidden="true">{subject.icon}</span><strong>{subject.name}</strong><small>Explore subject options →</small></Link>)}
        </div>
      </section>

      <section id="pillars" className="landing-pillars" aria-labelledby="pillars-heading">
        <div className="landing-section-heading"><div><span className="section-kicker">ONE JOURNEY, MANY POSSIBILITIES</span><h2 id="pillars-heading">Learning is more than one thing.</h2></div><p>PLURAL connects accessible content, responsive teaching and inclusive ways to participate.</p></div>
        <div className="landing-pillar-grid">
          {pillars.map((pillar, index) => {
            const href = index === 0 ? understandDestination : index === 1 ? adaptDestination : expressDestination
            const action = index === 0 ? "Explore learning" : index === 1 ? "See your next step" : "Try an assessment"
            return <Link to={href} className={`landing-pillar ${pillar.color}`} key={pillar.name}><span className="pillar-icon" aria-hidden="true">{pillar.icon}</span><span className="pillar-number">0{index + 1}</span><h3>{pillar.name}</h3><p>{pillar.summary}</p><strong className="pillar-action">{action} →</strong></Link>
          })}
        </div>
      </section>

      <section className="landing-difference" aria-labelledby="difference-heading">
        <div className="difference-copy">
          <span className="section-kicker">WHY PLURAL EXISTS</span>
          <h2 id="difference-heading">The lesson can stay the same. The way we get there can change.</h2>
          <p>Many learning experiences expect everyone to use the same format, follow the same pace and answer in the same way. That can create barriers for students with different access, sensory, communication and learning needs.</p>
          <p>PLURAL puts those choices into the learning journey itself. Students can combine supports, explore another explanation and find a way to participate that works for them.</p>
          <Link to={destination} className="landing-primary">Explore the learning space <span aria-hidden="true">→</span></Link>
        </div>
        <div className="difference-art" aria-label="Three different paths leading to the same learning goal">
          <div className="difference-path path-one"><span>👀</span><strong>See it</strong></div>
          <div className="difference-path path-two"><span>🧩</span><strong>Try it</strong></div>
          <div className="difference-path path-three"><span>💬</span><strong>Express it</strong></div>
          <div className="difference-goal">✨ Understanding</div>
        </div>
      </section>

      <section className="landing-last">
        <div><span className="section-kicker">MAKE SPACE FOR YOUR KIND OF BRILLIANT</span><h2>Ready to find your way in?</h2><p>Pick a subject, explore an idea and discover what works for you.</p></div>
        <Link to={destination} className="landing-primary">Start exploring <span aria-hidden="true">→</span></Link>
      </section>
      <p className="landing-disclaimer">PLURAL is a learning support tool, not a diagnostic service. Support preferences are voluntary and can be changed at any time.</p>
    </div>
  )
}
