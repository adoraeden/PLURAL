export type ExplanationFormat = 'structured' | 'simplified' | 'steps'
export type ResponseMode = 'select' | 'voice'

export interface AccessibilityProfile {
  text_scale: number
  high_contrast: boolean
  reduced_motion: boolean
  read_aloud: boolean
  preferred_explanation: ExplanationFormat
  response_mode: ResponseMode
}

export interface Learner {
  id: string
  display_name: string | null
  created_at: string
  profile: AccessibilityProfile
}

export interface ProfileUpdate {
  text_scale?: number
  high_contrast?: boolean
  reduced_motion?: boolean
  read_aloud?: boolean
  preferred_explanation?: ExplanationFormat
  response_mode?: ResponseMode
}

export interface Concept {
  id: string
  title: string
  summary: string
  sort_order: number
  prerequisites: string[]
}

export interface LessonSummary {
  id: string
  concept_id: string
  concept_title: string
  title: string
}

export interface DiagramContent {
  title: string
  description: string
}

export interface LessonContent {
  structured: string
  simplified: string
  steps: string[]
  key_points: string[]
  diagram?: DiagramContent
}

export interface LessonDetail {
  concept: Concept
  lesson: {
    id: string
    concept_id: string
    title: string
    content: LessonContent
  }
}

export interface Option {
  id: string
  text: string
}

export interface Question {
  id: string
  concept_id: string
  prompt: string
  options: Option[]
  difficulty: string
}

export interface Assessment {
  subject: string
  title: string
  instructions: string
  concepts: Concept[]
  questions: Question[]
}

export interface AttemptAnswer {
  question_id: string
  selected_option_id: string
}

export interface AttemptFeedback {
  question_id: string
  concept_id: string
  selected_option_id: string
  correct_option_id: string
  is_correct: boolean
  explanation: string
  previous_mastery: number
  p_mastery: number
}

export interface MasteryEntry {
  concept_id: string
  title: string
  p_mastery: number
  attempts_count: number
  assessed: boolean
}

export interface AssessmentResult {
  results: AttemptFeedback[]
  mastery: MasteryEntry[]
}

export type InterventionKind =
  | 'simplified'
  | 'steps'
  | 'enrichment'
  | 'prerequisite'

export interface InterventionContent {
  body?: string
  key_points?: string[]
  steps?: string[]
  concept_id?: string
  title?: string
  summary?: string
}

export interface Intervention {
  id: string
  kind: InterventionKind
  title: string
  content: InterventionContent
}

export interface Assignment {
  id: string
  concept_id: string
  concept_title: string
  rule_id: string
  reason: string
  intervention: Intervention
  assigned_at: string
  completed_at: string | null
}

export interface Recommendation {
  kind: 'assessment' | 'intervention'
  rule_id: string
  reason: string
  concept: Concept | null
  p_mastery: number | null
  assignment: Assignment | null
}

export interface FollowUp {
  assignment: Assignment
  concept: Concept
  question: Question
}

export interface MasteryEvent {
  id: string
  concept_id: string
  concept_title: string
  p_mastery: number
  is_correct: boolean
  created_at: string
}

export interface Progress {
  mastery: MasteryEntry[]
  events: MasteryEvent[]
  interventions: Assignment[]
}
