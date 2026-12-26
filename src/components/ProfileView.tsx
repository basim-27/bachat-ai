import { useState, type FormEvent } from 'react';
import { AlertTriangle, Check, LogOut, Sparkles, User } from 'lucide-react';
import type { AIPlan, CurrencyCode, UserProfile, UserRole } from '../types';
import {
  calculateDailyGoal,
  calculateSafeToSpend,
  evaluateTargetRealism,
  formatCurrency,
  USER_ROLES,
} from '../utils/savingsLogic';
import { AIPlanClientError, generateAIPlan } from '../lib/aiPlanClient';

interface ProfileViewProps {
  profile: UserProfile;
  onSaveProfile: (updates: {
    role: UserRole;
    currency: CurrencyCode;
    dailyIncome: number;
    yearlyTarget: number;
    plan: AIPlan;
  }) => Promise<void>;
  onSignOut: () => Promise<void>;
}

export function ProfileView({ profile, onSaveProfile, onSignOut }: ProfileViewProps) {
  const [role, setRole] = useState<UserRole>(profile.role);
  const [currency, setCurrency] = useState<CurrencyCode>(profile.currency);
  const [dailyIncomeStr, setDailyIncomeStr] = useState(String(profile.daily_income));
  const [yearlyTargetStr, setYearlyTargetStr] = useState(String(profile.yearly_target));

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const dailyIncome = Number(dailyIncomeStr);
  const yearlyTarget = Number(yearlyTargetStr);
  const validInputs =
    Number.isFinite(dailyIncome) &&
    dailyIncome > 0 &&
    Number.isFinite(yearlyTarget) &&
    yearlyTarget > 0;

  const previewGoal = validInputs ? calculateDailyGoal(yearlyTarget, currency) : 0;
  const previewSafe = validInputs ? calculateSafeToSpend(dailyIncome, previewGoal, currency) : 0;
  const previewRealism = validInputs
    ? evaluateTargetRealism(dailyIncome, yearlyTarget, currency)
    : null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!Number.isFinite(dailyIncome) || dailyIncome <= 0) {
      setErrorMsg('Daily income must be greater than 0.');
      return;
    }
    if (!Number.isFinite(yearlyTarget) || yearlyTarget <= 0) {
      setErrorMsg('Yearly saving target must be greater than 0.');
      return;
    }

    setSaving(true);
    try {
      const plan = await generateAIPlan({
        role,
        currency,
        dailyIncome,
        yearlyTarget,
      });
      await onSaveProfile({
        role,
        currency,
        dailyIncome,
        yearlyTarget,
        plan,
      });
      setSuccessMsg('Your plan, income, and Gemini AI tips were updated in Supabase.');
    } catch (err) {
      const message =
        err instanceof AIPlanClientError || err instanceof Error
          ? err.message
          : 'Failed to update plan.';
      setErrorMsg(message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* User Summary Card */}
      <section
        aria-labelledby="profile-summary-heading"
        className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-6 dark:border-slate-800">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
              <User className="h-6 w-6" />
            </div>
            <div>
              <h1
                id="profile-summary-heading"
                className="text-xl font-bold text-slate-900 dark:text-slate-50"
              >
                {profile.email || 'Account Profile'}
              </h1>
              <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
                <span>{profile.role}</span>
                <span aria-hidden="true" className="mx-1.5">·</span>
                <span>Currency: {profile.currency}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>

        {/* Profile Stats Grid */}
        <div className="mt-6 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Daily Income</p>
            <p className="mt-1 font-mono-num text-lg font-bold text-slate-900 dark:text-slate-100">
              {formatCurrency(profile.daily_income, profile.currency)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Yearly Target</p>
            <p className="mt-1 font-mono-num text-lg font-bold text-slate-900 dark:text-slate-100">
              {formatCurrency(profile.yearly_target, profile.currency)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Daily Saving Goal</p>
            <p className="mt-1 font-mono-num text-lg font-bold text-emerald-600 dark:text-emerald-400">
              {formatCurrency(profile.daily_saving_goal, profile.currency)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Current Streak</p>
            <p className="mt-1 font-mono-num text-lg font-bold text-slate-900 dark:text-slate-100">
              {profile.current_streak} days
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Longest Streak</p>
            <p className="mt-1 font-mono-num text-lg font-bold text-slate-900 dark:text-slate-100">
              {profile.longest_streak} days
            </p>
          </div>
        </div>
      </section>

      {/* Edit Plan & Income Form */}
      <section
        aria-labelledby="edit-plan-heading"
        className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="mb-6 space-y-1">
          <h2 id="edit-plan-heading" className="text-lg font-bold text-slate-900 dark:text-slate-50">
            Edit Plan &amp; Income
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Update your role, daily income, or yearly target to regenerate your Gemini AI saving plan and sync to Supabase.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="profile-role-select"
                className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Role
              </label>
              <select
                id="profile-role-select"
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                {USER_ROLES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="profile-currency-select"
                className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Currency
              </label>
              <select
                id="profile-currency-select"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                <option value="PKR">PKR (Rs)</option>
                <option value="USD">USD ($)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="profile-income-input"
                className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Daily Income / Pocket Money ({currency})
              </label>
              <input
                id="profile-income-input"
                type="number"
                min="1"
                step="any"
                value={dailyIncomeStr}
                onChange={(e) => setDailyIncomeStr(e.target.value)}
                className="font-mono-num h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="profile-target-input"
                className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Yearly Saving Target ({currency})
              </label>
              <input
                id="profile-target-input"
                type="number"
                min="1"
                step="any"
                value={yearlyTargetStr}
                onChange={(e) => setYearlyTargetStr(e.target.value)}
                className="font-mono-num h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
          </div>

          {validInputs && (
            <div className="grid grid-cols-2 gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-950">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">New Daily Goal</p>
                <p className="mt-1 font-mono-num text-base font-bold text-emerald-600 dark:text-emerald-400">
                  {formatCurrency(previewGoal, currency)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Safe-to-Spend / Day</p>
                <p className="mt-1 font-mono-num text-base font-bold text-slate-900 dark:text-slate-100">
                  {formatCurrency(previewSafe, currency)}
                </p>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <p className="text-xs text-slate-500 dark:text-slate-400">Target Share</p>
                <p
                  className={`mt-1 font-mono-num text-base font-bold ${
                    previewRealism?.isTargetAggressive
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-slate-900 dark:text-slate-100'
                  }`}
                >
                  {previewRealism?.savingsRatioPercent ?? 0}% of Mon–Fri pay
                </p>
              </div>
            </div>
          )}

          {previewRealism?.isTargetAggressive && (
            <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <span>
                This target exceeds 70% of your Mon–Fri income. When you save, Gemini AI will tailor a realistic recommendation.
              </span>
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
            >
              {errorMsg}
            </div>
          )}

          {successMsg && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
              <Check className="h-4 w-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-emerald-600 px-6 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
            >
              <Sparkles className="h-4 w-4" />
              <span>{saving ? 'Updating Plan...' : 'Recalculate & Save Plan'}</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
