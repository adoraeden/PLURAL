export interface SpeechResultAlternative {
  transcript: string
}

export interface SpeechResult {
  readonly length: number
  readonly [index: number]: SpeechResultAlternative
}

export interface SpeechResultList {
  readonly length: number
  readonly [index: number]: SpeechResult
}

export interface SpeechResultEvent extends Event {
  readonly results: SpeechResultList
}

export interface SpeechErrorEvent extends Event {
  readonly error?: string
}

export interface SpeechRecognitionLike extends EventTarget {
  lang: string
  continuous: boolean
  interimResults: boolean
  maxAlternatives: number
  start: () => void
  stop: () => void
  abort: () => void
  onstart: (() => void) | null
  onend: (() => void) | null
  onresult: ((event: SpeechResultEvent) => void) | null
  onerror: ((event: SpeechErrorEvent) => void) | null
}

export type SpeechRecognitionConstructor = new () => SpeechRecognitionLike

export function recognitionConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') {
    return null
  }
  const candidate = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor
    webkitSpeechRecognition?: SpeechRecognitionConstructor
  }
  return candidate.SpeechRecognition ?? candidate.webkitSpeechRecognition ?? null
}

export function speechRecognitionSupported(): boolean {
  return recognitionConstructor() !== null
}
