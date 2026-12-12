import { useState } from 'react';
import { AccessibilitySettings, LearnerProgress, PipState, SubjectId } from '../types';
import { PRACTICE_QUESTIONS, SUBJECT_COLOR_CLASSES, SUBJECT_WORLDS } from '../data/subjects';
import { playPipSound, speakText } from '../utils/speech';
import { PipCompanionCard, PipMascot } from './PipMascot';

interface PracticeViewProps {
  initialSubjectFilter?: SubjectId | 'all';
  progress: LearnerProgress;
  accessibility: AccessibilitySettings;
  onUpdateAccessibility: (patch: Partial<AccessibilitySettings>) => void;
  onAnswerQuestion: (questionId: string, selectedIndex: number, isCorrect: boolean) => void;
  onEnterSubject: (subjectId: SubjectId) => void;
}

export function PracticeView({
  initialSubjectFilter = 'all',
  progress,
  accessibility,
  onUpdateAccessibility,
  onAnswerQuestion,
  onEnterSubject,
}: PracticeViewProps) {
  const [subjectFilter, setSubjectFilter] = useState<SubjectId | 'all'>(initialSubjectFilter);
  const [revealedHints, setRevealedHints] = useState<Record<string, number>>({});
  const [lastOutcome, setLastOutcome] = useState<'none' | 'correct' | 'incorrect' | 'hint'>('none');

  const filteredQuestions =
    subjectFilter === 'all'
      ? PRACTICE_QUESTIONS
      : PRACTICE_QUESTIONS.filter((q) => q.subjectId === subjectFilter);

  const totalAnswered = Object.keys(progress.answeredQuestions).length;
  const totalCorrect = Object.values(progress.answeredQuestions).filter((a) => a.isCorrect).length;

  const pipPracticeState: PipState =
    totalCorrect === PRACTICE_QUESTIONS.length || lastOutcome === 'correct'
      ? 'celebrating'
      : lastOutcome === 'incorrect'
      ? 'encouraging'
      : lastOutcome === 'hint'
      ? 'explaining'
      : 'thinking';

  const pipPracticeTitle =
    pipPracticeState === 'celebrating'
      ? 'Awesome reasoning!'
      : pipPracticeState === 'encouraging'
      ? 'Let’s unpack that together'
      : pipPracticeState === 'explaining'
      ? 'Here is a step-by-step clue'
      : 'Take your time—Pip is thinking alongside you';

  const pipPracticeMsg =
    pipPracticeState === 'celebrating'
      ? 'You connected the concept cleanly. Try another subject challenge or explore a live lab to push the idea even further.'
      : pipPracticeState === 'encouraging'
      ? 'Missing a first try is part of experimenting. Reveal a step-by-step hint below or jump right into the matching interactive lab to test it hands-on.'
      : pipPracticeState === 'explaining'
      ? 'Read one hint line at a time, then test which option matches the visual cue.'
      : 'Use Read Aloud on any question, reveal hints one step at a time, or open the matching lab whenever you want to see it in action.';

  return (
    <div className="flex flex-col gap-gutter-lg">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md pb-gutter-md border-b-2 border-light-outline-variant dark:border-dark-outline-variant">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Guided Practice & Challenges
          </h1>
          <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Explore questions at your own pace with step-by-step hints and audio read-aloud.
          </p>
        </div>
        <div className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant px-4 py-2 text-label-lg tabular-nums">
          Mastered: <span className="font-mono text-primary">{totalCorrect}</span> /{' '}
          <span className="font-mono">{PRACTICE_QUESTIONS.length}</span>
          {totalAnswered > 0 && (
            <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant ml-2">
              ({Math.round((totalCorrect / totalAnswered) * 100)}% accuracy)
            </span>
          )}
        </div>
      </header>

      {/* Pip Practice & Adaptive Coaching Banner */}
      <PipCompanionCard
        compact
        state={pipPracticeState}
        title={pipPracticeTitle}
        message={pipPracticeMsg}
        accessibility={accessibility}
        onToggleMute={() => onUpdateAccessibility({ voiceMuted: !accessibility.voiceMuted })}
        onToggleSoundEffects={() =>
          onUpdateAccessibility({ soundEffectsEnabled: !accessibility.soundEffectsEnabled })
        }
        onToggleCaptions={() =>
          onUpdateAccessibility({ captionsEnabled: !accessibility.captionsEnabled })
        }
      />

      <div className="flex flex-wrap gap-gutter-xs" role="group" aria-label="Filter practice by subject">
        <button
          type="button"
          onClick={() => setSubjectFilter('all')}
          className={`min-h-[36px] px-gutter-md rounded-full border-2 text-label-md cursor-pointer ${
            subjectFilter === 'all'
              ? 'bg-turquoise-soft text-on-turquoise-soft border-primary'
              : 'bg-light-surface-container-lowest dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant'
          }`}
        >
          All Subjects
        </button>
        {SUBJECT_WORLDS.map((w) => (
          <button
            key={w.id}
            type="button"
            onClick={() => setSubjectFilter(w.id)}
            className={`min-h-[36px] px-gutter-md rounded-full border-2 text-label-md cursor-pointer ${
              subjectFilter === w.id
                ? 'bg-turquoise-soft text-on-turquoise-soft border-primary'
                : 'bg-light-surface-container-lowest dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant'
            }`}
          >
            {w.badgeLabel.replace(' Space', '').replace(' Discovery', '')}
          </button>
        ))}
      </div>

      <section className="flex flex-col gap-gutter-md">
        {filteredQuestions.map((q) => {
          const world = SUBJECT_WORLDS.find((w) => w.id === q.subjectId)!;
          const colors = SUBJECT_COLOR_CLASSES[world.colorTheme];
          const answerState = progress.answeredQuestions[q.id];
          const hintCount = revealedHints[q.id] ?? 0;

          return (
            <article
              key={q.id}
              className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full ${colors.badgeBg} text-label-md`}>
                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                    {world.badgeIcon}
                  </span>
                  <span>{world.badgeLabel}</span>
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      playPipSound(
                        'listen',
                        accessibility.soundEffectsEnabled && !accessibility.voiceMuted
                      );
                      speakText(`${q.prompt}. Hint: ${q.visualHint}`, {
                        rate: accessibility.speechRate,
                        muted: accessibility.voiceMuted,
                        preferredVoiceURI: accessibility.preferredVoiceURI,
                      });
                    }}
                    className="inline-flex items-center gap-1 min-h-[34px] px-3 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high text-label-md cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      volume_up
                    </span>
                    <span>Read Aloud</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onEnterSubject(world.id)}
                    className="text-label-md text-primary dark:text-primary-container underline cursor-pointer"
                  >
                    Open Lab
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
                  {q.prompt}
                </h2>
                <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Visual Cue: {q.visualHint}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {q.options.map((opt, idx) => {
                  const isPicked = answerState?.selectedIndex === idx;
                  const isRightChoice = idx === q.correctIndex;

                  let stateStyle =
                    'bg-light-surface-container-low dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant hover:border-primary';
                  if (answerState) {
                    if (isRightChoice) {
                      stateStyle =
                        'bg-success-container text-on-success-container border-success';
                    } else if (isPicked && !isRightChoice) {
                      stateStyle =
                        'bg-error-container text-on-error-container border-error';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        const correct = idx === q.correctIndex;
                        setLastOutcome(correct ? 'correct' : 'incorrect');
                        playPipSound(
                          correct ? 'celebrate' : 'hint',
                          accessibility.soundEffectsEnabled && !accessibility.voiceMuted
                        );
                        onAnswerQuestion(q.id, idx, correct);
                      }}
                      className={`min-h-[48px] p-3.5 rounded-xl border-2 text-left text-body-md font-semibold transition-colors cursor-pointer flex items-center justify-between gap-2 ${stateStyle}`}
                    >
                      <span>{opt}</span>
                      {answerState && isRightChoice && (
                        <span className="material-symbols-outlined text-[20px] shrink-0" aria-label="Correct option">
                          check_circle
                        </span>
                      )}
                      {answerState && isPicked && !isRightChoice && (
                        <span className="material-symbols-outlined text-[20px] shrink-0" aria-label="Try again">
                          info
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Progressive Step-by-Step Hint Drawer */}
              <div className="flex flex-col gap-2 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setLastOutcome('hint');
                      playPipSound(
                        'hint',
                        accessibility.soundEffectsEnabled && !accessibility.voiceMuted
                      );
                      setRevealedHints((prev) => ({
                        ...prev,
                        [q.id]: Math.min(q.stepByStepHint.length, (prev[q.id] ?? 0) + 1),
                      }));
                    }}
                    disabled={hintCount >= q.stepByStepHint.length}
                    className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 rounded-full bg-sunshine-soft text-on-sunshine-soft border border-sunshine text-label-md disabled:opacity-50 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      lightbulb
                    </span>
                    <span>
                      {hintCount === 0
                        ? 'Show Step 1 Hint'
                        : hintCount < q.stepByStepHint.length
                        ? `Show Step ${hintCount + 1} Hint`
                        : 'All Hint Steps Shown'}
                    </span>
                  </button>
                </div>

                {hintCount > 0 && (
                  <ol className="flex flex-col gap-1.5">
                    {q.stepByStepHint.slice(0, hintCount).map((hint, i) => (
                      <li
                        key={i}
                        className="p-2.5 rounded-lg bg-sunshine-soft/60 dark:bg-sunshine/15 text-body-sm text-on-sunshine-soft dark:text-sunshine-soft"
                      >
                        {hint}
                      </li>
                    ))}
                  </ol>
                )}

                {answerState && (
                  <div
                    className={`p-4 rounded-xl border-2 text-body-md flex flex-col sm:flex-row items-start sm:items-center gap-3 ${
                      answerState.isCorrect
                        ? 'bg-success-container text-on-success-container border-success'
                        : 'bg-warning-container text-on-warning-container border-warning'
                    }`}
                  >
                    <PipMascot
                      state={answerState.isCorrect ? 'celebrating' : 'encouraging'}
                      size="sm"
                    />
                    <div className="flex-1">
                      <p className="font-bold">
                        {answerState.isCorrect
                          ? 'Pip celebrates: Spot on! You connected the concept.'
                          : 'Pip encourages: Good hypothesis—here is why the highlighted answer works:'}
                      </p>
                      <p>{q.explanation}</p>
                      {!answerState.isCorrect && (
                        <button
                          type="button"
                          onClick={() => onEnterSubject(world.id)}
                          className="mt-2 inline-flex items-center gap-1.5 min-h-[36px] px-3.5 rounded-full bg-primary text-on-primary text-label-md cursor-pointer"
                        >
                          <span>Adaptive Step: Test this in {world.badgeLabel}</span>
                          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                            arrow_forward
                          </span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}

interface ProgressViewProps {
  progress: LearnerProgress;
  onEnterSubject: (subjectId: SubjectId) => void;
  onResetProgress: () => void;
}

export function ProgressView({
  progress,
  onEnterSubject,
  onResetProgress,
}: ProgressViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const totalTopics = SUBJECT_WORLDS.reduce((sum, w) => sum + w.topics.length, 0);
  const completedTopicCount = progress.completedTopics.length;
  const completedLabCount = progress.completedLabs.length;
  const overallPercent = Math.round(
    ((completedLabCount * 2 + completedTopicCount) /
      (SUBJECT_WORLDS.length * 2 + totalTopics)) *
      100
  );

  return (
    <div className="flex flex-col gap-gutter-lg">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md pb-gutter-md border-b-2 border-light-outline-variant dark:border-dark-outline-variant">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Learning Progress & Milestones
          </h1>
          <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Track interactive labs, guided topics, and practice mastery across all five worlds.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="min-h-[38px] px-4 rounded-full bg-light-surface-container dark:bg-dark-surface-container text-label-md hover:opacity-90 cursor-pointer"
            >
              Reset Local Progress
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="min-h-[38px] px-4 rounded-full bg-error text-on-error text-label-md cursor-pointer"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[38px] px-3 rounded-full bg-light-surface-container dark:bg-dark-surface-container text-label-md cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Overall Mastery Bar */}
      <section className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-headline text-title-lg">Overall Journey Completion</h2>
          <span className="font-mono text-headline-md text-primary tabular-nums">
            {overallPercent}%
          </span>
        </div>
        <div className="w-full h-4 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant">
          <div
            style={{ width: `${Math.max(4, overallPercent)}%` }}
            className="h-full bg-primary rounded-full transition-all duration-300"
          />
        </div>
        <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
          {completedLabCount} of {SUBJECT_WORLDS.length} Interactive Labs completed ·{' '}
          {completedTopicCount} of {totalTopics} Guided Topics read
        </p>
      </section>

      {/* Per-Subject Breakdown */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
        {SUBJECT_WORLDS.map((world) => {
          const colors = SUBJECT_COLOR_CLASSES[world.colorTheme];
          const labDone = progress.completedLabs.includes(world.id);
          const topicsDone = world.topics.filter((t) =>
            progress.completedTopics.includes(t.id)
          ).length;
          const pct = Math.round(
            (((labDone ? 2 : 0) + topicsDone) / (2 + world.topics.length)) * 100
          );

          return (
            <article
              key={world.id}
              className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-md"
            >
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full ${colors.badgeBg} text-label-md`}>
                    <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                      {world.badgeIcon}
                    </span>
                    <span>{world.badgeLabel}</span>
                  </span>
                  <span className="font-mono text-title-md tabular-nums">{pct}%</span>
                </div>
                <h3 className="font-headline text-title-lg">{world.title}</h3>
                <div className="w-full h-3 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high overflow-hidden">
                  <div
                    style={{
                      width: `${Math.max(5, pct)}%`,
                      backgroundColor: colors.accentHex,
                    }}
                    className="h-full rounded-full"
                  />
                </div>
                <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  Lab: {labDone ? 'Completed' : 'In Progress'} · Topics: {topicsDone}/
                  {world.topics.length}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onEnterSubject(world.id)}
                className={`self-start min-h-[38px] px-4 rounded-full ${colors.button} font-label text-label-md cursor-pointer`}
              >
                {labDone ? 'Revisit Space' : world.ctaLabel}
              </button>
            </article>
          );
        })}
      </section>
    </div>
  );
}
