import type { ReactNode } from 'react'

export type PipMood = 'welcome' | 'teaching' | 'thinking' | 'celebrating' | 'gentle'

const moodCopy: Record<PipMood, string> = {
  welcome: 'Ready to explore together?',
  teaching: 'Let’s take this one step at a time.',
  thinking: 'Take your time. There is no rush.',
  celebrating: 'You made progress. Nice work!',
  gentle: 'It is okay to try another way.',
}

type PipProps = {
  mood?: PipMood
  message?: ReactNode
  compact?: boolean
  className?: string
}

export function Pip({ mood = 'welcome', message, compact = false, className = '' }: PipProps) {
  return (
    <aside
      className={`pip-card pip-card-${mood} ${compact ? 'pip-card-compact' : ''} ${className}`.trim()}
      aria-label="Pip, your optional learning companion"
    >
      <div className="pip-avatar" aria-hidden="true">
        <svg viewBox="0 0 96 96" role="presentation">
          <path d="M48 7c22.6 0 39 15.8 39 37.5S70.6 86 48 86 9 66.2 9 44.5 25.4 7 48 7Z" fill="#F5B800" stroke="#181C1B" strokeWidth="3" />
          <path d="M20 35c-8-9-13-7-13 1 0 7 6 11 14 10M76 35c8-9 13-7 13 1 0 7-6 11-14 10" fill="#F5B800" stroke="#181C1B" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="35" cy="43" rx="4" ry="5" fill="#181C1B" />
          <ellipse cx="61" cy="43" rx="4" ry="5" fill="#181C1B" />
          <path d="M38 58c6 7 14 7 20 0" fill="none" stroke="#181C1B" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="25" cy="55" r="5" fill="#D63E2C" opacity=".75" />
          <circle cx="71" cy="55" r="5" fill="#D63E2C" opacity=".75" />
          <path d="M47 7c-1-5 2-7 6-6" stroke="#181C1B" strokeWidth="3" strokeLinecap="round" />
          <path d="m57 5 5-3" stroke="#181C1B" strokeWidth="3" strokeLinecap="round" />
        </svg>
      </div>
      <div className="pip-copy">
        <span className="pip-name">Pip <span aria-hidden="true">✦</span></span>
        <p>{message ?? moodCopy[mood]}</p>
      </div>
    </aside>
  )
}
