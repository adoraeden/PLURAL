import { useEffect, useState } from 'react';
import { AccessibilitySettings, LearnerProfile, PipState } from '../types';
import {
  playPipSound,
  selectFriendlyPipVoice,
  speakText,
  stopSpeaking,
  subscribeToVoices,
} from '../utils/speech';
import { PipMascot } from './PipMascot';

interface AccessibilityViewProps {
  settings: AccessibilitySettings;
  onUpdate: (patch: Partial<AccessibilitySettings>) => void;
  onResetDefaults: () => void;
}

export function AccessibilityView({
  settings,
  onUpdate,
  onResetDefaults,
}: AccessibilityViewProps) {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [isTestingVoice, setIsTestingVoice] = useState(false);

  useEffect(() => {
    return subscribeToVoices(setVoices);
  }, []);

  const autoVoice = selectFriendlyPipVoice(settings.preferredVoiceURI);

  return (
    <div className="flex flex-col gap-gutter-lg">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md pb-gutter-md border-b-2 border-light-outline-variant dark:border-dark-outline-variant">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Accessibility & Sensory Controls
          </h1>
          <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Every change applies live across all subject worlds so you can read, listen, and
            explore comfortably.
          </p>
        </div>
        <button
          type="button"
          onClick={onResetDefaults}
          className="min-h-[38px] px-4 rounded-full bg-light-surface-container dark:bg-dark-surface-container text-label-md cursor-pointer self-start md:self-auto"
        >
          Restore Defaults
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
        {/* Theme Mode */}
        <section className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-3">
          <h2 className="font-headline text-title-lg">Surface Appearance</h2>
          <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Choose warm daylight paper or calm low-glare dark surfaces.
          </p>
          <div className="grid grid-cols-2 gap-2">
            {(['light', 'dark'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                aria-pressed={settings.theme === mode}
                onClick={() => onUpdate({ theme: mode })}
                className={`min-h-[44px] rounded-xl border-2 font-label text-label-lg capitalize cursor-pointer ${
                  settings.theme === mode
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant'
                }`}
              >
                {mode} Mode
              </button>
            ))}
          </div>
        </section>

        {/* Text Scale */}
        <section className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-3">
          <h2 className="font-headline text-title-lg">Reading Text Size</h2>
          <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Scale interface copy without losing button clarity.
          </p>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'normal', label: 'Standard' },
              { id: 'large', label: 'Large' },
              { id: 'xlarge', label: 'Extra Large' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={settings.textScale === item.id}
                onClick={() =>
                  onUpdate({ textScale: item.id as AccessibilitySettings['textScale'] })
                }
                className={`min-h-[44px] rounded-xl border-2 font-label text-label-md cursor-pointer ${
                  settings.textScale === item.id
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </section>

        {/* Reading, Focus & Keyboard Toggles */}
        <section className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-3">
          <h2 className="font-headline text-title-lg">Reading, Focus & Navigation</h2>

          {[
            {
              key: 'dyslexiaSpacing' as const,
              label: 'Wide Letter & Line Spacing',
              desc: 'Adds breathing room between words and lines for easier tracking.',
            },
            {
              key: 'highContrast' as const,
              label: 'High-Contrast Outlines',
              desc: 'Strengthens card borders and dividers across all subjects.',
            },
            {
              key: 'reduceMotion' as const,
              label: 'Reduce Motion',
              desc: 'Disables Pip and transition animations for calm, instant updates.',
            },
            {
              key: 'focusSegmentsMode' as const,
              label: 'Short Learning Segments',
              desc: 'Shows bite-sized checkpoint guidance inside lessons.',
            },
            {
              key: 'keyboardFirstMode' as const,
              label: 'Keyboard-First Focus Rings',
              desc: 'Highlights every focused element with high-visibility golden rings.',
            },
            {
              key: 'autoTranscript' as const,
              label: 'Always Show Audio Transcripts',
              desc: 'Automatically opens live text transcripts inside subject labs.',
            },
          ].map((toggle) => {
            const active = settings[toggle.key];
            return (
              <label
                key={toggle.key}
                className="flex items-start justify-between gap-3 p-3 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low cursor-pointer"
              >
                <div>
                  <p className="text-label-lg">{toggle.label}</p>
                  <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {toggle.desc}
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={active}
                  onChange={(e) => onUpdate({ [toggle.key]: e.target.checked })}
                  className="mt-1 w-5 h-5 accent-primary cursor-pointer"
                />
              </label>
            );
          })}
        </section>

        {/* Pip Audio, Friendly Voice & Captions */}
        <section className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-3">
            <h2 className="font-headline text-title-lg">Pip Voice, Chimes & Captions</h2>
            <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              PLURAL never autoplays audio. Pip selects the warmest available voice on your device
              and always offers captions as a text alternative.
            </p>

            <label className="flex items-start justify-between gap-3 p-3 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low cursor-pointer">
              <div>
                <p className="text-label-lg">Mute Spoken Voice</p>
                <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Keep captions and visual cues while silencing speech synthesis.
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.voiceMuted}
                onChange={(e) => {
                  if (e.target.checked) stopSpeaking();
                  onUpdate({ voiceMuted: e.target.checked });
                }}
                className="mt-1 w-5 h-5 accent-primary cursor-pointer"
              />
            </label>

            <label className="flex items-start justify-between gap-3 p-3 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low cursor-pointer">
              <div>
                <p className="text-label-lg">Optional Pip Sound Chimes</p>
                <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Play soft marimba-style chimes when Pip greets, hints, or celebrates.
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.soundEffectsEnabled}
                onChange={(e) => onUpdate({ soundEffectsEnabled: e.target.checked })}
                className="mt-1 w-5 h-5 accent-primary cursor-pointer"
              />
            </label>

            <label className="flex items-start justify-between gap-3 p-3 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low cursor-pointer">
              <div>
                <p className="text-label-lg">Show Pip Captions Bar</p>
                <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Display Pip’s spoken guidance as readable live text captions.
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.captionsEnabled}
                onChange={(e) => onUpdate({ captionsEnabled: e.target.checked })}
                className="mt-1 w-5 h-5 accent-primary cursor-pointer"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-label-lg">Pip Voice Selection</span>
              <select
                value={settings.preferredVoiceURI}
                onChange={(e) => onUpdate({ preferredVoiceURI: e.target.value })}
                className="min-h-[42px] px-3 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border-2 border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
              >
                <option value="">
                  Auto-select friendly voice
                  {autoVoice ? ` (${autoVoice.name})` : ' (Device default)'}
                </option>
                {voices.map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI}>
                    {v.name} ({v.lang})
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-2">
              <div className="flex justify-between text-label-lg">
                <span>Speaking Pace</span>
                <span className="font-mono text-primary tabular-nums">
                  {settings.speechRate.toFixed(1)}×
                </span>
              </div>
              <input
                type="range"
                min={0.7}
                max={1.4}
                step={0.1}
                value={settings.speechRate}
                onChange={(e) => onUpdate({ speechRate: Number(e.target.value) })}
                className="plural-slider bg-turquoise-soft text-primary w-full"
              />
            </label>
          </div>

          <button
            type="button"
            disabled={settings.voiceMuted}
            onClick={() => {
              if (isTestingVoice) {
                stopSpeaking();
                setIsTestingVoice(false);
                return;
              }
              playPipSound('greet', settings.soundEffectsEnabled && !settings.voiceMuted);
              speakText(
                'Hi! I am Pip from PLURAL. Learning has no single form, and this is my friendly voice setting.',
                {
                  rate: settings.speechRate,
                  muted: settings.voiceMuted,
                  preferredVoiceURI: settings.preferredVoiceURI,
                  onStart: () => setIsTestingVoice(true),
                  onEnd: () => setIsTestingVoice(false),
                }
              );
            }}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-full bg-primary text-on-primary font-label text-label-lg disabled:opacity-50 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {isTestingVoice ? 'stop_circle' : 'volume_up'}
            </span>
            <span>{isTestingVoice ? 'Stop Voice Preview' : 'Test Pip Voice'}</span>
          </button>
        </section>
      </div>
    </div>
  );
}

interface HelpPipViewProps {
  accessibility: AccessibilitySettings;
  onUpdateAccessibility: (patch: Partial<AccessibilitySettings>) => void;
  onOpenAccessibility: () => void;
  onOpenExplore: () => void;
}

const PIP_STATE_SHOWCASE: { state: PipState; label: string; description: string; line: string }[] = [
  {
    state: 'welcoming',
    label: 'Welcoming',
    description: 'Greets learners warmly on the dashboard and when starting a new session.',
    line: 'Welcome back! Let’s pick a subject world that feels great today.',
  },
  {
    state: 'idle',
    label: 'Idle',
    description: 'Stays calmly beside the lesson without distracting motion.',
    line: 'I’m right here whenever you want a hint or audio read-aloud.',
  },
  {
    state: 'thinking',
    label: 'Thinking',
    description: 'Joins learners while they consider a practice question or lab hypothesis.',
    line: 'Hmm—let’s check what happens if we trace the loop step by step.',
  },
  {
    state: 'listening',
    label: 'Listening',
    description: 'Shows active attention during audio walk-throughs and alternative responses.',
    line: 'I’m listening carefully—choose whichever response format works best for you.',
  },
  {
    state: 'explaining',
    label: 'Explaining',
    description: 'Breaks formulas and steps into bite-sized captions during lessons.',
    line: 'In Ohm’s Law, higher voltage pushes more current while resistance slows it down.',
  },
  {
    state: 'encouraging',
    label: 'Encouraging',
    description: 'Appears after a missed attempt with warm support and an adaptive lab link.',
    line: 'Great try! Every experiment teaches us something—want to check Step 1 Hint?',
  },
  {
    state: 'celebrating',
    label: 'Celebrating',
    description: 'Cheers when a lab, checkpoint, or challenge is mastered.',
    line: 'You got it! That was a thoughtful discovery.',
  },
];

const PIP_TIPS = [
  {
    id: 'labs',
    question: 'How do I use the sliders with just a keyboard?',
    answer:
      'Press Tab to focus any slider in Science, Biology, Physics, or Mathematics, then use the Left and Right arrow keys to change values one step at a time with instant visual and numeric updates.',
  },
  {
    id: 'audio',
    question: 'How do Pip’s friendly voice, chimes, and captions work?',
    answer:
      'Pip never autoplays sound. Click Hear Pip on any companion banner to listen with the warmest available voice on your device, toggle optional soft chimes, or keep live captions visible with voice muted.',
  },
  {
    id: 'saving',
    question: 'How are my bookmarks, notes, and lab completions saved?',
    answer:
      'PLURAL saves your progress, bookmarked worlds, field notes, and accessibility preferences right in your browser so everything stays ready when you return.',
  },
];

export function HelpPipView({
  accessibility,
  onUpdateAccessibility,
  onOpenAccessibility,
  onOpenExplore,
}: HelpPipViewProps) {
  const [selectedTipId, setSelectedTipId] = useState<string>(PIP_TIPS[0].id);
  const [previewState, setPreviewState] = useState<PipState>('welcoming');
  const [isSpeaking, setIsSpeaking] = useState(false);

  const activeShowcase =
    PIP_STATE_SHOWCASE.find((item) => item.state === previewState) ?? PIP_STATE_SHOWCASE[0];

  const handleHearPip = () => {
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
      return;
    }
    const cue =
      previewState === 'celebrating'
        ? 'celebrate'
        : previewState === 'welcoming'
        ? 'greet'
        : previewState === 'listening'
        ? 'listen'
        : 'hint';
    playPipSound(cue, accessibility.soundEffectsEnabled && !accessibility.voiceMuted);
    speakText(activeShowcase.line, {
      rate: accessibility.speechRate,
      muted: accessibility.voiceMuted,
      preferredVoiceURI: accessibility.preferredVoiceURI,
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
    });
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <header className="rounded-xl bg-sunshine-soft dark:bg-sunshine/15 border-2 border-sunshine p-gutter-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-md">
          <PipMascot state={isSpeaking ? 'explaining' : previewState} size="lg" />
          <div>
            <p className="text-label-md font-bold text-on-sunshine-soft dark:text-sunshine-soft">
              Pip Companion · State: {activeShowcase.label}
            </p>
            <h1 className="font-headline text-headline-lg text-on-sunshine-soft dark:text-sunshine-soft">
              Hi! I’m Pip, your study companion.
            </h1>
            <p className="text-body-md text-on-sunshine-soft dark:text-sunshine-soft max-w-2xl">
              {activeShowcase.description}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            disabled={accessibility.voiceMuted}
            onClick={handleHearPip}
            className="inline-flex items-center gap-1.5 min-h-[42px] px-4 rounded-full bg-on-sunshine text-sunshine font-label text-label-md disabled:opacity-50 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {isSpeaking ? 'stop_circle' : 'volume_up'}
            </span>
            <span>{isSpeaking ? 'Stop Pip' : 'Hear Pip'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (!accessibility.voiceMuted) stopSpeaking();
              onUpdateAccessibility({ voiceMuted: !accessibility.voiceMuted });
            }}
            className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border-2 border-on-sunshine/25 text-label-md cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              {accessibility.voiceMuted ? 'volume_off' : 'graphic_eq'}
            </span>
            <span>{accessibility.voiceMuted ? 'Muted' : 'Mute'}</span>
          </button>
        </div>
      </header>

      {/* Interactive Pip 7-State Expression Gallery */}
      <section className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-headline text-headline-md">Pip’s Seven Learning Expressions</h2>
            <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Select any state to see how Pip adapts across dashboards, lessons, practice, and
              encouragement cues (respecting Reduced Motion).
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {PIP_STATE_SHOWCASE.map((item) => {
            const active = previewState === item.state;
            return (
              <button
                key={item.state}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setPreviewState(item.state);
                  playPipSound(
                    item.state === 'celebrating' ? 'celebrate' : 'tap',
                    accessibility.soundEffectsEnabled && !accessibility.voiceMuted
                  );
                }}
                className={`p-3 rounded-xl border-2 flex flex-col items-center gap-1.5 transition-colors cursor-pointer ${
                  active
                    ? 'bg-turquoise-soft/75 dark:bg-primary/20 border-primary'
                    : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant hover:border-primary'
                }`}
              >
                <PipMascot state={item.state} size="sm" />
                <span className="font-label text-label-md">{item.label}</span>
              </button>
            );
          })}
        </div>

        {accessibility.captionsEnabled && (
          <div className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3.5 py-2.5 text-body-sm">
            <strong className="text-primary dark:text-primary-container mr-1.5">Pip Caption:</strong>
            <span>{activeShowcase.line}</span>
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
        <section className="lg:col-span-7 flex flex-col gap-gutter-sm">
          <h2 className="font-headline text-headline-md">Quick Answers from Pip</h2>
          {PIP_TIPS.map((tip) => {
            const isOpen = selectedTipId === tip.id;
            return (
              <div
                key={tip.id}
                className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant p-gutter-md"
              >
                <button
                  type="button"
                  onClick={() => setSelectedTipId(isOpen ? '' : tip.id)}
                  className="w-full flex items-center justify-between gap-2 text-left font-headline text-title-md cursor-pointer"
                >
                  <span>{tip.question}</span>
                  <span className="material-symbols-outlined text-[20px]">
                    {isOpen ? 'expand_less' : 'expand_more'}
                  </span>
                </button>
                {isOpen && (
                  <p className="mt-2 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {tip.answer}
                  </p>
                )}
              </div>
            );
          })}
        </section>

        <section className="lg:col-span-5 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-md">
          <div className="flex flex-col gap-2">
            <h2 className="font-headline text-title-lg">Keyboard Shortcuts</h2>
            <ul className="flex flex-col gap-2 text-body-sm">
              <li className="flex justify-between">
                <span>Move between controls</span>
                <kbd className="font-mono px-2 py-0.5 rounded bg-light-surface-container dark:bg-dark-surface-container-high">
                  Tab
                </kbd>
              </li>
              <li className="flex justify-between">
                <span>Adjust lab sliders</span>
                <kbd className="font-mono px-2 py-0.5 rounded bg-light-surface-container dark:bg-dark-surface-container-high">
                  ← / →
                </kbd>
              </li>
              <li className="flex justify-between">
                <span>Activate focused button</span>
                <kbd className="font-mono px-2 py-0.5 rounded bg-light-surface-container dark:bg-dark-surface-container-high">
                  Enter / Space
                </kbd>
              </li>
            </ul>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onOpenAccessibility}
              className="flex-1 min-h-[40px] px-4 rounded-full bg-turquoise-soft text-on-turquoise-soft border-2 border-primary font-label text-label-md cursor-pointer"
            >
              Accessibility
            </button>
            <button
              type="button"
              onClick={onOpenExplore}
              className="flex-1 min-h-[40px] px-4 rounded-full bg-primary text-on-primary font-label text-label-md cursor-pointer"
            >
              Explore Worlds
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

interface PreferencesModalProps {
  profile: LearnerProfile;
  onSave: (profile: LearnerProfile) => void;
  onClose: () => void;
}

const MODALITY_OPTIONS = [
  'Visual + Guided',
  'Audio-First',
  'Hands-On Labs',
  'Step-by-Step',
];

export function PreferencesModal({ profile, onSave, onClose }: PreferencesModalProps) {
  const [name, setName] = useState(profile.name);
  const [modalityLabel, setModalityLabel] = useState(profile.modalityLabel);
  const [accentColor, setAccentColor] = useState<LearnerProfile['accentColor']>(
    profile.accentColor
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...profile,
      name: name.trim() || 'Maya Lin',
      modalityLabel,
      accentColor,
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pref-modal-title"
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
      >
        <div className="flex items-center justify-between">
          <h2 id="pref-modal-title" className="font-headline text-headline-md">
            Learner Preferences
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preferences"
            className="w-9 h-9 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high flex items-center justify-center cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="text-label-lg">Learner Name</span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="min-h-[42px] px-3 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border-2 border-light-outline-variant dark:border-dark-outline-variant focus:outline-none focus:border-primary"
          />
        </label>

        <div className="flex flex-col gap-1.5">
          <span className="text-label-lg">Preferred Support Style</span>
          <div className="grid grid-cols-2 gap-2">
            {MODALITY_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setModalityLabel(option)}
                className={`min-h-[40px] px-3 rounded-xl border-2 text-label-md cursor-pointer ${
                  modalityLabel === option
                    ? 'bg-turquoise-soft text-on-turquoise-soft border-primary'
                    : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant'
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-label-lg">Profile Ring Colour</span>
          <div className="flex gap-2">
            {(
              [
                { id: 'primary', bg: 'bg-primary', label: 'Teal' },
                { id: 'violet', bg: 'bg-violet', label: 'Violet' },
                { id: 'coral', bg: 'bg-coral', label: 'Coral' },
                { id: 'sky', bg: 'bg-sky', label: 'Sky' },
              ] as const
            ).map((swatch) => (
              <button
                key={swatch.id}
                type="button"
                onClick={() => setAccentColor(swatch.id)}
                className={`min-h-[36px] px-3 rounded-full text-label-md border-2 cursor-pointer flex items-center gap-1.5 ${
                  accentColor === swatch.id
                    ? 'border-light-on-surface dark:border-dark-on-surface font-bold'
                    : 'border-light-outline-variant dark:border-dark-outline-variant'
                }`}
              >
                <span className={`w-3.5 h-3.5 rounded-full ${swatch.bg}`} />
                <span>{swatch.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-4 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high text-label-lg cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="min-h-[40px] px-5 rounded-full bg-primary text-on-primary font-label text-label-lg cursor-pointer"
          >
            Save Profile
          </button>
        </div>
      </form>
    </div>
  );
}

export function AboutModal({ onClose }: { onClose: () => void }) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="about-modal-title"
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex items-center -space-x-1" aria-hidden="true">
              <span className="w-4 h-4 rounded-full bg-coral border-2 border-light-surface-container-lowest dark:border-dark-surface-container" />
              <span className="w-4 h-4 rounded-sm rotate-12 bg-sunshine border-2 border-light-surface-container-lowest dark:border-dark-surface-container" />
              <span className="w-4 h-4 rounded-md bg-primary border-2 border-light-surface-container-lowest dark:border-dark-surface-container" />
            </div>
            <h2 id="about-modal-title" className="font-headline text-headline-md">
              About PLURAL
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close about dialog"
            className="w-9 h-9 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high flex items-center justify-center cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        <p className="font-headline text-title-md text-primary dark:text-primary-container">
          Learning has no single form.
        </p>
        <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          PLURAL brings Science, Biology, Physics, Mathematics, and Chemistry together in five
          distinct interactive spaces—combining keyboard-friendly simulations, colour-coded visual
          builders, step-by-step worked examples, Pip’s adaptive companion cues, and audio
          walk-throughs with live captions.
        </p>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-5 rounded-full bg-primary text-on-primary font-label text-label-lg cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
