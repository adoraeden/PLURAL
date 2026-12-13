import { useEffect, useState } from 'react';
import {
  AccessibilitySettings,
  DemoProfileId,
  FormatFilter,
  LearnerProfile,
  LearnerProgress,
  NavSection,
  SubjectId,
} from './types';
import { MAYA_AVATAR_URL, SUBJECT_WORLDS } from './data/subjects';
import { DEMO_LEARNER_PRESETS } from './data/demoProfiles';
import { stopSpeaking } from './utils/speech';
import { ApiError, ApiLearner, pluralApi } from './lib/api';
import { Sidebar } from './components/Sidebar';
import { LearnerOnboarding } from './components/LearnerOnboarding';
import { ExploreView } from './components/ExploreView';
import { SubjectSpaceView } from './components/SubjectSpaceView';
import { HomeView, MyLearningView } from './components/HomeAndLearningViews';
import { PracticeView, ProgressView } from './components/PracticeAndProgressViews';
import { ExperiencePluralView } from './components/ExperiencePluralView';
import { TeacherDemoView } from './components/TeacherDemoView';
import {
  AboutModal,
  AccessibilityView,
  HelpPipView,
  PreferencesModal,
} from './components/SupportAndModals';

const LEARNER_ID_KEY = 'plural_api_learner_id_v1';
const ONBOARDING_KEY = 'plural_onboarding_complete_v1';

const STORAGE_KEYS = {
  profile: 'plural_learner_profile_v1',
  accessibility: 'plural_accessibility_v1',
  progress: 'plural_progress_v1',
};

const DEFAULT_PROFILE: LearnerProfile = {
  name: 'Maya Lin',
  modalityLabel: 'Visual + Guided',
  avatarUrl: MAYA_AVATAR_URL,
  accentColor: 'primary',
  activeDemoId: 'maya',
};

const DEFAULT_ACCESSIBILITY: AccessibilitySettings = {
  theme: 'light',
  textScale: 'normal',
  dyslexiaSpacing: false,
  highContrast: false,
  reduceMotion: false,
  autoTranscript: false,
  speechRate: 1.0,
  voiceMuted: false,
  soundEffectsEnabled: true,
  captionsEnabled: true,
  preferredVoiceURI: '',
  focusSegmentsMode: false,
  keyboardFirstMode: false,
};

const DEFAULT_PROGRESS: LearnerProgress = {
  visitedSubjects: ['biology'],
  completedLabs: [],
  completedTopics: [],
  bookmarkedSubjects: ['biology'],
  bookmarkedTopics: [],
  answeredQuestions: {},
  notes: [],
};

function readStoredValue(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStoredValue(key: string, value: string): boolean {
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

function loadFromStorage<T>(key: string, fallback: T): T {
  const raw = readStoredValue(key);
  if (!raw) return fallback;
  try {
    return { ...fallback, ...JSON.parse(raw) };
  } catch {
    return fallback;
  }
}

// Share the in-flight request so concurrent callers await the same learner connection.
let learnerConnection: Promise<ApiLearner> | null = null;

function connectLearner(displayName: string): Promise<ApiLearner> {
  if (!learnerConnection) {
    learnerConnection = (async () => {
      const savedId = readStoredValue(LEARNER_ID_KEY);
      let learner: ApiLearner;

      if (savedId) {
        try {
          learner = await pluralApi.getLearner(savedId);
        } catch (error) {
          // Only a genuinely missing record should create a replacement.
          if (!(error instanceof ApiError) || error.status !== 404) throw error;
          learner = await pluralApi.createLearner(displayName);
        }
      } else {
        learner = await pluralApi.createLearner(displayName);
      }

      writeStoredValue(LEARNER_ID_KEY, learner.id);
      return learner;
    })().finally(() => {
      learnerConnection = null;
    });
  }

  return learnerConnection;
}

export default function App() {
  const [activeNav, setActiveNav] = useState<NavSection>('experience');
  const [activeSubjectId, setActiveSubjectId] = useState<SubjectId | null>(null);
  const [exploreFilter, setExploreFilter] = useState<FormatFilter>('all');
  const [practiceSubjectFilter, setPracticeSubjectFilter] = useState<SubjectId | 'all'>('all');
  const [teacherDemoLearnerId, setTeacherDemoLearnerId] = useState<DemoProfileId>('maya');
  const [showcaseLearnerId, setShowcaseLearnerId] = useState<DemoProfileId>('maya');
  const [showcaseAccessibility, setShowcaseAccessibility] = useState<AccessibilitySettings>(DEFAULT_ACCESSIBILITY);

  const [apiLearnerId, setApiLearnerId] = useState<string | null>(() => readStoredValue(LEARNER_ID_KEY));
  const [learnerStatus, setLearnerStatus] = useState<'loading' | 'ready' | 'error'>( 'loading' );
  const [learnerError, setLearnerError] = useState<string | null>(null);



  const [onboardingComplete, setOnboardingComplete] = useState(() => readStoredValue(ONBOARDING_KEY) === 'true');

  const [showPreferences, setShowPreferences] = useState(false);
  const [showAbout, setShowAbout] = useState(false);

  const [profile, setProfile] = useState<LearnerProfile>(() =>
    loadFromStorage(STORAGE_KEYS.profile, DEFAULT_PROFILE)
  );
  const [accessibility, setAccessibility] = useState<AccessibilitySettings>(() =>
    loadFromStorage(STORAGE_KEYS.accessibility, DEFAULT_ACCESSIBILITY)
  );
  const [progress, setProgress] = useState<LearnerProgress>(() =>
    loadFromStorage(STORAGE_KEYS.progress, DEFAULT_PROGRESS)
  );

  // Create or restore the server learner only after first-run identity setup.
  useEffect(() => {
    if (!onboardingComplete) return;
    let cancelled = false;
    const runLearnerConnection = async () => {
      try {
        const learner = await connectLearner(profile.name);
        if (cancelled) return;
        setApiLearnerId(learner.id);
        setLearnerStatus('ready');
        setLearnerError(null);
      } catch (error) {
        if (cancelled) return;
        setLearnerStatus('error');
        setLearnerError(error instanceof Error ? error.message : 'Could not connect learner profile.');
      }
    };
    void runLearnerConnection();
    return () => { cancelled = true; };
  }, [onboardingComplete, profile.name]);

  // Keep the server-side learner identity and supported accessibility preferences aligned.
  useEffect(() => {
    if (!apiLearnerId || learnerStatus !== 'ready') return;
    let cancelled = false;
    const syncProfile = async () => {
      try {
        await pluralApi.updateProfile(apiLearnerId, {
          display_name: profile.name.trim(),
          text_scale:
            accessibility.textScale === 'xlarge'
              ? 130
              : accessibility.textScale === 'large'
                ? 115
                : 100,
          high_contrast: accessibility.highContrast,
          reduced_motion: accessibility.reduceMotion,
          read_aloud: !accessibility.voiceMuted,
          preferred_explanation:
            profile.modalityLabel === 'Step-by-Step'
              ? 'steps'
              : profile.modalityLabel === 'Audio-First'
                ? 'simplified'
                : 'structured',
          response_mode: 'select',
        });
      } catch (error) {
        if (!cancelled) {
          setLearnerError(
            error instanceof Error ? error.message : 'Could not sync learner preferences.'
          );
        }
      }
    };
    void syncProfile();
    return () => { cancelled = true; };
  }, [apiLearnerId, learnerStatus, profile.name, profile.modalityLabel, accessibility]);

  // Persist local state
  useEffect(() => {
    try {
      writeStoredValue(STORAGE_KEYS.profile, JSON.stringify(profile));
    } catch {
      // Ignore quota errors
    }
  }, [profile]);

  useEffect(() => {
    try {
      writeStoredValue(STORAGE_KEYS.accessibility, JSON.stringify(accessibility));
    } catch {
      // Ignore quota errors
    }
  }, [accessibility]);

  useEffect(() => {
    try {
      writeStoredValue(STORAGE_KEYS.progress, JSON.stringify(progress));
    } catch {
      // Ignore quota errors
    }
  }, [progress]);

  // Apply live accessibility & theme classes to document root
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', accessibility.theme === 'dark');
    root.classList.toggle('text-scale-large', accessibility.textScale === 'large');
    root.classList.toggle('text-scale-xlarge', accessibility.textScale === 'xlarge');
    root.classList.toggle('dyslexia-spacing', accessibility.dyslexiaSpacing);
    root.classList.toggle('high-contrast', accessibility.highContrast);
    root.classList.toggle('reduce-motion', accessibility.reduceMotion);
    root.classList.toggle('keyboard-first', accessibility.keyboardFirstMode);
  }, [accessibility]);

  const handleCompleteOnboarding = (
    nextProfile: LearnerProfile,
    accessibilityPatch: Partial<AccessibilitySettings>
  ) => {
    setProfile(nextProfile);
    setAccessibility((prev) => ({ ...prev, ...accessibilityPatch }));
    try {
      writeStoredValue(ONBOARDING_KEY, 'true');
    } catch {
      // The learner can still continue if browser storage is unavailable.
    }
    setOnboardingComplete(true);
  };

  const handleUpdateAccessibility = (patch: Partial<AccessibilitySettings>) => {
    setAccessibility((prev) => ({ ...prev, ...patch }));
  };

  const handleSelectDemoProfile = (demoId: DemoProfileId) => {
    stopSpeaking();
    const preset = DEMO_LEARNER_PRESETS.find((p) => p.id === demoId);
    if (!preset) return;

    // Showcase personas are fictional previews, not the signed-in/local learner.
    setShowcaseLearnerId(preset.id);
    setShowcaseAccessibility({
      ...DEFAULT_ACCESSIBILITY,
      ...preset.accessibilityPatch,
    });
  };

  const handleSelectNav = (nav: NavSection) => {
    stopSpeaking();
    setActiveSubjectId(null);
    setActiveNav(nav);
    if (nav === 'practice') {
      setPracticeSubjectFilter('all');
    }
  };

  const handleEnterSubject = (subjectId: SubjectId) => {
    stopSpeaking();
    setActiveSubjectId(subjectId);
    setActiveNav('explore');
    setProgress((prev) => ({
      ...prev,
      visitedSubjects: [
        subjectId,
        ...prev.visitedSubjects.filter((id) => id !== subjectId),
      ],
    }));
  };

  const handleExploreWithFilter = (filter: FormatFilter) => {
    stopSpeaking();
    setActiveSubjectId(null);
    setExploreFilter(filter);
    setActiveNav('explore');
  };

  const handleGoToPracticeForSubject = (subjectId: SubjectId) => {
    stopSpeaking();
    setActiveSubjectId(null);
    setPracticeSubjectFilter(subjectId);
    setActiveNav('practice');
  };

  const handleOpenTeacherDemoForProfile = (id: DemoProfileId) => {
    stopSpeaking();
    setActiveSubjectId(null);
    setTeacherDemoLearnerId(id);
    setActiveNav('teacher-demo');
  };

  const handleOpenExperienceForProfile = (id: DemoProfileId) => {
    handleSelectDemoProfile(id);
    setActiveSubjectId(null);
    setActiveNav('experience');
  };

  const handleToggleBookmarkSubject = (subjectId: SubjectId) => {
    setProgress((prev) => {
      const exists = prev.bookmarkedSubjects.includes(subjectId);
      return {
        ...prev,
        bookmarkedSubjects: exists
          ? prev.bookmarkedSubjects.filter((id) => id !== subjectId)
          : [...prev.bookmarkedSubjects, subjectId],
      };
    });
  };

  const handleToggleCompleteLab = (subjectId: SubjectId) => {
    setProgress((prev) => {
      const exists = prev.completedLabs.includes(subjectId);
      return {
        ...prev,
        completedLabs: exists
          ? prev.completedLabs.filter((id) => id !== subjectId)
          : [...prev.completedLabs, subjectId],
      };
    });
  };

  const handleToggleCompleteTopic = (topicId: string) => {
    setProgress((prev) => {
      const exists = prev.completedTopics.includes(topicId);
      return {
        ...prev,
        completedTopics: exists
          ? prev.completedTopics.filter((id) => id !== topicId)
          : [...prev.completedTopics, topicId],
      };
    });
  };

  const handleToggleBookmarkTopic = (topicId: string) => {
    setProgress((prev) => {
      const exists = prev.bookmarkedTopics.includes(topicId);
      return {
        ...prev,
        bookmarkedTopics: exists
          ? prev.bookmarkedTopics.filter((id) => id !== topicId)
          : [...prev.bookmarkedTopics, topicId],
      };
    });
  };

  const handleAddNote = (subjectId: SubjectId, text: string) => {
    const newNote = {
      id: `note-${Date.now()}`,
      subjectId,
      text,
      createdAt: new Date().toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      }),
    };
    setProgress((prev) => ({
      ...prev,
      notes: [newNote, ...prev.notes],
    }));
  };

  const handleDeleteNote = (noteId: string) => {
    setProgress((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== noteId),
    }));
  };

  const handleAnswerQuestion = (
    questionId: string,
    selectedIndex: number,
    isCorrect: boolean
  ) => {
    setProgress((prev) => ({
      ...prev,
      answeredQuestions: {
        ...prev.answeredQuestions,
        [questionId]: { selectedIndex, isCorrect },
      },
    }));
  };

  const activeSubjectWorld = activeSubjectId
    ? SUBJECT_WORLDS.find((w) => w.id === activeSubjectId) ?? null
    : null;

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface transition-colors duration-150">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-full focus:bg-primary focus:px-5 focus:py-3 focus:font-label focus:text-label-lg focus:text-on-primary focus:outline-none focus:ring-4 focus:ring-sunshine"
      >
        Skip to main content
      </a>
      <Sidebar
        activeNav={activeNav}
        onSelectNav={handleSelectNav}
        onOpenPreferences={() => setShowPreferences(true)}
        onOpenAbout={() => setShowAbout(true)}
        profile={profile}
      />

      <main id="main-content" tabIndex={-1} className="flex-1 min-w-0 p-gutter-lg lg:p-gutter-xl max-w-6xl mx-auto w-full flex flex-col gap-gutter-lg">
        {activeSubjectWorld ? (
          <SubjectSpaceView
            world={activeSubjectWorld}
            progress={progress}
            accessibility={accessibility}
            onUpdateAccessibility={handleUpdateAccessibility}
            onBackToExplore={() => setActiveSubjectId(null)}
            onToggleBookmarkSubject={handleToggleBookmarkSubject}
            onToggleCompleteLab={handleToggleCompleteLab}
            onToggleCompleteTopic={handleToggleCompleteTopic}
            onToggleBookmarkTopic={handleToggleBookmarkTopic}
            onAddNote={handleAddNote}
            onGoToPractice={handleGoToPracticeForSubject}
          />
        ) : activeNav === 'explore' ? (
          <ExploreView
            activeFilter={exploreFilter}
            onChangeFilter={setExploreFilter}
            onEnterSubject={handleEnterSubject}
            completedLabs={progress.completedLabs}
          />
        ) : activeNav === 'home' ? (
          <HomeView
            profile={profile}
            progress={progress}
            accessibility={accessibility}
            onUpdateAccessibility={handleUpdateAccessibility}
            onEnterSubject={handleEnterSubject}
            onExploreWithFilter={handleExploreWithFilter}
            onNavigate={handleSelectNav}
          />
        ) : activeNav === 'experience' ? (
          <ExperiencePluralView
            activeDemoId={showcaseLearnerId}
            accessibility={showcaseAccessibility}
            onSelectDemoProfile={handleSelectDemoProfile}
            onUpdateAccessibility={(patch) =>
              setShowcaseAccessibility((prev) => ({ ...prev, ...patch }))
            }
            onEnterSubject={handleEnterSubject}
            onOpenTeacherDemo={handleOpenTeacherDemoForProfile}
          />
        ) : activeNav === 'teacher-demo' ? (
          <TeacherDemoView
            selectedDemoId={teacherDemoLearnerId}
            accessibility={accessibility}
            onSelectDemoId={setTeacherDemoLearnerId}
            onOpenExperienceForProfile={handleOpenExperienceForProfile}
            onEnterSubject={handleEnterSubject}
          />
        ) : activeNav === 'my-learning' ? (
          <MyLearningView
            progress={progress}
            onEnterSubject={handleEnterSubject}
            onToggleBookmarkSubject={handleToggleBookmarkSubject}
            onToggleBookmarkTopic={handleToggleBookmarkTopic}
            onDeleteNote={handleDeleteNote}
            onGoExplore={() => handleSelectNav('explore')}
          />
        ) : activeNav === 'practice' ? (
          <PracticeView
            key={practiceSubjectFilter}
            initialSubjectFilter={practiceSubjectFilter}
            progress={progress}
            accessibility={accessibility}
            onUpdateAccessibility={handleUpdateAccessibility}
            onAnswerQuestion={handleAnswerQuestion}
            onEnterSubject={handleEnterSubject}
            apiLearnerId={apiLearnerId}
            learnerStatus={learnerStatus}
            learnerError={learnerError}
          />
        ) : activeNav === 'progress' ? (
          <ProgressView
            progress={progress}
            onEnterSubject={handleEnterSubject}
            onResetProgress={() => setProgress(DEFAULT_PROGRESS)}
            apiLearnerId={apiLearnerId}
            learnerStatus={learnerStatus}
          />
        ) : activeNav === 'accessibility' ? (
          <AccessibilityView
            settings={accessibility}
            onUpdate={handleUpdateAccessibility}
            onResetDefaults={() => setAccessibility(DEFAULT_ACCESSIBILITY)}
          />
        ) : (
          <HelpPipView
            accessibility={accessibility}
            onUpdateAccessibility={handleUpdateAccessibility}
            onOpenAccessibility={() => handleSelectNav('accessibility')}
            onOpenExplore={() => handleSelectNav('explore')}
          />
        )}
      </main>

      {!onboardingComplete && activeNav !== 'experience' && activeNav !== 'teacher-demo' && (
        <LearnerOnboarding
          profile={profile}
          accessibility={accessibility}
          onComplete={handleCompleteOnboarding}
        />
      )}

      {showPreferences && (
        <PreferencesModal
          profile={profile}
          onSave={setProfile}
          onClose={() => setShowPreferences(false)}
        />
      )}

      {showAbout && <AboutModal onClose={() => setShowAbout(false)} />}
    </div>
  );
}
