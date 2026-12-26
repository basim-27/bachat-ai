import { useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CalendarCheck,
  Database,
  Flame,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { isSupabaseConfigured, SUPABASE_SCHEMA_SQL } from '../lib/supabase';

interface AuthScreenProps {
  aiConfigured: boolean | null;
  onEmailSignIn: (email: string, password: string) => Promise<void>;
  onEmailSignUp: (email: string, password: string) => Promise<void>;
}

export function AuthScreen({
  aiConfigured,
  onEmailSignIn,
  onEmailSignUp,
}: AuthScreenProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [showSchema, setShowSchema] = useState(false);

  const missingSupabase = !isSupabaseConfigured;
  const missingGemini = aiConfigured === false;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    if (missingSupabase) {
      setErrorMsg(
        'Supabase configuration is missing. Please configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment.'
      );
      return;
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'signin') {
        await onEmailSignIn(trimmedEmail, password);
      } else {
        await onEmailSignUp(trimmedEmail, password);
        setInfoMsg(
          'Account created! If email confirmation is enabled in Supabase, please verify your inbox before signing in.'
        );
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      {(missingSupabase || missingGemini) && (
        <div
          role="alert"
          className="mb-8 flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-800/80 dark:bg-amber-950/40 dark:text-amber-200"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
          <div className="space-y-1">
            <p className="font-semibold">Environment Setup Required</p>
            <p className="leading-relaxed">
              {missingSupabase &&
                'Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. '}
              {missingGemini &&
                'Missing GEMINI_API_KEY on the server. '}
              Add the required environment variables in Settings &gt; Secrets (or .env) to enable live authentication and AI saving plans.
            </p>
          </div>
        </div>
      )}

      <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left Column */}
        <section className="flex flex-col justify-between space-y-8 lg:col-span-7">
          <div className="space-y-5">
            <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
              Monday–Friday Saving Discipline · Weekend Rest Protected
            </p>
            <h1 className="max-w-2xl text-balance text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl dark:text-slate-50">
              Build a real saving habit five days a week, guilt-free.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
              Save only on Monday through Friday (260 working days a year). Saturday and Sunday are
              automatic rest days that never break your streak, backed by live Supabase persistence
              and fast Gemini AI budgeting.
            </p>
          </div>

          <div className="grid gap-6 border-t border-slate-200 pt-8 sm:grid-cols-3 dark:border-slate-800">
            <div id="how-it-works" className="space-y-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
                <CalendarCheck className="h-5 w-5" />
              </div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                260-Day Rule
              </h2>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Yearly targets divide cleanly across Mon–Fri working days, leaving weekends free.
              </p>
            </div>

            <div id="ai-planning" className="space-y-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
                <Sparkles className="h-5 w-5" />
              </div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Fast AI Plan
              </h2>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Receive your daily spend cap, 70% realism check, and 3 role-tailored tips in seconds.
              </p>
            </div>

            <div id="streaks" className="space-y-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
                <Flame className="h-5 w-5" />
              </div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Weekend-Safe Streaks
              </h2>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Unlock 5, 20, 50, and 100 weekday milestones without losing progress on Sat &amp; Sun.
              </p>
            </div>
          </div>
        </section>

        {/* Right Column: Strict Supabase Auth Card */}
        <section className="lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-6 flex items-center justify-between gap-2">
              <h2 className="text-xl font-bold whitespace-nowrap text-slate-900 dark:text-slate-50">
                {mode === 'signin' ? 'Sign in' : 'Create account'}
              </h2>
              <div className="flex rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setMode('signin');
                    setErrorMsg(null);
                  }}
                  className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                    mode === 'signin'
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-slate-50'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setErrorMsg(null);
                  }}
                  className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                    mode === 'signup'
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-slate-50'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  Sign Up
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="auth-email"
                  className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  Email address
                </label>
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  Password
                </label>
                <input
                  id="auth-password"
                  type="password"
                  autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
                />
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
                >
                  {errorMsg}
                </div>
              )}

              {infoMsg && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
                  {infoMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={loading || missingSupabase}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white transition-colors duration-150 hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
              >
                <span>
                  {loading
                    ? 'Authenticating...'
                    : mode === 'signin'
                    ? 'Sign In with Email'
                    : 'Create Account'}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
              <span className="flex items-center gap-1.5">
                <ShieldCheck
                  className={`h-3.5 w-3.5 ${
                    isSupabaseConfigured
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-amber-600 dark:text-amber-400'
                  }`}
                />
                {isSupabaseConfigured ? 'Supabase Auth Ready' : 'Supabase Keys Missing'}
              </span>
              <button
                type="button"
                onClick={() => setShowSchema((prev) => !prev)}
                className="inline-flex items-center gap-1 font-medium text-slate-600 underline-offset-2 hover:underline dark:text-slate-300"
              >
                <Database className="h-3.5 w-3.5" />
                <span>{showSchema ? 'Hide DB Schema' : 'Supabase SQL'}</span>
              </button>
            </div>

            {showSchema && (
              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
                <p className="mb-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                  Run in Supabase SQL Editor:
                </p>
                <pre className="max-h-48 overflow-auto font-mono text-[11px] leading-relaxed text-slate-700 dark:text-slate-300">
                  {SUPABASE_SCHEMA_SQL}
                </pre>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
