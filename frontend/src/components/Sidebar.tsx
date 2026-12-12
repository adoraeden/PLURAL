import { LearnerProfile, NavSection } from '../types';
import { PipMascot } from './PipMascot';
import { ResilientImage } from './ResilientImage';

interface SidebarProps {
  activeNav: NavSection;
  onSelectNav: (nav: NavSection) => void;
  onOpenPreferences: () => void;
  onOpenAbout: () => void;
  profile: LearnerProfile;
}

interface NavItemConfig {
  id: NavSection;
  label: string;
  icon: string;
  tileClass: string;
  usePipMascot?: boolean;
}

const LEARN_NAV_ITEMS: NavItemConfig[] = [
  {
    id: 'home',
    label: 'Home',
    icon: 'home',
    tileClass: 'bg-turquoise-soft text-on-turquoise-soft',
  },
  {
    id: 'explore',
    label: 'Explore',
    icon: 'explore',
    tileClass: 'bg-turquoise-soft text-on-turquoise-soft',
  },
  {
    id: 'my-learning',
    label: 'My Learning',
    icon: 'bookmarks',
    tileClass: 'bg-lime-soft text-on-lime-soft',
  },
  {
    id: 'practice',
    label: 'Practice',
    icon: 'extension',
    tileClass: 'bg-coral-soft text-on-coral-soft',
  },
  {
    id: 'progress',
    label: 'Progress',
    icon: 'insights',
    tileClass: 'bg-violet-soft text-on-violet-soft',
  },
];

const DEMO_NAV_ITEMS: NavItemConfig[] = [
  {
    id: 'experience',
    label: 'Experience PLURAL',
    icon: 'groups',
    tileClass: 'bg-sky-soft text-on-sky-soft',
  },
  {
    id: 'teacher-demo',
    label: 'Teacher Demo',
    icon: 'school',
    tileClass: 'bg-violet-soft text-on-violet-soft',
  },
];

const SUPPORT_NAV_ITEMS: NavItemConfig[] = [
  {
    id: 'accessibility',
    label: 'Accessibility',
    icon: 'accessibility_new',
    tileClass: 'bg-turquoise-soft text-on-turquoise-soft',
  },
  {
    id: 'help',
    label: 'Help & Pip',
    icon: 'emoji_emotions',
    tileClass: 'bg-sunshine-soft text-on-sunshine-soft',
    usePipMascot: true,
  },
];

const AVATAR_BORDER_MAP: Record<LearnerProfile['accentColor'], string> = {
  primary: 'border-primary',
  violet: 'border-violet',
  coral: 'border-coral',
  sky: 'border-sky',
};

export function Sidebar({
  activeNav,
  onSelectNav,
  onOpenPreferences,
  onOpenAbout,
  profile,
}: SidebarProps) {
  const renderIcon = (item: NavItemConfig, isActive: boolean) => {
    if (item.usePipMascot) {
      return (
        <span
          className={`w-8 h-8 rounded-lg ${
            isActive ? 'bg-light-surface-container-lowest/20' : item.tileClass
          } flex items-center justify-center shrink-0 overflow-hidden`}
        >
          <PipMascot
            state={isActive ? 'welcoming' : 'idle'}
            size="sm"
            label="Pip"
            className="!w-7 !h-7"
          />
        </span>
      );
    }

    return (
      <span
        className={`w-8 h-8 rounded-lg ${
          isActive ? 'bg-light-surface-container-lowest/20' : item.tileClass
        } flex items-center justify-center shrink-0`}
      >
        <span
          className={`material-symbols-outlined text-[18px] ${
            isActive ? 'material-symbols-filled' : ''
          }`}
          aria-hidden="true"
        >
          {item.icon}
        </span>
      </span>
    );
  };

  const renderNavButton = (item: NavItemConfig) => {
    const isActive = activeNav === item.id;

    if (isActive) {
      return (
        <button
          key={item.id}
          type="button"
          onClick={() => onSelectNav(item.id)}
          aria-current="page"
          className="inline-flex items-center justify-between gap-2 min-h-[44px] px-2.5 py-1.5 rounded-xl bg-primary text-on-primary border-2 border-primary font-label text-label-lg shrink-0 transition-all duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sunshine cursor-pointer text-left"
        >
          <span className="flex items-center gap-gutter-sm">
            {renderIcon(item, true)}
            <span className="whitespace-nowrap">{item.label}</span>
          </span>
          <span
            className="hidden lg:block w-2 h-2 rounded-full bg-sunshine shrink-0"
            aria-hidden="true"
          />
        </button>
      );
    }

    return (
      <button
        key={item.id}
        type="button"
        onClick={() => onSelectNav(item.id)}
        className="inline-flex items-center gap-gutter-sm min-h-[44px] px-2.5 py-1.5 rounded-xl text-light-on-surface dark:text-dark-on-surface border-2 border-transparent hover:bg-light-surface-container-lowest dark:hover:bg-dark-surface-container hover:border-light-outline-variant dark:hover:border-dark-outline-variant font-label text-label-lg shrink-0 transition-all duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sunshine cursor-pointer text-left"
      >
        {renderIcon(item, false)}
        <span className="whitespace-nowrap">{item.label}</span>
      </button>
    );
  };

  return (
    <aside className="w-full lg:w-64 shrink-0 bg-light-surface-container-low dark:bg-dark-surface-container-low border-b-2 lg:border-b-0 lg:border-r-2 border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col justify-between gap-gutter-md lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto">
      <div className="flex flex-col gap-gutter-md">
        <button
          type="button"
          onClick={() => onSelectNav('explore')}
          className="flex items-center gap-gutter-sm rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant p-gutter-sm hover:border-primary transition-colors duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sunshine text-left cursor-pointer"
        >
          <div className="flex items-center -space-x-1 shrink-0" aria-hidden="true">
            <span className="w-4 h-4 rounded-full bg-coral border-2 border-light-surface-container-lowest dark:border-dark-surface-container" />
            <span className="w-4 h-4 rounded-sm rotate-12 bg-sunshine border-2 border-light-surface-container-lowest dark:border-dark-surface-container" />
            <span className="w-4 h-4 rounded-md bg-primary border-2 border-light-surface-container-lowest dark:border-dark-surface-container" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface tracking-tight leading-none">
              PLURAL
            </span>
            <span className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant truncate mt-0.5">
              Learning has no single form
            </span>
          </div>
        </button>

        <nav
          aria-label="Student navigation"
          className="flex flex-row lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0"
        >
          <span className="hidden lg:block text-label-md uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant px-2 pt-1">
            Learn
          </span>
          {LEARN_NAV_ITEMS.map(renderNavButton)}

          <span className="hidden lg:block text-label-md uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant px-2 pt-3">
            Showcase
          </span>
          {DEMO_NAV_ITEMS.map(renderNavButton)}

          <span className="hidden lg:block text-label-md uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant px-2 pt-3">
            Support
          </span>
          {SUPPORT_NAV_ITEMS.map(renderNavButton)}
        </nav>
      </div>

      <div className="hidden lg:flex flex-col gap-gutter-sm pt-gutter-sm border-t-2 border-light-outline-variant dark:border-dark-outline-variant">
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={onOpenPreferences}
            className="inline-flex items-center justify-center min-h-8 px-2 rounded-lg bg-light-surface-container dark:bg-dark-surface-container text-label-md text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sunshine cursor-pointer"
          >
            Preferences
          </button>
          <button
            type="button"
            onClick={onOpenAbout}
            className="inline-flex items-center justify-center min-h-8 px-2 rounded-lg bg-light-surface-container dark:bg-dark-surface-container text-label-md text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sunshine cursor-pointer"
          >
            About
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenPreferences}
          aria-label={`Open learner preferences for ${profile.name}`}
          className="flex items-center gap-gutter-sm p-gutter-sm rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-2 border-light-outline-variant dark:border-dark-outline-variant hover:border-primary transition-colors text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sunshine cursor-pointer"
        >
          <ResilientImage
            src={profile.avatarUrl}
            alt={profile.name}
            fallbackIcon="person"
            fallbackLabel={profile.name.slice(0, 2)}
            className={`w-10 h-10 rounded-full object-cover border-2 ${AVATAR_BORDER_MAP[profile.accentColor]} shrink-0`}
          />
          <div className="min-w-0 flex-1">
            <p className="text-label-lg text-light-on-surface dark:text-dark-on-surface truncate">
              {profile.name}
            </p>
            <p className="text-body-sm text-primary dark:text-primary-container truncate">
              {profile.modalityLabel}
            </p>
          </div>
          <span
            className="w-2.5 h-2.5 rounded-full bg-success shrink-0"
            title="Active learner profile"
          />
        </button>
      </div>
    </aside>
  );
}
