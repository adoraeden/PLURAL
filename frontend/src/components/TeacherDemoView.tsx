import { AccessibilitySettings, DemoProfileId, SubjectId } from '../types';
import { DEMO_LEARNER_PRESETS } from '../data/demoProfiles';
import { PipMascot } from './PipMascot';
import { ResilientImage } from './ResilientImage';

interface TeacherDemoViewProps {
  selectedDemoId: DemoProfileId;
  accessibility: AccessibilitySettings;
  onSelectDemoId: (id: DemoProfileId) => void;
  onOpenExperienceForProfile: (id: DemoProfileId) => void;
  onEnterSubject: (subjectId: SubjectId) => void;
}

const STATUS_STYLE = {
  Strong: {
    badge: 'bg-success-container text-on-success-container border-success',
    icon: 'check_circle',
    bar: 'bg-success',
  },
  Developing: {
    badge: 'bg-sky-soft text-on-sky-soft border-sky',
    icon: 'trending_up',
    bar: 'bg-sky',
  },
  'Needs Check-In': {
    badge: 'bg-warning-container text-on-warning-container border-warning',
    icon: 'support_agent',
    bar: 'bg-warning',
  },
} as const;

export function TeacherDemoView({
  selectedDemoId,
  onSelectDemoId,
  onOpenExperienceForProfile,
  onEnterSubject,
}: TeacherDemoViewProps) {
  const learner =
    DEMO_LEARNER_PRESETS.find((p) => p.id === selectedDemoId) ?? DEMO_LEARNER_PRESETS[0];
  const snap = learner.teacherSnapshot;

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Explicit Demonstration Banner */}
      <div
        role="note"
        className="rounded-xl bg-violet-soft/80 dark:bg-violet/15 border-2 border-violet p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      >
        <div className="flex items-start gap-2.5">
          <span
            className="material-symbols-outlined text-violet dark:text-violet-soft text-[22px] mt-0.5 shrink-0"
            aria-hidden="true"
          >
            science
          </span>
          <p className="text-body-sm text-on-violet-soft dark:text-violet-soft">
            <strong>Teacher Demonstration (Fictional Learner Data):</strong> This view illustrates
            how PLURAL summarizes concept mastery, support needs, suggested interventions, and Pip’s
            in-lesson guidance using fictional sample profiles—not a live classroom monitoring
            system or real student records.
          </p>
        </div>
        <span className="self-start sm:self-center text-label-md font-mono font-bold px-3 py-1 rounded-full bg-violet text-on-violet shrink-0">
          Demo Mode
        </span>
      </div>

      {/* Header + Learner Picker */}
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-md pb-gutter-md border-b-2 border-light-outline-variant dark:border-dark-outline-variant">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Educator Insight Demonstration
          </h1>
          <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Select a fictional learner to inspect concept mastery, learning progress, support cues,
            and how Pip adapted along the way.
          </p>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Select fictional learner">
          {DEMO_LEARNER_PRESETS.map((preset) => {
            const active = preset.id === selectedDemoId;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectDemoId(preset.id)}
                className={`inline-flex items-center gap-2 min-h-[42px] pl-1.5 pr-4 rounded-full border-2 text-label-lg cursor-pointer transition-colors ${
                  active
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-light-surface-container-lowest dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant hover:border-primary'
                }`}
              >
                <ResilientImage
                  src={preset.avatarUrl}
                  alt={preset.avatarAlt}
                  fallbackIcon="person"
                  fallbackLabel={preset.shortName}
                  className="w-7 h-7 rounded-full object-cover border border-white/60"
                />
                <span>{preset.shortName}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Learner Profile Header & KPI Strip */}
      <section className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md">
            <ResilientImage
              src={learner.avatarUrl}
              alt={learner.avatarAlt}
              fallbackIcon="person"
              fallbackLabel={learner.shortName}
              className="w-16 h-16 rounded-full object-cover border-2 border-primary shrink-0"
            />
            <div>
              <p className="text-label-md text-primary dark:text-primary-container font-bold">
                Fictional Sample Profile · {learner.modalityLabel}
              </p>
              <h2 className="font-headline text-headline-md">{learner.name}</h2>
              <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Current Focus: {snap.currentFocusTopic}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenExperienceForProfile(learner.id)}
            className="inline-flex items-center gap-1.5 min-h-[42px] px-4 rounded-full bg-turquoise-soft text-on-turquoise-soft border-2 border-primary font-label text-label-md cursor-pointer self-start md:self-auto"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              visibility
            </span>
            <span>Experience as {learner.shortName}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md pt-gutter-sm border-t-2 border-light-outline-variant dark:border-dark-outline-variant">
          <div className="rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low p-gutter-md">
            <p className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Sample Concept Mastery
            </p>
            <p className="font-mono text-headline-lg text-primary tabular-nums">
              {snap.overallMasteryPct}%
            </p>
          </div>
          <div className="rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low p-gutter-md">
            <p className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Completed Demo Sessions
            </p>
            <p className="font-mono text-headline-lg text-sky tabular-nums">
              {snap.sessionsCompleted} sessions
            </p>
          </div>
          <div className="rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low p-gutter-md">
            <p className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Preferred Segment Length
            </p>
            <p className="font-mono text-headline-lg text-violet tabular-nums">
              {snap.avgSegmentMinutes} min avg
            </p>
          </div>
        </div>
      </section>

      {/* Concept Mastery + Progress Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <section className="lg:col-span-7 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-md">Concept Mastery Breakdown</h2>
          <div className="flex flex-col gap-gutter-md">
            {snap.conceptMastery.map((item) => {
              const st = STATUS_STYLE[item.status];
              return (
                <div
                  key={item.concept}
                  className="p-gutter-md rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {item.subjectName}
                      </p>
                      <h3 className="font-headline text-title-md">{item.concept}</h3>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-label-md ${st.badge}`}
                      >
                        <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                          {st.icon}
                        </span>
                        <span>{item.status}</span>
                      </span>
                      <span className="font-mono text-title-md tabular-nums">
                        {item.masteryPct}%
                      </span>
                    </div>
                  </div>
                  <div className="w-full h-3 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high overflow-hidden">
                    <div
                      style={{ width: `${item.masteryPct}%` }}
                      className={`h-full rounded-full ${st.bar}`}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => onEnterSubject(item.subjectId)}
                    className="self-start text-label-md text-primary dark:text-primary-container underline cursor-pointer"
                  >
                    Open {item.subjectName} Space
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-5 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-md">Recent Learning Progress</h2>
          <ol className="flex flex-col gap-gutter-sm">
            {snap.progressTimeline.map((entry) => (
              <li
                key={entry.dateLabel}
                className="p-gutter-md rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-1"
              >
                <span className="font-mono text-label-md font-bold text-primary dark:text-primary-container">
                  {entry.dateLabel}
                </span>
                <p className="font-headline text-title-md">{entry.activity}</p>
                <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {entry.outcome}
                </p>
              </li>
            ))}
          </ol>
        </section>
      </div>

      {/* Areas Needing Support & Suggested Interventions */}
      <section className="flex flex-col gap-gutter-sm">
        <h2 className="font-headline text-headline-md">
          Where {learner.shortName} May Need Support & Suggested Interventions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          {snap.supportAreas.map((sup, idx) => (
            <article
              key={idx}
              className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-3"
            >
              <h3 className="font-headline text-title-lg text-coral">{sup.area}</h3>
              <div>
                <p className="text-label-md font-bold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Illustrative Observation
                </p>
                <p className="text-body-md mt-0.5">{sup.observation}</p>
              </div>
              <div className="p-3 rounded-xl bg-turquoise-soft/65 dark:bg-primary/15 border border-primary/40">
                <p className="text-label-md font-bold text-on-turquoise-soft dark:text-primary-container">
                  Suggested Classroom / PLURAL Intervention
                </p>
                <p className="text-body-sm text-on-turquoise-soft dark:text-dark-on-surface mt-0.5">
                  {sup.suggestedIntervention}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* How Pip Supported the Learner */}
      <section className="rounded-xl bg-sunshine-soft/65 dark:bg-sunshine/12 border-2 border-sunshine p-gutter-lg flex flex-col gap-gutter-md">
        <div>
          <h2 className="font-headline text-headline-md text-on-sunshine-soft dark:text-sunshine-soft">
            How Pip Supported {learner.shortName}
          </h2>
          <p className="text-body-md text-on-sunshine-soft dark:text-sunshine-soft">
            Examples of adaptive companion cues Pip provided during {learner.shortName}’s sample
            sessions:
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
          {snap.pipInterventions.map((item, idx) => (
            <article
              key={idx}
              className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-3"
            >
              <div className="flex items-center gap-3">
                <PipMascot state={item.pipState} size="sm" />
                <div>
                  <p className="text-label-md font-bold capitalize text-primary dark:text-primary-container">
                    Pip: {item.pipState}
                  </p>
                  <p className="text-body-sm font-semibold">{item.moment}</p>
                </div>
              </div>
              <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {item.howPipHelped}
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
