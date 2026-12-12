import { useState } from 'react';

interface LabProps {
  onSpeak: (text: string) => void;
  onCompleteLab: () => void;
  isCompleted: boolean;
}

export function ScienceInquiryLab({ onSpeak, onCompleteLab, isCompleted }: LabProps) {
  const [sunlight, setSunlight] = useState(70);
  const [rainfall, setRainfall] = useState(60);
  const [temperature, setTemperature] = useState(22);

  const evaporationRate = Math.min(100, Math.round(temperature * 1.9 + sunlight * 0.35));
  const moistureBalance = Math.max(0, Math.min(100, Math.round(rainfall * 1.15 - evaporationRate * 0.45 + 30)));
  const plantHealth = Math.max(
    10,
    Math.min(
      100,
      Math.round(
        100 -
          Math.abs(sunlight - 72) * 0.55 -
          Math.abs(moistureBalance - 65) * 0.7 -
          Math.abs(temperature - 22) * 1.4
      )
    )
  );

  const biomeStatus =
    plantHealth >= 75
      ? { label: 'Balanced Valley Biome', icon: 'check_circle', tone: 'bg-success-container text-on-success-container border-success' }
      : moistureBalance < 35
      ? { label: 'Dry Stress — Low Moisture', icon: 'warning', tone: 'bg-warning-container text-on-warning-container border-warning' }
      : temperature > 34
      ? { label: 'Heat Stress — High Evaporation', icon: 'local_fire_department', tone: 'bg-error-container text-on-error-container border-error' }
      : { label: 'Adapting Ecosystem', icon: 'tune', tone: 'bg-turquoise-soft text-on-turquoise-soft border-primary' };

  const cloudOpacity = Math.min(0.95, 0.2 + (rainfall + evaporationRate) / 190);
  const treeScale = 0.55 + (plantHealth / 100) * 0.55;
  const riverHeight = 14 + (moistureBalance / 100) * 18;

  const narration = `Ecosystem readout: Sunlight is ${sunlight} percent, rainfall is ${rainfall} millimeters, and temperature is ${temperature} degrees Celsius. Status is ${biomeStatus.label}, with plant energy at ${plantHealth} percent and evaporation at ${evaporationRate} percent.`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
      {/* Interactive Stage */}
      <div className="lg:col-span-7 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-coral/60 p-gutter-md flex flex-col justify-between gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border-2 text-label-md ${biomeStatus.tone}`}>
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              {biomeStatus.icon}
            </span>
            <span>{biomeStatus.label}</span>
          </span>
          <button
            type="button"
            onClick={() => onSpeak(narration)}
            className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-full bg-coral-soft text-on-coral-soft border-2 border-coral text-label-md hover:opacity-90 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sunshine cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              volume_up
            </span>
            <span>Hear Readout</span>
          </button>
        </div>

        <svg
          viewBox="0 0 560 280"
          className="w-full h-64 rounded-lg border-2 border-light-outline-variant dark:border-dark-outline-variant bg-[#E3F3FF] dark:bg-[#162733]"
          role="img"
          aria-label={`Valley biome diagram showing ${biomeStatus.label}`}
        >
          {/* Sky warmth tint */}
          <rect
            x="0"
            y="0"
            width="560"
            height="190"
            fill={temperature > 30 ? '#FFE8D6' : '#DDF3FF'}
            opacity={temperature > 30 ? 0.55 : 0.75}
          />

          {/* Sun */}
          <circle
            cx="90"
            cy="64"
            r={20 + sunlight * 0.16}
            fill="#F5B800"
            opacity={0.45 + sunlight / 180}
          />
          <circle cx="90" cy="64" r="18" fill="#F5B800" stroke="#9A5B00" strokeWidth="2.5" />

          {/* Clouds */}
          <g opacity={cloudOpacity}>
            <ellipse cx="330" cy="58" rx="46" ry="20" fill="#FFFFFF" stroke="#6C7572" strokeWidth="2" />
            <ellipse cx="366" cy="52" rx="34" ry="18" fill="#FFFFFF" stroke="#6C7572" strokeWidth="2" />
            <ellipse cx="448" cy="70" rx="38" ry="16" fill="#FFFFFF" stroke="#6C7572" strokeWidth="2" />
          </g>

          {/* Rain streaks */}
          {rainfall > 20 &&
            [308, 332, 356, 380, 434, 458].map((x) => (
              <line
                key={x}
                x1={x}
                y1="82"
                x2={x - 8}
                y2={82 + Math.min(85, rainfall * 0.85)}
                stroke="#0270B8"
                strokeWidth="2.5"
                strokeDasharray="6 6"
                strokeLinecap="round"
              />
            ))}

          {/* Evaporation arrows */}
          {evaporationRate > 35 &&
            [175, 215, 255].map((x) => (
              <g key={x} opacity={Math.min(1, evaporationRate / 90)}>
                <path
                  d={`M ${x} 192 Q ${x - 6} 165 ${x} 138`}
                  fill="none"
                  stroke="#D63E2C"
                  strokeWidth="2.5"
                  strokeDasharray="4 4"
                />
                <polygon points={`${x - 4},142 ${x + 4},142 ${x},132`} fill="#D63E2C" />
              </g>
            ))}

          {/* Hills */}
          <path
            d="M 0 198 Q 140 156 280 198 T 560 192 L 560 280 L 0 280 Z"
            fill={plantHealth > 55 ? '#9CD167' : '#D5C38A'}
            stroke="#3F7D00"
            strokeWidth="2"
          />

          {/* River */}
          <path
            d={`M 135 280 Q 210 ${240 - riverHeight * 0.4} 285 215 L 330 215 Q 255 ${250 - riverHeight * 0.3} 215 280 Z`}
            fill="#0270B8"
            opacity="0.85"
          />

          {/* Trees scaled by plant health */}
          {[
            { x: 95, y: 196 },
            { x: 410, y: 196 },
            { x: 472, y: 204 },
          ].map((tree, idx) => (
            <g
              key={idx}
              transform={`translate(${tree.x}, ${tree.y}) scale(${treeScale})`}
            >
              <rect x="-5" y="-22" width="10" height="24" rx="3" fill="#6D4C41" />
              <circle
                cx="0"
                cy="-34"
                r="22"
                fill={plantHealth > 60 ? '#3F7D00' : '#9A5B00'}
                stroke="#1A3600"
                strokeWidth="2"
              />
            </g>
          ))}

          {/* Diagram Labels */}
          <text x="16" y="266" fontSize="12" fontWeight="700" fill="#181C1B" fontFamily="Nunito Sans, sans-serif">
            Solar Input: {sunlight}%  •  Evaporation: {evaporationRate}%  •  Soil Moisture: {moistureBalance}%
          </text>
        </svg>

        <div className="grid grid-cols-3 gap-gutter-sm">
          <div className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-3">
            <p className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Plant Energy
            </p>
            <p className="font-mono text-title-lg text-lime tabular-nums">{plantHealth}%</p>
          </div>
          <div className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-3">
            <p className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Evaporation
            </p>
            <p className="font-mono text-title-lg text-coral tabular-nums">{evaporationRate}%</p>
          </div>
          <div className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-3">
            <p className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Soil Moisture
            </p>
            <p className="font-mono text-title-lg text-sky tabular-nums">{moistureBalance}%</p>
          </div>
        </div>
      </div>

      {/* Control Deck */}
      <div className="lg:col-span-5 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-md">
          <div>
            <h3 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
              Tune Ecosystem Variables
            </h3>
            <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Goal: Reach a Balanced Valley Biome with Plant Energy at 80% or higher.
            </p>
          </div>

          <label className="flex flex-col gap-1.5">
            <div className="flex justify-between text-label-lg">
              <span>Sunlight Intensity</span>
              <span className="font-mono tabular-nums text-coral">{sunlight}%</span>
            </div>
            <input
              type="range"
              min={10}
              max={100}
              value={sunlight}
              onChange={(e) => setSunlight(Number(e.target.value))}
              className="plural-slider bg-coral-soft text-coral w-full"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <div className="flex justify-between text-label-lg">
              <span>Monthly Rainfall</span>
              <span className="font-mono tabular-nums text-sky">{rainfall} mm</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={rainfall}
              onChange={(e) => setRainfall(Number(e.target.value))}
              className="plural-slider bg-sky-soft text-sky w-full"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <div className="flex justify-between text-label-lg">
              <span>Air Temperature</span>
              <span className="font-mono tabular-nums text-warning">{temperature}°C</span>
            </div>
            <input
              type="range"
              min={4}
              max={42}
              value={temperature}
              onChange={(e) => setTemperature(Number(e.target.value))}
              className="plural-slider bg-sunshine-soft text-warning w-full"
            />
          </label>
        </div>

        <div className="flex flex-wrap gap-2 pt-2 border-t-2 border-light-outline-variant dark:border-dark-outline-variant">
          <button
            type="button"
            onClick={() => {
              setSunlight(70);
              setRainfall(60);
              setTemperature(22);
            }}
            className="min-h-[40px] px-4 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high text-label-lg hover:opacity-90 cursor-pointer"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={onCompleteLab}
            className={`flex-1 min-h-[40px] px-4 rounded-full font-label text-label-lg transition-colors cursor-pointer ${
              isCompleted
                ? 'bg-success-container text-on-success-container border-2 border-success'
                : 'bg-coral text-on-coral hover:opacity-90'
            }`}
          >
            {isCompleted ? 'Inquiry Lab Completed' : 'Record Discovery'}
          </button>
        </div>
      </div>
    </div>
  );
}

const CELL_ORGANELLES = [
  {
    id: 'wall',
    name: 'Cell Wall',
    role: 'Rigid protective outer frame',
    analogy: 'Like sturdy garden bricks holding the leaf upright.',
    audio: 'The cell wall is a tough cellulose shell that gives plant cells their crisp rectangular strength.',
  },
  {
    id: 'chloroplast',
    name: 'Chloroplasts',
    role: 'Sunlight-to-sugar converters',
    analogy: 'Tiny solar kitchens that turn light, water, and carbon dioxide into glucose.',
    audio: 'Chloroplasts contain green chlorophyll pigments that capture sunlight to power photosynthesis.',
  },
  {
    id: 'vacuole',
    name: 'Central Vacuole',
    role: 'Water & pressure reservoir',
    analogy: 'A flexible water balloon that keeps stems crisp when full.',
    audio: 'The large central vacuole stores water and dissolved nutrients. When it fills, internal pressure helps plants stand tall.',
  },
  {
    id: 'nucleus',
    name: 'Nucleus',
    role: 'Genetic instruction library',
    analogy: 'The recipe archive telling the cell how to build proteins and grow.',
    audio: 'The nucleus protects the plant cell DNA and coordinates growth, repair, and division.',
  },
  {
    id: 'mitochondria',
    name: 'Mitochondria',
    role: 'Cellular energy transformers',
    analogy: 'Steady engines converting stored glucose into usable cell energy day and night.',
    audio: 'Mitochondria release usable energy from sugar molecules so the plant can grow even after sunset.',
  },
] as const;

export function BiologySpaceLab({ onSpeak, onCompleteLab, isCompleted }: LabProps) {
  const [tab, setTab] = useState<'plant' | 'cell'>('plant');
  const [light, setLight] = useState(75);
  const [water, setWater] = useState(70);
  const [co2, setCo2] = useState(65);
  const [selectedOrganelle, setSelectedOrganelle] = useState<string>('chloroplast');

  const limitingFactor = Math.min(light, water, co2);
  const photosynthesisRate = Math.round(limitingFactor * 0.92 + (light + water + co2) * 0.03);
  const glucoseUnits = Math.round((photosynthesisRate / 100) * 18);
  const oxygenBubbles = Math.max(1, Math.round(photosynthesisRate / 14));
  const stemHeight = 55 + Math.round((photosynthesisRate / 100) * 110);

  const activeOrganelle =
    CELL_ORGANELLES.find((item) => item.id === selectedOrganelle) ?? CELL_ORGANELLES[1];

  return (
    <div className="flex flex-col gap-gutter-md">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Biology lab modes">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'plant'}
          onClick={() => setTab('plant')}
          className={`min-h-[40px] px-4 rounded-full border-2 font-label text-label-lg cursor-pointer transition-colors ${
            tab === 'plant'
              ? 'bg-lime text-on-lime border-lime'
              : 'bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border-light-outline-variant dark:border-dark-outline-variant'
          }`}
        >
          1. Virtual Plant Growth
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'cell'}
          onClick={() => setTab('cell')}
          className={`min-h-[40px] px-4 rounded-full border-2 font-label text-label-lg cursor-pointer transition-colors ${
            tab === 'cell'
              ? 'bg-lime text-on-lime border-lime'
              : 'bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border-light-outline-variant dark:border-dark-outline-variant'
          }`}
        >
          2. Plant Cell Layer Inspector
        </button>
      </div>

      {tab === 'plant' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
          <div className="lg:col-span-7 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-lime/60 p-gutter-md flex flex-col justify-between gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-mono-sm px-3 py-1 rounded-full bg-lime-soft text-on-lime-soft border border-lime">
                6CO₂ + 6H₂O + Light → C₆H₁₂O₆ + 6O₂
              </span>
              <button
                type="button"
                onClick={() =>
                  onSpeak(
                    `Virtual plant readout: Photosynthesis rate is ${photosynthesisRate} percent, producing ${glucoseUnits} glucose units and ${oxygenBubbles} oxygen bubbles per cycle.`
                  )
                }
                className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-full bg-lime-soft text-on-lime-soft border-2 border-lime text-label-md cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  volume_up
                </span>
                <span>Narrate</span>
              </button>
            </div>

            <svg
              viewBox="0 0 520 260"
              className="w-full h-60 rounded-lg border-2 border-light-outline-variant dark:border-dark-outline-variant bg-[#F4FBF0] dark:bg-[#162218]"
              role="img"
              aria-label={`Virtual plant growing at ${photosynthesisRate}% photosynthesis rate`}
            >
              {/* Sun rays */}
              <circle cx="72" cy="54" r="24" fill="#F5B800" opacity={0.3 + light / 140} />
              <line x1="100" y1="68" x2="225" y2="115" stroke="#F5B800" strokeWidth="3" strokeDasharray="6 6" opacity={light / 100} />

              {/* Terracotta Pot */}
              <polygon points="212,210 308,210 296,252 224,252" fill="#D63E2C" stroke="#5E140B" strokeWidth="2.5" />
              <rect x="204" y="198" width="112" height="16" rx="4" fill="#E35948" stroke="#5E140B" strokeWidth="2.5" />

              {/* Water droplets in soil */}
              {water > 25 && (
                <g fill="#0270B8" opacity={water / 100}>
                  <circle cx="235" cy="228" r="4" />
                  <circle cx="260" cy="236" r="4" />
                  <circle cx="282" cy="226" r="4" />
                </g>
              )}

              {/* Plant Stem */}
              <line
                x1="260"
                y1="198"
                x2="260"
                y2={198 - stemHeight}
                stroke="#3F7D00"
                strokeWidth="7"
                strokeLinecap="round"
              />

              {/* Leaves */}
              <ellipse
                cx="232"
                cy={198 - stemHeight * 0.55}
                rx={22 + photosynthesisRate * 0.14}
                ry="12"
                transform={`rotate(-22 232 ${198 - stemHeight * 0.55})`}
                fill="#55A600"
                stroke="#1A3600"
                strokeWidth="2"
              />
              <ellipse
                cx="288"
                cy={198 - stemHeight * 0.7}
                rx={22 + photosynthesisRate * 0.14}
                ry="12"
                transform={`rotate(22 288 ${198 - stemHeight * 0.7})`}
                fill="#55A600"
                stroke="#1A3600"
                strokeWidth="2"
              />

              {/* Blossom when thriving */}
              {photosynthesisRate >= 70 && (
                <g transform={`translate(260, ${198 - stemHeight})`}>
                  <circle cx="-10" cy="-4" r="9" fill="#F5B800" stroke="#3D2C00" strokeWidth="1.5" />
                  <circle cx="10" cy="-4" r="9" fill="#F5B800" stroke="#3D2C00" strokeWidth="1.5" />
                  <circle cx="0" cy="-14" r="9" fill="#F5B800" stroke="#3D2C00" strokeWidth="1.5" />
                  <circle cx="0" cy="-5" r="7" fill="#D63E2C" />
                </g>
              )}

              {/* O2 Bubbles */}
              {Array.from({ length: oxygenBubbles }).map((_, i) => (
                <g key={i} transform={`translate(${338 + (i % 3) * 38}, ${170 - i * 18})`}>
                  <circle cx="0" cy="0" r="10" fill="#DDF7F4" stroke="#007A70" strokeWidth="2" />
                  <text x="-7" y="4" fontSize="9" fontWeight="700" fill="#00332E">
                    O₂
                  </text>
                </g>
              ))}
            </svg>

            <div className="grid grid-cols-3 gap-gutter-sm">
              <div className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-3">
                <p className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Growth Rate
                </p>
                <p className="font-mono text-title-lg text-lime tabular-nums">{photosynthesisRate}%</p>
              </div>
              <div className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-3">
                <p className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Glucose Output
                </p>
                <p className="font-mono text-title-lg text-warning tabular-nums">{glucoseUnits} units</p>
              </div>
              <div className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-3">
                <p className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Oxygen Released
                </p>
                <p className="font-mono text-title-lg text-primary tabular-nums">{oxygenBubbles} O₂</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-md">
              <h3 className="font-headline text-title-lg">Photosynthesis Inputs</h3>

              <label className="flex flex-col gap-1.5">
                <div className="flex justify-between text-label-lg">
                  <span>Sunlight Energy</span>
                  <span className="font-mono tabular-nums text-warning">{light}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={light}
                  onChange={(e) => setLight(Number(e.target.value))}
                  className="plural-slider bg-sunshine-soft text-warning w-full"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <div className="flex justify-between text-label-lg">
                  <span>Soil Water (H₂O)</span>
                  <span className="font-mono tabular-nums text-sky">{water}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={water}
                  onChange={(e) => setWater(Number(e.target.value))}
                  className="plural-slider bg-sky-soft text-sky w-full"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <div className="flex justify-between text-label-lg">
                  <span>Carbon Dioxide (CO₂)</span>
                  <span className="font-mono tabular-nums text-lime">{co2}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={co2}
                  onChange={(e) => setCo2(Number(e.target.value))}
                  className="plural-slider bg-lime-soft text-lime w-full"
                />
              </label>

              <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant bg-lime-soft/60 dark:bg-lime/15 p-3 rounded-lg border border-lime/40">
                <strong>Limiting Factor Insight:</strong> Even with high light, the lowest input
                ({limitingFactor}%) sets the pace of sugar creation.
              </p>
            </div>

            <button
              type="button"
              onClick={onCompleteLab}
              className={`min-h-[44px] px-4 rounded-full font-label text-label-lg cursor-pointer ${
                isCompleted
                  ? 'bg-success-container text-on-success-container border-2 border-success'
                  : 'bg-lime text-on-lime hover:opacity-90'
              }`}
            >
              {isCompleted ? 'Biology Lab Completed' : 'Complete Biology Lab'}
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
          <div className="lg:col-span-7 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-lime/60 p-gutter-md flex flex-col gap-gutter-sm">
            <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Select any layer inside the plant cell to inspect and hear its role:
            </p>
            <svg
              viewBox="0 0 520 280"
              className="w-full h-64 rounded-lg bg-[#F5FBEF] dark:bg-[#172318] border-2 border-light-outline-variant dark:border-dark-outline-variant"
              role="img"
              aria-label="Interactive plant cell cross-section diagram"
            >
              {/* Cell Wall */}
              <rect
                x="42"
                y="24"
                width="436"
                height="232"
                rx="32"
                fill={selectedOrganelle === 'wall' ? '#D4F2AA' : '#EAF8D6'}
                stroke="#3F7D00"
                strokeWidth={selectedOrganelle === 'wall' ? 8 : 5}
                className="cursor-pointer transition-all"
                onClick={() => setSelectedOrganelle('wall')}
              />
              {/* Inner membrane */}
              <rect
                x="58"
                y="40"
                width="404"
                height="200"
                rx="22"
                fill="#FFFFFF"
                stroke="#85B852"
                strokeWidth="2"
              />
              {/* Central Vacuole */}
              <path
                d="M 190 76 Q 315 64 334 134 Q 340 205 245 206 Q 176 202 190 76 Z"
                fill={selectedOrganelle === 'vacuole' ? '#9FD7FF' : '#E3F3FF'}
                stroke="#0270B8"
                strokeWidth={selectedOrganelle === 'vacuole' ? 4 : 2.5}
                className="cursor-pointer"
                onClick={() => setSelectedOrganelle('vacuole')}
              />
              <text x="224" y="145" fontSize="13" fontWeight="700" fill="#002B4A" pointerEvents="none">
                Vacuole
              </text>

              {/* Nucleus */}
              <g className="cursor-pointer" onClick={() => setSelectedOrganelle('nucleus')}>
                <circle
                  cx="126"
                  cy="112"
                  r="36"
                  fill={selectedOrganelle === 'nucleus' ? '#D6C2FF' : '#F1EBFF'}
                  stroke="#6D35D4"
                  strokeWidth={selectedOrganelle === 'nucleus' ? 4 : 2.5}
                />
                <circle cx="126" cy="112" r="12" fill="#6D35D4" />
                <text x="102" y="164" fontSize="12" fontWeight="700" fill="#2D0E66">
                  Nucleus
                </text>
              </g>

              {/* Chloroplasts */}
              {[
                { cx: 396, cy: 96 },
                { cx: 404, cy: 174 },
                { cx: 122, cy: 196 },
              ].map((pos, idx) => (
                <g
                  key={idx}
                  className="cursor-pointer"
                  onClick={() => setSelectedOrganelle('chloroplast')}
                >
                  <ellipse
                    cx={pos.cx}
                    cy={pos.cy}
                    rx="28"
                    ry="15"
                    fill={selectedOrganelle === 'chloroplast' ? '#3F7D00' : '#7BC42B'}
                    stroke="#1A3600"
                    strokeWidth={selectedOrganelle === 'chloroplast' ? 3.5 : 2}
                  />
                  <line x1={pos.cx - 14} y1={pos.cy} x2={pos.cx + 14} y2={pos.cy} stroke="#EAF8D6" strokeWidth="2" />
                </g>
              ))}

              {/* Mitochondria */}
              <g className="cursor-pointer" onClick={() => setSelectedOrganelle('mitochondria')}>
                <ellipse
                  cx="350"
                  cy="210"
                  rx="24"
                  ry="12"
                  fill={selectedOrganelle === 'mitochondria' ? '#D63E2C' : '#FFABA0'}
                  stroke="#5E140B"
                  strokeWidth={selectedOrganelle === 'mitochondria' ? 3.5 : 2}
                />
                <path
                  d="M 334 210 Q 342 203 350 210 T 366 210"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="2"
                />
              </g>
            </svg>
          </div>

          <div className="lg:col-span-5 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-sm">
              <div className="flex flex-wrap gap-1.5">
                {CELL_ORGANELLES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedOrganelle(item.id)}
                    className={`min-h-[34px] px-3 rounded-full text-label-md border-2 cursor-pointer transition-colors ${
                      selectedOrganelle === item.id
                        ? 'bg-lime text-on-lime border-lime'
                        : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant'
                    }`}
                  >
                    {item.name}
                  </button>
                ))}
              </div>

              <div className="rounded-xl bg-lime-soft/70 dark:bg-lime/15 border-2 border-lime p-gutter-md flex flex-col gap-2">
                <h4 className="font-headline text-headline-md text-on-lime-soft dark:text-lime-soft">
                  {activeOrganelle.name}
                </h4>
                <p className="text-label-lg text-on-lime-soft dark:text-lime-soft">
                  {activeOrganelle.role}
                </p>
                <p className="text-body-md text-on-lime-soft dark:text-lime-soft">
                  {activeOrganelle.analogy}
                </p>
                <button
                  type="button"
                  onClick={() => onSpeak(activeOrganelle.audio)}
                  className="self-start inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-full bg-lime text-on-lime text-label-md mt-1 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    volume_up
                  </span>
                  <span>Hear Layer Guide</span>
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={onCompleteLab}
              className={`min-h-[44px] px-4 rounded-full font-label text-label-lg cursor-pointer ${
                isCompleted
                  ? 'bg-success-container text-on-success-container border-2 border-success'
                  : 'bg-lime text-on-lime hover:opacity-90'
              }`}
            >
              {isCompleted ? 'Biology Lab Completed' : 'Complete Biology Lab'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
