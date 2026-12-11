import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useLearner } from '../context/LearnerContext'

export function RequireLearner({ children }: { children: ReactNode }) {
  const { learner, loading } = useLearner()

  if (loading) {
    return (
      <section className="mx-auto w-full max-w-3xl px-5 py-16 sm:px-8">
        <p role="status" className="text-ink-soft">
          Loading your learning space…
        </p>
      </section>
    )
  }

  if (!learner) {
    return <Navigate to="/start" replace />
  }

  return <>{children}</>
}
