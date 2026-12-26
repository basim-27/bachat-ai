import { useState } from 'react';
import { Rocket } from 'lucide-react';
import type { CurrencyCode } from '../types';
import { calculateWhatIfBoost, formatCurrency } from '../utils/savingsLogic';

interface WhatIfCalculatorProps {
  currency: CurrencyCode;
  dailyGoal: number;
  dailyIncome: number;
  yearlyTarget: number;
  totalSaved: number;
}

export function WhatIfCalculator({
  currency,
  dailyGoal,
  dailyIncome,
  yearlyTarget,
  totalSaved,
}: WhatIfCalculatorProps) {
  const maxExtra = currency === 'PKR' ? 2000 : 50;
  const step = currency === 'PKR' ? 50 : 1;
  const defaultExtra = currency === 'PKR' ? 250 : 5;

  const [extraDaily, setExtraDaily] = useState(defaultExtra);

  const remainingTarget = Math.max(0, yearlyTarget - totalSaved);
  const boost = calculateWhatIfBoost(remainingTarget, dailyGoal, extraDaily);
  const newSafeToSpend = Math.max(0, dailyIncome - boost.newDailyGoal);

  return (
    <section
      id="boost"
      aria-labelledby="boost-heading"
      className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
          <Rocket className="h-5 w-5" />
        </div>
        <div>
          <h2 id="boost-heading" className="text-lg font-bold text-slate-900 dark:text-slate-50">
            Smart &ldquo;What-If&rdquo; Boost Calculator
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Slide to see how adding a small weekday boost speeds up your yearly goal
          </p>
        </div>
      </div>

      <div className="mt-6 space-y-5">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="whatif-slider"
              className="text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Extra Mon–Fri saving per day
            </label>
            <span className="font-mono-num text-base font-bold text-emerald-600 dark:text-emerald-400">
              +{formatCurrency(extraDaily, currency)}/day
            </span>
          </div>

          <input
            id="whatif-slider"
            type="range"
            min={0}
            max={maxExtra}
            step={step}
            value={extraDaily}
            onChange={(e) => setExtraDaily(Number(e.target.value))}
            className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-emerald-600 dark:bg-slate-800 dark:accent-emerald-400"
          />

          <div className="flex justify-between font-mono-num text-[11px] text-slate-400">
            <span>{formatCurrency(0, currency)}</span>
            <span>{formatCurrency(maxExtra / 2, currency)}</span>
            <span>{formatCurrency(maxExtra, currency)}</span>
          </div>
        </div>

        {/* Highlight Result Statement */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
          {remainingTarget <= 0 ? (
            <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
              You have already reached 100% of your yearly target!
            </p>
          ) : (
            <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200">
              If I save{' '}
              <strong className="font-mono-num text-emerald-600 dark:text-emerald-400">
                {formatCurrency(extraDaily, currency)}
              </strong>{' '}
              extra per day, I will hit my yearly target{' '}
              <strong className="font-mono-num text-emerald-600 dark:text-emerald-400">
                {boost.weeksEarlier} {boost.weeksEarlier === 1 ? 'week' : 'weeks'} early
              </strong>{' '}
              <span className="font-mono-num text-slate-500 dark:text-slate-400">
                ({boost.daysSaved} working days sooner)
              </span>
              .
            </p>
          )}
        </div>

        <div className="grid grid-cols-3 gap-4 border-t border-slate-200 pt-4 dark:border-slate-800">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Boosted Goal</p>
            <p className="mt-1 font-mono-num text-sm font-bold text-slate-900 dark:text-slate-100">
              {formatCurrency(boost.newDailyGoal, currency)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Working Days Left</p>
            <p className="mt-1 font-mono-num text-sm font-bold text-slate-900 dark:text-slate-100">
              {boost.boostedDays}d <span className="text-xs font-normal text-slate-400">/ {boost.baseDays}d</span>
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">New Safe Spend</p>
            <p className="mt-1 font-mono-num text-sm font-bold text-slate-900 dark:text-slate-100">
              {formatCurrency(newSafeToSpend, currency)}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
