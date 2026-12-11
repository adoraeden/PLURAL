import { useEffect, useState } from 'react'

interface ReadAloudProps {
  text: string
  label?: string
}

export function ReadAloud({ text, label = 'Read this aloud' }: ReadAloudProps) {
  const supported =
    typeof window !== 'undefined' && 'speechSynthesis' in window
  const [speaking, setSpeaking] = useState(false)

  useEffect(() => {
    if (!supported) {
      return
    }
    return () => {
      window.speechSynthesis.cancel()
    }
  }, [supported])

  useEffect(() => {
    if (supported && speaking) {
      window.speechSynthesis.cancel()
      setSpeaking(false)
    }
    // Stop stale audio when the visible explanation changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text])

  if (!supported) {
    return (
      <p className="text-sm text-ink-soft">
        Read aloud is not available in this browser. The written explanation
        below contains the same information.
      </p>
    )
  }

  function toggle() {
    if (speaking) {
      window.speechSynthesis.cancel()
      setSpeaking(false)
      return
    }

    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'en-GB'
    utterance.rate = 0.95
    utterance.onend = () => setSpeaking(false)
    utterance.onerror = () => setSpeaking(false)
    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(utterance)
    setSpeaking(true)
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={speaking}
      className="inline-flex items-center gap-2 rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink hover:border-ink-soft"
    >
      <span aria-hidden="true">{speaking ? '◼' : '▶'}</span>
      {speaking ? 'Stop reading' : label}
    </button>
  )
}
