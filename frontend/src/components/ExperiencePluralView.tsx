import { useEffect, useState } from 'react';
import { AccessibilitySettings, DemoProfileId, PipState, SubjectId } from '../types';
import {
  DEMO_LEARNER_PRESETS,
  PHYSICS_CIRCUIT_ILLUSTRATION_URL,
  PHYSICS_SERIES_PARALLEL_URL,
} from '../data/demoProfiles';
import { PipCompanionCard } from './PipMascot';
import { ResilientImage } from './ResilientImage';
import { playPipSound, speakText } from '../utils/speech';

interface ExperiencePluralViewProps {
  activeDemoId: DemoProfileId;
  accessibility: AccessibilitySettings;
  onSelectDemoProfile: (profileId: DemoProfileId) => void;
  onUpdateAccessibility: (patch: Partial<AccessibilitySettings>) => void;
  onEnterSubject: (subjectId: SubjectId) => void;
  onOpenTeacherDemo: (profileId: DemoProfileId) => void;
}

const MAYA_CHUNKS = [
  '1. Electricity only flows when wires form a complete, unbroken closed loop.',
  '2. A battery supplies voltage (V), pushing electric charge around the loop.',
  '3. A resistor (R) limits current so the light bulb glows safely: I = V / R.',
];

const SAM_CHOICES = [
  'The second bulb stays lit because its branch still forms a closed loop.',
  'Both bulbs turn off immediately when any single bulb is removed.',
  'Battery voltage drops to zero in every branch.',
];

export function ExperiencePluralView({
  activeDemoId,
  accessibility,
  onSelectDemoProfile,
  onUpdateAccessibility,
  onEnterSubject,
  onOpenTeacherDemo,
}: ExperiencePluralViewProps) {
  const activePreset =
    DEMO_LEARNER_PRESETS.find((p) => p.id === activeDemoId) ?? DEMO_LEARNER_PRESETS[0];

  // Maya interactive chunk state
  const [mayaChunkIdx, setMayaChunkIdx] = useState(0);

  // Aarav micro-checkpoint state
  const [aaravStep, setAaravStep] = useState(1);
  const [aaravSwitchClosed, setAaravSwitchClosed] = useState(false);
  const [aaravCheckSolved, setAaravCheckSolved] = useState(false);

  // Sam keyboard & alternative response state
  const [samResponseMode, setSamResponseMode] = useState<'keyboard' | 'sentence' | 'typed'>('keyboard');
  const [samSelectedChoice, setSamSelectedChoice] = useState<number | null>(null);
  const [samSentencePartA, setSamSentencePartA] = useState('stays lit');
  const [samSentencePartB, setSamSentencePartB] = useState('its branch is still a closed loop');
  const [samSentenceChecked, setSamSentenceChecked] = useState(false);
  const [samTypedAnswer, setSamTypedAnswer] = useState('');
  const [samTypedSubmitted, setSamTypedSubmitted] = useState(false);
  const [samHintVisible, setSamHintVisible] = useState(false);
  const [liveAnnouncement, setLiveAnnouncement] = useState('');

  // Reset local demo sandbox feedback when switching profiles
  useEffect(() => {
    setMayaChunkIdx(0);
    setAaravStep(1);
    setAaravSwitchClosed(false);
    setAaravCheckSolved(false);
    setSamSelectedChoice(null);
    setSamSentenceChecked(false);
    setSamTypedSubmitted(false);
    setSamHintVisible(false);
    setLiveAnnouncement(`Switched demonstration profile to ${activePreset.name}: ${activePreset.headline}.`);
  }, [activeDemoId, activePreset.name, activePreset.headline]);

  // Keyboard shortcuts when Sam's profile is active
  useEffect(() => {
    if (activeDemoId !== 'sam') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }
      if (samResponseMode === 'keyboard' && ['1', '2', '3'].includes(e.key)) {
        const idx = Number(e.key) - 1;
        setSamSelectedChoice(idx);
        const msg =
          idx === 0
            ? 'Selected option 1: Correct! The second bulb stays lit because its branch remains closed.'
            : `Selected option ${idx + 1}. Try checking whether the second parallel branch is still connected.`;
        setLiveAnnouncement(msg);
        playPipSound(
          idx === 0 ? 'celebrate' : 'hint',
          accessibility.soundEffectsEnabled && !accessibility.voiceMuted
        );
      } else if (e.key.toLowerCase() === 'h') {
        setSamHintVisible(true);
        setLiveAnnouncement('Hint revealed: Trace the second branch back to the battery.');
      } else if (e.key.toLowerCase() === 'r') {
        speakText(
          'Parallel circuit question: Two bulbs sit on separate branches. If one bulb is unscrewed, what happens to the second bulb?',
          {
            rate: accessibility.speechRate,
            muted: accessibility.voiceMuted,
            preferredVoiceURI: accessibility.preferredVoiceURI,
          }
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeDemoId,
    samResponseMode,
    accessibility.speechRate,
    accessibility.voiceMuted,
    accessibility.preferredVoiceURI,
    accessibility.soundEffectsEnabled,
  ]);

  const currentPipState: PipState =
    (activeDemoId === 'aarav' && aaravCheckSolved) ||
    (activeDemoId === 'sam' && (samSelectedChoice === 0 || samSentenceChecked || samTypedSubmitted))
      ? 'celebrating'
      : activeDemoId === 'sam' && samSelectedChoice !== null && samSelectedChoice !== 0
      ? 'encouraging'
      : activePreset.pipState;

  const currentPipTitle =
    currentPipState === 'celebrating'
      ? `Nice work exploring as ${activePreset.shortName}!`
      : `Experiencing PLURAL with ${activePreset.shortName}`;

  const currentPipMessage =
    activeDemoId === 'sam' && samSelectedChoice !== null && samSelectedChoice !== 0
      ? 'Close! Notice that in a parallel circuit, each bulb has its own separate branch back to the battery. Press H for a hint or try option 1.'
      : activeDemoId === 'aarav' && aaravCheckSolved
      ? 'All 3 checkpoints complete! Short, focused segments make complex circuit ideas feel calm and doable.'
      : activePreset.pipGreeting;

  return (
    <div className="flex flex-col gap-gutter-lg">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md pb-gutter-md border-b-2 border-light-outline-variant dark:border-dark-outline-variant">
        <div>
          <p className="text-label-md font-bold text-primary dark:text-primary-container">
            Interactive Judge & Educator Showcase
          </p>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Experience PLURAL Across Support Preferences
          </h1>
          <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-3xl">
            Switch between three fictional learners to see how the exact same lesson adapts its
            presentation, pacing, audio, and response methods in real time.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onOpenTeacherDemo(activeDemoId)}
          className="inline-flex items-center gap-1.5 min-h-[42px] px-4 rounded-full bg-violet text-on-violet font-label text-label-md hover:opacity-90 cursor-pointer shrink-0 self-start md:self-auto"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            school
          </span>
          <span>View {activePreset.shortName} in Teacher Demo</span>
        </button>
      </header>

      {/* Clear Ethical Framing Notice */}
      <div
        role="note"
        className="rounded-xl bg-turquoise-soft/75 dark:bg-primary/15 border-2 border-primary/50 p-gutter-md flex items-start gap-3"
      >
        <span
          className="material-symbols-outlined text-primary dark:text-primary-container text-[22px] mt-0.5 shrink-0"
          aria-hidden="true"
        >
          info
        </span>
        <p className="text-body-sm text-on-turquoise-soft dark:text-dark-on-surface">
          <strong>Fictional Support Examples:</strong> Maya, Aarav, and Sam are fictional learner
          profiles illustrating different support preferences—not diagnostic categories or
          assumptions about all learners with a particular disability. Every control can also be
          customized individually in Accessibility.
        </p>
      </div>

      {/* Three Fictional Profile Selector Cards */}
      <section aria-label="Choose a fictional learner profile" className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
        {DEMO_LEARNER_PRESETS.map((preset) => {
          const isSelected = preset.id === activeDemoId;
          return (
            <button
              key={preset.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => {
                playPipSound('tap', accessibility.soundEffectsEnabled && !accessibility.voiceMuted);
                onSelectDemoProfile(preset.id);
              }}
              className={`rounded-xl p-gutter-md border-2 text-left flex flex-col justify-between gap-gutter-sm transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sunshine ${
                isSelected
                  ? 'bg-turquoise-soft/60 dark:bg-primary/20 border-primary shadow-sm'
                  : 'bg-light-surface-container-lowest dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant hover:border-primary'
              }`}
            >
              <div className="flex items-center gap-3">
                <ResilientImage
                  src={preset.avatarUrl}
                  alt={preset.avatarAlt}
                  fallbackIcon="person"
                  fallbackLabel={preset.shortName}
                  className="w-14 h-14 rounded-full object-cover border-2 border-primary shrink-0"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="font-headline text-title-lg truncate">{preset.name}</h2>
                    {isSelected && (
                      <span className="text-label-md font-bold text-primary dark:text-primary-container">
                        Active
                      </span>
                    )}
                  </div>
                  <p className="text-label-md text-primary dark:text-primary-container">
                    {preset.modalityLabel}
                  </p>
                </div>
              </div>
              <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {preset.headline}
              </p>
              <ul className="flex flex-col gap-1 text-body-sm text-light-on-surface dark:text-dark-on-surface">
                {preset.keySupports.slice(0, 2).map((sup, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span className="material-symbols-outlined text-[15px] text-primary mt-0.5 shrink-0" aria-hidden="true">
                      check_circle
                    </span>
                    <span>{sup}</span>
                  </li>
                ))}
              </ul>
            </button>
          );
        })}
      </section>

      {/* Pip Companion Live Reaction */}
      <PipCompanionCard
        state={currentPipState}
        title={currentPipTitle}
        message={currentPipMessage}
        accessibility={accessibility}
        onToggleMute={() => onUpdateAccessibility({ voiceMuted: !accessibility.voiceMuted })}
        onToggleSoundEffects={() =>
          onUpdateAccessibility({ soundEffectsEnabled: !accessibility.soundEffectsEnabled })
        }
        onToggleCaptions={() =>
          onUpdateAccessibility({ captionsEnabled: !accessibility.captionsEnabled })
        }
        actionLabel="Try Full Physics Space With This Profile"
        onAction={() => onEnterSubject('physics')}
      />

      {/* Live Screen-Reader Live Region */}
      <div className="sr-only" aria-live="polite">
        {liveAnnouncement}
      </div>

      {/* Live Comparative Interactive Lesson Preview */}
      <section
        aria-label={`Live lesson preview configured for ${activePreset.name}`}
        className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-gutter-sm border-b-2 border-light-outline-variant dark:border-dark-outline-variant">
          <div>
            <p className="text-label-md text-sky font-bold">
              Same Lesson, Tailored Experience · Physics: Electricity & Circuits
            </p>
            <h2 className="font-headline text-headline-md">
              How {activePreset.shortName} Experiences This Lesson
            </h2>
          </div>
          <span className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Active settings apply app-wide across all 5 subjects
          </span>
        </div>

        {/* MAYA'S VIEW: Dyslexia-friendly spacing, line-by-line reading chunks & captions */}
        {activeDemoId === 'maya' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
            <div className="lg:col-span-6 flex flex-col gap-gutter-sm">
              <p className="text-label-lg text-primary dark:text-primary-container">
                Chunked Reading Guide (Wide Spacing + Warm Paper)
              </p>
              <div className="flex flex-col gap-2.5">
                {MAYA_CHUNKS.map((line, idx) => {
                  const isFocused = idx === mayaChunkIdx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setMayaChunkIdx(idx)}
                      className={`p-4 rounded-xl border-2 text-left text-body-lg transition-colors cursor-pointer ${
                        isFocused
                          ? 'bg-sunshine-soft/80 dark:bg-sunshine/20 border-sunshine text-on-sunshine-soft dark:text-dark-on-surface font-semibold'
                          : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant opacity-80'
                      }`}
                    >
                      {line}
                    </button>
                  );
                })}
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setMayaChunkIdx((i) => Math.max(0, i - 1))}
                  disabled={mayaChunkIdx === 0}
                  className="min-h-[40px] px-4 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high text-label-md disabled:opacity-40 cursor-pointer"
                >
                  Previous Line
                </button>
                <button
                  type="button"
                  onClick={() => setMayaChunkIdx((i) => Math.min(MAYA_CHUNKS.length - 1, i + 1))}
                  disabled={mayaChunkIdx === MAYA_CHUNKS.length - 1}
                  className="min-h-[40px] px-4 rounded-full bg-primary text-on-primary text-label-md disabled:opacity-40 cursor-pointer"
                >
                  Next Line
                </button>
                <button
                  type="button"
                  onClick={() =>
                    speakText(MAYA_CHUNKS[mayaChunkIdx], {
                      rate: accessibility.speechRate,
                      muted: accessibility.voiceMuted,
                      preferredVoiceURI: accessibility.preferredVoiceURI,
                    })
                  }
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-full bg-turquoise-soft text-on-turquoise-soft border-2 border-primary text-label-md cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    volume_up
                  </span>
                  <span>Read Highlighted Line</span>
                </button>
              </div>
            </div>

            <figure className="lg:col-span-6 rounded-xl overflow-hidden border-2 border-sky/60 bg-light-surface">
              <ResilientImage
                src={PHYSICS_CIRCUIT_ILLUSTRATION_URL}
                alt="Illustrated simple electric circuit showing battery, switch, resistor, glowing light bulb, and golden current arrows"
                fallbackIcon="bolt"
                fallbackLabel="Simple Electric Circuit"
                fallbackBgClass="bg-sky-soft text-on-sky-soft"
                className="w-full h-56 object-cover"
              />
              <figcaption className="p-gutter-md bg-sky-soft/45 dark:bg-sky/15 text-body-md">
                <span className="font-mono font-bold text-sky mr-2">I = V / R</span>
                Visual diagram stays anchored beside the highlighted line so Maya never loses her
                place.
              </figcaption>
            </figure>
          </div>
        )}

        {/* AARAV'S VIEW: Short segments, calm checkpoints & reduced distractions */}
        {activeDemoId === 'aarav' && (
          <div className="flex flex-col gap-gutter-md max-w-3xl">
            <div className="flex items-center justify-between gap-2">
              <p className="text-label-lg text-coral font-bold">
                Calm Focus Path · Checkpoint {aaravStep} of 3 (Motion Reduced)
              </p>
              <div className="flex items-center gap-1.5" aria-label="Checkpoint progress">
                {[1, 2, 3].map((step) => (
                  <button
                    key={step}
                    type="button"
                    onClick={() => setAaravStep(step)}
                    className={`min-h-[34px] px-3 rounded-full border-2 text-label-md cursor-pointer ${
                      aaravStep === step
                        ? 'bg-coral text-on-coral border-coral'
                        : step < aaravStep
                        ? 'bg-success-container text-on-success-container border-success'
                        : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant'
                    }`}
                  >
                    Step {step}
                  </button>
                ))}
              </div>
            </div>

            {aaravStep === 1 && (
              <div className="rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border-2 border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
                <h3 className="font-headline text-title-lg">
                  Checkpoint 1 (1 min): Spot the Complete Loop
                </h3>
                <p className="text-body-md">
                  Only one goal right now: look at the circuit below and notice how wires leave the
                  battery, pass through the bulb, and return to the battery.
                </p>
                <ResilientImage
                  src={PHYSICS_CIRCUIT_ILLUSTRATION_URL}
                  alt="Simple closed circuit diagram with battery, switch, resistor, and bulb"
                  fallbackIcon="bolt"
                  fallbackLabel="Simple Circuit Loop"
                  className="w-full max-w-lg h-44 object-cover rounded-lg border-2 border-sky/50"
                />
                <button
                  type="button"
                  onClick={() => {
                    playPipSound('tap', accessibility.soundEffectsEnabled && !accessibility.voiceMuted);
                    setAaravStep(2);
                  }}
                  className="self-start min-h-[42px] px-5 rounded-full bg-coral text-on-coral font-label text-label-lg cursor-pointer"
                >
                  Checkpoint 1 Done — Next Step
                </button>
              </div>
            )}

            {aaravStep === 2 && (
              <div className="rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border-2 border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
                <h3 className="font-headline text-title-lg">
                  Checkpoint 2 (1 min): Flip the Switch
                </h3>
                <p className="text-body-md">
                  Try closing the switch below to start electric current flowing cleanly through the
                  bulb.
                </p>
                <button
                  type="button"
                  aria-pressed={aaravSwitchClosed}
                  onClick={() => {
                    setAaravSwitchClosed((v) => !v);
                    playPipSound('tap', accessibility.soundEffectsEnabled && !accessibility.voiceMuted);
                  }}
                  className={`self-start min-h-[46px] px-5 rounded-xl border-2 font-label text-label-lg cursor-pointer flex items-center gap-2 ${
                    aaravSwitchClosed
                      ? 'bg-success-container text-on-success-container border-success'
                      : 'bg-light-surface-container-lowest dark:bg-dark-surface-container border-coral'
                  }`}
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    {aaravSwitchClosed ? 'wb_sunny' : 'power_off'}
                  </span>
                  <span>
                    {aaravSwitchClosed
                      ? 'Switch Closed — Bulb Lit (1.00 A)'
                      : 'Switch Open — Click to Close Loop'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setAaravStep(3)}
                  className="self-start min-h-[42px] px-5 rounded-full bg-coral text-on-coral font-label text-label-lg cursor-pointer"
                >
                  Continue to Final Checkpoint
                </button>
              </div>
            )}

            {aaravStep === 3 && (
              <div className="rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border-2 border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
                <h3 className="font-headline text-title-lg">
                  Checkpoint 3 (1 min): Quick 1-Question Check
                </h3>
                <p className="text-body-md">
                  When a switch opens and breaks the wire loop, what happens to the bulb?
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setAaravCheckSolved(true);
                      playPipSound('celebrate', accessibility.soundEffectsEnabled && !accessibility.voiceMuted);
                    }}
                    className={`min-h-[44px] px-4 rounded-xl border-2 font-label text-label-lg cursor-pointer ${
                      aaravCheckSolved
                        ? 'bg-success-container text-on-success-container border-success'
                        : 'bg-light-surface-container-lowest dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant hover:border-primary'
                    }`}
                  >
                    The bulb turns off because the loop is broken
                  </button>
                  <button
                    type="button"
                    onClick={() => setAaravCheckSolved(false)}
                    className="min-h-[44px] px-4 rounded-xl border-2 bg-light-surface-container-lowest dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant font-label text-label-lg cursor-pointer"
                  >
                    The bulb glows twice as brightly
                  </button>
                </div>
                {aaravCheckSolved && (
                  <p className="text-body-md font-bold text-success">
                    Checkpoint 3 Complete! You finished all 3 micro-segments.
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* SAM'S VIEW: Keyboard-first navigation, ARIA live feedback & alternative response modes */}
        {activeDemoId === 'sam' && (
          <div className="flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-violet-soft/60 dark:bg-violet/15 border-2 border-violet">
              <p className="text-label-md font-bold text-on-violet-soft dark:text-violet-soft">
                Keyboard Shortcuts Active: Press <kbd className="font-mono px-1.5 py-0.5 rounded bg-white/80 dark:bg-black/30">1</kbd>–
                <kbd className="font-mono px-1.5 py-0.5 rounded bg-white/80 dark:bg-black/30">3</kbd> to answer ·{' '}
                <kbd className="font-mono px-1.5 py-0.5 rounded bg-white/80 dark:bg-black/30">H</kbd> for Hint ·{' '}
                <kbd className="font-mono px-1.5 py-0.5 rounded bg-white/80 dark:bg-black/30">R</kbd> to Read Aloud
              </p>
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Choose response method">
                {[
                  { id: 'keyboard' as const, label: 'Keyboard Choices (1–3)' },
                  { id: 'sentence' as const, label: 'Sentence Builder' },
                  { id: 'typed' as const, label: 'Brief Typed Explanation' },
                ].map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    aria-pressed={samResponseMode === mode.id}
                    onClick={() => setSamResponseMode(mode.id)}
                    className={`min-h-[34px] px-3 rounded-full border-2 text-label-md cursor-pointer ${
                      samResponseMode === mode.id
                        ? 'bg-violet text-on-violet border-violet'
                        : 'bg-light-surface-container-lowest dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
              <div className="lg:col-span-7 flex flex-col gap-gutter-sm">
                <h3 className="font-headline text-title-lg">
                  Parallel Circuit Check: If one bulb is unscrewed in a two-branch parallel circuit,
                  what happens to the second bulb?
                </h3>

                {samResponseMode === 'keyboard' && (
                  <div className="flex flex-col gap-2">
                    {SAM_CHOICES.map((opt, idx) => {
                      const picked = samSelectedChoice === idx;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setSamSelectedChoice(idx);
                            playPipSound(
                              idx === 0 ? 'celebrate' : 'hint',
                              accessibility.soundEffectsEnabled && !accessibility.voiceMuted
                            );
                          }}
                          className={`min-h-[48px] p-3.5 rounded-xl border-2 text-left text-body-md font-semibold flex items-center gap-3 cursor-pointer ${
                            picked && idx === 0
                              ? 'bg-success-container text-on-success-container border-success'
                              : picked
                              ? 'bg-warning-container text-on-warning-container border-warning'
                              : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant hover:border-violet'
                          }`}
                        >
                          <kbd className="font-mono w-7 h-7 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant flex items-center justify-center shrink-0">
                            {idx + 1}
                          </kbd>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {samResponseMode === 'sentence' && (
                  <div className="rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border-2 border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-3">
                    <p className="text-body-md">
                      Build your explanation using keyboard-focusable dropdowns:
                    </p>
                    <div className="flex flex-wrap items-center gap-2 text-body-md">
                      <span>The second bulb</span>
                      <select
                        aria-label="Choose what happens to the second bulb"
                        value={samSentencePartA}
                        onChange={(e) => {
                          setSamSentencePartA(e.target.value);
                          setSamSentenceChecked(false);
                        }}
                        className="min-h-[40px] px-3 rounded-lg border-2 border-violet bg-light-surface-container-lowest dark:bg-dark-surface-container font-semibold"
                      >
                        <option value="stays lit">stays lit</option>
                        <option value="turns off">turns off</option>
                      </select>
                      <span>because</span>
                      <select
                        aria-label="Choose the scientific reason"
                        value={samSentencePartB}
                        onChange={(e) => {
                          setSamSentencePartB(e.target.value);
                          setSamSentenceChecked(false);
                        }}
                        className="min-h-[40px] px-3 rounded-lg border-2 border-violet bg-light-surface-container-lowest dark:bg-dark-surface-container font-semibold"
                      >
                        <option value="its branch is still a closed loop">
                          its branch is still a closed loop
                        </option>
                        <option value="all current stops everywhere">
                          all current stops everywhere
                        </option>
                      </select>
                      <span>.</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const right =
                          samSentencePartA === 'stays lit' &&
                          samSentencePartB === 'its branch is still a closed loop';
                        setSamSentenceChecked(right);
                        setLiveAnnouncement(
                          right
                            ? 'Sentence explanation verified: parallel branches operate independently.'
                            : 'Check the second branch in the parallel diagram and try adjusting your sentence.'
                        );
                      }}
                      className="self-start min-h-[40px] px-4 rounded-full bg-violet text-on-violet font-label text-label-md cursor-pointer"
                    >
                      Verify Explanation
                    </button>
                    {samSentenceChecked && (
                      <p className="text-body-sm font-bold text-success">
                        Verified! Your structured explanation clearly connects parallel branches to
                        closed loops.
                      </p>
                    )}
                  </div>
                )}

                {samResponseMode === 'typed' && (
                  <div className="rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border-2 border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-3">
                    <label className="flex flex-col gap-1.5">
                      <span className="text-label-lg">Type a short 1-sentence answer:</span>
                      <input
                        type="text"
                        value={samTypedAnswer}
                        onChange={(e) => setSamTypedAnswer(e.target.value)}
                        placeholder="e.g., The second bulb stays lit because it still has its own path."
                        className="min-h-[44px] px-3 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        if (!samTypedAnswer.trim()) return;
                        setSamTypedSubmitted(true);
                        setLiveAnnouncement('Short typed response recorded and confirmed.');
                      }}
                      className="self-start min-h-[40px] px-4 rounded-full bg-violet text-on-violet font-label text-label-md cursor-pointer"
                    >
                      Submit Typed Response
                    </button>
                    {samTypedSubmitted && (
                      <p className="text-body-sm font-bold text-success">
                        Response saved! Key idea check: in a parallel circuit, each branch forms an
                        independent loop back to the battery.
                      </p>
                    )}
                  </div>
                )}

                {samHintVisible && (
                  <p className="p-3 rounded-lg bg-sunshine-soft text-on-sunshine-soft border border-sunshine text-body-sm">
                    <strong>Hint:</strong> In a parallel circuit, electric current splits across two
                    separate paths—removing one bulb only opens that single branch.
                  </p>
                )}
              </div>

              <figure className="lg:col-span-5 rounded-xl overflow-hidden border-2 border-violet/60 bg-light-surface">
                <ResilientImage
                  src={PHYSICS_SERIES_PARALLEL_URL}
                  alt="Side-by-side educational comparison showing a single-loop series circuit on the left and a two-branch parallel circuit on the right"
                  fallbackIcon="hub"
                  fallbackLabel="Series vs. Parallel Circuits"
                  fallbackBgClass="bg-violet-soft text-on-violet-soft"
                  className="w-full h-48 object-cover"
                />
                <figcaption className="p-3 text-body-sm bg-light-surface-container-low dark:bg-dark-surface-container-low">
                  Full text description: On the left, three bulbs share one continuous loop (series).
                  On the right, two bulbs sit on separate branches connected directly to the red
                  battery (parallel).
                </figcaption>
              </figure>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
