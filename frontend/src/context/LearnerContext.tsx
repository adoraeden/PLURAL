import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { api, ApiError } from '../lib/api'
import { clearLearnerId, readLearnerId, writeLearnerId } from '../lib/storage'
import type { Learner, ProfileUpdate } from '../lib/types'

interface LearnerContextValue {
  learner: Learner | null
  loading: boolean
  error: string | null
  createLearner: (
    displayName: string | null,
    profile: ProfileUpdate,
  ) => Promise<Learner>
  saveProfile: (profile: ProfileUpdate) => Promise<Learner>
  clearLearner: () => void
}

const LearnerContext = createContext<LearnerContextValue | null>(null)

export function LearnerProvider({ children }: { children: ReactNode }) {
  const [learner, setLearner] = useState<Learner | null>(null)
  const [loading, setLoading] = useState(() => Boolean(readLearnerId()))
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const storedId = readLearnerId()
    if (!storedId) {
      return
    }

    let active = true
    api
      .getLearner(storedId)
      .then((loaded) => {
        if (active) {
          setLearner(loaded)
          setError(null)
        }
      })
      .catch((caught: unknown) => {
        if (!active) {
          return
        }
        if (caught instanceof ApiError && caught.status === 404) {
          clearLearnerId()
        } else {
          setError(
            'Your saved learner profile could not be loaded. You can start again or retry.',
          )
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    const root = document.documentElement
    if (!learner) {
      root.style.removeProperty('--text-scale')
      delete root.dataset.contrast
      delete root.dataset.motion
      return
    }

    const profile = learner.profile
    root.style.setProperty('--text-scale', String(profile.text_scale / 100))
    root.dataset.contrast = profile.high_contrast ? 'high' : 'normal'
    root.dataset.motion = profile.reduced_motion ? 'reduced' : 'normal'
  }, [learner])

  const createLearner = useCallback(
    async (displayName: string | null, profile: ProfileUpdate) => {
      const created = await api.createLearner(displayName)
      const withProfile =
        Object.keys(profile).length > 0
          ? await api.updateProfile(created.id, profile)
          : created
      writeLearnerId(withProfile.id)
      setLearner(withProfile)
      setError(null)
      return withProfile
    },
    [],
  )

  const saveProfile = useCallback(
    async (profile: ProfileUpdate) => {
      if (!learner) {
        throw new Error('No learner profile is loaded.')
      }
      const updated = await api.updateProfile(learner.id, profile)
      setLearner(updated)
      return updated
    },
    [learner],
  )

  const clearLearner = useCallback(() => {
    clearLearnerId()
    setLearner(null)
    setError(null)
  }, [])

  const value = useMemo(
    () => ({
      learner,
      loading,
      error,
      createLearner,
      saveProfile,
      clearLearner,
    }),
    [learner, loading, error, createLearner, saveProfile, clearLearner],
  )

  return (
    <LearnerContext.Provider value={value}>{children}</LearnerContext.Provider>
  )
}

export function useLearner(): LearnerContextValue {
  const context = useContext(LearnerContext)
  if (!context) {
    throw new Error('useLearner must be used inside LearnerProvider')
  }
  return context
}
