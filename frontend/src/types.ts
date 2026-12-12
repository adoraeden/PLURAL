export type NavSection =
  | 'home'
  | 'explore'
  | 'experience'
  | 'teacher-demo'
  | 'my-learning'
  | 'practice'
  | 'progress'
  | 'accessibility'
  | 'help';

export type SubjectId =
  | 'science'
  | 'biology'
  | 'physics'
  | 'math'
  | 'chemistry';

export type FormatFilter = 'all' | 'interactive-labs' | 'audio-first';

export type PipState =
  | 'welcoming'
  | 'idle'
  | 'thinking'
  | 'listening'
  | 'explaining'
  | 'encouraging'
  | 'celebrating';

export type DemoProfileId = 'maya' | 'aarav' | 'sam';

export interface SubjectTopic {
  id: string;
  title: string;
  duration: string;
  format: string;
  summary: string;
  narrationText: string;
}

export interface SubjectWorld {
  id: SubjectId;
  badgeLabel: string;
  badgeIcon: string;
  metaRight: string;
  title: string;
  description: string;
  modalitiesText: string;
  ctaLabel: string;
  imageUrl: string;
  imageAlt: string;
  featured?: boolean;
  supportsInteractiveLabs: boolean;
  supportsAudioFirst: boolean;
  colorTheme: 'coral' | 'lime' | 'sky' | 'violet' | 'pink';
  topics: SubjectTopic[];
  labTitle: string;
  labIntro: string;
  narrationSummary: string;
}

export interface PracticeQuestion {
  id: string;
  subjectId: SubjectId;
  prompt: string;
  visualHint: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  stepByStepHint: string[];
}

export interface AccessibilitySettings {
  theme: 'light' | 'dark';
  textScale: 'normal' | 'large' | 'xlarge';
  dyslexiaSpacing: boolean;
  highContrast: boolean;
  reduceMotion: boolean;
  autoTranscript: boolean;
  speechRate: number;
  voiceMuted: boolean;
  soundEffectsEnabled: boolean;
  captionsEnabled: boolean;
  preferredVoiceURI: string;
  focusSegmentsMode: boolean;
  keyboardFirstMode: boolean;
}

export interface LearnerProfile {
  name: string;
  modalityLabel: string;
  avatarUrl: string;
  accentColor: 'primary' | 'violet' | 'coral' | 'sky';
  activeDemoId?: DemoProfileId;
}

export interface LearningNote {
  id: string;
  subjectId: SubjectId;
  text: string;
  createdAt: string;
}

export interface LearnerProgress {
  visitedSubjects: SubjectId[];
  completedLabs: SubjectId[];
  completedTopics: string[];
  bookmarkedSubjects: SubjectId[];
  bookmarkedTopics: string[];
  answeredQuestions: Record<string, { selectedIndex: number; isCorrect: boolean }>;
  notes: LearningNote[];
}

export interface DemoLearnerPreset {
  id: DemoProfileId;
  name: string;
  shortName: string;
  avatarUrl: string;
  avatarAlt: string;
  accentColor: 'primary' | 'violet' | 'coral' | 'sky';
  modalityLabel: string;
  headline: string;
  summary: string;
  keySupports: string[];
  pipGreeting: string;
  pipState: PipState;
  accessibilityPatch: Partial<AccessibilitySettings>;
  teacherSnapshot: {
    overallMasteryPct: number;
    sessionsCompleted: number;
    avgSegmentMinutes: number;
    currentFocusTopic: string;
    conceptMastery: {
      subjectId: SubjectId;
      subjectName: string;
      concept: string;
      masteryPct: number;
      status: 'Strong' | 'Developing' | 'Needs Check-In';
    }[];
    progressTimeline: {
      dateLabel: string;
      activity: string;
      outcome: string;
    }[];
    supportAreas: {
      area: string;
      observation: string;
      suggestedIntervention: string;
    }[];
    pipInterventions: {
      pipState: PipState;
      moment: string;
      howPipHelped: string;
    }[];
  };
}
