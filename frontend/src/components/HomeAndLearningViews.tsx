import {
  AccessibilitySettings,
  FormatFilter,
  LearnerProfile,
  LearnerProgress,
  NavSection,
  SubjectId,
} from '../types';
import { SUBJECT_COLOR_CLASSES, SUBJECT_WORLDS } from '../data/subjects';
import { PipCompanionCard } from './PipMascot';
import { ResilientImage } from './ResilientImage';

interface HomeViewProps {
  profile: LearnerProfile;
  progress: LearnerProgress;
  accessibility: AccessibilitySettings;
  onUpdateAccessibility: (patch: Partial<AccessibilitySettings>) => void;
  onEnterSubject: (subjectId: SubjectId) => void;
  onExploreWithFilter: (filter: FormatFilter) => void;
  onNavigate: (nav: NavSection) => void;
}

export function HomeView({
  profile,
  progress,
  accessibility,
  onUpdateAccessibility,
  onEnterSubject,
  onExploreWithFilter,
  onNavigate,
}: HomeViewProps) {
  const recentWorldId = progress.visitedSubjects[0] ?? 'biology';
  const recentWorld =
    SUBJECT_WORLDS.find((w) => w.id === recentWorldId) ?? SUBJECT_WORLDS[1];
  const recentColors = SUBJECT_COLOR_CLASSES[recentWorld.colorTheme];

  const correctAnswers = Object.values(progress.answeredQuestions).filter(
    (q) => q.isCorrect
  ).length;

  return (
    <div className="flex flex-col gap-gutter-lg">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md pb-gutter-md border-b-2 border-light-outline-variant dark:border-dark-outline-variant">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Welcome back, {profile.name.split(' ')[0]}
          </h1>
          <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Your active path is set to {profile.modalityLabel}. Pick up your last lab or try a new
            format today.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('explore')}
          className="inline-flex items-center gap-1.5 min-h-[44px] px-gutter-lg rounded-full bg-primary text-on-primary font-label text-label-lg hover:opacity-90 cursor-pointer self-start md:self-auto"
        >
          <span>Browse All Worlds</span>
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            explore
          </span>
        </button>
      </header>

      {/* Pip Welcoming Companion Banner */}
      <PipCompanionCard
        state={progress.completedLabs.length > 0 ? 'celebrating' : 'welcoming'}
        title={`Ready to explore, ${profile.name.split(' ')[0]}?`}
        message={
          progress.completedLabs.length > 0
            ? `You’ve completed ${progress.completedLabs.length} interactive lab${
                progress.completedLabs.length === 1 ? '' : 's'
              } so far. Want to jump back into ${recentWorld.badgeLabel} or compare support profiles in Experience PLURAL?`
            : `I’m Pip! Click Hear Pip anytime for friendly read-aloud narration with captions, or try switching learner support styles in Experience PLURAL.`
        }
        accessibility={accessibility}
        onToggleMute={() => onUpdateAccessibility({ voiceMuted: !accessibility.voiceMuted })}
        onToggleSoundEffects={() =>
          onUpdateAccessibility({ soundEffectsEnabled: !accessibility.soundEffectsEnabled })
        }
        onToggleCaptions={() =>
          onUpdateAccessibility({ captionsEnabled: !accessibility.captionsEnabled })
        }
        actionLabel="Try Experience PLURAL"
        onAction={() => onNavigate('experience')}
      />

      {/* Summary Metrics Strip */}
      <section aria-label="Learning overview" className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
        <div className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant p-gutter-md">
          <p className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Worlds Explored
          </p>
          <p className="font-headline text-headline-lg text-primary tabular-nums mt-1">
            {progress.visitedSubjects.length} / {SUBJECT_WORLDS.length}
          </p>
        </div>
        <div className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant p-gutter-md">
          <p className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Labs Completed
          </p>
          <p className="font-headline text-headline-lg text-lime tabular-nums mt-1">
            {progress.completedLabs.length} / {SUBJECT_WORLDS.length}
          </p>
        </div>
        <div className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant p-gutter-md">
          <p className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Saved Items
          </p>
          <p className="font-headline text-headline-lg text-violet tabular-nums mt-1">
            {progress.bookmarkedSubjects.length + progress.bookmarkedTopics.length}
          </p>
        </div>
        <div className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant p-gutter-md">
          <p className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Practice Solved
          </p>
          <p className="font-headline text-headline-lg text-coral tabular-nums mt-1">
            {correctAnswers}
          </p>
        </div>
      </section>

      {/* Continue Learning Featured Card */}
      <section aria-label="Continue learning">
        <article
          className={`rounded-xl ${recentColors.cardBg} border-2 ${recentColors.cardBorder} overflow-hidden flex flex-col md:flex-row items-stretch`}
        >
          <ResilientImage
            src={recentWorld.imageUrl}
            alt={recentWorld.imageAlt}
            fallbackIcon={recentWorld.badgeIcon}
            fallbackLabel={recentWorld.badgeLabel}
            fallbackBgClass={recentColors.softBg}
            className={`w-full md:w-72 h-48 md:h-auto object-cover border-b-2 md:border-b-0 md:border-r-2 ${recentColors.cardBorder} shrink-0`}
          />
          <div className="p-gutter-lg flex flex-col justify-between gap-gutter-md flex-1">
            <div className="flex flex-col gap-1.5">
              <p className={`text-label-md font-bold ${recentColors.text}`}>
                Continue Where You Left Off · {recentWorld.badgeLabel}
              </p>
              <h2 className={`font-headline text-headline-md ${recentColors.text}`}>
                {recentWorld.title}
              </h2>
              <p className={`text-body-md ${recentColors.text}`}>{recentWorld.labIntro}</p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className={`text-label-md ${recentColors.text}`}>
                {recentWorld.modalitiesText}
              </span>
              <button
                type="button"
                onClick={() => onEnterSubject(recentWorld.id)}
                className={`inline-flex items-center gap-1 min-h-[44px] px-gutter-lg rounded-full ${recentColors.button} font-label text-label-lg cursor-pointer`}
              >
                <span>Resume Space</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_forward
                </span>
              </button>
            </div>
          </div>
        </article>
      </section>

      {/* Modality Pathways */}
      <section aria-label="Choose your learning format" className="flex flex-col gap-gutter-sm">
        <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
          Start by How You Like to Learn
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
          <button
            type="button"
            onClick={() => onExploreWithFilter('interactive-labs')}
            className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant hover:border-primary p-gutter-lg flex flex-col gap-2 text-left transition-colors cursor-pointer"
          >
            <span className="w-10 h-10 rounded-xl bg-turquoise-soft text-on-turquoise-soft flex items-center justify-center">
              <span className="material-symbols-outlined" aria-hidden="true">
                science
              </span>
            </span>
            <h3 className="font-headline text-title-lg">Hands-On Labs</h3>
            <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Adjust sliders, mix solutions, and manipulate blocks directly.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onExploreWithFilter('audio-first')}
            className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant hover:border-primary p-gutter-lg flex flex-col gap-2 text-left transition-colors cursor-pointer"
          >
            <span className="w-10 h-10 rounded-xl bg-sunshine-soft text-on-sunshine-soft flex items-center justify-center">
              <span className="material-symbols-outlined" aria-hidden="true">
                headphones
              </span>
            </span>
            <h3 className="font-headline text-title-lg">Audio-First Guides</h3>
            <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Listen to narrated walk-throughs paired with live transcripts.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('practice')}
            className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant hover:border-primary p-gutter-lg flex flex-col gap-2 text-left transition-colors cursor-pointer"
          >
            <span className="w-10 h-10 rounded-xl bg-violet-soft text-on-violet-soft flex items-center justify-center">
              <span className="material-symbols-outlined" aria-hidden="true">
                extension
              </span>
            </span>
            <h3 className="font-headline text-title-lg">Step-by-Step Practice</h3>
            <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Try low-pressure questions with progressive hints one line at a time.
            </p>
          </button>
        </div>
      </section>
    </div>
  );
}

interface MyLearningViewProps {
  progress: LearnerProgress;
  onEnterSubject: (subjectId: SubjectId) => void;
  onToggleBookmarkSubject: (subjectId: SubjectId) => void;
  onToggleBookmarkTopic: (topicId: string) => void;
  onDeleteNote: (noteId: string) => void;
  onGoExplore: () => void;
}

export function MyLearningView({
  progress,
  onEnterSubject,
  onToggleBookmarkSubject,
  onToggleBookmarkTopic,
  onDeleteNote,
  onGoExplore,
}: MyLearningViewProps) {
  const savedWorlds = SUBJECT_WORLDS.filter((w) =>
    progress.bookmarkedSubjects.includes(w.id)
  );

  const completedLabWorlds = SUBJECT_WORLDS.filter((w) =>
    progress.completedLabs.includes(w.id)
  );

  const savedTopics = SUBJECT_WORLDS.flatMap((world) =>
    world.topics
      .filter((topic) => progress.bookmarkedTopics.includes(topic.id))
      .map((topic) => ({ world, topic }))
  );

  return (
    <div className="flex flex-col gap-gutter-lg">
      <header className="pb-gutter-md border-b-2 border-light-outline-variant dark:border-dark-outline-variant">
        <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
          My Learning Library
        </h1>
        <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Your bookmarked worlds, saved topics, and personal field notes across subjects.
        </p>
      </header>


      {/* Completed Labs */}
      <section className="flex flex-col gap-gutter-sm">
        <h2 className="font-headline text-headline-md">
          Completed Interactive Labs ({completedLabWorlds.length})
        </h2>
        <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          These are labs you explicitly marked complete. This checklist is saved in this browser
          and is separate from server-assessed subject mastery.
        </p>
        {completedLabWorlds.length === 0 ? (
          <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Labs you mark complete will appear here.
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {completedLabWorlds.map((world) => (
              <li
                key={world.id}
                className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <p className="font-headline text-title-md">{world.badgeLabel} Space Lab</p>
                  <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Marked complete by you
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onEnterSubject(world.id)}
                  className="min-h-[40px] px-4 rounded-full bg-turquoise-soft text-on-turquoise-soft text-label-md cursor-pointer"
                >
                  Reopen Lab
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Saved Worlds */}
      <section className="flex flex-col gap-gutter-sm">
        <h2 className="font-headline text-headline-md">Saved Worlds ({savedWorlds.length})</h2>
        {savedWorlds.length === 0 ? (
          <div className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              No saved worlds yet. Open any subject world and click Save World to pin it here.
            </p>
            <button
              type="button"
              onClick={onGoExplore}
              className="min-h-[40px] px-4 rounded-full bg-primary text-on-primary font-label text-label-lg cursor-pointer shrink-0"
            >
              Explore Worlds
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            {savedWorlds.map((world) => {
              const colors = SUBJECT_COLOR_CLASSES[world.colorTheme];
              return (
                <article
                  key={world.id}
                  className={`rounded-xl ${colors.cardBg} border-2 ${colors.cardBorder} p-gutter-lg flex flex-col justify-between gap-gutter-md`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-label-md font-bold ${colors.text}`}>
                        {world.badgeLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() => onToggleBookmarkSubject(world.id)}
                        className="text-label-md underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                    <h3 className={`font-headline text-title-lg mt-1 ${colors.text}`}>
                      {world.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => onEnterSubject(world.id)}
                    className={`self-start min-h-[40px] px-4 rounded-full ${colors.button} font-label text-label-md cursor-pointer`}
                  >
                    {world.ctaLabel}
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Saved Topics */}
      <section className="flex flex-col gap-gutter-sm">
        <h2 className="font-headline text-headline-md">Bookmarked Topics ({savedTopics.length})</h2>
        {savedTopics.length === 0 ? (
          <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Bookmark individual guided topics inside any Subject Space to build your custom study
            list.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-sm">
            {savedTopics.map(({ world, topic }) => (
              <div
                key={topic.id}
                className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-label-md text-primary dark:text-primary-container">
                    {world.badgeLabel} · {topic.format}
                  </p>
                  <p className="font-headline text-title-md truncate">{topic.title}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onEnterSubject(world.id)}
                    className="min-h-[36px] px-3 rounded-full bg-turquoise-soft text-on-turquoise-soft text-label-md cursor-pointer"
                  >
                    Open
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleBookmarkTopic(topic.id)}
                    aria-label={`Remove ${topic.title}`}
                    className="w-9 h-9 rounded-full border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]">close</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Field Notes */}
      <section className="flex flex-col gap-gutter-sm">
        <h2 className="font-headline text-headline-md">Field Notes ({progress.notes.length})</h2>
        {progress.notes.length === 0 ? (
          <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Notes you write inside any interactive lab will automatically appear here.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-sm">
            {progress.notes.map((note) => {
              const world = SUBJECT_WORLDS.find((w) => w.id === note.subjectId);
              return (
                <article
                  key={note.id}
                  className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col justify-between gap-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-label-md font-bold text-primary dark:text-primary-container">
                      {world?.badgeLabel ?? note.subjectId} · {note.createdAt}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteNote(note.id)}
                      className="text-label-md text-error hover:underline cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                  <p className="text-body-md text-light-on-surface dark:text-dark-on-surface">
                    {note.text}
                  </p>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
