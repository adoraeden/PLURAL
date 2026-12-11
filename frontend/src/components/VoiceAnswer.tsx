import { useEffect, useRef, useState } from 'react'
import {
  recognitionConstructor,
  type SpeechRecognitionLike,
} from '../lib/speech'
import type { Option } from '../lib/types'

const numberWords = [
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
]

const ordinalWords = [
  'first',
  'second',
  'third',
  'fourth',
  'fifth',
  'sixth',
  'seventh',
  'eighth',
]

function normalise(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
}

function matchOption(transcript: string, options: Option[]): Option | null {
  const text = normalise(transcript)
  const words = text.split(' ').filter(Boolean)

  for (let index = 0; index < options.length; index += 1) {
    const label = String(index + 1)
    if (words.includes(label)) {
      return options[index]
    }
    if (words.includes(numberWords[index])) {
      return options[index]
    }
    if (words.includes(ordinalWords[index])) {
      return options[index]
    }
    const name = normalise(options[index].text)
    if (name.length >= 3 && text.includes(name)) {
      return options[index]
    }
  }
  return null
}

interface VoiceAnswerProps {
  options: Option[]
  onSelect: (optionId: string) => void
  label?: string
}

type VoiceState = 'idle' | 'listening' | 'heard' | 'unmatched' | 'recorded'

export function VoiceAnswer({
  options,
  onSelect,
  label = 'Answer by voice',
}: VoiceAnswerProps) {
  const [state, setState] = useState<VoiceState>('idle')
  const [transcript, setTranscript] = useState('')
  const [matched, setMatched] = useState<Option | null>(null)
  const [message, setMessage] = useState('')
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null)

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort()
      recognitionRef.current = null
    }
  }, [])

  function start() {
    const Constructor = recognitionConstructor()
    if (!Constructor) {
      setState('unmatched')
      setMessage(
        'Voice answers are not available in this browser. Choose an answer below.',
      )
      return
    }

    recognitionRef.current?.abort()
    const recognition = new Constructor()
    recognition.lang = 'en-GB'
    recognition.continuous = false
    recognition.interimResults = false
    recognition.maxAlternatives = 1

    recognition.onstart = () => {
      setState('listening')
      setTranscript('')
      setMatched(null)
      setMessage('Listening. Say the option number or its name.')
    }

    recognition.onresult = (event) => {
      const result = event.results[0]?.[0]
      const heard = result?.transcript?.trim() ?? ''
      setTranscript(heard)
      const option = matchOption(heard, options)
      if (option) {
        setMatched(option)
        setState('heard')
        setMessage(
          `I heard “${heard}”. That matches option ${
            options.indexOf(option) + 1
          }: ${option.text}. Confirm to use this answer.`,
        )
      } else {
        setMatched(null)
        setState('unmatched')
        setMessage(
          `I heard “${heard}” but could not match it to an option. Try again and say the number.`,
        )
      }
    }

    recognition.onerror = (event) => {
      const code = event.error ?? 'unknown'
      setState('unmatched')
      setMatched(null)
      setMessage(
        code === 'not-allowed' || code === 'service-not-allowed'
          ? 'Microphone permission was not granted. You can still choose an answer below.'
          : 'The voice answer could not be heard. Try again, or choose an answer below.',
      )
    }

    recognition.onend = () => {
      // Keep the confirmation visible if a result arrived.
      setState((current) =>
        current === 'listening' ? 'idle' : current,
      )
    }

    recognitionRef.current = recognition
    try {
      recognition.start()
    } catch {
      setState('unmatched')
      setMessage(
        'Voice answers could not start. Choose an answer below, or try again.',
      )
    }
  }

  function stop() {
    recognitionRef.current?.stop()
    setState((current) => (current === 'listening' ? 'idle' : current))
    setMessage('Stopped listening. You can try again or choose an answer below.')
  }

  function confirm() {
    if (!matched) {
      return
    }
    onSelect(matched.id)
    setState('recorded')
    setMessage(
      `Recorded option ${options.indexOf(matched) + 1}: ${matched.text}. You can still change it.`,
    )
    setMatched(null)
    setTranscript('')
  }

  const hasMessage = message.length > 0

  return (
    <div className="mt-4 rounded-xl border border-dashed border-line bg-paper p-4">
      <div className="flex flex-wrap items-center gap-3">
        {state === 'listening' ? (
          <button
            type="button"
            onClick={stop}
            className="inline-flex items-center gap-2 rounded-lg border border-ink bg-surface px-4 py-2 text-sm font-semibold text-ink"
          >
            <span aria-hidden="true">◼</span> Stop listening
          </button>
        ) : (
          <button
            type="button"
            onClick={start}
            className="inline-flex items-center gap-2 rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink hover:border-ink-soft"
          >
            <span aria-hidden="true">◉</span> {label}
          </button>
        )}
        <p className="text-sm text-ink-soft">
          Voice never submits by itself. You confirm first, and the microphone
          only listens when you start it.
        </p>
      </div>

      <div
        role="status"
        aria-live="polite"
        className={`mt-3 text-sm ${hasMessage ? 'text-ink' : 'sr-only'}`}
      >
        {message}
      </div>

      {state === 'heard' && matched ? (
        <div className="mt-3 rounded-lg border border-line bg-surface p-3">
          <p className="text-sm text-ink-soft">
            Heard: <span className="font-semibold text-ink">“{transcript}”</span>
          </p>
          <p className="mt-1 font-bold text-ink">
            Option {options.indexOf(matched) + 1}: {matched.text}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={confirm}
              className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark"
            >
              Use this answer
            </button>
            <button
              type="button"
              onClick={start}
              className="rounded-lg border border-line bg-paper px-4 py-2 text-sm font-semibold text-ink hover:border-ink-soft"
            >
              Try again
            </button>
          </div>
        </div>
      ) : null}

      {state === 'unmatched' ? (
        <button
          type="button"
          onClick={start}
          className="mt-3 rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink hover:border-ink-soft"
        >
          Try the voice answer again
        </button>
      ) : null}
    </div>
  )
}
