import { useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  CircleDot,
  Coffee,
  X,
} from 'lucide-react';
import type { CalendarDayCell, CurrencyCode, SavingLog } from '../types';
import {
  formatCurrency,
  getMonthCalendarDays,
  getWeekCalendarDays,
} from '../utils/savingsLogic';

interface InteractiveCalendarProps {
  referenceDate: Date;
  logs: SavingLog[];
  currency: CurrencyCode;
  dailyGoal: number;
  accountCreatedKey?: string;
  onToggleWeekdayLog: (dateKey: string, currentState: CalendarDayCell['visualState']) => Promise<void>;
}

const WEEKDAY_HEADERS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function InteractiveCalendar({
  referenceDate,
  logs,
  currency,
  dailyGoal,
  accountCreatedKey,
  onToggleWeekdayLog,
}: InteractiveCalendarProps) {
  const [viewMode, setViewMode] = useState<'weekly' | 'monthly'>('weekly');
  const [monthCursor, setMonthCursor] = useState(
    () => new Date(referenceDate.getFullYear(), referenceDate.getMonth(), 1)
  );
  const [selectedCell, setSelectedCell] = useState<CalendarDayCell | null>(null);
  const [updatingKey, setUpdatingKey] = useState<string | null>(null);

  const cells =
    viewMode === 'weekly'
      ? getWeekCalendarDays(referenceDate, logs, accountCreatedKey)
      : getMonthCalendarDays(
          monthCursor.getFullYear(),
          monthCursor.getMonth(),
          referenceDate,
          logs,
          accountCreatedKey
        );

  const monthLabel = monthCursor.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  function shiftMonth(delta: number) {
    setMonthCursor((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
  }

  async function handleCellClick(cell: CalendarDayCell) {
    setSelectedCell(cell);
    if (cell.isWeekend || cell.isFuture) return;
    setUpdatingKey(cell.dateKey);
    try {
      await onToggleWeekdayLog(cell.dateKey, cell.visualState);
    } finally {
      setUpdatingKey(null);
    }
  }

  function getCellClasses(cell: CalendarDayCell): string {
    const dimOutside = viewMode === 'monthly' && !cell.isCurrentMonth ? 'opacity-45 ' : '';
    switch (cell.visualState) {
      case 'completed':
        return (
          dimOutside +
          'border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100 dark:border-emerald-800/80 dark:bg-emerald-950/50 dark:text-emerald-200 dark:hover:bg-emerald-900/50'
        );
      case 'missed':
        return (
          dimOutside +
          'border-red-300 bg-red-50 text-red-900 hover:bg-red-100 dark:border-red-900/70 dark:bg-red-950/40 dark:text-red-200 dark:hover:bg-red-950/70'
        );
      case 'today':
        return (
          dimOutside +
          'border-blue-400 bg-blue-50 text-blue-900 ring-1 ring-blue-400 hover:bg-blue-100 dark:border-blue-500 dark:bg-blue-950/50 dark:text-blue-200 dark:hover:bg-blue-900/60'
        );
      case 'weekend':
        return (
          dimOutside +
          'cursor-default border-slate-200/80 bg-slate-100/80 text-slate-400 dark:border-slate-800/80 dark:bg-slate-950/80 dark:text-slate-500'
        );
      default:
        return (
          dimOutside +
          'cursor-default border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400'
        );
    }
  }

  function renderStatusIcon(cell: CalendarDayCell) {
    switch (cell.visualState) {
      case 'completed':
        return <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />;
      case 'missed':
        return <X className="h-3.5 w-3.5 text-red-600 dark:text-red-400" />;
      case 'today':
        return <CircleDot className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />;
      case 'weekend':
        return <Coffee className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />;
      default:
        return null;
    }
  }

  function getStateLabel(state: CalendarDayCell['visualState']): string {
    switch (state) {
      case 'completed':
        return 'Saved';
      case 'missed':
        return 'Missed';
      case 'today':
        return 'Today';
      case 'weekend':
        return 'Weekend Off';
      default:
        return 'Upcoming';
    }
  }

  return (
    <section
      id="calendar"
      aria-labelledby="calendar-heading"
      className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 id="calendar-heading" className="text-lg font-bold text-slate-900 dark:text-slate-50">
            Saving Calendar
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Tap any Mon–Fri day to log or toggle your check-in · Sat &amp; Sun are Weekend Off
          </p>
        </div>

        <div className="flex items-center gap-3">
          {viewMode === 'monthly' && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => shiftMonth(-1)}
                aria-label="Previous month"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="min-w-28 text-center text-xs font-semibold text-slate-800 dark:text-slate-200">
                {monthLabel}
              </span>
              <button
                type="button"
                onClick={() => shiftMonth(1)}
                aria-label="Next month"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}

          <div className="flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setViewMode('weekly')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                viewMode === 'weekly'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-slate-50'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              Weekly
            </button>
            <button
              type="button"
              onClick={() => setViewMode('monthly')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                viewMode === 'monthly'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-slate-50'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              Monthly
            </button>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-slate-200 pb-4 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>Saved</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <X className="h-3.5 w-3.5 text-red-600 dark:text-red-400" />
          <span>Missed</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <CircleDot className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
          <span>Today</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Coffee className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
          <span>Weekend Off</span>
        </span>
      </div>

      <div className="mt-4">
        <div className="mb-2 grid grid-cols-7 gap-2 text-center text-[11px] font-semibold text-slate-500 dark:text-slate-400">
          {WEEKDAY_HEADERS.map((name) => (
            <div key={name}>{name}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-2">
          {cells.map((cell) => {
            const interactive = !cell.isWeekend && !cell.isFuture;
            const isUpdating = updatingKey === cell.dateKey;
            const stateLabel = getStateLabel(cell.visualState);

            return (
              <button
                key={cell.dateKey}
                type="button"
                disabled={!interactive || isUpdating}
                onClick={() => handleCellClick(cell)}
                aria-label={`${cell.dateKey} ${cell.dayShort} ${stateLabel}`}
                className={`flex min-h-[68px] flex-col justify-between rounded-xl border p-2 text-left transition-colors duration-150 sm:min-h-[76px] sm:p-2.5 ${getCellClasses(
                  cell
                )}`}
              >
                <div className="flex w-full items-center justify-between gap-1">
                  <span className="font-mono-num text-xs font-bold sm:text-sm">
                    {cell.dayOfMonth}
                  </span>
                  {renderStatusIcon(cell)}
                </div>

                <span className="truncate text-[10px] font-medium sm:text-[11px]">
                  {cell.visualState === 'completed' && viewMode === 'weekly'
                    ? formatCurrency(cell.amountSaved || dailyGoal, currency)
                    : cell.visualState === 'weekend'
                    ? 'Rest'
                    : stateLabel}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {selectedCell && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
          <span>
            Selected:{' '}
            <strong className="font-mono-num text-slate-900 dark:text-slate-100">
              {selectedCell.dateKey}
            </strong>{' '}
            ({getStateLabel(selectedCell.visualState)})
          </span>
          {selectedCell.isWeekend ? (
            <span>Saturday &amp; Sunday are rest days.</span>
          ) : selectedCell.isFuture ? (
            <span>Upcoming working day.</span>
          ) : (
            <span>Click the day tile again to toggle Saved / Missed.</span>
          )}
        </div>
      )}
    </section>
  );
}
