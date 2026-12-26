import type { AIPlan, CurrencyCode, UserRole } from '../types';

export interface GeneratePlanRequest {
  role: UserRole;
  currency: CurrencyCode;
  dailyIncome: number;
  yearlyTarget: number;
  signal?: AbortSignal;
}

export class AIPlanClientError extends Error {
  code: string;
  status: number;

  constructor(code: string, message: string, status: number) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

export async function generateAIPlan(params: GeneratePlanRequest): Promise<AIPlan> {
  const { role, currency, dailyIncome, yearlyTarget, signal } = params;

  const response = await fetch('/api/ai/plan', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ role, currency, dailyIncome, yearlyTarget }),
    signal,
  });

  const payload = (await response.json().catch(() => ({}))) as {
    plan?: AIPlan;
    error?: string;
    message?: string;
  };

  if (!response.ok || !payload.plan) {
    throw new AIPlanClientError(
      payload.error || 'AI_PLAN_ERROR',
      payload.message || 'Unable to generate AI saving plan right now.',
      response.status
    );
  }

  return payload.plan;
}
