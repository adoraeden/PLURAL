import { useState } from 'react';
import { AccessibilitySettings, PipState } from '../types';
import { playPipSound, speakText, stopSpeaking } from '../utils/speech';

interface PipMascotProps {
  state?: PipState;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  className?: string;
}

const STATE_LABELS: Record<PipState, string> = {
  welcoming: 'Pip welcoming you warmly',
  idle: 'Pip ready beside you',
  thinking: 'Pip thinking through the idea',
  listening: 'Pip listening attentively',
  explaining: 'Pip explaining step by step',
  encouraging: 'Pip encouraging you to try another path',
  celebrating: 'Pip celebrating your discovery',
};

const SIZE_MAP = {
  sm: 'w-12 h-12',
  md: 'w-20 h-20',
  lg: 'w-28 h-28',
};

/**
 * Consistent PLURAL mascot character ("Pip") inspired by PLURAL's geometric brand marks
 * (turquoise body, coral blush/bead, sunshine spark). Never a generic chatbot icon.
 */
export function PipMascot({
  state = 'idle',
  size = 'md',
  label,
  className = '',
}: PipMascotProps) {
  const wrapperMotion =
    state === 'celebrating'
      ? 'pip-animate-celebrate'
      : state === 'idle' || state === 'welcoming'
      ? 'pip-animate-float'
      : '';

  return (
    <svg
      viewBox="0 0 112 112"
      role="img"
      aria-label={label ?? STATE_LABELS[state]}
      className={`${SIZE_MAP[size]} shrink-0 select-none overflow-visible ${wrapperMotion} ${className}`}
    >
      {/* Background state aura / props */}
      {state === 'listening' && (
        <g className="pip-animate-pulse">
          <path
            d="M 16 42 Q 8 56 16 70"
            fill="none"
            stroke="#007A70"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M 96 42 Q 104 56 96 70"
            fill="none"
            stroke="#007A70"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M 8 34 Q -2 56 8 78"
            fill="none"
            stroke="#F5B800"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </g>
      )}

      {state === 'thinking' && (
        <g className="pip-animate-pulse">
          <circle cx="88" cy="24" r="4" fill="#F5B800" stroke="#181C1B" strokeWidth="2" />
          <circle cx="96" cy="14" r="6.5" fill="#FFF7D6" stroke="#181C1B" strokeWidth="2" />
          <circle cx="96" cy="14" r="2.2" fill="#F5B800" />
        </g>
      )}

      {state === 'celebrating' && (
        <g>
          <circle cx="16" cy="22" r="5" fill="#D63E2C" stroke="#181C1B" strokeWidth="2" />
          <rect
            x="88"
            y="14"
            width="9"
            height="9"
            rx="2"
            transform="rotate(18 92 18)"
            fill="#F5B800"
            stroke="#181C1B"
            strokeWidth="2"
          />
          <polygon
            points="22,6 25,13 32,14 26,18 28,25 22,21 16,25 18,18 12,14 19,13"
            fill="#6D35D4"
            opacity="0.9"
          />
          <circle cx="98" cy="38" r="4" fill="#16B8A8" stroke="#181C1B" strokeWidth="1.8" />
        </g>
      )}

      {state === 'encouraging' && (
        <g className="pip-animate-pulse">
          <path
            d="M 92 26 C 92 21 85 20 85 25 C 85 29 92 33 92 33 C 92 33 99 29 99 25 C 99 20 92 21 92 26 Z"
            fill="#D63E2C"
            stroke="#181C1B"
            strokeWidth="1.8"
          />
        </g>
      )}

      {/* Ground shadow */}
      <ellipse cx="56" cy="102" rx="28" ry="5" fill="#181C1B" opacity="0.12" />

      {/* Top geometric PLURAL crest (Coral bead + Sunshine diamond) */}
      <line x1="56" y1="28" x2="56" y2="17" stroke="#181C1B" strokeWidth="3.5" strokeLinecap="round" />
      <rect
        x="48.5"
        y="7.5"
        width="15"
        height="15"
        rx="4"
        transform="rotate(45 56 15)"
        fill={state === 'thinking' || state === 'celebrating' ? '#F5B800' : '#FFD24C'}
        stroke="#181C1B"
        strokeWidth="2.8"
      />
      <circle cx="43" cy="21" r="5" fill="#D63E2C" stroke="#181C1B" strokeWidth="2.4" />

      {/* Left Wing / Arm */}
      {state === 'celebrating' || state === 'encouraging' ? (
        <path
          d="M 24 58 C 12 46 14 34 23 36 C 29 38 30 48 31 56 Z"
          fill="#16B8A8"
          stroke="#181C1B"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      ) : (
        <path
          d="M 25 56 C 14 58 13 72 22 74 C 28 75 30 68 31 62 Z"
          fill="#16B8A8"
          stroke="#181C1B"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      )}

      {/* Right Wing / Arm */}
      {state === 'welcoming' ? (
        <path
          className="pip-animate-wave"
          d="M 86 58 C 98 44 98 32 88 34 C 82 36 80 46 80 56 Z"
          fill="#16B8A8"
          stroke="#181C1B"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      ) : state === 'celebrating' || state === 'encouraging' ? (
        <path
          d="M 88 58 C 100 46 98 34 89 36 C 83 38 82 48 81 56 Z"
          fill="#16B8A8"
          stroke="#181C1B"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      ) : state === 'explaining' ? (
        <g>
          <path
            d="M 86 58 C 99 54 103 64 94 70 C 88 73 83 68 81 63 Z"
            fill="#16B8A8"
            stroke="#181C1B"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Small warm guide tile Pip points toward */}
          <rect
            x="92"
            y="38"
            width="16"
            height="14"
            rx="3.5"
            fill="#FFF7D6"
            stroke="#181C1B"
            strokeWidth="2.2"
          />
          <line x1="96" y1="43" x2="104" y2="43" stroke="#007A70" strokeWidth="2" strokeLinecap="round" />
          <line x1="96" y1="48" x2="102" y2="48" stroke="#D63E2C" strokeWidth="2" strokeLinecap="round" />
        </g>
      ) : (
        <path
          d="M 87 56 C 98 58 99 72 90 74 C 84 75 82 68 81 62 Z"
          fill="#16B8A8"
          stroke="#181C1B"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      )}

      {/* Main rounded body (PLURAL Turquoise) */}
      <rect
        x="24"
        y="26"
        width="64"
        height="68"
        rx="28"
        fill="#007A70"
        stroke="#181C1B"
        strokeWidth="3.2"
      />

      {/* Warm paper face visor */}
      <rect
        x="32"
        y="36"
        width="48"
        height="38"
        rx="18"
        fill="#FAF8F4"
        stroke="#181C1B"
        strokeWidth="2.5"
      />

      {/* Belly Geometric Accent Badge */}
      <path
        d="M 44 82 Q 56 89 68 82"
        fill="none"
        stroke="#DDF7F4"
        strokeWidth="3.5"
        strokeLinecap="round"
      />

      {/* Rosy Cheeks */}
      <ellipse cx="40" cy="60" rx="4.5" ry="2.8" fill="#FFABA0" />
      <ellipse cx="72" cy="60" rx="4.5" ry="2.8" fill="#FFABA0" />

      {/* Eyes per state */}
      {state === 'celebrating' ? (
        <g stroke="#181C1B" strokeWidth="3.2" fill="none" strokeLinecap="round">
          <path d="M 41 53 Q 46 46 51 53" />
          <path d="M 61 53 Q 66 46 71 53" />
        </g>
      ) : state === 'encouraging' ? (
        <g>
          <circle cx="46" cy="52" r="4.3" fill="#181C1B" />
          <circle cx="47.5" cy="50.5" r="1.5" fill="#FFFFFF" />
          <circle cx="66" cy="52" r="4.3" fill="#181C1B" />
          <circle cx="67.5" cy="50.5" r="1.5" fill="#FFFFFF" />
          <path d="M 40 44 Q 46 41 51 44" fill="none" stroke="#181C1B" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M 61 44 Q 66 41 72 44" fill="none" stroke="#181C1B" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      ) : state === 'thinking' ? (
        <g>
          <circle cx="47" cy="49" r="4.2" fill="#181C1B" />
          <circle cx="48.5" cy="47.5" r="1.4" fill="#FFFFFF" />
          <circle cx="67" cy="49" r="4.2" fill="#181C1B" />
          <circle cx="68.5" cy="47.5" r="1.4" fill="#FFFFFF" />
          <line x1="41" y1="43" x2="50" y2="44" stroke="#181C1B" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M 62 43 Q 67 40 72 42" fill="none" stroke="#181C1B" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      ) : state === 'listening' ? (
        <g>
          <circle cx="46" cy="52" r="5" fill="#181C1B" />
          <circle cx="47.8" cy="50" r="1.8" fill="#FFFFFF" />
          <circle cx="66" cy="52" r="5" fill="#181C1B" />
          <circle cx="67.8" cy="50" r="1.8" fill="#FFFFFF" />
        </g>
      ) : (
        <g>
          <circle cx="46" cy="52" r="4.4" fill="#181C1B" />
          <circle cx="47.6" cy="50.4" r="1.5" fill="#FFFFFF" />
          <circle cx="66" cy="52" r="4.4" fill="#181C1B" />
          <circle cx="67.6" cy="50.4" r="1.5" fill="#FFFFFF" />
        </g>
      )}

      {/* Mouth per state */}
      {state === 'welcoming' || state === 'celebrating' ? (
        <path
          d="M 47 60 Q 56 70 65 60 Z"
          fill="#D63E2C"
          stroke="#181C1B"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      ) : state === 'thinking' ? (
        <path
          d="M 51 63 Q 56 61 61 63"
          fill="none"
          stroke="#181C1B"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      ) : state === 'listening' ? (
        <circle cx="56" cy="63" r="3.4" fill="#D63E2C" stroke="#181C1B" strokeWidth="2.2" />
      ) : state === 'explaining' ? (
        <ellipse cx="56" cy="63" rx="5.5" ry="4" fill="#D63E2C" stroke="#181C1B" strokeWidth="2.2" />
      ) : (
        <path
          d="M 48 61 Q 56 68 64 61"
          fill="none"
          stroke="#181C1B"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      )}

      {/* Little feet */}
      <ellipse cx="44" cy="95" rx="7" ry="4.5" fill="#F5B800" stroke="#181C1B" strokeWidth="2.5" />
      <ellipse cx="68" cy="95" rx="7" ry="4.5" fill="#F5B800" stroke="#181C1B" strokeWidth="2.5" />
    </svg>
  );
}

interface PipCompanionCardProps {
  state: PipState;
  title: string;
  message: string;
  captionText?: string;
  accessibility: AccessibilitySettings;
  onToggleMute?: () => void;
  onToggleSoundEffects?: () => void;
  onToggleCaptions?: () => void;
  actionLabel?: string;
  onAction?: () => void;
  compact?: boolean;
}

const STATE_BADGE_TEXT: Record<PipState, string> = {
  welcoming: 'Pip • Welcoming',
  idle: 'Pip • Ready',
  thinking: 'Pip • Thinking',
  listening: 'Pip • Listening',
  explaining: 'Pip • Explaining',
  encouraging: 'Pip • Encouraging',
  celebrating: 'Pip • Celebrating',
};

export function PipCompanionCard({
  state,
  title,
  message,
  captionText,
  accessibility,
  onToggleMute,
  onToggleSoundEffects,
  onToggleCaptions,
  actionLabel,
  onAction,
  compact = false,
}: PipCompanionCardProps) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const spokenText = captionText ?? `${title}. ${message}`;

  const handleListenClick = () => {
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
      return;
    }

    const cue =
      state === 'celebrating'
        ? 'celebrate'
        : state === 'welcoming'
        ? 'greet'
        : state === 'listening'
        ? 'listen'
        : 'hint';

    playPipSound(cue, accessibility.soundEffectsEnabled && !accessibility.voiceMuted);

    speakText(spokenText, {
      rate: accessibility.speechRate,
      muted: accessibility.voiceMuted,
      preferredVoiceURI: accessibility.preferredVoiceURI,
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
    });
  };

  return (
    <aside
      aria-label={`Pip study companion: ${title}`}
      className={`rounded-xl bg-sunshine-soft/80 dark:bg-sunshine/12 border-2 border-sunshine ${
        compact ? 'p-gutter-md' : 'p-gutter-lg'
      } flex flex-col gap-gutter-sm`}
    >
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-gutter-md">
        <PipMascot
          state={isSpeaking ? 'explaining' : state}
          size={compact ? 'sm' : 'md'}
        />

        <div className="flex-1 min-w-0 flex flex-col gap-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-label-md font-bold text-on-sunshine-soft dark:text-sunshine-soft">
              {isSpeaking ? 'Pip • Speaking' : STATE_BADGE_TEXT[state]}
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleListenClick}
                disabled={accessibility.voiceMuted}
                className="inline-flex items-center gap-1 min-h-[34px] px-3 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border-2 border-on-sunshine/25 dark:border-sunshine/40 text-label-md hover:border-primary disabled:opacity-50 cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  {isSpeaking ? 'stop_circle' : 'volume_up'}
                </span>
                <span>{isSpeaking ? 'Stop Pip' : 'Hear Pip'}</span>
              </button>

              {onToggleMute && (
                <button
                  type="button"
                  onClick={() => {
                    if (!accessibility.voiceMuted) {
                      stopSpeaking();
                      setIsSpeaking(false);
                    }
                    onToggleMute();
                  }}
                  aria-pressed={accessibility.voiceMuted}
                  aria-label={accessibility.voiceMuted ? 'Muted — unmute Pip voice' : 'Voice On — mute Pip voice'}
                  className={`inline-flex items-center gap-1 min-h-[34px] px-2.5 rounded-full border-2 text-label-md cursor-pointer whitespace-nowrap ${
                    accessibility.voiceMuted
                      ? 'bg-coral-soft text-on-coral-soft border-coral'
                      : 'bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border-light-outline-variant dark:border-dark-outline-variant'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    {accessibility.voiceMuted ? 'volume_off' : 'graphic_eq'}
                  </span>
                  <span>{accessibility.voiceMuted ? 'Muted' : 'Voice On'}</span>
                </button>
              )}

              {onToggleSoundEffects && (
                <button
                  type="button"
                  onClick={onToggleSoundEffects}
                  aria-pressed={accessibility.soundEffectsEnabled}
                  aria-label={
                    accessibility.soundEffectsEnabled
                      ? 'Chimes On — turn off Pip sound chimes'
                      : 'Chimes Off — turn on Pip sound chimes'
                  }
                  className="inline-flex items-center gap-1 min-h-[34px] px-2.5 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border-2 border-light-outline-variant dark:border-dark-outline-variant text-label-md cursor-pointer whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    {accessibility.soundEffectsEnabled ? 'music_note' : 'music_off'}
                  </span>
                  <span>{accessibility.soundEffectsEnabled ? 'Chimes On' : 'Chimes Off'}</span>
                </button>
              )}

              {onToggleCaptions && (
                <button
                  type="button"
                  onClick={onToggleCaptions}
                  aria-pressed={accessibility.captionsEnabled}
                  className="inline-flex items-center gap-1 min-h-[34px] px-2.5 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border-2 border-light-outline-variant dark:border-dark-outline-variant text-label-md cursor-pointer whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    closed_caption
                  </span>
                  <span>{accessibility.captionsEnabled ? 'Captions On' : 'Captions Off'}</span>
                </button>
              )}
            </div>
          </div>

          <p className="font-headline text-title-lg text-on-sunshine-soft dark:text-sunshine-soft">
            {title}
          </p>
          <p className="text-body-md text-on-sunshine-soft dark:text-sunshine-soft">
            {message}
          </p>

          {actionLabel && onAction && (
            <div className="pt-1">
              <button
                type="button"
                onClick={onAction}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-full bg-primary text-on-primary font-label text-label-md hover:opacity-90 cursor-pointer"
              >
                <span>{actionLabel}</span>
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  arrow_forward
                </span>
              </button>
            </div>
          )}
        </div>
      </div>

      {accessibility.captionsEnabled && (
        <div
          aria-live="polite"
          className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 text-body-sm text-light-on-surface dark:text-dark-on-surface"
        >
          <span className="font-bold text-primary dark:text-primary-container mr-1.5">
            Pip Caption:
          </span>
          <span>{spokenText}</span>
        </div>
      )}
    </aside>
  );
}
