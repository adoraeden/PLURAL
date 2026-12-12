import { useState } from 'react';

interface LabProps {
  onSpeak: (text: string) => void;
  onCompleteLab: () => void;
  isCompleted: boolean;
}

export function PhysicsSpaceLab({ onSpeak, onCompleteLab, isCompleted }: LabProps) {
  const [tab, setTab] = useState<'circuits' | 'prism' | 'forces'>('circuits');

  // Electricity & Circuits state
  const [circuitType, setCircuitType] = useState<'series' | 'parallel'>('series');
  const [switchClosed, setSwitchClosed] = useState(true);
  const [voltage, setVoltage] = useState(6);
  const [resistance, setResistance] = useState(6);

  // Prism Optics state
  const [incidentAngle, setIncidentAngle] = useState(42);
  const [refractiveIndex, setRefractiveIndex] = useState(1.52);

  // Inclined plane forces state
  const [rampAngle, setRampAngle] = useState(24);
  const [gravity, setGravity] = useState(9.8);
  const [frictionCoeff, setFrictionCoeff] = useState(0.3);

  // Prism calculations (Snell's Law)
  const radIn = (incidentAngle * Math.PI) / 180;
  const sinOut = Math.min(0.98, Math.sin(radIn) / refractiveIndex);
  const refractedDeg = Math.round((Math.asin(sinOut) * 180) / Math.PI);
  const dispersionSpread = Math.round((refractiveIndex - 1.2) * 34 + incidentAngle * 0.25);

  // Forces calculations (mass = 5 kg)
  const mass = 5;
  const radRamp = (rampAngle * Math.PI) / 180;
  const weightForce = mass * gravity;
  const parallelForce = weightForce * Math.sin(radRamp);
  const normalForce = weightForce * Math.cos(radRamp);
  const maxFriction = frictionCoeff * normalForce;
  const netForce = Math.max(0, parallelForce - maxFriction);
  const isSliding = netForce > 0.1;

  // Electricity & Circuits calculations (Ohm's Law)
  const effectiveResistance =
    circuitType === 'parallel' ? resistance / 2 : resistance * 2;
  const currentAmps = switchClosed ? voltage / effectiveResistance : 0;
  const powerWatts = switchClosed ? voltage * currentAmps : 0;
  const bulbState = !switchClosed
    ? { label: 'Switch Open — No Current', icon: 'power_off', badge: 'bg-light-surface-container dark:bg-dark-surface-container-high border-light-outline-variant dark:border-dark-outline-variant' }
    : currentAmps < 0.6
    ? { label: 'Dim Warm Glow', icon: 'lightbulb', badge: 'bg-sunshine-soft text-on-sunshine-soft border-sunshine' }
    : currentAmps <= 2.2
    ? { label: 'Bright Steady Light', icon: 'wb_sunny', badge: 'bg-success-container text-on-success-container border-success' }
    : { label: 'High Current Output', icon: 'bolt', badge: 'bg-warning-container text-on-warning-container border-warning' };

  return (
    <div className="flex flex-col gap-gutter-md">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Physics simulation modes">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'circuits'}
          onClick={() => setTab('circuits')}
          className={`min-h-[40px] px-4 rounded-full border-2 font-label text-label-lg cursor-pointer transition-colors ${
            tab === 'circuits'
              ? 'bg-sky text-on-sky border-sky'
              : 'bg-light-surface-container-lowest dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant'
          }`}
        >
          1. Electricity & Circuits
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'prism'}
          onClick={() => setTab('prism')}
          className={`min-h-[40px] px-4 rounded-full border-2 font-label text-label-lg cursor-pointer transition-colors ${
            tab === 'prism'
              ? 'bg-sky text-on-sky border-sky'
              : 'bg-light-surface-container-lowest dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant'
          }`}
        >
          2. Glass Prism & Light Refraction
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'forces'}
          onClick={() => setTab('forces')}
          className={`min-h-[40px] px-4 rounded-full border-2 font-label text-label-lg cursor-pointer transition-colors ${
            tab === 'forces'
              ? 'bg-sky text-on-sky border-sky'
              : 'bg-light-surface-container-lowest dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant'
          }`}
        >
          3. Ramp Forces & Friction Vectors
        </button>
      </div>

      {tab === 'circuits' ? (
        <div className="flex flex-col gap-gutter-md">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
            {/* Live circuit simulator: the diagram responds to every control below. */}
            <div className="lg:col-span-7 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-sky/60 p-gutter-md flex flex-col justify-between gap-gutter-md">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border-2 text-label-md ${bulbState.badge}`}>
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">{bulbState.icon}</span>
                  <span>{bulbState.label}</span>
                </span>
                <button
                  type="button"
                  onClick={() => onSpeak(`This is a ${circuitType} circuit. The switch is ${switchClosed ? 'closed' : 'open'}. The battery is ${voltage.toFixed(1)} volts. Each resistor is ${resistance} ohms. Total resistance is ${effectiveResistance.toFixed(1)} ohms, so the total current is ${currentAmps.toFixed(2)} amperes.`)}
                  className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-full bg-sky-soft text-on-sky-soft border-2 border-sky text-label-md cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">volume_up</span>
                  <span>Hear Circuit</span>
                </button>
              </div>

              <figure className="rounded-xl overflow-hidden border-2 border-sky/30 bg-[#102331] p-2">
                <svg viewBox="0 0 640 340" role="img" aria-labelledby="circuit-title circuit-desc" className="w-full h-auto min-h-[220px]">
                  <title id="circuit-title">{circuitType === 'series' ? 'Series circuit' : 'Parallel circuit'} simulator</title>
                  <desc id="circuit-desc">{`A ${voltage.toFixed(1)} volt battery connected in a ${circuitType} circuit. The switch is ${switchClosed ? 'closed and current is flowing' : 'open and current is stopped'}. Total resistance is ${effectiveResistance.toFixed(1)} ohms and total current is ${currentAmps.toFixed(2)} amperes.`}</desc>
                  <defs>
                    <filter id="bulb-glow"><feGaussianBlur stdDeviation="8" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
                    <linearGradient id="wire-gradient" x1="0" x2="1"><stop offset="0%" stopColor="#38BDF8"/><stop offset="100%" stopColor="#5EEAD4"/></linearGradient>
                  </defs>
                  <text x="24" y="28" fill="#D7EAF5" fontSize="15" fontWeight="600">{circuitType === 'series' ? 'ONE SHARED PATH · SERIES' : 'TWO INDEPENDENT PATHS · PARALLEL'}</text>
                  <g fill="none" stroke="#8BA7B8" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
                    {circuitType === 'series' ? (
                      <path d="M120 92 H245 M315 92 H500 V260 H120 V92"/>
                    ) : (
                      <path d="M120 92 H500 M120 260 H500 M120 92 V260 M500 92 V260 M120 176 H500" opacity="0.0"/>
                    )}
                    {circuitType === 'parallel' && <path d="M120 92 H220 V92 H500 V92 M120 260 H500 M120 92 V260 M500 92 V260 M220 92 V260 M500 92 V260" />}
                  </g>
                  {circuitType === 'series' ? (
                    <>
                      <g stroke="#F8C65B" strokeWidth="5" strokeLinecap="round">
                        <path d="M245 92 H267"/><path d={switchClosed ? "M267 92 L313 92" : "M267 92 L302 66"}/>
                      </g>
                      <rect x="275" y="174" width="82" height="34" rx="7" fill="#F4B942" stroke="#FFF0B8" strokeWidth="3"/>
                      <path d="M285 191 l10 -10 10 20 10 -20 10 20 10 -10" stroke="#704719" strokeWidth="3" fill="none"/>
                      <path d="M357 191 H500" stroke="#8BA7B8" strokeWidth="6"/>
                      <g transform="translate(120 92)">
                        <rect x="-17" y="57" width="34" height="78" rx="8" fill="#0EA5A4" stroke="#99F6E4" strokeWidth="3"/>
                        <path d="M-8 49 H8 M0 42 V56 M-8 96 H8" stroke="#E6FFFB" strokeWidth="3"/>
                        <text x="-28" y="154" fill="#D7EAF5" fontSize="13">Battery</text>
                      </g>
                      <g transform="translate(500 92)">
                        <circle cy="84" r="31" fill={switchClosed ? "#FDE68A" : "#334B5A"} opacity={switchClosed ? 0.95 : 0.5} filter={switchClosed && currentAmps > 0 ? "url(#bulb-glow)" : undefined}/>
                        <path d="M-14 84 Q0 62 14 84 Q0 106 -14 84 M-10 112 H10 M-7 119 H7" stroke="#FFF7D6" strokeWidth="4" fill="none"/>
                        <text x="-24" y="158" fill="#D7EAF5" fontSize="13">Bulb</text>
                      </g>
                      {switchClosed && <g fill="#67E8F9"><circle r="6"><animateMotion dur="2.8s" repeatCount="indefinite" path="M120 92 H500 V260 H120 V92"/></circle><circle r="5"><animateMotion dur="2.8s" begin="-1.4s" repeatCount="indefinite" path="M120 92 H500 V260 H120 V92"/></circle></g>}
                    </>
                  ) : (
                    <>
                      <g stroke="#F8C65B" strokeWidth="5" strokeLinecap="round">
                        <path d="M220 92 H244"/><path d={switchClosed ? "M244 92 L288 92" : "M244 92 L278 66"}/>
                      </g>
                      <rect x="318" y="76" width="78" height="32" rx="7" fill="#F4B942" stroke="#FFF0B8" strokeWidth="3"/>
                      <path d="M327 92 l10 -9 10 18 10 -18 10 18 10 -9" stroke="#704719" strokeWidth="3" fill="none"/>
                      <rect x="318" y="244" width="78" height="32" rx="7" fill="#F4B942" stroke="#FFF0B8" strokeWidth="3"/>
                      <path d="M327 260 l10 -9 10 18 10 -18 10 18 10 -9" stroke="#704719" strokeWidth="3" fill="none"/>
                      <g transform="translate(120 92)">
                        <rect x="-17" y="57" width="34" height="78" rx="8" fill="#0EA5A4" stroke="#99F6E4" strokeWidth="3"/>
                        <path d="M-8 49 H8 M0 42 V56 M-8 96 H8" stroke="#E6FFFB" strokeWidth="3"/>
                        <text x="-28" y="154" fill="#D7EAF5" fontSize="13">Battery</text>
                      </g>
                      {[{y:92,label:'Branch 1',begin:'0s'},{y:260,label:'Branch 2',begin:'-1.2s'}].map((branch) => (
                        <g key={branch.label} transform={`translate(500 ${branch.y})`}>
                          <circle cy="0" r="25" fill={switchClosed ? "#FDE68A" : "#334B5A"} opacity={switchClosed ? 0.95 : 0.5} filter={switchClosed ? "url(#bulb-glow)" : undefined}/>
                          <path d="M-11 0 Q0 -17 11 0 Q0 17 -11 0 M-8 29 H8 M-5 35 H5" stroke="#FFF7D6" strokeWidth="3" fill="none"/>
                          <text x="-34" y="58" fill="#D7EAF5" fontSize="12">{branch.label}</text>
                        </g>
                      ))}
                      {switchClosed && <g fill="#67E8F9"><circle r="5"><animateMotion dur="2.4s" repeatCount="indefinite" path="M120 92 H500 M500 92 V260 H120"/></circle><circle r="5"><animateMotion dur="2.4s" begin="-1.2s" repeatCount="indefinite" path="M120 260 H500 V92 H120"/></circle></g>}
                    </>
                  )}
                  <text x="24" y="326" fill="#B8D0DF" fontSize="13">{switchClosed ? 'Current is flowing — moving dots represent charge flow.' : 'Switch open — the path is broken and charge flow stops.'}</text>
                </svg>
                <figcaption className="px-2 py-2 text-body-sm text-[#D7EAF5]">
                  Change the switch, circuit type, voltage or resistance. Watch the current readout and bulb state respond.
                </figcaption>
              </figure>

              <div className="grid grid-cols-3 gap-gutter-sm">
                <div className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-3">
                  <p className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Total resistance</p>
                  <p className="font-mono text-title-md text-sky tabular-nums">{effectiveResistance.toFixed(1)} Ω</p>
                </div>
                <div className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-3">
                  <p className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Total current (I)</p>
                  <p className="font-mono text-title-lg text-primary tabular-nums">{currentAmps.toFixed(2)} A</p>
                </div>
                <div className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-3">
                  <p className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Total power</p>
                  <p className="font-mono text-title-lg text-warning tabular-nums">{powerWatts.toFixed(1)} W</p>
                </div>
              </div>
            </div>

            {/* Circuit Control Deck */}
            <div className="lg:col-span-5 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-md">
                <div>
                  <h3 className="font-headline text-title-lg">Control the Circuit</h3>
                  <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Test how opening the switch or switching to parallel branches changes total current.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    aria-pressed={circuitType === 'series'}
                    onClick={() => setCircuitType('series')}
                    className={`min-h-[40px] rounded-xl border-2 text-label-md cursor-pointer ${
                      circuitType === 'series'
                        ? 'bg-sky text-on-sky border-sky'
                        : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant'
                    }`}
                  >
                    Series Loop
                  </button>
                  <button
                    type="button"
                    aria-pressed={circuitType === 'parallel'}
                    onClick={() => setCircuitType('parallel')}
                    className={`min-h-[40px] rounded-xl border-2 text-label-md cursor-pointer ${
                      circuitType === 'parallel'
                        ? 'bg-sky text-on-sky border-sky'
                        : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant'
                    }`}
                  >
                    Parallel Branches
                  </button>
                </div>

                <button
                  type="button"
                  aria-pressed={switchClosed}
                  onClick={() => setSwitchClosed((prev) => !prev)}
                  className={`min-h-[44px] px-4 rounded-xl border-2 font-label text-label-lg flex items-center justify-between cursor-pointer ${
                    switchClosed
                      ? 'bg-turquoise-soft text-on-turquoise-soft border-primary'
                      : 'bg-coral-soft text-on-coral-soft border-coral'
                  }`}
                >
                  <span>Circuit Switch: {switchClosed ? 'Closed (ON)' : 'Open (OFF)'}</span>
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    {switchClosed ? 'toggle_on' : 'toggle_off'}
                  </span>
                </button>

                <label className="flex flex-col gap-1.5">
                  <div className="flex justify-between text-label-lg">
                    <span>Battery Voltage (V)</span>
                    <span className="font-mono tabular-nums text-sky">{voltage.toFixed(1)} V</span>
                  </div>
                  <input
                    type="range"
                    min={1.5}
                    max={12}
                    step={1.5}
                    value={voltage}
                    onChange={(e) => setVoltage(Number(e.target.value))}
                    className="plural-slider bg-sky-soft text-sky w-full"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <div className="flex justify-between text-label-lg">
                    <span>Resistance per component (R)</span>
                    <span className="font-mono tabular-nums text-coral">{resistance} Ω</span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={24}
                    step={2}
                    value={resistance}
                    onChange={(e) => setResistance(Number(e.target.value))}
                    className="plural-slider bg-coral-soft text-coral w-full"
                  />
                </label>
              </div>

              <button
                type="button"
                onClick={onCompleteLab}
                className={`min-h-[44px] px-4 rounded-full font-label text-label-lg cursor-pointer ${
                  isCompleted
                    ? 'bg-success-container text-on-success-container border-2 border-success'
                    : 'bg-sky text-on-sky hover:opacity-90'
                }`}
              >
                {isCompleted ? 'Physics Sim Completed' : 'Complete Circuit Lab'}
              </button>
            </div>
          </div>
        </div>
      ) : tab === 'prism' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
          <div className="lg:col-span-7 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-sky/60 p-gutter-md flex flex-col justify-between gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-mono-sm px-3 py-1 rounded-full bg-sky-soft text-on-sky-soft border border-sky">
                n₁ sin({incidentAngle}°) = {refractiveIndex.toFixed(2)} sin({refractedDeg}°)
              </span>
              <button
                type="button"
                onClick={() =>
                  onSpeak(
                    `White light strikes the prism at ${incidentAngle} degrees with a refractive index of ${refractiveIndex.toFixed(
                      2
                    )}. Inside the glass, the beam bends to ${refractedDeg} degrees and fans out into a visible spectrum.`
                  )
                }
                className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-full bg-sky-soft text-on-sky-soft border-2 border-sky text-label-md cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  volume_up
                </span>
                <span>Hear Optics</span>
              </button>
            </div>

            <svg
              viewBox="0 0 540 260"
              className="w-full h-60 rounded-lg bg-[#0E1E2B] border-2 border-sky/40"
              role="img"
              aria-label={`Prism bending white light at ${incidentAngle} degrees`}
            >
              {/* Incoming White Beam */}
              <line
                x1="28"
                y1={148 + (incidentAngle - 40) * 1.4}
                x2="215"
                y2="132"
                stroke="#FFFFFF"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <text x="34" y="42" fontSize="12" fill="#E3F3FF" fontWeight="600">
                White Light Ray (Air n = 1.00)
              </text>

              {/* Glass Prism */}
              <polygon
                points="270,46 184,218 356,218"
                fill="#7CD4FF"
                fillOpacity="0.22"
                stroke="#9ED8FF"
                strokeWidth="3"
              />

              {/* Internal Refracted Ray */}
              <line
                x1="215"
                y1="132"
                x2="314"
                y2={128 + (refractedDeg - 20) * 0.9}
                stroke="#E3F3FF"
                strokeWidth="4"
              />

              {/* Dispersed Spectrum Rays */}
              {[
                { color: '#EF4444', offset: -1.4 },
                { color: '#F97316', offset: -0.8 },
                { color: '#FACC15', offset: -0.2 },
                { color: '#22C55E', offset: 0.4 },
                { color: '#38BDF8', offset: 1.0 },
                { color: '#A855F7', offset: 1.6 },
              ].map((ray, idx) => (
                <line
                  key={idx}
                  x1="314"
                  y1={128 + (refractedDeg - 20) * 0.9}
                  x2="514"
                  y2={132 + dispersionSpread * ray.offset + (refractedDeg - 20) * 1.2}
                  stroke={ray.color}
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              ))}

              <text x="392" y="42" fontSize="12" fill="#E3F3FF" fontWeight="600">
                Dispersed Spectrum
              </text>
            </svg>

            <div className="grid grid-cols-3 gap-gutter-sm">
              <div className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-3">
                <p className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Incident Angle
                </p>
                <p className="font-mono text-title-lg text-sky tabular-nums">{incidentAngle}°</p>
              </div>
              <div className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-3">
                <p className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Refracted Angle
                </p>
                <p className="font-mono text-title-lg text-violet tabular-nums">{refractedDeg}°</p>
              </div>
              <div className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-3">
                <p className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Spectrum Fan
                </p>
                <p className="font-mono text-title-lg text-coral tabular-nums">{dispersionSpread} px</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-md">
              <h3 className="font-headline text-title-lg">Keyboard-Friendly Sliders</h3>

              <label className="flex flex-col gap-1.5">
                <div className="flex justify-between text-label-lg">
                  <span>Incident Angle (θ₁)</span>
                  <span className="font-mono tabular-nums text-sky">{incidentAngle}°</span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={75}
                  value={incidentAngle}
                  onChange={(e) => setIncidentAngle(Number(e.target.value))}
                  className="plural-slider bg-sky-soft text-sky w-full"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <div className="flex justify-between text-label-lg">
                  <span>Prism Material (n)</span>
                  <span className="font-mono tabular-nums text-violet">{refractiveIndex.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={1.33}
                  max={1.8}
                  step={0.01}
                  value={refractiveIndex}
                  onChange={(e) => setRefractiveIndex(Number(e.target.value))}
                  className="plural-slider bg-violet-soft text-violet w-full"
                />
              </label>

              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: 'Water (1.33)', value: 1.33 },
                  { label: 'Crown Glass (1.52)', value: 1.52 },
                  { label: 'Flint Glass (1.75)', value: 1.75 },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setRefractiveIndex(preset.value)}
                    className="min-h-[34px] px-3 rounded-full bg-sky-soft text-on-sky-soft text-label-md border border-sky/50 cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={onCompleteLab}
              className={`min-h-[44px] px-4 rounded-full font-label text-label-lg cursor-pointer ${
                isCompleted
                  ? 'bg-success-container text-on-success-container border-2 border-success'
                  : 'bg-sky text-on-sky hover:opacity-90'
              }`}
            >
              {isCompleted ? 'Physics Sim Completed' : 'Complete Physics Sim'}
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
          <div className="lg:col-span-7 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-sky/60 p-gutter-md flex flex-col justify-between gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border-2 text-label-md ${
                  isSliding
                    ? 'bg-coral-soft text-on-coral-soft border-coral'
                    : 'bg-success-container text-on-success-container border-success'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  {isSliding ? 'trending_down' : 'lock'}
                </span>
                <span>
                  {isSliding
                    ? `Sliding Downhill (Net Force ${netForce.toFixed(1)} N)`
                    : 'Balanced — Resting in Place'}
                </span>
              </span>
              <button
                type="button"
                onClick={() =>
                  onSpeak(
                    `At a ${rampAngle} degree slope with gravity ${gravity} and friction ${frictionCoeff.toFixed(
                      2
                    )}, downhill pull is ${parallelForce.toFixed(1)} newtons and friction opposes with up to ${maxFriction.toFixed(
                      1
                    )} newtons. The block is ${isSliding ? 'sliding downhill' : 'resting in balance'}.`
                  )
                }
                className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-full bg-sky-soft text-on-sky-soft border-2 border-sky text-label-md cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  volume_up
                </span>
                <span>Hear Vectors</span>
              </button>
            </div>

            <svg
              viewBox="0 0 520 250"
              className="w-full h-56 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border-2 border-light-outline-variant dark:border-dark-outline-variant"
              role="img"
              aria-label={`Ramp inclined at ${rampAngle} degrees`}
            >
              {/* Floor */}
              <line x1="36" y1="216" x2="484" y2="216" stroke="#6C7572" strokeWidth="3" />
              {/* Ramp Triangle */}
              <polygon
                points={`80,216 440,216 80,${216 - Math.round(Math.tan(radRamp) * 260)}`}
                fill="#E3F3FF"
                stroke="#0270B8"
                strokeWidth="3"
              />
              {/* Block & Force Vectors */}
              <g transform={`translate(240, ${216 - Math.round(Math.tan(radRamp) * 140) - 24}) rotate(${rampAngle})`}>
                <rect x="-24" y="-22" width="48" height="32" rx="6" fill="#0270B8" stroke="#002B4A" strokeWidth="2.5" />
                <text x="-13" y="-2" fontSize="11" fill="#FFFFFF" fontWeight="700">
                  5 kg
                </text>
                {/* Friction vector uphill */}
                <line x1="-26" y1="-6" x2={-26 - Math.min(72, maxFriction * 1.4)} y2="-6" stroke="#3F7D00" strokeWidth="4" />
                {/* Parallel gravity pull downhill */}
                <line x1="26" y1="-6" x2={26 + Math.min(82, parallelForce * 1.4)} y2="-6" stroke="#D63E2C" strokeWidth="4" />
                {/* Normal force upward */}
                <line x1="0" y1="-24" x2="0" y2={-24 - Math.min(54, normalForce * 0.9)} stroke="#6D35D4" strokeWidth="4" />
              </g>
              <text x="16" y="240" fontSize="12" fontWeight="700" fill="#424947">
                Red: Gravity Pull ({parallelForce.toFixed(1)} N)  •  Green: Friction ({maxFriction.toFixed(1)} N)  •  Purple: Normal ({normalForce.toFixed(1)} N)
              </text>
            </svg>
          </div>

          <div className="lg:col-span-5 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-md">
              <label className="flex flex-col gap-1.5">
                <div className="flex justify-between text-label-lg">
                  <span>Ramp Slope Angle</span>
                  <span className="font-mono tabular-nums text-sky">{rampAngle}°</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={42}
                  value={rampAngle}
                  onChange={(e) => setRampAngle(Number(e.target.value))}
                  className="plural-slider bg-sky-soft text-sky w-full"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <div className="flex justify-between text-label-lg">
                  <span>Surface Friction (μ)</span>
                  <span className="font-mono tabular-nums text-lime">{frictionCoeff.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={0.05}
                  max={0.85}
                  step={0.05}
                  value={frictionCoeff}
                  onChange={(e) => setFrictionCoeff(Number(e.target.value))}
                  className="plural-slider bg-lime-soft text-lime w-full"
                />
              </label>

              <div className="flex flex-col gap-1.5">
                <span className="text-label-lg">Gravity Preset</span>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { name: 'Moon', g: 1.6 },
                    { name: 'Mars', g: 3.7 },
                    { name: 'Earth', g: 9.8 },
                  ].map((planet) => (
                    <button
                      key={planet.name}
                      type="button"
                      onClick={() => setGravity(planet.g)}
                      className={`min-h-[36px] rounded-lg border-2 text-label-md cursor-pointer ${
                        gravity === planet.g
                          ? 'bg-sky text-on-sky border-sky'
                          : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant'
                      }`}
                    >
                      {planet.name} ({planet.g})
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onCompleteLab}
              className={`min-h-[44px] px-4 rounded-full font-label text-label-lg cursor-pointer ${
                isCompleted
                  ? 'bg-success-container text-on-success-container border-2 border-success'
                  : 'bg-sky text-on-sky hover:opacity-90'
              }`}
            >
              {isCompleted ? 'Physics Sim Completed' : 'Complete Physics Sim'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

export function MathSpaceLab({ onSpeak, onCompleteLab, isCompleted }: LabProps) {
  const [tab, setTab] = useState<'ratios' | 'geometry'>('ratios');
  const [violetBlocks, setVioletBlocks] = useState(2);
  const [sunshineBlocks, setSunshineBlocks] = useState(3);
  const [scale, setScale] = useState(2);
  const [revealedSteps, setRevealedSteps] = useState(1);

  const [sides, setSides] = useState(6);

  const scaledA = violetBlocks * scale;
  const scaledB = sunshineBlocks * scale;
  const divisor = gcd(violetBlocks, sunshineBlocks);
  const simpA = violetBlocks / divisor;
  const simpB = sunshineBlocks / divisor;
  const totalScaled = scaledA + scaledB;
  const violetPct = Math.round((scaledA / totalScaled) * 100);

  const workedSteps = [
    `Start with the base ratio: ${violetBlocks} violet blocks to ${sunshineBlocks} gold blocks (${violetBlocks} : ${sunshineBlocks}).`,
    `Simplify by dividing both sides by ${divisor}: simplified ratio is ${simpA} : ${simpB}.`,
    `Scale both groups equally by ${scale}×: ${violetBlocks} × ${scale} = ${scaledA} violet, and ${sunshineBlocks} × ${scale} = ${scaledB} gold.`,
    `Total blocks = ${totalScaled}. Violet makes up ${scaledA}/${totalScaled} (${violetPct}%) of the whole set.`,
  ];

  // Regular polygon coordinates
  const cx = 240;
  const cy = 128;
  const radius = 86;
  const polygonPoints = Array.from({ length: sides })
    .map((_, i) => {
      const angle = (i * 2 * Math.PI) / sides - Math.PI / 2;
      return `${(cx + radius * Math.cos(angle)).toFixed(1)},${(cy + radius * Math.sin(angle)).toFixed(1)}`;
    })
    .join(' ');
  const sumInterior = (sides - 2) * 180;
  const eachInterior = (sumInterior / sides).toFixed(1);
  const polygonNames: Record<number, string> = {
    3: 'Triangle',
    4: 'Square',
    5: 'Pentagon',
    6: 'Hexagon',
    7: 'Heptagon',
    8: 'Octagon',
    9: 'Nonagon',
    10: 'Decagon',
    11: 'Hendecagon',
    12: 'Dodecagon',
  };

  return (
    <div className="flex flex-col gap-gutter-md">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Mathematics studio modes">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'ratios'}
          onClick={() => setTab('ratios')}
          className={`min-h-[40px] px-4 rounded-full border-2 font-label text-label-lg cursor-pointer ${
            tab === 'ratios'
              ? 'bg-violet text-on-violet border-violet'
              : 'bg-light-surface-container-lowest dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant'
          }`}
        >
          1. Colour-Coded Ratio Blocks & Worked Steps
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'geometry'}
          onClick={() => setTab('geometry')}
          className={`min-h-[40px] px-4 rounded-full border-2 font-label text-label-lg cursor-pointer ${
            tab === 'geometry'
              ? 'bg-violet text-on-violet border-violet'
              : 'bg-light-surface-container-lowest dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant'
          }`}
        >
          2. Polygon Angle Explorer
        </button>
      </div>

      {tab === 'ratios' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
          <div className="lg:col-span-7 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-violet/60 p-gutter-lg flex flex-col justify-between gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-title-md text-violet tabular-nums">
                Ratio {scaledA} : {scaledB}  (Simplified {simpA} : {simpB})
              </span>
              <button
                type="button"
                onClick={() => onSpeak(workedSteps[revealedSteps - 1])}
                className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-full bg-violet-soft text-on-violet-soft border-2 border-violet text-label-md cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  volume_up
                </span>
                <span>Read Current Step</span>
              </button>
            </div>

            {/* Visual Colour-Coded Blocks */}
            <div className="flex flex-col gap-3 p-gutter-md rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border-2 border-light-outline-variant dark:border-dark-outline-variant">
              <div>
                <p className="text-label-md mb-1.5">Violet Group ({scaledA} blocks)</p>
                <div className="flex flex-wrap gap-2">
                  {Array.from({ length: scaledA }).map((_, i) => (
                    <span
                      key={i}
                      className="w-9 h-9 rounded-lg bg-violet text-on-violet border-2 border-on-violet-soft/30 font-mono text-label-md flex items-center justify-center tabular-nums"
                    >
                      {i + 1}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-label-md mb-1.5">Gold Group ({scaledB} blocks)</p>
                <div className="flex flex-wrap gap-2">
                  {Array.from({ length: scaledB }).map((_, i) => (
                    <span
                      key={i}
                      className="w-9 h-9 rounded-lg bg-sunshine text-on-sunshine border-2 border-on-sunshine/30 font-mono text-label-md flex items-center justify-center tabular-nums"
                    >
                      {i + 1}
                    </span>
                  ))}
                </div>
              </div>
              {/* Proportional Bar */}
              <div className="w-full h-5 rounded-full overflow-hidden flex border-2 border-light-outline-variant dark:border-dark-outline-variant mt-1">
                <div style={{ width: `${violetPct}%` }} className="bg-violet h-full" />
                <div style={{ width: `${100 - violetPct}%` }} className="bg-sunshine h-full" />
              </div>
            </div>

            {/* Worked Steps (One line at a time) */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <h4 className="font-headline text-title-md">Worked Steps ({revealedSteps} / {workedSteps.length})</h4>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    disabled={revealedSteps <= 1}
                    onClick={() => setRevealedSteps((s) => Math.max(1, s - 1))}
                    className="min-h-[34px] px-3 rounded-lg bg-light-surface-container dark:bg-dark-surface-container-high text-label-md disabled:opacity-40 cursor-pointer"
                  >
                    Prev Line
                  </button>
                  <button
                    type="button"
                    disabled={revealedSteps >= workedSteps.length}
                    onClick={() => setRevealedSteps((s) => Math.min(workedSteps.length, s + 1))}
                    className="min-h-[34px] px-3 rounded-lg bg-violet text-on-violet text-label-md disabled:opacity-40 cursor-pointer"
                  >
                    Next Line
                  </button>
                </div>
              </div>
              <ol className="flex flex-col gap-2">
                {workedSteps.slice(0, revealedSteps).map((step, idx) => (
                  <li
                    key={idx}
                    className="p-3 rounded-lg bg-violet-soft/60 dark:bg-violet/15 border border-violet/40 text-body-md"
                  >
                    <span className="font-mono font-semibold text-violet mr-2">0{idx + 1}.</span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-md">
              <h3 className="font-headline text-title-lg">Manipulate Blocks</h3>

              <div className="flex items-center justify-between p-3 rounded-xl bg-violet-soft/50 dark:bg-violet/15 border border-violet/40">
                <div>
                  <p className="text-label-lg">Base Violet Blocks</p>
                  <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    1 to 5 blocks
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setVioletBlocks((v) => Math.max(1, v - 1))}
                    aria-label="Decrease violet blocks"
                    className="w-10 h-10 rounded-full bg-violet text-on-violet font-bold cursor-pointer"
                  >
                    −
                  </button>
                  <span className="font-mono text-title-lg w-6 text-center tabular-nums">
                    {violetBlocks}
                  </span>
                  <button
                    type="button"
                    onClick={() => setVioletBlocks((v) => Math.min(5, v + 1))}
                    aria-label="Increase violet blocks"
                    className="w-10 h-10 rounded-full bg-violet text-on-violet font-bold cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-sunshine-soft/60 dark:bg-sunshine/15 border border-sunshine">
                <div>
                  <p className="text-label-lg">Base Gold Blocks</p>
                  <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    1 to 5 blocks
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSunshineBlocks((v) => Math.max(1, v - 1))}
                    aria-label="Decrease gold blocks"
                    className="w-10 h-10 rounded-full bg-sunshine text-on-sunshine font-bold cursor-pointer"
                  >
                    −
                  </button>
                  <span className="font-mono text-title-lg w-6 text-center tabular-nums">
                    {sunshineBlocks}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSunshineBlocks((v) => Math.min(5, v + 1))}
                    aria-label="Increase gold blocks"
                    className="w-10 h-10 rounded-full bg-sunshine text-on-sunshine font-bold cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              <label className="flex flex-col gap-1.5">
                <div className="flex justify-between text-label-lg">
                  <span>Scale Multiplier</span>
                  <span className="font-mono tabular-nums text-violet">{scale}×</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={4}
                  value={scale}
                  onChange={(e) => setScale(Number(e.target.value))}
                  className="plural-slider bg-violet-soft text-violet w-full"
                />
              </label>
            </div>

            <button
              type="button"
              onClick={onCompleteLab}
              className={`min-h-[44px] px-4 rounded-full font-label text-label-lg cursor-pointer ${
                isCompleted
                  ? 'bg-success-container text-on-success-container border-2 border-success'
                  : 'bg-violet text-on-violet hover:opacity-90'
              }`}
            >
              {isCompleted ? 'Math Builder Completed' : 'Complete Math Builder'}
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
          <div className="lg:col-span-7 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-violet/60 p-gutter-md flex flex-col justify-between gap-gutter-md">
            <div className="flex items-center justify-between">
              <span className="font-headline text-title-lg text-violet">
                Regular {polygonNames[sides]} ({sides} Sides)
              </span>
              <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                ({sides} − 2) × 180° = {sumInterior}°
              </span>
            </div>

            <svg
              viewBox="0 0 480 256"
              className="w-full h-56 rounded-lg bg-violet-soft/35 dark:bg-violet/10 border-2 border-light-outline-variant dark:border-dark-outline-variant"
              role="img"
              aria-label={`Regular ${polygonNames[sides]} with ${sides} sides`}
            >
              <polygon
                points={polygonPoints}
                fill="#F1EBFF"
                stroke="#6D35D4"
                strokeWidth="4"
                strokeLinejoin="round"
              />
              <circle cx={cx} cy={cy} r="4" fill="#6D35D4" />
              <text x="16" y="242" fontSize="12" fontWeight="700" fill="#2D0E66">
                Each Interior Angle: {eachInterior}°  •  Lines of Symmetry: {sides}
              </text>
            </svg>
          </div>

          <div className="lg:col-span-5 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-md">
              <label className="flex flex-col gap-1.5">
                <div className="flex justify-between text-label-lg">
                  <span>Number of Sides (n)</span>
                  <span className="font-mono tabular-nums text-violet">{sides}</span>
                </div>
                <input
                  type="range"
                  min={3}
                  max={12}
                  value={sides}
                  onChange={(e) => setSides(Number(e.target.value))}
                  className="plural-slider bg-violet-soft text-violet w-full"
                />
              </label>

              <div className="grid grid-cols-2 gap-2">
                <div className="p-3 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
                  <p className="text-label-md">Total Angles</p>
                  <p className="font-mono text-title-lg text-violet tabular-nums">{sumInterior}°</p>
                </div>
                <div className="p-3 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
                  <p className="text-label-md">Each Corner</p>
                  <p className="font-mono text-title-lg text-violet tabular-nums">{eachInterior}°</p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onCompleteLab}
              className={`min-h-[44px] px-4 rounded-full font-label text-label-lg cursor-pointer ${
                isCompleted
                  ? 'bg-success-container text-on-success-container border-2 border-success'
                  : 'bg-violet text-on-violet hover:opacity-90'
              }`}
            >
              {isCompleted ? 'Math Builder Completed' : 'Complete Math Builder'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

interface Reagent {
  id: string;
  name: string;
  formula: string;
  ph: number;
  kind: 'acid' | 'neutral' | 'base';
  colorHex: string;
}

const REAGENTS: Reagent[] = [
  { id: 'lemon', name: 'Lemon Juice', formula: 'C₆H₈O₇', ph: 2.2, kind: 'acid', colorHex: '#E85D04' },
  { id: 'vinegar', name: 'Vinegar', formula: 'CH₃COOH', ph: 2.8, kind: 'acid', colorHex: '#D63E2C' },
  { id: 'water', name: 'Pure Water', formula: 'H₂O', ph: 7.0, kind: 'neutral', colorHex: '#16B8A8' },
  { id: 'baking-soda', name: 'Baking Soda', formula: 'NaHCO₃', ph: 8.6, kind: 'base', colorHex: '#0270B8' },
  { id: 'soap', name: 'Mild Soap', formula: 'RCOO⁻Na⁺', ph: 10.4, kind: 'base', colorHex: '#6D35D4' },
];

export function ChemistrySpaceLab({ onSpeak, onCompleteLab, isCompleted }: LabProps) {
  const [beakerItems, setBeakerItems] = useState<Reagent[]>([REAGENTS[2]]);
  const [transcript, setTranscript] = useState<string[]>([
    'Beaker initialized with Pure Water (H₂O, pH 7.0 — Neutral).',
  ]);

  const currentPh =
    beakerItems.length === 0
      ? 7.0
      : beakerItems.reduce((sum, r) => sum + r.ph, 0) / beakerItems.length;

  const hasAcid = beakerItems.some((r) => r.kind === 'acid');
  const hasBakingSoda = beakerItems.some((r) => r.id === 'baking-soda');
  const isFizzing = hasAcid && hasBakingSoda;

  const phDescriptor =
    currentPh < 4
      ? { label: 'Strong Acid', color: '#D63E2C', badge: 'bg-coral-soft text-on-coral-soft border-coral' }
      : currentPh < 6.5
      ? { label: 'Mild Acid', color: '#E85D04', badge: 'bg-warning-container text-on-warning-container border-warning' }
      : currentPh <= 7.5
      ? { label: 'Neutral Solution', color: '#007A70', badge: 'bg-turquoise-soft text-on-turquoise-soft border-primary' }
      : currentPh < 9.5
      ? { label: 'Mild Base', color: '#0270B8', badge: 'bg-sky-soft text-on-sky-soft border-sky' }
      : { label: 'Strong Base', color: '#6D35D4', badge: 'bg-violet-soft text-on-violet-soft border-violet' };

  const handleAddReagent = (reagent: Reagent) => {
    if (beakerItems.length >= 6) return;
    const nextItems = [...beakerItems, reagent];
    setBeakerItems(nextItems);
    const nextPh = nextItems.reduce((sum, r) => sum + r.ph, 0) / nextItems.length;
    const fizzNow =
      nextItems.some((r) => r.kind === 'acid') &&
      nextItems.some((r) => r.id === 'baking-soda');

    const line = fizzNow
      ? `Added ${reagent.name} (${reagent.formula}). Fizzing CO₂ gas bubbles detected! Mixture pH is now ${nextPh.toFixed(1)}.`
      : `Added ${reagent.name} (${reagent.formula}). Mixture pH shifted to ${nextPh.toFixed(1)}.`;

    setTranscript((prev) => [line, ...prev].slice(0, 5));
  };

  const handleClear = () => {
    setBeakerItems([REAGENTS[2]]);
    setTranscript(['Beaker rinsed and refilled with Pure Water (H₂O, pH 7.0 — Neutral).']);
  };

  const fillHeight = Math.min(130, 32 + beakerItems.length * 18);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
      {/* Visual Beaker & Accessible pH Scale */}
      <div className="lg:col-span-7 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-pink/60 p-gutter-md flex flex-col justify-between gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border-2 text-label-md ${phDescriptor.badge}`}>
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              science
            </span>
            <span className="font-mono tabular-nums">pH {currentPh.toFixed(1)}</span>
            <span>• {phDescriptor.label}</span>
          </span>
          <button
            type="button"
            onClick={() =>
              onSpeak(
                `Current beaker solution has pH ${currentPh.toFixed(1)}, classified as ${phDescriptor.label}. ${
                  isFizzing
                    ? 'An acid-bicarbonate reaction is actively releasing carbon dioxide gas bubbles.'
                    : 'The solution is calm with no gas bubbles.'
                }`
              )
            }
            className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-full bg-pink-soft text-on-pink-soft border-2 border-pink text-label-md cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              volume_up
            </span>
            <span>Hear Reaction</span>
          </button>
        </div>

        <svg
          viewBox="0 0 520 230"
          className="w-full h-56 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border-2 border-light-outline-variant dark:border-dark-outline-variant"
          role="img"
          aria-label={`Visual beaker containing ${phDescriptor.label} at pH ${currentPh.toFixed(1)}`}
        >
          {/* Beaker liquid */}
          <rect
            x="176"
            y={204 - fillHeight}
            width="168"
            height={fillHeight}
            rx="10"
            fill={phDescriptor.color}
            opacity="0.72"
          />

          {/* Fizzing CO2 bubbles */}
          {isFizzing &&
            [198, 224, 248, 274, 298, 320].map((bx, idx) => (
              <g key={bx}>
                <circle
                  cx={bx}
                  cy={190 - ((idx * 23) % Math.max(40, fillHeight))}
                  r={idx % 2 === 0 ? 7 : 5}
                  fill="#FFFFFF"
                  fillOpacity="0.85"
                  stroke="#540829"
                  strokeWidth="1.5"
                />
                {idx === 2 && (
                  <text x="234" y="54" fontSize="12" fontWeight="700" fill="#C4256A">
                    CO₂↑ Fizzing!
                  </text>
                )}
              </g>
            ))}

          {/* Glass Beaker Outline */}
          <path
            d="M 164 46 L 172 46 L 172 198 Q 172 208 184 208 L 336 208 Q 348 208 348 198 L 348 46 L 356 46"
            fill="none"
            stroke="#424947"
            strokeWidth="4"
            strokeLinecap="round"
          />
          {/* Measurement ticks */}
          {[80, 115, 150, 185].map((y, idx) => (
            <line key={y} x1="176" y1={y} x2={idx % 2 === 0 ? 196 : 188} y2={y} stroke="#424947" strokeWidth="2" />
          ))}

          {/* Accessible Reaction Formula Callout */}
          <text x="16" y="30" fontSize="12" fontWeight="700" fill="#540829">
            {isFizzing
              ? 'Reaction: CH₃COOH + NaHCO₃ → CH₃COONa + H₂O + CO₂↑'
              : `Beaker Volume: ${beakerItems.length * 50} mL`}
          </text>
        </svg>

        {/* Accessible pH Scale with Both Color + Numeric Labels */}
        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between text-label-md font-mono tabular-nums">
            <span>0 Acidic</span>
            <span>7 Neutral</span>
            <span>14 Basic</span>
          </div>
          <div className="relative h-4 rounded-full overflow-hidden flex border border-light-outline-variant dark:border-dark-outline-variant">
            <div className="flex-1 bg-[#D63E2C]" />
            <div className="flex-1 bg-[#E85D04]" />
            <div className="flex-1 bg-[#F5B800]" />
            <div className="flex-1 bg-[#16B8A8]" />
            <div className="flex-1 bg-[#0270B8]" />
            <div className="flex-1 bg-[#6D35D4]" />
          </div>
          <div className="relative h-4">
            <span
              style={{ left: `${Math.min(96, Math.max(4, (currentPh / 14) * 100))}%` }}
              className="absolute -translate-x-1/2 -top-1 font-mono text-label-md font-bold text-pink tabular-nums"
            >
              ▲ {currentPh.toFixed(1)}
            </span>
          </div>
        </div>
      </div>

      {/* Reagent Picker & Live Reaction Transcript */}
      <div className="lg:col-span-5 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-sm">
          <h3 className="font-headline text-title-lg">Add Safe Reagents ({beakerItems.length}/6)</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {REAGENTS.map((reagent) => (
              <button
                key={reagent.id}
                type="button"
                disabled={beakerItems.length >= 6}
                onClick={() => handleAddReagent(reagent)}
                className="flex flex-col items-start p-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border-2 border-light-outline-variant dark:border-dark-outline-variant hover:border-pink transition-colors disabled:opacity-40 cursor-pointer text-left"
              >
                <span className="font-label text-label-lg">{reagent.name}</span>
                <span className="font-mono text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {reagent.formula} • pH {reagent.ph.toFixed(1)}
                </span>
              </button>
            ))}
          </div>

          <div className="mt-1 rounded-xl bg-pink-soft/50 dark:bg-pink/15 border border-pink/40 p-3">
            <p className="text-label-md font-bold text-on-pink-soft dark:text-pink-soft mb-1">
              Reaction Transcript
            </p>
            <ul className="flex flex-col gap-1 text-body-sm text-on-pink-soft dark:text-pink-soft">
              {transcript.map((entry, idx) => (
                <li key={idx}>• {entry}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleClear}
            className="min-h-[42px] px-4 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high text-label-lg cursor-pointer"
          >
            Rinse Beaker
          </button>
          <button
            type="button"
            onClick={onCompleteLab}
            className={`flex-1 min-h-[42px] px-4 rounded-full font-label text-label-lg cursor-pointer ${
              isCompleted
                ? 'bg-success-container text-on-success-container border-2 border-success'
                : 'bg-pink text-on-pink hover:opacity-90'
            }`}
          >
            {isCompleted ? 'Chemistry Mixer Completed' : 'Complete Mixer Lab'}
          </button>
        </div>
      </div>
    </div>
  );
}
