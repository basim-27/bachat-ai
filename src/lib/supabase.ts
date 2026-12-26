import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { SavingLog, SavingLogStatus, UserProfile } from '../types';

function normalizeSupabaseUrl(rawUrl: string | undefined): string {
  if (!rawUrl) return '';
  return rawUrl.trim().replace(/\/rest\/v1\/?$/i, '').replace(/\/+$/, '');
}

const rawSupabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const rawSupabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const SUPABASE_URL = normalizeSupabaseUrl(rawSupabaseUrl);
export const SUPABASE_ANON_KEY = (rawSupabaseAnonKey ?? '').trim();
export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

export const SUPABASE_SCHEMA_SQL = `-- Exact Supabase PostgreSQL schema for BachatAI
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  role text,
  currency text,
  daily_income numeric,
  yearly_target numeric,
  daily_saving_goal numeric,
  current_streak integer default 0,
  longest_streak integer default 0,
  ai_plan_json jsonb
);

create table if not exists public.savings_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  log_date date not null,
  amount_saved numeric not null,
  status text not null
);

alter table public.profiles enable row level security;
alter table public.savings_logs enable row level security;

create policy "Users manage own profile" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "Users manage own savings logs" on public.savings_logs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);`;

function requireSupabase(): SupabaseClient {
  if (!supabase) {
    throw new Error('Supabase is not configured. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
  }
  return supabase;
}

export async function fetchSupabaseProfile(userId: string): Promise<UserProfile | null> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('profiles')
    .select(
      'id, email, role, currency, daily_income, yearly_target, daily_saving_goal, current_streak, longest_streak, ai_plan_json'
    )
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }
  if (!data) return null;

  return {
    id: data.id,
    email: data.email ?? '',
    role: data.role,
    currency: data.currency ?? 'PKR',
    daily_income: Number(data.daily_income ?? 0),
    yearly_target: Number(data.yearly_target ?? 0),
    daily_saving_goal: Number(data.daily_saving_goal ?? 0),
    current_streak: Number(data.current_streak ?? 0),
    longest_streak: Number(data.longest_streak ?? 0),
    ai_plan_json: data.ai_plan_json ?? null,
  } as UserProfile;
}

export async function upsertSupabaseProfile(profile: UserProfile): Promise<UserProfile> {
  const client = requireSupabase();
  const payload = {
    id: profile.id,
    email: profile.email,
    role: profile.role,
    currency: profile.currency,
    daily_income: profile.daily_income,
    yearly_target: profile.yearly_target,
    daily_saving_goal: profile.daily_saving_goal,
    current_streak: profile.current_streak,
    longest_streak: profile.longest_streak,
    ai_plan_json: profile.ai_plan_json,
  };

  const { data, error } = await client
    .from('profiles')
    .upsert(payload, { onConflict: 'id' })
    .select(
      'id, email, role, currency, daily_income, yearly_target, daily_saving_goal, current_streak, longest_streak, ai_plan_json'
    )
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return {
    id: data.id,
    email: data.email ?? profile.email,
    role: data.role,
    currency: data.currency ?? profile.currency,
    daily_income: Number(data.daily_income ?? 0),
    yearly_target: Number(data.yearly_target ?? 0),
    daily_saving_goal: Number(data.daily_saving_goal ?? 0),
    current_streak: Number(data.current_streak ?? 0),
    longest_streak: Number(data.longest_streak ?? 0),
    ai_plan_json: data.ai_plan_json ?? null,
  } as UserProfile;
}

export async function updateProfileStreaks(
  userId: string,
  currentStreak: number,
  longestStreak: number
): Promise<void> {
  const client = requireSupabase();
  const { error } = await client
    .from('profiles')
    .update({
      current_streak: currentStreak,
      longest_streak: longestStreak,
    })
    .eq('id', userId);

  if (error) {
    throw new Error(error.message);
  }
}

export async function fetchSupabaseLogs(userId: string): Promise<SavingLog[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('savings_logs')
    .select('id, user_id, log_date, amount_saved, status')
    .eq('user_id', userId)
    .order('log_date', { ascending: true });

  if (error) {
    throw new Error(error.message);
  }
  return (data ?? []).map((row) => ({
    id: row.id,
    user_id: row.user_id,
    log_date: row.log_date,
    amount_saved: Number(row.amount_saved ?? 0),
    status: (row.status === 'saved' ? 'completed' : row.status) as SavingLogStatus,
  }));
}

export async function saveSupabaseLog(params: {
  existingId?: string;
  userId: string;
  logDate: string;
  amountSaved: number;
  status: SavingLogStatus;
}): Promise<SavingLog> {
  const client = requireSupabase();

  let targetId = params.existingId;
  if (!targetId) {
    const { data: existing } = await client
      .from('savings_logs')
      .select('id')
      .eq('user_id', params.userId)
      .eq('log_date', params.logDate)
      .maybeSingle();
    targetId = existing?.id;
  }

  if (targetId) {
    const { data, error } = await client
      .from('savings_logs')
      .update({
        amount_saved: params.amountSaved,
        status: params.status,
      })
      .eq('id', targetId)
      .select('id, user_id, log_date, amount_saved, status')
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return {
      id: data.id,
      user_id: data.user_id,
      log_date: data.log_date,
      amount_saved: Number(data.amount_saved ?? 0),
      status: data.status as SavingLogStatus,
    };
  }

  const { data, error } = await client
    .from('savings_logs')
    .insert({
      user_id: params.userId,
      log_date: params.logDate,
      amount_saved: params.amountSaved,
      status: params.status,
    })
    .select('id, user_id, log_date, amount_saved, status')
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return {
    id: data.id,
    user_id: data.user_id,
    log_date: data.log_date,
    amount_saved: Number(data.amount_saved ?? 0),
    status: data.status as SavingLogStatus,
  };
}
