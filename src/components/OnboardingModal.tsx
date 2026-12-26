import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Check,
  GraduationCap,
  Home,
  Laptop,
  Sparkles,
  User,
} from 'lucide-react';
import type { AIPlan, CurrencyCode, UserRole } from '../types';
import {
  calculateDailyGoal,
  calculateSafeToSpend,
  evaluateTargetRealism,
  formatCurrency,
  USER_ROLES,
} from '../utils/savingsLogic';
import { AIPlanClientError, generateAIPlan } from '../lib/aiPlanClient';

interface OnboardingModalProps {
  isOpen: boolean;
  initialRole?: UserRole;
  initialCurrency?: CurrencyCode;
  initialDailyIncome?: number;
  initialYearlyTarget?: number;
  onComplete: (data: {
    role: UserRole;
    currency: CurrencyCode;
    dailyIncome: number;
    yearlyTarget: number;
    plan: AIPlan;
  }) => Promise<void>;
}

const ROLE_META: Record<UserRole, { subtitle: string; icon: typeof GraduationCap }> = {
  'Student (Pocket Money)': {
    subtitle: 'Daily allowance, campus commute & canteen savings',
    icon: GraduationCap,
  },
  'Salaried / Job': {
    subtitle: 'Consistent weekday salary set-asides & lunch budgets',
    icon: Briefcase,
  },
  'Business / Freelancer': {
    subtitle: 'Smoothing variable inflows into a steady 5-day habit',
    icon: Laptop,
  },
  'Housewife / Homemaker': {
    subtitle: 'Smart daily household, grocery & utility micro-savings',
    icon: Home,
  },
  Other: {
    subtitle: 'Custom weekday saving rhythm tailored to your income',
    icon: User,
  },
};

export function OnboardingModal({
  isOpen,
  initialRole = 'Student (Pocket Money)',
  initialCurrency = 'PKR',
  initialDailyIncome = 2000,
  initialYearlyTarget = 260000,
  onComplete,
}: OnboardingModalProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [role, setRole] = useState<UserRole>(initialRole);
  const [currency, setCurrency] = useState<CurrencyCode>(initialCurrency);
  const [dailyIncomeStr, setDailyIncomeStr] = useState(
    initialDailyIncome > 0 ? String(initialDailyIncome) : '2000'
  );
  const [yearlyTargetStr, setYearlyTargetStr] = useState(
    initialYearlyTarget > 0 ? String(initialYearlyTarget) : '260000'
  );
  const [validationError, setValidationError] = useState<string | null>(null);

  const [generating, setGenerating] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [generatedPlan, setGeneratedPlan] = useState<AIPlan | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [abortCtrl, setAbortCtrl] = useState<AbortController | null>(null);

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setRole(initialRole);
      setCurrency(initialCurrency);
      setDailyIncomeStr(initialDailyIncome > 0 ? String(initialDailyIncome) : '2000');
      setYearlyTargetStr(initialYearlyTarget > 0 ? String(initialYearlyTarget) : '260000');
      setValidationError(null);
      setAiError(null);
      setSaveError(null);
      setGeneratedPlan(null);
    } else {
      abortCtrl?.abort();
    }
  }, [isOpen, initialRole, initialCurrency, initialDailyIncome, initialYearlyTarget]);

  if (!isOpen) return null;

  const dailyIncome = Number(dailyIncomeStr);
  const yearlyTarget = Number(yearlyTargetStr);
  const validInputs =
    Number.isFinite(dailyIncome) &&
    dailyIncome > 0 &&
    Number.isFinite(yearlyTarget) &&
    yearlyTarget > 0;

  const previewDailyGoal = validInputs ? calculateDailyGoal(yearlyTarget, currency) : 0;
  const previewSafeSpend = validInputs
    ? calculateSafeToSpend(dailyIncome, previewDailyGoal, currency)
    : 0;
  const previewRealism = validInputs
    ? evaluateTargetRealism(dailyIncome, yearlyTarget, currency)
    : null;

  function handleCurrencySwitch(nextCurrency: CurrencyCode) {
    if (nextCurrency === currency) return;
    setCurrency(nextCurrency);
    if (nextCurrency === 'USD') {
      setDailyIncomeStr('40');
      setYearlyTargetStr('5200');
    } else {
      setDailyIncomeStr('2000');
      setYearlyTargetStr('260000');
    }
  }

  async function runAIPlanGeneration(targetOverride?: number) {
    const activeTarget = targetOverride ?? yearlyTarget;
    if (!Number.isFinite(dailyIncome) || dailyIncome <= 0) {
      setValidationError('Please enter a daily income greater than 0.');
      return;
    }
    if (!Number.isFinite(activeTarget) || activeTarget <= 0) {
      setValidationError('Please enter a yearly saving target greater than 0.');
      return;
    }

    abortCtrl?.abort();
    const controller = new AbortController();
    setAbortCtrl(controller);

    setValidationError(null);
    setSaveError(null);
    setStep(3);
    setGenerating(true);
    setAiError(null);

    try {
      const plan = await generateAIPlan({
        role,
        currency,
        dailyIncome,
        yearlyTarget: activeTarget,
        signal: controller.signal,
      });
      if (!controller.signal.aborted) {
        setGeneratedPlan(plan);
      }
    } catch (err) {
      if (controller.signal.aborted) return;
      const message =
        err instanceof AIPlanClientError
          ? err.message
          : 'Could not reach Gemini AI right now.';
      setAiError(message);
      setGeneratedPlan(null);
    } finally {
      if (!controller.signal.aborted) {
        setGenerating(false);
      }
    }
  }

  async function handleAcceptSuggestedTarget() {
    if (!generatedPlan?.suggestedYearlyTarget) return;
    const nextTarget = generatedPlan.suggestedYearlyTarget;
    setYearlyTargetStr(String(nextTarget));
    await runAIPlanGeneration(nextTarget);
  }

  async function handleFinish() {
    if (!generatedPlan) return;
    setSaving(true);
    setSaveError(null);
    try {
      await onComplete({
        role,
        currency,
        dailyIncome,
        yearlyTarget,
        plan: generatedPlan,
      });
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Unable to save profile to Supabase.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-6 space-y-1">
          <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
            Step {step} of 3 · Personalize Your Plan
          </p>
          <h2 id="onboarding-title" className="text-2xl font-bold text-slate-900 dark:text-slate-50">
            {step === 1 && 'What best describes you?'}
            {step === 2 && 'Daily income & yearly target'}
            {step === 3 && 'Your personalized Mon–Fri plan'}
          </h2>
        </div>

        <div className="mb-6 grid grid-cols-3 gap-2" aria-hidden="true">
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className={`h-1.5 rounded-full transition-colors ${
                step >= idx
                  ? 'bg-emerald-600 dark:bg-emerald-500'
                  : 'bg-slate-200 dark:bg-slate-800'
              }`}
            />
          ))}
        </div>

        {step === 1 && (
          <div className="space-y-6">
            <div className="grid gap-3 sm:grid-cols-2">
              {USER_ROLES.map((item) => {
                const meta = ROLE_META[item];
                const Icon = meta.icon;
                const selected = role === item;
                return (
                  <button
                    key={item}
                    type="button"
                    aria-label={item}
                    aria-pressed={selected}
                    onClick={() => setRole(item)}
                    className={`flex items-start gap-3.5 rounded-2xl border p-4 text-left transition-all duration-150 ${
                      selected
                        ? 'border-emerald-600 bg-emerald-50/70 ring-1 ring-emerald-600 dark:border-emerald-500 dark:bg-emerald-950/40 dark:ring-emerald-500'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                        selected
                          ? 'bg-emerald-600 text-white dark:bg-emerald-500 dark:text-slate-950'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {item}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                        {meta.subtitle}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-emerald-600 px-6 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
              >
                <span>Continue</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Preferred Currency
              </span>
              <div className="flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
                {(['PKR', 'USD'] as const).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => handleCurrencySwitch(code)}
                    className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
                      currency === code
                        ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-slate-50'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                    }`}
                  >
                    {code === 'PKR' ? 'PKR (Rs)' : 'USD ($)'}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="daily-income-input"
                  className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  Daily Income / Pocket Money ({currency})
                </label>
                <input
                  id="daily-income-input"
                  type="number"
                  min="1"
                  step="any"
                  value={dailyIncomeStr}
                  onChange={(e) => setDailyIncomeStr(e.target.value)}
                  className="font-mono-num h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Average income on Mon–Fri working days.
                </p>
              </div>

              <div>
                <label
                  htmlFor="yearly-target-input"
                  className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  Yearly Saving Target ({currency})
                </label>
                <input
                  id="yearly-target-input"
                  type="number"
                  min="1"
                  step="any"
                  value={yearlyTargetStr}
                  onChange={(e) => setYearlyTargetStr(e.target.value)}
                  className="font-mono-num h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Divided across 260 Monday–Friday days.
                </p>
              </div>
            </div>

            {validInputs && (
              <div className="grid grid-cols-2 gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-950">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Daily Saving Goal</p>
                  <p className="mt-1 font-mono-num text-lg font-bold text-emerald-600 dark:text-emerald-400">
                    {formatCurrency(previewDailyGoal, currency)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Safe-to-Spend / Day</p>
                  <p className="mt-1 font-mono-num text-lg font-bold text-slate-900 dark:text-slate-100">
                    {formatCurrency(previewSafeSpend, currency)}
                  </p>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Saving Share</p>
                  <p
                    className={`mt-1 font-mono-num text-lg font-bold ${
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

            {validationError && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
              >
                {validationError}
              </div>
            )}

            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back</span>
              </button>

              <button
                type="button"
                onClick={() => runAIPlanGeneration()}
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-emerald-600 px-6 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
              >
                <Sparkles className="h-4 w-4" />
                <span>Generate AI Plan</span>
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            {generating && (
              <div className="space-y-4 py-6">
                <div className="flex items-center gap-3">
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent dark:border-emerald-400" />
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                    Generating your tailored {role} plan with Gemini 2.5 Flash...
                  </p>
                </div>
                <div className="space-y-2.5">
                  <div className="h-16 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800" />
                  <div className="h-24 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800" />
                </div>
              </div>
            )}

            {!generating && aiError && !generatedPlan && (
              <div className="space-y-4">
                <div
                  role="alert"
                  className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-900 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
                >
                  <p className="font-semibold">AI Plan Generation Failed</p>
                  <p className="mt-1 leading-relaxed">{aiError}</p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Adjust Numbers</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => runAIPlanGeneration()}
                    className="inline-flex h-11 items-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white hover:bg-emerald-700 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
                  >
                    <span>Retry Gemini AI</span>
                  </button>
                </div>
              </div>
            )}

            {!generating && generatedPlan && (
              <div className="space-y-5">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Daily Saving Goal (Mon–Fri)
                    </p>
                    <p className="mt-1 font-mono-num text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                      {formatCurrency(generatedPlan.dailySavingGoal, currency)}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Daily Safe-to-Spend Budget
                    </p>
                    <p className="mt-1 font-mono-num text-2xl font-bold text-slate-900 dark:text-slate-100">
                      {formatCurrency(generatedPlan.dailySafeToSpend, currency)}
                    </p>
                  </div>
                </div>

                {generatedPlan.isTargetAggressive && generatedPlan.realismWarning && (
                  <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 dark:border-amber-800/80 dark:bg-amber-950/40">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
                      <div className="space-y-2.5">
                        <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">
                          Ambitious Target Check ({generatedPlan.savingsRatioPercent}% of Mon–Fri Income)
                        </p>
                        <p className="text-sm leading-relaxed text-amber-800 dark:text-amber-300">
                          {generatedPlan.realismWarning}
                        </p>
                        {generatedPlan.suggestedYearlyTarget && (
                          <button
                            type="button"
                            onClick={handleAcceptSuggestedTarget}
                            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-amber-600 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-amber-700 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400"
                          >
                            <span>
                              Switch to Suggested {formatCurrency(generatedPlan.suggestedYearlyTarget, currency)}
                            </span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      3 Tailored Tips for {role}
                    </span>
                    <span>Gemini 2.5 Flash</span>
                  </div>
                  <ol className="space-y-2.5">
                    {generatedPlan.tips.map((tip, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-3.5 text-sm leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300"
                      >
                        <span className="font-mono-num flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-emerald-50 text-xs font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
                          {idx + 1}
                        </span>
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                {saveError && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
                  >
                    {saveError}
                  </div>
                )}

                <div className="flex items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Edit Target</span>
                  </button>

                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleFinish}
                    className="inline-flex h-11 items-center gap-2 rounded-xl bg-emerald-600 px-6 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
                  >
                    <Check className="h-4 w-4" />
                    <span>{saving ? 'Saving to Supabase...' : 'Start Saving'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
