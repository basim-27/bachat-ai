import { CheckCircle2, Coffee, RotateCcw, Sparkles } from 'lucide-react';
import type { CurrencyCode, UserProfile } from '../types';
import {
  calculateRemainingWorkingDays,
  formatCurrency,
  getNextSavingDay,
} from '../utils/savingsLogic';

interface HeroProgressCardProps {
  profile: UserProfile;
  totalSaved: number;
  referenceDate: Date;
  isWeekendToday: boolean;
  isTodayCompleted: boolean;
  checkingIn: boolean;
  onMarkTodayComplete: () => void;
  onUndoToday: () => void;
}

export function HeroProgressCard({
  profile,
  totalSaved,
  referenceDate,
  isWeekendToday,
  isTodayCompleted,
  checkingIn,
  onMarkTodayComplete,
  onUndoToday,
}: HeroProgressCardProps) {
  const currency: CurrencyCode = profile.currency;
  const target = Math.max(1, profile.yearly_target);
  const rawPct = (totalSaved / target) * 100;
  const percentComplete = Math.min(100, Math.round(rawPct * 10) / 10);
  const remainingDays = calculateRemainingWorkingDays(
    profile.yearly_target,
    totalSaved,
    profile.daily_saving_goal
  );
  const remainingAmount = Math.max(0, profile.yearly_target - totalSaved);

  const safeToSpend =
    profile.ai_plan_json?.dailySafeToSpend ??
    Math.max(0, profile.daily_income - profile.daily_saving_goal);

  const nextSavingDate = getNextSavingDay(referenceDate);
  const nextDayLabel = nextSavingDate.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (Math.min(100, percentComplete) / 100) * circumference;

  const todayFormatted = referenceDate.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  return (
    <section
      id="overview"
      className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
        {/* Left: Progress Ring + Linear Bar */}
        <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
          <div className="relative flex h-36 w-36 shrink-0 items-center justify-center">
            <svg className="h-36 w-36 -rotate-90" viewBox="0 0 132 132" aria-hidden="true">
              <circle
                cx="66"
                cy="66"
                r={radius}
                fill="none"
                strokeWidth="10"
                className="stroke-slate-100 dark:stroke-slate-800"
              />
              <circle
                cx="66"
                cy="66"
                r={radius}
                fill="none"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="stroke-emerald-600 transition-all duration-500 ease-out dark:stroke-emerald-400"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-mono-num text-2xl font-extrabold text-slate-900 dark:text-slate-50">
                {percentComplete}%
              </span>
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                of yearly goal
              </span>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>{profile.role}</span>
              <span aria-hidden="true" className="mx-1.5">·</span>
              <span>{todayFormatted}</span>
            </p>

            <div>
              <h1 className="font-mono-num text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-50">
                {formatCurrency(totalSaved, currency)}
              </h1>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                saved toward{' '}
                <span className="font-mono-num font-semibold text-slate-900 dark:text-slate-200">
                  {formatCurrency(profile.yearly_target, currency)}
                </span>{' '}
                yearly target
              </p>
            </div>

            <div className="w-full max-w-md space-y-1.5">
              <div
                className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
                role="progressbar"
                aria-valuenow={percentComplete}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Yearly saving target progress"
              >
                <div
                  className="h-full rounded-full bg-emerald-600 transition-all duration-500 ease-out dark:bg-emerald-500"
                  style={{ width: `${Math.min(100, percentComplete)}%` }}
                />
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-mono-num">
                  {remainingDays} working {remainingDays === 1 ? 'day' : 'days'} remaining
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-num">
                  {formatCurrency(remainingAmount, currency)} left
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Daily Goal, Safe-to-Spend & Mon-Fri Check-In */}
        <div className="flex w-full flex-col gap-4 border-t border-slate-200 pt-6 lg:w-96 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8 dark:border-slate-800">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Daily Goal (Mon–Fri)
              </p>
              <p className="mt-0.5 font-mono-num text-xl font-bold text-emerald-600 dark:text-emerald-400">
                {formatCurrency(profile.daily_saving_goal, currency)}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Safe-to-Spend Today
              </p>
              <p className="mt-0.5 font-mono-num text-xl font-bold text-slate-900 dark:text-slate-100">
                {formatCurrency(safeToSpend, currency)}
              </p>
            </div>
          </div>

          {isWeekendToday ? (
            <div className="space-y-3">
              <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-sm dark:border-slate-800 dark:bg-slate-950">
                <Coffee className="mt-0.5 h-5 w-5 shrink-0 text-slate-600 dark:text-slate-400" />
                <div>
                  <p className="font-semibold text-slate-900 dark:text-slate-100">
                    Weekend Rest Day – Enjoy your break!
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                    Next saving day is {nextDayLabel}. Your streak stays protected.
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled
                aria-disabled="true"
                className="flex h-12 w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-100 px-5 text-sm font-semibold text-slate-400 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-500"
              >
                <Coffee className="h-4 w-4" />
                <span>Save Today (Disabled on Weekends)</span>
              </button>
            </div>
          ) : isTodayCompleted ? (
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 dark:border-emerald-900/60 dark:bg-emerald-950/40">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <div>
                  <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-200">
                    Today&apos;s Saving Complete
                  </p>
                  <p className="font-mono-num text-xs text-emerald-700 dark:text-emerald-400">
                    +{formatCurrency(profile.daily_saving_goal, currency)} logged
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onUndoToday}
                disabled={checkingIn}
                className="inline-flex h-9 items-center gap-1 rounded-lg border border-emerald-300 bg-white px-2.5 text-xs font-medium text-emerald-800 transition-colors hover:bg-emerald-100 dark:border-emerald-800 dark:bg-slate-900 dark:text-emerald-300 dark:hover:bg-slate-800"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Undo</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onMarkTodayComplete}
              disabled={checkingIn}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white shadow-sm transition-all duration-150 hover:bg-emerald-700 active:scale-[0.99] disabled:opacity-60 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
            >
              <Sparkles className="h-4.5 w-4.5" />
              <span>
                {checkingIn
                  ? 'Saving to Supabase...'
                  : `Mark Today's Saving Complete (${formatCurrency(profile.daily_saving_goal, currency)})`}
              </span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
