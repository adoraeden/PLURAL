import { FormatFilter, SubjectId, SubjectWorld } from '../types';
import { SUBJECT_COLOR_CLASSES, SUBJECT_WORLDS } from '../data/subjects';
import { ResilientImage } from './ResilientImage';

interface ExploreViewProps {
  activeFilter: FormatFilter;
  onChangeFilter: (filter: FormatFilter) => void;
  onEnterSubject: (subjectId: SubjectId) => void;
  completedLabs: SubjectId[];
}

const FILTER_OPTIONS: { id: FormatFilter; label: string }[] = [
  { id: 'all', label: 'All Worlds' },
  { id: 'interactive-labs', label: 'Interactive Labs' },
  { id: 'audio-first', label: 'Audio-First' },
];

export function ExploreView({
  activeFilter,
  onChangeFilter,
  onEnterSubject,
  completedLabs,
}: ExploreViewProps) {
  const visibleWorlds = SUBJECT_WORLDS.filter((world) => {
    if (activeFilter === 'interactive-labs') return world.supportsInteractiveLabs;
    if (activeFilter === 'audio-first') return world.supportsAudioFirst;
    return true;
  });

  const renderFeaturedWorld = (world: SubjectWorld) => {
    const colors = SUBJECT_COLOR_CLASSES[world.colorTheme];
    const isCompleted = completedLabs.includes(world.id);

    return (
      <article
        key={world.id}
        className={`md:col-span-2 rounded-xl ${colors.cardBg} border-2 ${colors.cardBorder} overflow-hidden flex flex-col md:flex-row items-stretch justify-between transition-transform duration-150`}
      >
        <ResilientImage
          src={world.imageUrl}
          alt={world.imageAlt}
          fallbackIcon={world.badgeIcon}
          fallbackLabel={world.badgeLabel}
          fallbackBgClass={colors.softBg}
          className={`w-full md:w-72 h-48 md:h-auto object-cover border-b-2 md:border-b-0 md:border-r-2 ${colors.cardBorder} shrink-0`}
        />
        <div className="p-gutter-lg flex flex-col justify-between gap-gutter-md flex-1">
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span
                className={`inline-flex items-center gap-1 px-gutter-sm py-1 rounded-full ${colors.badgeBg} text-label-md`}
              >
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  {world.badgeIcon}
                </span>
                <span>{world.badgeLabel}</span>
              </span>
              <span className={`text-label-md ${colors.text}`}>
                {isCompleted ? `${world.metaRight} • Lab Completed` : world.metaRight}
              </span>
            </div>
            <h2 className={`font-headline text-headline-md ${colors.text}`}>
              {world.title}
            </h2>
            <p className={`text-body-md ${colors.text}`}>{world.description}</p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <span className={`text-label-md ${colors.text}`}>{world.modalitiesText}</span>
            <button
              type="button"
              onClick={() => onEnterSubject(world.id)}
              className={`inline-flex items-center justify-center gap-1 min-h-[44px] px-gutter-lg rounded-full ${colors.button} font-label text-label-lg transition-all duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sunshine cursor-pointer whitespace-nowrap shrink-0`}
            >
              <span>{world.ctaLabel}</span>
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                arrow_forward
              </span>
            </button>
          </div>
        </div>
      </article>
    );
  };

  const renderStandardWorld = (world: SubjectWorld) => {
    const colors = SUBJECT_COLOR_CLASSES[world.colorTheme];
    const isCompleted = completedLabs.includes(world.id);

    return (
      <article
        key={world.id}
        className={`rounded-xl ${colors.cardBg} border-2 ${colors.cardBorder} overflow-hidden flex flex-col justify-between transition-transform duration-150`}
      >
        <div>
          <ResilientImage
            src={world.imageUrl}
            alt={world.imageAlt}
            fallbackIcon={world.badgeIcon}
            fallbackLabel={world.badgeLabel}
            fallbackBgClass={colors.softBg}
            className={`w-full h-48 object-cover border-b-2 ${colors.cardBorder}`}
          />
          <div className="p-gutter-lg flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span
                className={`inline-flex items-center gap-1 px-gutter-sm py-1 rounded-full ${colors.badgeBg} text-label-md`}
              >
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  {world.badgeIcon}
                </span>
                <span>{world.badgeLabel}</span>
              </span>
              <span className={`text-label-md ${colors.text}`}>
                {isCompleted ? `${world.metaRight} • Done` : world.metaRight}
              </span>
            </div>
            <h2 className={`font-headline text-headline-md ${colors.text}`}>
              {world.title}
            </h2>
            <p className={`text-body-md ${colors.text}`}>{world.description}</p>
          </div>
        </div>
        <div className="px-gutter-lg pb-gutter-lg flex flex-wrap items-center justify-between gap-gutter-sm">
          <span className={`text-label-md ${colors.text}`}>{world.modalitiesText}</span>
          <button
            type="button"
            onClick={() => onEnterSubject(world.id)}
            className={`inline-flex items-center justify-center gap-1 min-h-[44px] px-gutter-lg rounded-full ${colors.button} font-label text-label-lg transition-all duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sunshine cursor-pointer whitespace-nowrap shrink-0`}
          >
            <span>{world.ctaLabel}</span>
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        </div>
      </article>
    );
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md pb-gutter-md border-b-2 border-light-outline-variant dark:border-dark-outline-variant">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Explore Worlds of Learning
          </h1>
          <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Explore interactive subject spaces and sample activities. The backend-powered adaptive learning
            journey currently lives in Physics · Electricity under Practice.
          </p>
        </div>
        <div
          className="flex flex-wrap gap-gutter-xs"
          role="group"
          aria-label="Filter by support format"
        >
          {FILTER_OPTIONS.map((option) => {
            const isSelected = activeFilter === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onChangeFilter(option.id)}
                className={`min-h-[36px] px-gutter-md rounded-full border-2 text-label-md transition-colors duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sunshine cursor-pointer whitespace-nowrap shrink-0 ${
                  isSelected
                    ? 'bg-turquoise-soft text-on-turquoise-soft border-primary'
                    : 'bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border-light-outline-variant dark:border-dark-outline-variant hover:border-primary'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </header>

      <section
        aria-label="Subject worlds"
        className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch"
      >
        {visibleWorlds.map((world) =>
          world.featured ? renderFeaturedWorld(world) : renderStandardWorld(world)
        )}
      </section>
    </div>
  );
}
