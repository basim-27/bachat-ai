import { Award, Check, Flame, Trophy } from 'lucide-react';
import { getMilestones } from '../utils/savingsLogic';

interface StreakAndMilestonesProps {
  currentStreak: number;
  longestStreak: number;
}

export function StreakAndMilestones({
  currentStreak,
  longestStreak,
}: StreakAndMilestonesProps) {
  const milestones = getMilestones(currentStreak, longestStreak);
  const nextMilestone = milestones.find((m) => !m.achieved);

  return (
    <section
      aria-labelledby="streak-heading"
      className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
            <Flame className="h-6 w-6" />
          </div>
          <div>
            <h2
              id="streak-heading"
              className="font-mono-num text-xl font-bold text-slate-900 dark:text-slate-50"
            >
              {currentStreak}-Day Mon–Fri Streak
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Best streak: <span className="font-mono-num font-semibold">{longestStreak} days</span>
              <span aria-hidden="true" className="mx-1.5">·</span>
              <span>Weekends never break your streak</span>
            </p>
          </div>
        </div>

        {nextMilestone ? (
          <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
            Next badge: <span className="font-semibold text-slate-900 dark:text-slate-100">{nextMilestone.label}</span>{' '}
            <span className="font-mono-num">
              ({Math.max(0, nextMilestone.days - Math.max(currentStreak, longestStreak))}d away)
            </span>
          </p>
        ) : (
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            <Trophy className="h-4 w-4" />
            <span>All milestones unlocked!</span>
          </p>
        )}
      </div>

      {/* Milestone Badges Grid */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {milestones.map((badge) => (
          <div
            key={badge.days}
            className={`rounded-2xl border p-3.5 transition-colors ${
              badge.achieved
                ? 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-900/60 dark:bg-emerald-950/30'
                : 'border-slate-200 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-950/60'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-lg ${
                  badge.achieved
                    ? 'bg-emerald-600 text-white dark:bg-emerald-500 dark:text-slate-950'
                    : 'bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                }`}
              >
                {badge.achieved ? <Check className="h-4 w-4" /> : <Award className="h-4 w-4" />}
              </span>
              <span className="font-mono-num text-xs font-semibold text-slate-500 dark:text-slate-400">
                {badge.progressPercent}%
              </span>
            </div>

            <p className="mt-2.5 font-mono-num text-sm font-bold text-slate-900 dark:text-slate-100">
              {badge.label}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              {badge.achieved ? 'Unlocked' : 'In progress'}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
