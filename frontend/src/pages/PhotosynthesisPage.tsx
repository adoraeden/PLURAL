import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ReadAloud } from '../components/ReadAloud'
import { useLearner } from '../context/LearnerContext'
import { usePageTitle } from '../lib/usePageTitle'

type Level = 'low' | 'medium' | 'high'

const levelValues: Record<Level, number> = { low: 1, medium: 2, high: 3 }

type LearningApproach = 'visual' | 'guided' | 'listen'

const learningSteps = [
  { title: 'Capture light energy', body: 'Chlorophyll in the leaf absorbs energy from sunlight.' },
  { title: 'Bring in the ingredients', body: 'Roots take in water, and carbon dioxide enters the leaf through tiny openings called stomata.' },
  { title: 'Make glucose', body: 'The plant uses light energy to turn water and carbon dioxide into glucose, a sugar it can use and store.' },
  { title: 'Release oxygen', body: 'Oxygen is produced during the process and released into the air.' },
]

export function PhotosynthesisPage() {
  usePageTitle('Photosynthesis')
  const { learner } = useLearner()
  const [approach, setApproach] = useState<LearningApproach>(() => {
    const saved = learner?.profile.preferred_explanation
    return saved === 'steps' ? 'guided' : learner?.profile.read_aloud ? 'listen' : 'visual'
  })
  const [guidedStep, setGuidedStep] = useState(0)

  useEffect(() => {
    const saved = learner?.profile.preferred_explanation
    setApproach(saved === 'steps' ? 'guided' : learner?.profile.read_aloud ? 'listen' : 'visual')
  }, [learner?.id, learner?.profile.preferred_explanation, learner?.profile.read_aloud])
  const [sunlight, setSunlight] = useState<Level>('high')
  const [water, setWater] = useState<Level>('high')
  const [carbonDioxide, setCarbonDioxide] = useState<Level>('medium')
  const [showSteps, setShowSteps] = useState(false)

  const limitingFactor = useMemo(() => {
    const values = [
      { name: 'sunlight', value: levelValues[sunlight] },
      { name: 'water', value: levelValues[water] },
      { name: 'carbon dioxide', value: levelValues[carbonDioxide] },
    ]
    return values.reduce((lowest, current) => current.value < lowest.value ? current : lowest)
  }, [sunlight, water, carbonDioxide])

  const rate = Math.min(levelValues[sunlight], levelValues[water], levelValues[carbonDioxide])
  const rateLabel = rate === 3 ? 'Faster' : rate === 2 ? 'Steady' : 'Slower'

  return (
    <div className="topic-page">
      <div className="topic-breadcrumb"><Link to="/home">Discover</Link><span aria-hidden="true">/</span><span>Biology</span></div>

      <section className="topic-hero biology-hero">
        <div>
          <span className="topic-kicker">BIOLOGY · PLANTS</span>
          <h1>How do plants make their own food?</h1>
          <p>Let's explore photosynthesis — the amazing process that helps plants use sunlight to make sugar.</p>
          <div className="topic-meta"><span>🌿 Visual explorer</span><span>⏱ About 8 minutes</span><span>✦ Learn at your pace</span></div>
        </div>
        <div className="plant-hero-art" aria-hidden="true"><span className="sun">☀️</span><span className="plant">🌱</span><span className="sparkle s1">✦</span><span className="sparkle s2">✳</span></div>
      </section>

      <section className="approach-picker" aria-labelledby="approach-heading">
        <div><span className="topic-kicker">CHOOSE YOUR WAY IN</span><h2 id="approach-heading">How would you like to explore?</h2><p>Try a different approach whenever you want. The science stays the same; the way you work through it changes.</p></div>
        <div className="approach-options" role="group" aria-label="Choose a learning approach">
          <button type="button" aria-pressed={approach === 'visual'} onClick={() => setApproach('visual')}><span aria-hidden="true">🌿</span><strong>Explore visually</strong><small>Change conditions and see what happens.</small></button>
          <button type="button" aria-pressed={approach === 'guided'} onClick={() => { setApproach('guided'); setGuidedStep(0) }}><span aria-hidden="true">🧩</span><strong>One step at a time</strong><small>Focus on one part of the process at once.</small></button>
          <button type="button" aria-pressed={approach === 'listen'} onClick={() => setApproach('listen')}><span aria-hidden="true">🎧</span><strong>Listen and follow</strong><small>Hear the explanation while reading along.</small></button>
        </div>
      </section>

      {approach === 'guided' ? <section className="guided-learning-panel" aria-labelledby="guided-heading" aria-live="polite">
        <div className="guided-step-count">STEP {guidedStep + 1} OF {learningSteps.length}</div>
        <div className="guided-step-visual" aria-hidden="true">{['☀️','💧','🍬','🌬️'][guidedStep]}</div>
        <h2 id="guided-heading">{learningSteps[guidedStep].title}</h2>
        <p>{learningSteps[guidedStep].body}</p>
        <div className="guided-progress" aria-label={`Step ${guidedStep + 1} of ${learningSteps.length}`}><span style={{ width: `${((guidedStep + 1) / learningSteps.length) * 100}%` }} /></div>
        <div className="guided-actions"><button type="button" disabled={guidedStep === 0} onClick={() => setGuidedStep((step) => Math.max(0, step - 1))}>← Previous</button><button type="button" onClick={() => setGuidedStep((step) => step === learningSteps.length - 1 ? 0 : step + 1)}>{guidedStep === learningSteps.length - 1 ? 'Start again' : 'Next step →'}</button></div>
      </section> : null}

      {approach === 'listen' ? <section className="listen-learning-panel" aria-labelledby="listen-heading">
        <div><span className="topic-kicker">LISTEN AND FOLLOW</span><h2 id="listen-heading">Hear the idea. Keep the words in view.</h2><p>Start the narration when you're ready. The complete transcript stays visible, and you can stop or replay it at any time.</p></div>
        <ReadAloud text="Photosynthesis is how plants make food. Chlorophyll in leaves captures light energy. Roots absorb water, and carbon dioxide enters through tiny openings in the leaves. Using light energy, the plant makes glucose and releases oxygen." label="Play the explanation" />
        <ol>{learningSteps.map((item, index) => <li key={item.title}><strong>{index + 1}. {item.title}</strong><span>{item.body}</span></li>)}</ol>
      </section> : null}

      <section className="topic-section" aria-labelledby="big-idea">
        <div className="topic-section-heading"><span className="topic-step">01</span><div><p className="section-kicker">THE BIG IDEA</p><h2 id="big-idea">A plant is like a tiny food-making factory</h2></div></div>
        <p className="topic-lead">Plants don't eat food the way we do. Their leaves use energy from sunlight to turn water and carbon dioxide into sugar. Oxygen is released into the air.</p>
        <div className="mt-4"><ReadAloud text="Plants do not eat food the way we do. Their leaves use energy from sunlight to turn water and carbon dioxide into sugar. Oxygen is released into the air. Sunlight provides energy. Water and carbon dioxide are inputs. Glucose and oxygen are outputs." label="Listen to the big idea" /></div>
        <div className="photosynthesis-equation" aria-label="Carbon dioxide plus water, using light energy, produces glucose and oxygen">
          <div className="equation-item co2"><span>CO₂</span><small>Carbon dioxide</small></div>
          <span className="equation-plus">+</span>
          <div className="equation-item water"><span>💧</span><small>Water</small></div>
          <span className="equation-arrow">→</span>
          <div className="equation-item sugar"><span>🍬</span><small>Glucose (sugar)</small></div>
          <span className="equation-plus">+</span>
          <div className="equation-item oxygen"><span>O₂</span><small>Oxygen</small></div>
        </div>
        <p className="equation-note">Sunlight provides the energy for this process. It is not used up as an ingredient.</p>
      </section>

      {approach === 'visual' ? <section className="explorer-panel" aria-labelledby="explorer-heading">
        <div className="explorer-intro">
          <span className="topic-kicker">TRY IT YOURSELF</span>
          <h2 id="explorer-heading">Give the plant what it needs</h2>
          <p>Change the conditions and see which resource limits the rate of photosynthesis. This is a simplified learning model, not a precise scientific simulator.</p>
        </div>
        <div className="explorer-layout">
          <div className="plant-stage" aria-live="polite">
            <div className="stage-sun">☀️</div>
            <div className="stage-cloud">☁️</div>
            <div className="stage-plant">{rate === 1 ? '🌱' : rate === 2 ? '🌿' : '🌳'}</div>
            <div className="stage-ground" />
            <span className="stage-label label-light">Light</span>
            <span className="stage-label label-water">Water</span>
            <span className="stage-label label-air">CO₂</span>
            <div className="stage-output">O₂ ↑</div>
          </div>
          <div className="explorer-controls">
            <fieldset className="level-control"><legend>☀️ Sunlight</legend><div className="level-options">{(['low','medium','high'] as Level[]).map((level) => <button type="button" key={level} aria-pressed={sunlight === level} onClick={() => setSunlight(level)}>{level}</button>)}</div></fieldset>
            <fieldset className="level-control"><legend>💧 Water</legend><div className="level-options">{(['low','medium','high'] as Level[]).map((level) => <button type="button" key={level} aria-pressed={water === level} onClick={() => setWater(level)}>{level}</button>)}</div></fieldset>
            <fieldset className="level-control"><legend>💨 Carbon dioxide</legend><div className="level-options">{(['low','medium','high'] as Level[]).map((level) => <button type="button" key={level} aria-pressed={carbonDioxide === level} onClick={() => setCarbonDioxide(level)}>{level}</button>)}</div></fieldset>
            <div className="rate-result"><span>Illustrative photosynthesis rate</span><strong>{rateLabel}</strong><p>{limitingFactor.name === 'sunlight' ? 'Sunlight' : limitingFactor.name === 'water' ? 'Water' : 'Carbon dioxide'} is the limiting factor in this example. Increasing the other inputs alone will not remove this limit.</p></div>
          </div>
        </div>
      </section> : null}

      <section className="topic-section" aria-labelledby="steps-heading">
        <div className="topic-section-heading"><span className="topic-step">02</span><div><p className="section-kicker">BREAK IT DOWN</p><h2 id="steps-heading">What happens inside a leaf?</h2></div></div>
        <div className="process-grid">
          <article><span>☀️</span><h3>1. Capture light</h3><p>Chlorophyll, the green pigment in leaves, absorbs light energy from the Sun.</p></article>
          <article><span>💧</span><h3>2. Take in water</h3><p>Roots absorb water from the soil. It travels up through the plant to the leaves.</p></article>
          <article><span>💨</span><h3>3. Take in carbon dioxide</h3><p>Carbon dioxide enters the leaf through tiny openings called stomata.</p></article>
          <article><span>🍬</span><h3>4. Make sugar and release oxygen</h3><p>Light energy helps the plant make glucose. Oxygen is released into the air.</p></article>
        </div>
        <button type="button" className="steps-toggle" aria-expanded={showSteps} onClick={() => setShowSteps((value) => !value)}>{showSteps ? 'Hide the quick recap' : 'Show me the quick recap'} <span aria-hidden="true">{showSteps ? '−' : '+'}</span></button>
        {showSteps ? <div className="quick-recap"><strong>Remember:</strong> light energy + water + carbon dioxide → glucose + oxygen. The process happens mainly in the leaves, inside structures called chloroplasts.</div> : null}
      </section>

      <section className="topic-bottom">
        <div><span className="topic-kicker">READY TO CHECK?</span><h2>Want to see what you understood?</h2><p>Try a few questions. If something is tricky, PLURAL can help you explore the idea in another way.</p></div>
        <Link to="/assessment" className="topic-cta">Try a practice activity <span aria-hidden="true">→</span></Link>
      </section>
    </div>
  )
}
