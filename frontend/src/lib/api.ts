import type {
  Assessment,
  AssessmentResult,
  Assignment,
  AttemptAnswer,
  AttemptFeedback,
  Concept,
  FollowUp,
  Learner,
  LessonDetail,
  LessonSummary,
  MasteryEntry,
  ProfileUpdate,
  Progress,
  Recommendation,
  ResponseMode,
} from './types'

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000'

export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...init?.headers,
      },
    })
  } catch {
    throw new ApiError(
      'PLURAL could not reach the learning service. Check your connection and try again.',
      0,
    )
  }

  if (!response.ok) {
    let detail = 'Something went wrong. Please try again.'
    try {
      const body = (await response.json()) as { detail?: unknown }
      if (typeof body.detail === 'string') {
        detail = body.detail
      }
    } catch {
      // Keep the generic message when the body is not JSON.
    }
    throw new ApiError(detail, response.status)
  }

  return (await response.json()) as T
}

export const api = {
  createLearner: (displayName: string | null) =>
    request<Learner>('/api/learners', {
      method: 'POST',
      body: JSON.stringify({ display_name: displayName }),
    }),

  getLearner: (learnerId: string) =>
    request<Learner>(`/api/learners/${encodeURIComponent(learnerId)}`),

  updateProfile: (learnerId: string, profile: ProfileUpdate) =>
    request<Learner>(`/api/learners/${encodeURIComponent(learnerId)}/profile`, {
      method: 'PATCH',
      body: JSON.stringify(profile),
    }),

  getConcepts: () => request<Concept[]>('/api/concepts'),

  getLessons: () => request<LessonSummary[]>('/api/lessons'),

  getLesson: (conceptId: string) =>
    request<LessonDetail>(`/api/lessons/${encodeURIComponent(conceptId)}`),

  getAssessment: () => request<Assessment>('/api/assessments/electricity'),

  submitAssessment: (
    learnerId: string,
    answers: AttemptAnswer[],
    responseMode: ResponseMode = 'select',
  ) =>
    request<AssessmentResult>('/api/assessments/electricity/submit', {
      method: 'POST',
      body: JSON.stringify({
        learner_id: learnerId,
        response_mode: responseMode,
        answers,
      }),
    }),

  getMastery: (learnerId: string) =>
    request<MasteryEntry[]>(
      `/api/learners/${encodeURIComponent(learnerId)}/mastery`,
    ),

  getRecommendation: (learnerId: string) =>
    request<Recommendation>(
      `/api/learners/${encodeURIComponent(learnerId)}/recommendation`,
      { method: 'POST' },
    ),

  getIntervention: (learnerId: string, assignmentId: string) =>
    request<Assignment>(
      `/api/learners/${encodeURIComponent(
        learnerId,
      )}/interventions/${encodeURIComponent(assignmentId)}`,
    ),

  completeIntervention: (learnerId: string, assignmentId: string) =>
    request<Assignment>(
      `/api/learners/${encodeURIComponent(
        learnerId,
      )}/interventions/${encodeURIComponent(assignmentId)}/complete`,
      { method: 'PATCH' },
    ),

  getFollowUp: (learnerId: string, assignmentId: string) =>
    request<FollowUp>(
      `/api/learners/${encodeURIComponent(
        learnerId,
      )}/interventions/${encodeURIComponent(assignmentId)}/follow-up`,
    ),

  submitAttempt: (
    learnerId: string,
    questionId: string,
    selectedOptionId: string,
    responseMode: ResponseMode = 'select',
  ) =>
    request<AttemptFeedback>('/api/attempts', {
      method: 'POST',
      body: JSON.stringify({
        learner_id: learnerId,
        question_id: questionId,
        selected_option_id: selectedOptionId,
        response_mode: responseMode,
      }),
    }),

  getProgress: (learnerId: string) =>
    request<Progress>(`/api/learners/${encodeURIComponent(learnerId)}/progress`),
}
