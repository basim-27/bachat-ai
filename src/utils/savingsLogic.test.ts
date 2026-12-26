import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateDailyGoal,
  calculateMonFriStreaks,
  calculateSafeToSpend,
  calculateTotalSaved,
  calculateWhatIfBoost,
  evaluateTargetRealism,
  formatDateKey,
  getMonthCalendarDays,
  getNextSavingDay,
  getWeekCalendarDays,
  isWeekend,
} from './savingsLogic';
import type { SavingLog } from '../types';

test('Monday-Friday weekend rest day rule identifies Saturday and Sunday', () => {
  assert.equal(isWeekend('2026-12-26'), true);
  assert.equal(isWeekend('2026-12-27'), true);
  assert.equal(isWeekend('2026-12-28'), false);
  assert.equal(isWeekend('2026-12-25'), false);

  const nextAfterSat = getNextSavingDay(new Date(2026, 11, 26));
  assert.equal(formatDateKey(nextAfterSat), '2026-12-28');

  const nextAfterFri = getNextSavingDay(new Date(2026, 11, 25));
  assert.equal(formatDateKey(nextAfterFri), '2026-12-28');
});

test('Daily goal and safe-to-spend calculations follow 260 working days', () => {
  const goalPKR = calculateDailyGoal(260000, 'PKR');
  assert.equal(goalPKR, 1000);
  assert.equal(calculateSafeToSpend(2500, goalPKR, 'PKR'), 1500);

  const goalUSD = calculateDailyGoal(5200, 'USD');
  assert.equal(goalUSD, 20);
  assert.equal(calculateSafeToSpend(15, goalUSD, 'USD'), 0);
});

test('Target realism triggers warning above 70% of Mon-Fri yearly income', () => {
  const ok = evaluateTargetRealism(2000, 260000, 'PKR');
  assert.equal(ok.isTargetAggressive, false);
  assert.equal(ok.savingsRatioPercent, 50);

  const aggressive = evaluateTargetRealism(2000, 420000, 'PKR');
  assert.equal(aggressive.isTargetAggressive, true);
  assert.ok(aggressive.savingsRatioPercent > 70);
  assert.ok(aggressive.suggestedYearlyTarget !== null);
});

test('Mon-Fri streak preserves streak across Saturday and Sunday with completed logs', () => {
  const logs: SavingLog[] = [
    { id: '1', user_id: 'u1', log_date: '2026-12-21', amount_saved: 1000, status: 'completed' },
    { id: '2', user_id: 'u1', log_date: '2026-12-22', amount_saved: 1000, status: 'completed' },
    { id: '3', user_id: 'u1', log_date: '2026-12-23', amount_saved: 1000, status: 'completed' },
    { id: '4', user_id: 'u1', log_date: '2026-12-24', amount_saved: 1000, status: 'completed' },
    { id: '5', user_id: 'u1', log_date: '2026-12-25', amount_saved: 1000, status: 'completed' },
  ];

  assert.equal(calculateTotalSaved(logs), 5000);

  const satStreaks = calculateMonFriStreaks(logs, new Date(2026, 11, 26));
  assert.equal(satStreaks.currentStreak, 5);
  assert.equal(satStreaks.longestStreak, 5);

  const monMorning = calculateMonFriStreaks(logs, new Date(2026, 11, 28));
  assert.equal(monMorning.currentStreak, 5);

  const withMon: SavingLog[] = [
    ...logs,
    { id: '6', user_id: 'u1', log_date: '2026-12-28', amount_saved: 1000, status: 'completed' },
  ];
  const monLogged = calculateMonFriStreaks(withMon, new Date(2026, 11, 28));
  assert.equal(monLogged.currentStreak, 6);
  assert.equal(monLogged.longestStreak, 6);
});

test('What-If Boost calculator estimates weeks saved accurately', () => {
  const result = calculateWhatIfBoost(100000, 1000, 250);
  assert.equal(result.baseDays, 100);
  assert.equal(result.boostedDays, 80);
  assert.equal(result.daysSaved, 20);
  assert.equal(result.weeksEarlier, 4);
});

test('Weekly and Monthly calendar cells classify completed, missed, today, and weekend off', () => {
  const logs: SavingLog[] = [
    { id: '1', user_id: 'u1', log_date: '2026-12-21', amount_saved: 1000, status: 'completed' },
    { id: '2', user_id: 'u1', log_date: '2026-12-22', amount_saved: 0, status: 'missed' },
  ];
  const week = getWeekCalendarDays(new Date(2026, 11, 23), logs, '2026-12-21');
  assert.equal(week.length, 7);
  assert.equal(week[0].visualState, 'completed');
  assert.equal(week[1].visualState, 'missed');
  assert.equal(week[2].visualState, 'today');
  assert.equal(week[5].visualState, 'weekend');
  assert.equal(week[6].visualState, 'weekend');

  const month = getMonthCalendarDays(2026, 11, new Date(2026, 11, 26), logs, '2026-12-21');
  assert.ok(month.length >= 28);
});
