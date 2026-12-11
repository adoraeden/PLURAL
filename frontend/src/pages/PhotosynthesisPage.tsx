import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ReadAloud } from '../components/ReadAloud'
import { usePageTitle } from '../lib/usePageTitle'

type Level = 'low' | 'medium' | 'high'

const levelValues: Record<Level, number> = { low: 1, medium: 2, high: 3 }

export function PhotosynthesisPage() {
  usePageTitle('Photosynthesis')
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
    <main className="topic-page">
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

      <section className="explorer-panel" aria-labelledby="explorer-heading">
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
      </section>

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
