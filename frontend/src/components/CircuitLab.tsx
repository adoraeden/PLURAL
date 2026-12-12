import { useState } from 'react'

export function CircuitLab() {
  const [voltage, setVoltage] = useState(6)
  const [resistance, setResistance] = useState(3)
  const [closed, setClosed] = useState(true)
  const current = closed ? voltage / resistance : 0

  return (
    <section className="circuit-lab" aria-labelledby="circuit-lab-heading">
      <div className="circuit-lab-heading">
        <div>
          <p className="circuit-lab-kicker">INTERACTIVE PHYSICS LAB</p>
          <h2 id="circuit-lab-heading">Explore Ohm’s law</h2>
          <p>Change the voltage or resistance and observe how the current responds.</p>
        </div>
        <span aria-hidden="true" className="circuit-lab-icon">⚡</span>
      </div>

      <div className="circuit-lab-grid">
        <div className="circuit-stage">
          <svg viewBox="0 0 420 240" role="img" aria-labelledby="circuit-title circuit-description">
            <title id="circuit-title">Interactive series circuit</title>
            <desc id="circuit-description">{closed ? 'A closed circuit' : 'An open circuit'} with a {voltage} volt battery and a {resistance} ohm resistor. The calculated current is {current.toFixed(2)} amperes.</desc>
            <g fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M70 55 H150 M210 55 H350 V185 H70 V55" />
              <path d="M150 55 L190 30" stroke={closed ? '#007A70' : '#D63E2C'} />
              {closed ? <path d="M190 55 H210" stroke="#007A70" /> : null}
              <path d="M350 55 V90 M350 150 V185" />
              <path d="M330 90 H370 V150 H330 Z" stroke="#0270B8" />
              <path d="M70 55 V105 M50 105 H90 M58 122 H82 M70 122 V185" />
            </g>
            <g fill="currentColor" fontSize="14" fontWeight="700">
              <text x="70" y="25" textAnchor="middle">Battery</text>
              <text x="180" y="18" textAnchor="middle">Switch</text>
              <text x="350" y="174" textAnchor="middle">Resistor</text>
              <text x="70" y="215" textAnchor="middle">{voltage} V</text>
              <text x="350" y="215" textAnchor="middle">{resistance} Ω</text>
            </g>
            {closed ? <path d="M235 55 H290" stroke="#007A70" strokeWidth="4" strokeLinecap="round" /> : null}
          </svg>
          <p className="circuit-stage-caption">{closed ? 'The circuit is complete, so current can flow.' : 'The switch is open, so the circuit is broken and current is zero.'}</p>
        </div>

        <div className="circuit-controls">
          <label className="circuit-control">
            <span><strong>Voltage</strong><output>{voltage} V</output></span>
            <input type="range" min="1" max="12" step="1" value={voltage} onChange={(event) => setVoltage(Number(event.target.value))} />
            <small>Battery potential difference</small>
          </label>
          <label className="circuit-control">
            <span><strong>Resistance</strong><output>{resistance} Ω</output></span>
            <input type="range" min="1" max="12" step="1" value={resistance} onChange={(event) => setResistance(Number(event.target.value))} />
            <small>Opposition to current</small>
          </label>
          <button type="button" className="circuit-switch" aria-pressed={closed} onClick={() => setClosed((value) => !value)}>
            {closed ? 'Open switch' : 'Close switch'}
          </button>
          <div className="circuit-result" aria-live="polite">
            <span>Calculated current</span>
            <strong>{current.toFixed(2)} A</strong>
            <code>I = V ÷ R = {voltage} ÷ {resistance} = {current.toFixed(2)} A</code>
          </div>
        </div>
      </div>
      <p className="circuit-lab-note">This is an ideal fixed-resistance model of Ohm’s law. Real components can behave differently when their temperature changes.</p>
    </section>
  )
}
