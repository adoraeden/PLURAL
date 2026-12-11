const LEARNER_KEY = 'plural.learnerId'

export function readLearnerId(): string | null {
  try {
    return window.localStorage.getItem(LEARNER_KEY)
  } catch {
    return null
  }
}

export function writeLearnerId(learnerId: string): void {
  try {
    window.localStorage.setItem(LEARNER_KEY, learnerId)
  } catch {
    // A blocked localStorage should not break the journey.
  }
}

export function clearLearnerId(): void {
  try {
    window.localStorage.removeItem(LEARNER_KEY)
  } catch {
    // Ignore storage failures.
  }
}
