import { useCallback, useEffect, useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type {
  AIPlan,
  CalendarDayCell,
  CurrencyCode,
  SavingLog,
  UserProfile,
  UserRole,
} from './types';
import {
  calculateMonFriStreaks,
  calculateTotalSaved,
  formatDateKey,
  isWeekend,
  parseDateKey,
} from './utils/savingsLogic';
import {
  fetchSupabaseLogs,
  fetchSupabaseProfile,
  isSupabaseConfigured,
  saveSupabaseLog,
  supabase,
  updateProfileStreaks,
  upsertSupabaseProfile,
} from './lib/supabase';
import { TopNav, type AppTab } from './components/TopNav';
import { AuthScreen } from './components/AuthScreen';
import { OnboardingModal } from './components/OnboardingModal';
import { HeroProgressCard } from './components/HeroProgressCard';
import { StreakAndMilestones } from './components/StreakAndMilestones';
import { AIPlanCard } from './components/AIPlanCard';
import { InteractiveCalendar } from './components/InteractiveCalendar';
import { WhatIfCalculator } from './components/WhatIfCalculator';
import { ProfileView } from './components/ProfileView';

const THEME_STORAGE_KEY = 'monfri_theme_v1';

function getInitialTheme(): boolean {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
  } catch {
    // ignore
  }
  return false;
}

function getReferenceDateFromQuery(): Date {
  try {
    const params = new URLSearchParams(window.location.search);
    const dateParam = params.get('date');
    if (dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam)) {
      const parsed = parseDateKey(dateParam);
      if (!Number.isNaN(parsed.getTime())) {
        return parsed;
      }
    }
  } catch {
    // ignore
  }
  return new Date();
}

function fireConfetti() {
  if (typeof window === 'undefined') return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  try {
    confetti({
      particleCount: 70,
      spread: 65,
      origin: { y: 0.65 },
      colors: ['#059669', '#10b981', '#34d399', '#f59e0b'],
    });
  } catch {
    // ignore canvas errors
  }
}

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(getInitialTheme);
  const [referenceDate] = useState<Date>(getReferenceDateFromQuery);
  const [bootstrapping, setBootstrapping] = useState<boolean>(true);
  const [aiConfigured, setAiConfigured] = useState<boolean | null>(null);

  const [authUser, setAuthUser] = useState<{ id: string; email: string } | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [logs, setLogs] = useState<SavingLog[]>([]);

  const [activeTab, setActiveTab] = useState<AppTab>('dashboard');
  const [showTools, setShowTools] = useState<boolean>(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [checkingIn, setCheckingIn] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  const loadUserWorkspace = useCallback(
    async (userId: string, email: string) => {
      setStatusError(null);
      const existingProfile = await fetchSupabaseProfile(userId);
      if (!existingProfile || !existingProfile.yearly_target || existingProfile.yearly_target <= 0) {
        setProfile(existingProfile);
        setLogs([]);
        setShowOnboarding(true);
        return;
      }

      const userLogs = await fetchSupabaseLogs(userId);
      const streaks = calculateMonFriStreaks(userLogs, referenceDate);

      setProfile({
        ...existingProfile,
        email: existingProfile.email || email,
        current_streak: streaks.currentStreak,
        longest_streak: Math.max(existingProfile.longest_streak, streaks.longestStreak),
      });
      setLogs(userLogs);
      setShowOnboarding(false);
    },
    [referenceDate]
  );

  useEffect(() => {
    let active = true;

    async function hydrate() {
      try {
        const healthRes = await fetch('/api/health').catch(() => null);
        if (healthRes && healthRes.ok && active) {
          const healthData = (await healthRes.json().catch(() => ({}))) as {
            aiConfigured?: boolean;
          };
          setAiConfigured(Boolean(healthData.aiConfigured));
        }

        if (isSupabaseConfigured && supabase) {
          const { data } = await supabase.auth.getSession();
          const user = data.session?.user;
          if (user && active) {
            const email = user.email ?? '';
            setAuthUser({ id: user.id, email });
            await loadUserWorkspace(user.id, email);
          }
        }
      } catch (err) {
        if (active) {
          setStatusError(err instanceof Error ? err.message : 'Unable to load your workspace.');
        }
      } finally {
        if (active) setBootstrapping(false);
      }
    }

    hydrate();

    let unsubscribe: (() => void) | undefined;
    if (isSupabaseConfigured && supabase) {
      const { data } = supabase.auth.onAuthStateChange(async (_event, session) => {
        if (!active) return;
        const user = session?.user;
        if (!user) {
          setAuthUser(null);
          setProfile(null);
          setLogs([]);
          setShowOnboarding(false);
          return;
        }
        const email = user.email ?? '';
        setAuthUser({ id: user.id, email });
        try {
          await loadUserWorkspace(user.id, email);
        } catch (err) {
          setStatusError(err instanceof Error ? err.message : 'Unable to load Supabase profile.');
        }
      });
      unsubscribe = () => data.subscription.unsubscribe();
    }

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [loadUserWorkspace]);

  async function handleEmailSignIn(email: string, password: string) {
    if (!supabase) throw new Error('Supabase is not configured.');
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message);
    if (data.user) {
      const userEmail = data.user.email ?? email;
      setAuthUser({ id: data.user.id, email: userEmail });
      await loadUserWorkspace(data.user.id, userEmail);
    }
  }

  async function handleEmailSignUp(email: string, password: string) {
    if (!supabase) throw new Error('Supabase is not configured.');
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) throw new Error(error.message);
    if (data.user && data.session) {
      const userEmail = data.user.email ?? email;
      setAuthUser({ id: data.user.id, email: userEmail });
      await loadUserWorkspace(data.user.id, userEmail);
    }
  }

  async function handleSignOut() {
    setStatusError(null);
    if (supabase) {
      await supabase.auth.signOut().catch(() => {});
    }
    setAuthUser(null);
    setProfile(null);
    setLogs([]);
    setShowOnboarding(false);
    setActiveTab('dashboard');
  }

  async function saveProfileAndPlan(data: {
    role: UserRole;
    currency: CurrencyCode;
    dailyIncome: number;
    yearlyTarget: number;
    plan: AIPlan;
  }) {
    if (!authUser) throw new Error('Please sign in first.');
    setStatusError(null);

    const streaks = calculateMonFriStreaks(logs, referenceDate);
    const saved = await upsertSupabaseProfile({
      id: authUser.id,
      email: authUser.email,
      role: data.role,
      currency: data.currency,
      daily_income: data.dailyIncome,
      yearly_target: data.yearlyTarget,
      daily_saving_goal: data.plan.dailySavingGoal,
      current_streak: streaks.currentStreak,
      longest_streak: Math.max(profile?.longest_streak ?? 0, streaks.longestStreak),
      ai_plan_json: data.plan,
    });

    setProfile(saved);
    setShowOnboarding(false);
  }

  const todayKey = formatDateKey(referenceDate);
  const isWeekendToday = isWeekend(referenceDate);

  const todayLog = useMemo(
    () => logs.find((l) => l.log_date === todayKey),
    [logs, todayKey]
  );

  const isTodayCompleted = Boolean(
    todayLog && (todayLog.status === 'completed' || (todayLog.status as string) === 'saved')
  );

  const totalSaved = useMemo(() => calculateTotalSaved(logs), [logs]);

  const streaks = useMemo(
    () => calculateMonFriStreaks(logs, referenceDate),
    [logs, referenceDate]
  );

  async function syncStreaksToSupabase(nextLogs: SavingLog[]) {
    if (!profile) return;
    const nextStreaks = calculateMonFriStreaks(nextLogs, referenceDate);
    const nextLongest = Math.max(profile.longest_streak, nextStreaks.longestStreak);

    setLogs(nextLogs);
    setProfile({
      ...profile,
      current_streak: nextStreaks.currentStreak,
      longest_streak: nextLongest,
    });

    await updateProfileStreaks(profile.id, nextStreaks.currentStreak, nextLongest);
  }

  async function handleMarkTodayComplete() {
    if (!profile || isWeekendToday) return;
    setCheckingIn(true);
    setStatusError(null);
    try {
      const savedEntry = await saveSupabaseLog({
        existingId: todayLog?.id,
        userId: profile.id,
        logDate: todayKey,
        amountSaved: profile.daily_saving_goal,
        status: 'completed',
      });
      const nextLogs = [...logs.filter((l) => l.log_date !== todayKey), savedEntry].sort((a, b) =>
        a.log_date.localeCompare(b.log_date)
      );
      await syncStreaksToSupabase(nextLogs);
      fireConfetti();
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : 'Unable to save today’s check-in.');
    } finally {
      setCheckingIn(false);
    }
  }

  async function handleUndoToday() {
    if (!profile || isWeekendToday) return;
    setCheckingIn(true);
    setStatusError(null);
    try {
      const missedEntry = await saveSupabaseLog({
        existingId: todayLog?.id,
        userId: profile.id,
        logDate: todayKey,
        amountSaved: 0,
        status: 'missed',
      });
      const nextLogs = [...logs.filter((l) => l.log_date !== todayKey), missedEntry].sort((a, b) =>
        a.log_date.localeCompare(b.log_date)
      );
      await syncStreaksToSupabase(nextLogs);
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : 'Unable to undo today’s entry.');
    } finally {
      setCheckingIn(false);
    }
  }

  async function handleToggleWeekdayLog(
    dateKey: string,
    currentState: CalendarDayCell['visualState']
  ) {
    if (!profile || isWeekend(dateKey)) return;
    setStatusError(null);
    const existing = logs.find((l) => l.log_date === dateKey);
    const nextStatus = currentState === 'completed' ? 'missed' : 'completed';
    const nextAmount = nextStatus === 'completed' ? profile.daily_saving_goal : 0;

    try {
      const entry = await saveSupabaseLog({
        existingId: existing?.id,
        userId: profile.id,
        logDate: dateKey,
        amountSaved: nextAmount,
        status: nextStatus,
      });
      const nextLogs = [...logs.filter((l) => l.log_date !== dateKey), entry].sort((a, b) =>
        a.log_date.localeCompare(b.log_date)
      );
      await syncStreaksToSupabase(nextLogs);
      if (nextStatus === 'completed' && dateKey === todayKey) {
        fireConfetti();
      }
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : 'Could not update calendar log.');
    }
  }

  if (bootstrapping) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
        <TopNav
          isDark={isDark}
          onToggleTheme={() => setIsDark((d) => !d)}
          isAuthenticated={false}
          activeTab="dashboard"
          onSelectTab={setActiveTab}
        />
        <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="h-48 animate-pulse rounded-3xl bg-slate-200/70 dark:bg-slate-900" />
        </div>
      </div>
    );
  }

  const isAuthenticated = Boolean(authUser && profile && profile.yearly_target > 0);

  return (
    <div className="min-h-screen bg-slate-50 pb-12 text-slate-900 transition-colors duration-200 dark:bg-slate-950 dark:text-slate-100">
      <TopNav
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
        isAuthenticated={isAuthenticated}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
      />

      {!authUser ? (
        <AuthScreen
          aiConfigured={aiConfigured}
          onEmailSignIn={handleEmailSignIn}
          onEmailSignUp={handleEmailSignUp}
        />
      ) : !profile || profile.yearly_target <= 0 ? (
        <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Complete your 3-step setup to unlock your Monday–Friday saving dashboard.
            </p>
          </div>
        </main>
      ) : (
        <main className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {statusError && (
            <div
              role="alert"
              className="flex items-center justify-between gap-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
            >
              <span>{statusError}</span>
              <button
                type="button"
                onClick={() => setStatusError(null)}
                className="text-xs font-semibold underline"
              >
                Dismiss
              </button>
            </div>
          )}

          {activeTab === 'dashboard' ? (
            <>
              {/* Focused Main Dashboard Essentials */}
              <HeroProgressCard
                profile={profile}
                totalSaved={totalSaved}
                referenceDate={referenceDate}
                isWeekendToday={isWeekendToday}
                isTodayCompleted={isTodayCompleted}
                checkingIn={checkingIn}
                onMarkTodayComplete={handleMarkTodayComplete}
                onUndoToday={handleUndoToday}
              />

              <StreakAndMilestones
                currentStreak={streaks.currentStreak}
                longestStreak={Math.max(profile.longest_streak, streaks.longestStreak)}
              />

              <AIPlanCard
                profile={profile}
                onGoToProfile={() => setActiveTab('profile')}
              />

              {/* Collapsible Secondary Tools: Calendar & What-If Boost */}
              <div className="rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <button
                  type="button"
                  aria-expanded={showTools}
                  onClick={() => setShowTools((prev) => !prev)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50"
                >
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      Calendar &amp; What-If Boost Tools
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      View your weekly/monthly log grid or test extra daily saving boosts
                    </p>
                  </div>
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300">
                    {showTools ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </span>
                </button>

                {showTools && (
                  <div className="grid gap-6 border-t border-slate-200 p-6 lg:grid-cols-12 dark:border-slate-800">
                    <div className="lg:col-span-7">
                      <InteractiveCalendar
                        referenceDate={referenceDate}
                        logs={logs}
                        currency={profile.currency}
                        dailyGoal={profile.daily_saving_goal}
                        accountCreatedKey={logs[0]?.log_date}
                        onToggleWeekdayLog={handleToggleWeekdayLog}
                      />
                    </div>
                    <div className="lg:col-span-5">
                      <WhatIfCalculator
                        currency={profile.currency}
                        dailyGoal={profile.daily_saving_goal}
                        dailyIncome={profile.daily_income}
                        yearlyTarget={profile.yearly_target}
                        totalSaved={totalSaved}
                      />
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <ProfileView
              profile={profile}
              onSaveProfile={saveProfileAndPlan}
              onSignOut={handleSignOut}
            />
          )}
        </main>
      )}

      <OnboardingModal
        isOpen={Boolean(authUser && showOnboarding)}
        initialRole={profile?.role ?? 'Student (Pocket Money)'}
        initialCurrency={profile?.currency ?? 'PKR'}
        initialDailyIncome={profile?.daily_income || 2000}
        initialYearlyTarget={profile?.yearly_target || 260000}
        onComplete={saveProfileAndPlan}
      />
    </div>
  );
}
