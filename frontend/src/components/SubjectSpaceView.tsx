import { useEffect, useState } from 'react';
import { AccessibilitySettings, LearnerProgress, SubjectId, SubjectWorld } from '../types';
import { SUBJECT_COLOR_CLASSES } from '../data/subjects';
import { playPipSound, speakText, stopSpeaking } from '../utils/speech';
import { PipCompanionCard } from './PipMascot';
import { BiologySpaceLab, ScienceInquiryLab } from './labs/ScienceBiologyLabs';
import { ChemistrySpaceLab, MathSpaceLab, PhysicsSpaceLab } from './labs/PhysicsMathChemLabs';
import { LabCompletionControl } from './labs/LabCompletionControl';

interface SubjectSpaceViewProps {
  world: SubjectWorld;
  progress: LearnerProgress;
  accessibility: AccessibilitySettings;
  onUpdateAccessibility: (patch: Partial<AccessibilitySettings>) => void;
  onBackToExplore: () => void;
  onToggleBookmarkSubject: (subjectId: SubjectId) => void;
  onToggleCompleteLab: (subjectId: SubjectId) => void;
  onToggleCompleteTopic: (topicId: string) => void;
  onToggleBookmarkTopic: (topicId: string) => void;
  onAddNote: (subjectId: SubjectId, text: string) => void;
  onGoToPractice: (subjectId: SubjectId) => void;
}

export function SubjectSpaceView({
  world,
  progress,
  accessibility,
  onUpdateAccessibility,
  onBackToExplore,
  onToggleBookmarkSubject,
  onToggleCompleteLab,
  onToggleCompleteTopic,
  onToggleBookmarkTopic,
  onAddNote,
  onGoToPractice,
}: SubjectSpaceViewProps) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeTranscript, setActiveTranscript] = useState<string>(world.narrationSummary);
  const [showTranscript, setShowTranscript] = useState<boolean>(accessibility.autoTranscript);
  const [noteInput, setNoteInput] = useState('');
  const [expandedTopicId, setExpandedTopicId] = useState<string>(world.topics[0]?.id ?? '');

  const colors = SUBJECT_COLOR_CLASSES[world.colorTheme];
  const isBookmarked = progress.bookmarkedSubjects.includes(world.id);
  const isLabDone = progress.completedLabs.includes(world.id);

  const handleSpeak = (text: string) => {
    setActiveTranscript(text);
    setShowTranscript(true);
    playPipSound('listen', accessibility.soundEffectsEnabled && !accessibility.voiceMuted);
    speakText(text, {
      rate: accessibility.speechRate,
      muted: accessibility.voiceMuted,
      preferredVoiceURI: accessibility.preferredVoiceURI,
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
    });
  };

  useEffect(() => {
    if (accessibility.voiceMuted) return;
    setActiveTranscript(world.narrationSummary);
    setShowTranscript(true);
    speakText(world.narrationSummary, {
      rate: accessibility.speechRate,
      muted: accessibility.voiceMuted,
      preferredVoiceURI: accessibility.preferredVoiceURI,
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
    });
    return () => stopSpeaking();
  }, [world.id, world.narrationSummary, accessibility.voiceMuted, accessibility.speechRate, accessibility.preferredVoiceURI]);

  const handleStopSpeak = () => {
    stopSpeaking();
    setIsSpeaking(false);
  };

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    onAddNote(world.id, noteInput.trim());
    setNoteInput('');
  };

  const renderLab = () => {
    const commonProps = {
      onSpeak: handleSpeak,
      onCompleteLab: () => onToggleCompleteLab(world.id),
      isCompleted: isLabDone,
    };

    switch (world.id) {
      case 'science':
        return <ScienceInquiryLab {...commonProps} />;
      case 'biology':
        return <BiologySpaceLab {...commonProps} />;
      case 'physics':
        return <PhysicsSpaceLab {...commonProps} />;
      case 'math':
        return <MathSpaceLab {...commonProps} />;
      case 'chemistry':
        return <ChemistrySpaceLab {...commonProps} />;
    }
  };

  const subjectNotes = progress.notes.filter((n) => n.subjectId === world.id);

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Top Subject Header Banner */}
      <div className={`rounded-xl ${colors.cardBg} border-2 ${colors.cardBorder} p-gutter-lg flex flex-col gap-gutter-md`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              handleStopSpeak();
              onBackToExplore();
            }}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border-2 border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md hover:border-primary cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              arrow_back
            </span>
            <span>All Worlds</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                isSpeaking ? handleStopSpeak() : handleSpeak(world.narrationSummary)
              }
              className={`inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-full border-2 font-label text-label-md cursor-pointer ${
                isSpeaking
                  ? 'bg-sunshine text-on-sunshine border-on-sunshine'
                  : 'bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border-light-outline-variant dark:border-dark-outline-variant'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                {isSpeaking ? 'stop_circle' : 'volume_up'}
              </span>
              <span>{isSpeaking ? 'Stop Audio' : 'Audio Overview'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowTranscript((prev) => !prev)}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border-2 border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                subtitles
              </span>
              <span>{showTranscript ? 'Hide Transcript' : 'Transcript'}</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleBookmarkSubject(world.id)}
              aria-pressed={isBookmarked}
              className={`inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-full border-2 font-label text-label-md cursor-pointer ${
                isBookmarked
                  ? `${colors.badgeBg} border-transparent`
                  : 'bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border-light-outline-variant dark:border-dark-outline-variant'
              }`}
            >
              <span
                className={`material-symbols-outlined text-[16px] ${
                  isBookmarked ? 'material-symbols-filled' : ''
                }`}
                aria-hidden="true"
              >
                bookmark
              </span>
              <span>{isBookmarked ? 'Saved' : 'Save World'}</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <span className={`inline-flex self-start items-center gap-1 px-gutter-sm py-1 rounded-full ${colors.badgeBg} text-label-md`}>
            <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
              {world.badgeIcon}
            </span>
            <span>{world.badgeLabel}</span>
          </span>
          <h1 className={`font-headline text-headline-lg ${colors.text}`}>{world.title}</h1>
          <p className={`text-body-md ${colors.text} max-w-3xl`}>{world.labIntro}</p>
        </div>

        {showTranscript && (
          <div className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex items-start justify-between gap-gutter-sm">
            <div>
              <p className="text-label-md text-primary dark:text-primary-container font-bold">
                Live Audio Transcript
              </p>
              <p className="text-body-md text-light-on-surface dark:text-dark-on-surface mt-0.5">
                {activeTranscript}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Pip Lesson Guide Companion */}
      <PipCompanionCard
        compact
        state={isLabDone ? 'celebrating' : isSpeaking ? 'listening' : 'explaining'}
        title={
          isLabDone
            ? `Great work completing ${world.badgeLabel}!`
            : `Pip’s Guide to ${world.badgeLabel}`
        }
        message={
          isLabDone
            ? 'You finished this interactive lab. Ready to test your intuition with a low-pressure practice challenge or explore another topic below?'
            : accessibility.focusSegmentsMode
            ? `Short-segment tip: Try one slider or toggle first, watch what changes, then mark the lab complete when ready.`
            : world.narrationSummary
        }
        captionText={activeTranscript}
        accessibility={accessibility}
        onToggleMute={() => onUpdateAccessibility({ voiceMuted: !accessibility.voiceMuted })}
        onToggleSoundEffects={() =>
          onUpdateAccessibility({ soundEffectsEnabled: !accessibility.soundEffectsEnabled })
        }
        onToggleCaptions={() =>
          onUpdateAccessibility({ captionsEnabled: !accessibility.captionsEnabled })
        }
      />

      {/* Main Interactive Lab Section */}
      <section aria-label={world.labTitle} className="flex flex-col gap-gutter-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
            Interactive Space: {world.labTitle}
          </h2>
          <button
            type="button"
            onClick={() => onGoToPractice(world.id)}
            className={`inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-full ${colors.button} font-label text-label-md cursor-pointer`}
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              extension
            </span>
            <span>Try Practice Challenge</span>
          </button>
        </div>

        {renderLab()}
        <LabCompletionControl
          isCompleted={isLabDone}
          onToggle={() => onToggleCompleteLab(world.id)}
          activityName={`${world.badgeLabel} Space Lab`}
        />
      </section>

      {/* Guided Topics & Learner Notes */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <div className="lg:col-span-7 flex flex-col gap-gutter-sm">
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
            Guided Topics & Audio Walk-Throughs
          </h2>
          <div className="flex flex-col gap-gutter-sm">
            {world.topics.map((topic) => {
              const isDone = progress.completedTopics.includes(topic.id);
              const isSavedTopic = progress.bookmarkedTopics.includes(topic.id);
              const isExpanded = expandedTopicId === topic.id;

              return (
                <article
                  key={topic.id}
                  className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-2"
                >
                  <div className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setExpandedTopicId(isExpanded ? '' : topic.id);
                        if (!isExpanded && !accessibility.voiceMuted) handleSpeak(topic.narrationText);
                        else if (isExpanded) handleStopSpeak();
                      }}
                      className="text-left flex-1 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sunshine rounded-lg"
                    >
                      <p className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {topic.format} · {topic.duration}
                      </p>
                      <h3 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
                        {topic.title}
                      </h3>
                      <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {topic.summary}
                      </p>
                    </button>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onToggleBookmarkTopic(topic.id)}
                        aria-label={`Bookmark ${topic.title}`}
                        className={`w-9 h-9 rounded-full border-2 flex items-center justify-center cursor-pointer ${
                          isSavedTopic
                            ? 'bg-sunshine-soft text-on-sunshine-soft border-sunshine'
                            : 'border-light-outline-variant dark:border-dark-outline-variant'
                        }`}
                      >
                        <span
                          className={`material-symbols-outlined text-[18px] ${
                            isSavedTopic ? 'material-symbols-filled' : ''
                          }`}
                        >
                          bookmark
                        </span>
                      </button>
                      <label className="inline-flex items-center gap-2 min-h-[40px] px-2 rounded-lg border-2 border-light-outline-variant dark:border-dark-outline-variant text-label-md cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isDone}
                          onChange={() => onToggleCompleteTopic(topic.id)}
                          className="h-4 w-4 accent-emerald-600 cursor-pointer"
                          aria-label={`Mark ${topic.title} as completed`}
                        />
                        <span>{isDone ? 'Completed' : 'Mark complete'}</span>
                      </label>
                    </div>
                  </div>

                  {isDone && (
                    <p role="status" className="text-label-md text-success font-semibold">
                      ✓ {topic.title} is marked complete and included in your learning progress.
                    </p>
                  )}

                  {isExpanded && (
                    <div className="pt-2 mt-1 border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-2">
                      <p className="text-body-md text-light-on-surface dark:text-dark-on-surface">
                        {topic.narrationText}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => handleSpeak(topic.narrationText)}
                          className={`inline-flex items-center gap-1.5 min-h-[36px] px-3.5 rounded-full ${colors.button} text-label-md cursor-pointer`}
                        >
                          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                            volume_up
                          </span>
                          <span>Play Narration</span>
                        </button>
                        <label className="inline-flex items-center gap-2 min-h-[36px] px-3.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high text-label-md cursor-pointer">
                          <input
                            type="checkbox"
                            checked={isDone}
                            onChange={() => onToggleCompleteTopic(topic.id)}
                            className="h-4 w-4 accent-emerald-600 cursor-pointer"
                          />
                          <span>{isDone ? 'Topic completed' : 'I have finished this topic'}</span>
                        </label>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>

        {/* Learner Field Notes */}
        <div className="lg:col-span-5 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
          <div>
            <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
              Field Notes for {world.badgeLabel}
            </h2>
            <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Capture observations in your own words. Notes appear in My Learning.
            </p>
          </div>

          <form onSubmit={handleSaveNote} className="flex flex-col gap-2">
            <textarea
              rows={3}
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              placeholder="Write what you noticed in the simulation..."
              className="w-full rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border-2 border-light-outline-variant dark:border-dark-outline-variant p-3 text-body-md focus:outline-none focus:border-primary"
            />
            <button
              type="submit"
              className="self-end min-h-[40px] px-5 rounded-full bg-primary text-on-primary font-label text-label-lg hover:opacity-90 cursor-pointer"
            >
              Save Note
            </button>
          </form>

          {subjectNotes.length > 0 && (
            <ul className="flex flex-col gap-2 border-t-2 border-light-outline-variant dark:border-dark-outline-variant pt-3">
              {subjectNotes.map((note) => (
                <li
                  key={note.id}
                  className="p-3 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low text-body-sm"
                >
                  <p className="text-light-on-surface dark:text-dark-on-surface">{note.text}</p>
                  <p className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                    {note.createdAt}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
