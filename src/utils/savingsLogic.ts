import type {
  CalendarDayCell,
  CalendarDayVisualState,
  CurrencyCode,
  MilestoneBadge,
  SavingLog,
  UserRole,
} from '../types';

export const WORKING_DAYS_PER_YEAR = 260;
export const MILESTONE_THRESHOLDS = [5, 20, 50, 100] as const;

export const USER_ROLES: UserRole[] = [
  'Student (Pocket Money)',
  'Salaried / Job',
  'Business / Freelancer',
  'Housewife / Homemaker',
  'Other',
];

export function formatDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 0, 0, 0, 0);
}

export function isWeekend(dateOrKey: Date | string): boolean {
  const date = typeof dateOrKey === 'string' ? parseDateKey(dateOrKey) : dateOrKey;
  const day = date.getDay();
  return day === 0 || day === 6;
}

export function getNextSavingDay(date: Date): Date {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  do {
    next.setDate(next.getDate() + 1);
  } while (isWeekend(next));
  return next;
}

export function addDays(date: Date, days: number): Date {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  copy.setDate(copy.getDate() + days);
  return copy;
}

export function roundCurrency(amount: number, currency: CurrencyCode): number {
  if (!Number.isFinite(amount)) return 0;
  return currency === 'PKR'
    ? Math.round(amount)
    : Math.round(amount * 100) / 100;
}

export function calculateDailyGoal(yearlyTarget: number, currency: CurrencyCode): number {
  if (!Number.isFinite(yearlyTarget) || yearlyTarget <= 0) return 0;
  return roundCurrency(yearlyTarget / WORKING_DAYS_PER_YEAR, currency);
}

export function calculateSafeToSpend(
  dailyIncome: number,
  dailyGoal: number,
  currency: CurrencyCode
): number {
  return Math.max(0, roundCurrency(dailyIncome - dailyGoal, currency));
}

export function evaluateTargetRealism(
  dailyIncome: number,
  yearlyTarget: number,
  currency: CurrencyCode
): {
  yearlyMonFriIncome: number;
  savingsRatioPercent: number;
  isTargetAggressive: boolean;
  suggestedYearlyTarget: number | null;
} {
  const yearlyMonFriIncome = Math.max(0, roundCurrency(dailyIncome * WORKING_DAYS_PER_YEAR, currency));
  if (yearlyMonFriIncome <= 0) {
    return {
      yearlyMonFriIncome: 0,
      savingsRatioPercent: 100,
      isTargetAggressive: yearlyTarget > 0,
      suggestedYearlyTarget: null,
    };
  }
  const savingsRatioPercent = Math.round((yearlyTarget / yearlyMonFriIncome) * 1000) / 10;
  const isTargetAggressive = savingsRatioPercent > 70;
  const suggestedYearlyTarget = isTargetAggressive
    ? roundCurrency(yearlyMonFriIncome * 0.55, currency)
    : null;

  return {
    yearlyMonFriIncome,
    savingsRatioPercent,
    isTargetAggressive,
    suggestedYearlyTarget,
  };
}

export function formatCurrency(amount: number, currency: CurrencyCode): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  if (currency === 'PKR') {
    return `PKR ${Math.round(safe).toLocaleString('en-US')}`;
  }
  const hasDecimals = Math.abs(safe % 1) > 0.001;
  return `$${safe.toLocaleString('en-US', {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;
}

function isLogCompleted(log: SavingLog | undefined): boolean {
  if (!log) return false;
  return log.status === 'completed' || (log.status as string) === 'saved';
}

export function calculateTotalSaved(logs: SavingLog[]): number {
  return logs.reduce(
    (sum, log) => (isLogCompleted(log) ? sum + Math.max(0, Number(log.amount_saved) || 0) : sum),
    0
  );
}

/**
 * Computes Mon-Fri saving streaks.
 * Weekends (Saturday & Sunday) are automatic rest days and NEVER break a streak.
 */
export function calculateMonFriStreaks(
  logs: SavingLog[],
  referenceDate: Date = new Date()
): { currentStreak: number; longestStreak: number } {
  const logMap = new Map<string, SavingLog>();
  for (const log of logs) {
    logMap.set(log.log_date, log);
  }

  const refMidnight = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );

  const sortedDates = Array.from(logMap.keys()).sort();
  if (sortedDates.length === 0) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  const earliestDate = parseDateKey(sortedDates[0]);

  let cursor = new Date(refMidnight);
  while (isWeekend(cursor)) {
    cursor = addDays(cursor, -1);
  }

  const todayKey = formatDateKey(cursor);
  const todayLog = logMap.get(todayKey);

  // If today (a weekday) hasn't been logged yet, preserve ongoing streak from previous weekday
  if (!todayLog && formatDateKey(refMidnight) === todayKey) {
    cursor = addDays(cursor, -1);
    while (isWeekend(cursor)) {
      cursor = addDays(cursor, -1);
    }
  }

  let currentStreak = 0;
  while (cursor >= earliestDate) {
    if (isWeekend(cursor)) {
      cursor = addDays(cursor, -1);
      continue;
    }
    const key = formatDateKey(cursor);
    const entry = logMap.get(key);
    if (isLogCompleted(entry)) {
      currentStreak += 1;
      cursor = addDays(cursor, -1);
    } else {
      break;
    }
  }

  let longestStreak = 0;
  let running = 0;
  let scan = new Date(earliestDate);
  const latestLogDate = parseDateKey(sortedDates[sortedDates.length - 1]);
  const endScan = refMidnight > latestLogDate ? refMidnight : latestLogDate;

  while (scan <= endScan) {
    if (isWeekend(scan)) {
      scan = addDays(scan, 1);
      continue;
    }
    const key = formatDateKey(scan);
    const entry = logMap.get(key);
    if (isLogCompleted(entry)) {
      running += 1;
      if (running > longestStreak) {
        longestStreak = running;
      }
    } else if (key !== formatDateKey(refMidnight)) {
      running = 0;
    }
    scan = addDays(scan, 1);
  }

  return {
    currentStreak,
    longestStreak: Math.max(longestStreak, currentStreak),
  };
}

export function getMilestones(currentStreak: number, longestStreak: number): MilestoneBadge[] {
  const best = Math.max(currentStreak, longestStreak);
  return MILESTONE_THRESHOLDS.map((days) => ({
    days,
    label: `${days} Days`,
    achieved: best >= days,
    progressPercent: Math.min(100, Math.round((best / days) * 100)),
  }));
}

export function calculateRemainingWorkingDays(
  yearlyTarget: number,
  totalSaved: number,
  dailyGoal: number
): number {
  const remainingAmount = Math.max(0, yearlyTarget - totalSaved);
  if (remainingAmount === 0) return 0;
  if (dailyGoal <= 0) return WORKING_DAYS_PER_YEAR;
  return Math.ceil(remainingAmount / dailyGoal);
}

export function calculateWhatIfBoost(
  remainingTarget: number,
  dailyGoal: number,
  extraDaily: number
): {
  baseDays: number;
  boostedDays: number;
  daysSaved: number;
  weeksEarlier: number;
  newDailyGoal: number;
} {
  const safeRemaining = Math.max(0, remainingTarget);
  const safeGoal = Math.max(0, dailyGoal);
  const safeExtra = Math.max(0, extraDaily);
  const newDailyGoal = safeGoal + safeExtra;

  if (safeRemaining === 0 || safeGoal <= 0) {
    return {
      baseDays: 0,
      boostedDays: 0,
      daysSaved: 0,
      weeksEarlier: 0,
      newDailyGoal,
    };
  }

  const baseDays = Math.ceil(safeRemaining / safeGoal);
  const boostedDays = newDailyGoal > 0 ? Math.ceil(safeRemaining / newDailyGoal) : baseDays;
  const daysSaved = Math.max(0, baseDays - boostedDays);
  const weeksEarlier = Math.round((daysSaved / 5) * 10) / 10;

  return {
    baseDays,
    boostedDays,
    daysSaved,
    weeksEarlier,
    newDailyGoal,
  };
}

export function getWeekCalendarDays(
  referenceDate: Date,
  logs: SavingLog[],
  accountCreatedKey?: string
): CalendarDayCell[] {
  const ref = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );
  const dayOfWeek = ref.getDay();
  const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = addDays(ref, mondayOffset);

  const logMap = new Map(logs.map((l) => [l.log_date, l]));
  const todayKey = formatDateKey(ref);
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const cells: CalendarDayCell[] = [];
  for (let i = 0; i < 7; i++) {
    const cellDate = addDays(monday, i);
    const key = formatDateKey(cellDate);
    const weekend = isWeekend(cellDate);
    const isToday = key === todayKey;
    const isFuture = cellDate > ref;
    const log = logMap.get(key);

    let visualState: CalendarDayVisualState;
    if (weekend) {
      visualState = 'weekend';
    } else if (isLogCompleted(log)) {
      visualState = 'completed';
    } else if (isToday) {
      visualState = 'today';
    } else if (isFuture) {
      visualState = 'upcoming';
    } else if (log?.status === 'missed') {
      visualState = 'missed';
    } else if (accountCreatedKey && key < accountCreatedKey) {
      visualState = 'upcoming';
    } else {
      visualState = 'missed';
    }

    cells.push({
      dateKey: key,
      dayOfMonth: cellDate.getDate(),
      dayShort: dayNames[cellDate.getDay()],
      dayIndex: cellDate.getDay(),
      isWeekend: weekend,
      isToday,
      isFuture,
      isCurrentMonth: cellDate.getMonth() === ref.getMonth(),
      visualState,
      amountSaved: isLogCompleted(log) ? Number(log?.amount_saved ?? 0) : 0,
    });
  }

  return cells;
}

export function getMonthCalendarDays(
  year: number,
  month: number,
  referenceDate: Date,
  logs: SavingLog[],
  accountCreatedKey?: string
): CalendarDayCell[] {
  const ref = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );
  const todayKey = formatDateKey(ref);
  const firstOfMonth = new Date(year, month, 1);
  const startDay = firstOfMonth.getDay();
  const mondayShift = startDay === 0 ? -6 : 1 - startDay;
  const gridStart = addDays(firstOfMonth, mondayShift);

  const lastOfMonth = new Date(year, month + 1, 0);
  const totalDaysInRange =
    Math.ceil((lastOfMonth.getTime() - gridStart.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  const totalCells = Math.ceil(totalDaysInRange / 7) * 7;

  const logMap = new Map(logs.map((l) => [l.log_date, l]));
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const cells: CalendarDayCell[] = [];

  for (let i = 0; i < totalCells; i++) {
    const cellDate = addDays(gridStart, i);
    const key = formatDateKey(cellDate);
    const weekend = isWeekend(cellDate);
    const isToday = key === todayKey;
    const isFuture = cellDate > ref;
    const isCurrentMonth = cellDate.getMonth() === month;
    const log = logMap.get(key);

    let visualState: CalendarDayVisualState;
    if (weekend) {
      visualState = 'weekend';
    } else if (isLogCompleted(log)) {
      visualState = 'completed';
    } else if (isToday) {
      visualState = 'today';
    } else if (isFuture) {
      visualState = 'upcoming';
    } else if (log?.status === 'missed') {
      visualState = 'missed';
    } else if (accountCreatedKey && key < accountCreatedKey) {
      visualState = 'upcoming';
    } else {
      visualState = 'missed';
    }

    cells.push({
      dateKey: key,
      dayOfMonth: cellDate.getDate(),
      dayShort: dayNames[cellDate.getDay()],
      dayIndex: cellDate.getDay(),
      isWeekend: weekend,
      isToday,
      isFuture,
      isCurrentMonth,
      visualState,
      amountSaved: isLogCompleted(log) ? Number(log?.amount_saved ?? 0) : 0,
    });
  }

  return cells;
}
