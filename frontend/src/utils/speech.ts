export type PipSoundCue = 'greet' | 'hint' | 'celebrate' | 'listen' | 'tap';

export interface SpeakOptions {
  rate?: number;
  pitch?: number;
  muted?: boolean;
  preferredVoiceURI?: string;
  onStart?: () => void;
  onEnd?: () => void;
}

const FRIENDLY_VOICE_KEYWORDS = [
  'samantha',
  'aria',
  'jenny',
  'karen',
  'moira',
  'tessa',
  'serena',
  'victoria',
  'allison',
  'ava',
  'emma',
  'sonia',
  'zira',
  'shelley',
  'sandy',
  'google uk english female',
  'google us english',
  'natural',
  'neural',
  'enhanced',
  'premium',
  'female',
];

const DEPRIORITIZED_VOICE_KEYWORDS = [
  'david',
  'mark',
  'fred',
  'ralph',
  'albert',
  'bruce',
  'junior',
  'zarvox',
  'trinoids',
  'whisper',
  'boing',
  'bubbles',
  'google uk english male',
  'microsoft david',
];

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function getEnglishVoices(): SpeechSynthesisVoice[] {
  if (!isSpeechSupported()) return [];
  const voices = window.speechSynthesis.getVoices();
  const english = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
  return english.length > 0 ? english : voices;
}

function scoreVoice(voice: SpeechSynthesisVoice): number {
  const name = `${voice.name} ${voice.voiceURI}`.toLowerCase();
  let score = 0;

  if (voice.lang.toLowerCase().startsWith('en-us') || voice.lang.toLowerCase().startsWith('en-gb')) {
    score += 20;
  } else if (voice.lang.toLowerCase().startsWith('en')) {
    score += 12;
  }

  for (const kw of FRIENDLY_VOICE_KEYWORDS) {
    if (name.includes(kw)) {
      score += 25;
    }
  }

  for (const bad of DEPRIORITIZED_VOICE_KEYWORDS) {
    if (name.includes(bad)) {
      score -= 30;
    }
  }

  if (voice.localService) {
    score += 4;
  }

  return score;
}

export function selectFriendlyPipVoice(preferredVoiceURI?: string): SpeechSynthesisVoice | null {
  const voices = getEnglishVoices();
  if (voices.length === 0) return null;

  if (preferredVoiceURI) {
    const exact = voices.find((v) => v.voiceURI === preferredVoiceURI);
    if (exact) return exact;
  }

  const ranked = [...voices].sort((a, b) => scoreVoice(b) - scoreVoice(a));
  return ranked[0] ?? null;
}

export function subscribeToVoices(callback: (voices: SpeechSynthesisVoice[]) => void): () => void {
  if (!isSpeechSupported()) return () => {};
  const notify = () => callback(getEnglishVoices());
  notify();
  window.speechSynthesis.addEventListener?.('voiceschanged', notify);
  return () => {
    window.speechSynthesis.removeEventListener?.('voiceschanged', notify);
  };
}

export function stopSpeaking(): void {
  if (isSpeechSupported()) {
    window.speechSynthesis.cancel();
  }
}

/**
 * Speaks text on explicit user action (never autoplay).
 * Supports both legacy positional signature and options object for backward compatibility.
 */
export function speakText(
  text: string,
  rateOrOptions: number | SpeakOptions = 1,
  onStart?: () => void,
  onEnd?: () => void
): boolean {
  const opts: SpeakOptions =
    typeof rateOrOptions === 'number'
      ? { rate: rateOrOptions, onStart, onEnd }
      : rateOrOptions;

  if (opts.muted || !isSpeechSupported()) {
    opts.onEnd?.();
    return false;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  const chosenVoice = selectFriendlyPipVoice(opts.preferredVoiceURI);

  if (chosenVoice) {
    utterance.voice = chosenVoice;
    utterance.lang = chosenVoice.lang || 'en-US';
  } else {
    utterance.lang = 'en-US';
  }

  utterance.rate = Math.min(1.5, Math.max(0.65, opts.rate ?? 1));
  // Gently warmer pitch so Pip sounds friendly rather than monotone
  utterance.pitch = opts.pitch ?? 1.08;

  utterance.onstart = () => {
    opts.onStart?.();
  };
  utterance.onend = () => {
    opts.onEnd?.();
  };
  utterance.onerror = () => {
    opts.onEnd?.();
  };

  window.speechSynthesis.speak(utterance);
  return true;
}

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

/**
 * Optional, soft interaction sound effects for Pip (only triggered by user click, respects mute & soundEffectsEnabled).
 */
export function playPipSound(cue: PipSoundCue, enabled = true): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const sequences: Record<PipSoundCue, { freq: number; delay: number; dur: number }[]> = {
    greet: [
      { freq: 523.25, delay: 0, dur: 0.11 },
      { freq: 659.25, delay: 0.08, dur: 0.14 },
    ],
    hint: [
      { freq: 440, delay: 0, dur: 0.1 },
      { freq: 587.33, delay: 0.09, dur: 0.13 },
    ],
    celebrate: [
      { freq: 523.25, delay: 0, dur: 0.09 },
      { freq: 659.25, delay: 0.08, dur: 0.09 },
      { freq: 783.99, delay: 0.16, dur: 0.18 },
    ],
    listen: [{ freq: 493.88, delay: 0, dur: 0.11 }],
    tap: [{ freq: 587.33, delay: 0, dur: 0.07 }],
  };

  const notes = sequences[cue];
  notes.forEach((n) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(n.freq, now + n.delay);

    gain.gain.setValueAtTime(0.0001, now + n.delay);
    gain.gain.exponentialRampToValueAtTime(0.045, now + n.delay + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + n.delay + n.dur);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + n.delay);
    osc.stop(now + n.delay + n.dur + 0.02);
  });
}
