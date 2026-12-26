import { AlertTriangle, Sparkles } from 'lucide-react';
import type { UserProfile } from '../types';
import {
  calculateSafeToSpend,
  evaluateTargetRealism,
  formatCurrency,
} from '../utils/savingsLogic';

interface AIPlanCardProps {
  profile: UserProfile;
  onGoToProfile: () => void;
}

export function AIPlanCard({ profile, onGoToProfile }: AIPlanCardProps) {
  const plan = profile.ai_plan_json;
  const dailySafeToSpend =
    plan?.dailySafeToSpend ??
    calculateSafeToSpend(profile.daily_income, profile.daily_saving_goal, profile.currency);
  const realism = evaluateTargetRealism(
    profile.daily_income,
    profile.yearly_target,
    profile.currency
  );

  return (
    <section
      id="ai-plan"
      aria-labelledby="ai-plan-heading"
      className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h2 id="ai-plan-heading" className="text-lg font-bold text-slate-900 dark:text-slate-50">
              AI Saving Plan
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              <span>{profile.role}</span>
              <span aria-hidden="true" className="mx-1.5">·</span>
              <span>
                Safe-to-Spend {formatCurrency(dailySafeToSpend, profile.currency)}/day
              </span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onGoToProfile}
          className="text-xs font-semibold text-emerald-700 underline-offset-2 hover:underline dark:text-emerald-400"
        >
          Edit Plan in Profile
        </button>
      </div>

      {plan?.isTargetAggressive && plan.realismWarning && (
        <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>{plan.realismWarning}</span>
        </div>
      )}

      {!plan?.tips?.length ? (
        <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
          No AI tips saved yet. Open <button type="button" onClick={onGoToProfile} className="font-semibold text-emerald-700 underline dark:text-emerald-400">Profile</button> to generate your 3 personalized tips ({realism.savingsRatioPercent}% of Mon–Fri income).
        </div>
      ) : (
        <ol className="mt-5 space-y-3 border-t border-slate-200 pt-4 dark:border-slate-800">
          {plan.tips.slice(0, 3).map((tip, index) => (
            <li
              key={index}
              className="flex items-start gap-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300"
            >
              <span className="font-mono-num mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-emerald-50 text-xs font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
                {index + 1}
              </span>
              <span>{tip}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
