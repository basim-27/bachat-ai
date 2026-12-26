export type UserRole =
  | 'Student (Pocket Money)'
  | 'Salaried / Job'
  | 'Business / Freelancer'
  | 'Housewife / Homemaker'
  | 'Other';

export type CurrencyCode = 'PKR' | 'USD';

export type SavingLogStatus = 'completed' | 'missed';

export interface AIPlan {
  dailySavingGoal: number;
  dailySafeToSpend: number;
  yearlyMonFriIncome: number;
  savingsRatioPercent: number;
  isTargetAggressive: boolean;
  realismWarning: string | null;
  suggestedYearlyTarget: number | null;
  tips: string[];
  generatedAt: string;
}

export interface UserProfile {
  id: string;
  email: string;
  role: UserRole;
  currency: CurrencyCode;
  daily_income: number;
  yearly_target: number;
  daily_saving_goal: number;
  current_streak: number;
  longest_streak: number;
  ai_plan_json: AIPlan | null;
}

export interface SavingLog {
  id: string;
  user_id: string;
  log_date: string; // YYYY-MM-DD
  amount_saved: number;
  status: SavingLogStatus;
}

export interface MilestoneBadge {
  days: number;
  label: string;
  achieved: boolean;
  progressPercent: number;
}

export type CalendarDayVisualState =
  | 'completed'
  | 'missed'
  | 'today'
  | 'weekend'
  | 'upcoming';

export interface CalendarDayCell {
  dateKey: string;
  dayOfMonth: number;
  dayShort: string;
  dayIndex: number; // 0 Sun .. 6 Sat
  isWeekend: boolean;
  isToday: boolean;
  isFuture: boolean;
  isCurrentMonth: boolean;
  visualState: CalendarDayVisualState;
  amountSaved: number;
}
