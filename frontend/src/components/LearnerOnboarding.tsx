import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { AccessibilitySettings, LearnerProfile } from '../types';

interface LearnerOnboardingProps {
  profile: LearnerProfile;
  accessibility: AccessibilitySettings;
  onComplete: (profile: LearnerProfile, accessibility: Partial<AccessibilitySettings>) => void;
}

const SUPPORT_CHOICES = [
  {
    id: 'reading',
    label: 'Reading support',
    description: 'Larger text, wider spacing and visible transcripts.',
    patch: { textScale: 'large' as const, dyslexiaSpacing: true, captionsEnabled: true },
  },
  {
    id: 'audio',
    label: 'Audio support',
    description: 'Keep written content available and make read-aloud easy to use.',
    patch: { captionsEnabled: true, autoTranscript: true },
  },
  {
    id: 'steps',
    label: 'Calmer visual motion',
    description: 'Reduce decorative movement and transitions.',
    patch: { reduceMotion: true },
  },
  {
    id: 'keyboard',
    label: 'Keyboard-friendly controls',
    description: 'Make focus and navigation easier to follow.',
    patch: { keyboardFirstMode: true },
  },
  {
    id: 'standard',
    label: 'No changes right now',
    description: 'Start with the standard presentation. You can change this anytime.',
    patch: {},
  },
] as const;

export function LearnerOnboarding({ profile, accessibility, onComplete }: LearnerOnboardingProps) {
  const [name, setName] = useState(profile.name);
  const [choice, setChoice] = useState<(typeof SUPPORT_CHOICES)[number]['id']>('standard');
  const [step, setStep] = useState<1 | 2>(1);
  const dialogRef = useRef<HTMLElement>(null);
  const selected = SUPPORT_CHOICES.find((item) => item.id === choice) ?? SUPPORT_CHOICES[4];

  useEffect(() => {
    if (step === 2) dialogRef.current?.querySelector<HTMLInputElement>('input[type="radio"]')?.focus();
  }, [step]);

  const keepFocusInsideDialog = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== 'Tab') return;
    const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
      'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
    );
    if (!focusable?.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const finish = () => {
    onComplete(
      { ...profile, name: name.trim() || 'Learner', modalityLabel: selected.label },
      { ...accessibility, ...selected.patch },
    );
  };

  return (
    <div className="fixed inset-0 z-[70] bg-black/60 flex items-center justify-center p-4">
      <section
        ref={dialogRef}
        onKeyDown={keepFocusInsideDialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby={step === 1 ? 'plural-onboarding-step-1' : 'plural-onboarding-step-2'}
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant p-5 sm:p-7 flex flex-col gap-5"
      >
        <div className="flex items-center justify-between gap-3">
          <p className="text-label-md font-bold text-primary">PLURAL · YOUR LEARNING SPACE</p>
          <span className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Step {step} of 2</span>
        </div>
        <div className="h-1.5 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden" aria-hidden="true">
          <div className={`h-full bg-primary transition-all ${step === 1 ? 'w-1/2' : 'w-full'}`} />
        </div>
        {step === 1 ? (
          <>
            <div>
              <h1 id="plural-onboarding-step-1" className="font-headline text-headline-lg">Let's set up your learning space.</h1>
              <p className="mt-2 text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                This profile is a private-to-this-browser learning identity for the demonstration. You can change it later.
              </p>
            </div>
            <label className="flex flex-col gap-2">
              <span className="text-label-lg">What should we call you?</span>
              <input
                autoFocus
                value={name}
                onChange={(event) => setName(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    setStep(2);
                  }
                }}
                maxLength={60}
                className="min-h-12 rounded-xl border-2 border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low px-4 text-body-lg focus:outline-none focus:border-primary focus-visible:ring-4 focus-visible:ring-sunshine"
                placeholder="Your name"
              />
            </label>
            <button type="button" onClick={() => setStep(2)} className="min-h-12 rounded-full bg-primary text-on-primary font-label text-label-lg">
              Continue
            </button>
          </>
        ) : (
          <>
            <div>
              <h1 id="plural-onboarding-step-2" className="font-headline text-headline-lg">How would you like content presented?</h1>
              <p className="mt-2 text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Choose a starting point, not a label. These are optional preferences, not a diagnosis. You can change every setting later.
              </p>
            </div>
            <fieldset className="flex flex-col gap-2">
              <legend className="sr-only">Choose a support preference</legend>
              {SUPPORT_CHOICES.map((item) => (
                <label key={item.id} className={`flex items-start gap-3 p-3 rounded-xl border-2 cursor-pointer ${choice === item.id ? 'border-primary bg-turquoise-soft/50 dark:bg-primary/10' : 'border-light-outline-variant dark:border-dark-outline-variant'}`}>
                  <input type="radio" name="plural-support" value={item.id} checked={choice === item.id} onChange={() => setChoice(item.id)} className="mt-1 h-4 w-4 accent-primary" />
                  <span>
                    <span className="block text-label-lg">{item.label}</span>
                    <span className="block text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">{item.description}</span>
                  </span>
                </label>
              ))}
            </fieldset>
            <div className="flex flex-col-reverse sm:flex-row justify-between gap-2">
              <button type="button" onClick={() => setStep(1)} className="min-h-11 px-5 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high text-label-lg">Back</button>
              <button type="button" onClick={finish} className="min-h-11 px-6 rounded-full bg-primary text-on-primary font-label text-label-lg">Create my learning space</button>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
