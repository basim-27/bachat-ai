import { Moon, Sun } from 'lucide-react';

export type AppTab = 'dashboard' | 'profile';

interface TopNavProps {
  isDark: boolean;
  onToggleTheme: () => void;
  isAuthenticated: boolean;
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
}

export function TopNav({
  isDark,
  onToggleTheme,
  isAuthenticated,
  activeTab,
  onSelectTab,
}: TopNavProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/90 backdrop-blur-md transition-colors duration-200 dark:border-slate-800 dark:bg-slate-950/90">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: App Logo / Name */}
        <button
          type="button"
          onClick={() => isAuthenticated && onSelectTab('dashboard')}
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50"
        >
          <span
            aria-hidden="true"
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white shadow-sm dark:bg-emerald-500"
          >
            <svg viewBox="0 0 24 24" className="h-4.5 w-4.5 fill-none stroke-current" strokeWidth="2.2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l5-5 4 4 7-7" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 8h5v5" />
            </svg>
          </span>
          <span>BachatAI</span>
        </button>

        {/* Zone 2: Clean Dashboard & Profile Navigation Tabs */}
        {isAuthenticated ? (
          <nav aria-label="Primary navigation" className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => onSelectTab('dashboard')}
              aria-current={activeTab === 'dashboard' ? 'page' : undefined}
              className={`whitespace-nowrap shrink-0 rounded-lg px-4 py-1.5 text-sm font-semibold transition-colors duration-150 ${
                activeTab === 'dashboard'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-50'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              Dashboard
            </button>
            <button
              type="button"
              onClick={() => onSelectTab('profile')}
              aria-current={activeTab === 'profile' ? 'page' : undefined}
              className={`whitespace-nowrap shrink-0 rounded-lg px-4 py-1.5 text-sm font-semibold transition-colors duration-150 ${
                activeTab === 'profile'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-50'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              Profile
            </button>
          </nav>
        ) : (
          <nav aria-label="Features navigation" className="hidden items-center gap-6 md:flex">
            <a
              href="#how-it-works"
              className="whitespace-nowrap shrink-0 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
            >
              Mon–Fri Rule
            </a>
            <a
              href="#ai-planning"
              className="whitespace-nowrap shrink-0 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
            >
              AI Planning
            </a>
            <a
              href="#streaks"
              className="whitespace-nowrap shrink-0 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
            >
              Streaks
            </a>
          </nav>
        )}

        {/* Zone 3: Light / Dark Theme Toggle */}
        <div className="flex shrink-0 items-center">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors duration-150 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {isDark ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
          </button>
        </div>
      </div>
    </header>
  );
}
