const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '/api').replace(/\/$/, '');

export interface ApiLearner {
  id: string;
  display_name: string | null;
  created_at: string;
  profile: {
    text_scale: number;
    high_contrast: boolean;
    reduced_motion: boolean;
    read_aloud: boolean;
    preferred_explanation: 'structured' | 'simplified' | 'steps';
    response_mode: 'select' | 'voice';
  };
}

export interface ApiConcept {
  id: string;
  title: string;
  summary: string;
  sort_order: number;
  prerequisites: string[];
}

export interface ApiLesson {
  concept: ApiConcept;
  lesson: {
    id: string;
    concept_id: string;
    title: string;
    content: {
      structured?: string;
      simplified?: string;
      steps?: string[];
      key_points?: string[];
      diagram?: { title: string; description: string } | null;
    };
  };
}

export interface ApiQuestion {
  id: string;
  concept_id: string;
  prompt: string;
  options: { id: string; text: string }[];
  difficulty: string;
}

export interface ApiAssessment {
  subject: string;
  title: string;
  instructions: string;
  concepts: ApiConcept[];
  questions: ApiQuestion[];
}

export interface ApiAttemptFeedback {
  question_id: string;
  concept_id: string;
  selected_option_id: string;
  correct_option_id: string;
  is_correct: boolean;
  explanation: string;
  previous_mastery: number;
  p_mastery: number;
}

export interface ApiMastery {
  concept_id: string;
  title: string;
  p_mastery: number;
  attempts_count: number;
  assessed: boolean;
}

export interface ApiAssignment {
  id: string;
  concept_id: string;
  concept_title: string;
  rule_id: string;
  reason: string;
  intervention: {
    id: string;
    kind: string;
    title: string;
    content: Record<string, unknown>;
  };
  assigned_at: string;
  completed_at: string | null;
}

export interface ApiRecommendation {
  kind: 'assessment' | 'intervention';
  rule_id: string;
  reason: string;
  concept: ApiConcept | null;
  p_mastery: number | null;
  assignment: ApiAssignment | null;
}

export interface ApiFollowUp {
  assignment: ApiAssignment;
  concept: ApiConcept;
  question: ApiQuestion;
}

export interface ApiProgress {
  mastery: ApiMastery[];
  events: {
    id: string;
    concept_id: string;
    concept_title: string;
    p_mastery: number;
    is_correct: boolean;
    created_at: string;
  }[];
  interventions: ApiAssignment[];
}

interface ApiErrorBody {
  detail?: string | { msg?: string }[];
}

export class ApiError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: {
        ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
        ...init?.headers,
      },
    });
  } catch {
    throw new Error('PLURAL could not reach the learning server. Check that the backend is running.');
  }

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const body = (await response.json()) as ApiErrorBody;
      if (typeof body.detail === 'string') message = body.detail;
      else if (Array.isArray(body.detail)) message = body.detail.map((item) => item.msg).filter(Boolean).join(', ') || message;
    } catch {
      // Keep the HTTP status message when the response is not JSON.
    }
    throw new ApiError(message, response.status);
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

const json = (body: unknown): RequestInit => ({
  method: 'POST',
  body: JSON.stringify(body),
});

export const pluralApi = {
  createLearner: (displayName?: string) =>
    request<ApiLearner>('/learners', json({ display_name: displayName || null })),

  getLearner: (learnerId: string) =>
    request<ApiLearner>(`/learners/${encodeURIComponent(learnerId)}`),

  updateProfile: (learnerId: string, profile: Partial<ApiLearner['profile']> & { display_name?: string }) =>
    request<ApiLearner>(`/learners/${encodeURIComponent(learnerId)}/profile`, {
      method: 'PATCH',
      body: JSON.stringify(profile),
    }),

  getConcepts: () => request<ApiConcept[]>('/concepts'),

  getLesson: (conceptId: string) =>
    request<ApiLesson>(`/lessons/${encodeURIComponent(conceptId)}`),

  getElectricityAssessment: () =>
    request<ApiAssessment>('/assessments/electricity'),

  submitElectricityAssessment: (
    learnerId: string,
    answers: { question_id: string; selected_option_id: string }[],
    responseMode: 'select' | 'voice' = 'select',
  ) =>
    request<{ results: ApiAttemptFeedback[]; mastery: ApiMastery[] }>(
      '/assessments/electricity/submit',
      json({ learner_id: learnerId, answers, response_mode: responseMode }),
    ),

  submitAttempt: (
    learnerId: string,
    questionId: string,
    selectedOptionId: string,
    responseMode: 'select' | 'voice' = 'select',
  ) =>
    request<ApiAttemptFeedback>(
      '/attempts',
      json({
        learner_id: learnerId,
        question_id: questionId,
        selected_option_id: selectedOptionId,
        response_mode: responseMode,
      }),
    ),

  getMastery: (learnerId: string) =>
    request<ApiMastery[]>(`/learners/${encodeURIComponent(learnerId)}/mastery`),

  getRecommendation: (learnerId: string) =>
    request<ApiRecommendation>(
      `/learners/${encodeURIComponent(learnerId)}/recommendation`,
      { method: 'POST' },
    ),

  completeIntervention: (learnerId: string, assignmentId: string) =>
    request<ApiAssignment>(
      `/learners/${encodeURIComponent(learnerId)}/interventions/${encodeURIComponent(assignmentId)}/complete`,
      { method: 'PATCH' },
    ),

  getFollowUp: (learnerId: string, assignmentId: string) =>
    request<ApiFollowUp>(
      `/learners/${encodeURIComponent(learnerId)}/interventions/${encodeURIComponent(assignmentId)}/follow-up`,
    ),

  getProgress: (learnerId: string) =>
    request<ApiProgress>(`/learners/${encodeURIComponent(learnerId)}/progress`),
};
