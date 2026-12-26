import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const WORKING_DAYS_PER_YEAR = 260;

const ALLOWED_ROLES = new Set([
  'Student (Pocket Money)',
  'Salaried / Job',
  'Business / Freelancer',
  'Housewife / Homemaker',
  'Other',
]);

const ALLOWED_CURRENCIES = new Set(['PKR', 'USD']);

function roundCurrency(amount: number, currency: string): number {
  if (!Number.isFinite(amount)) return 0;
  return currency === 'PKR' ? Math.round(amount) : Math.round(amount * 100) / 100;
}

function formatMoney(amount: number, currency: string): string {
  if (currency === 'PKR') {
    return `PKR ${Math.round(amount).toLocaleString('en-US')}`;
  }
  const hasDecimals = Math.abs(amount % 1) > 0.001;
  return `$${amount.toLocaleString('en-US', {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    const aiConfigured = Boolean(getGeminiClient());
    res.json({ ok: true, aiConfigured });
  });

  app.post('/api/ai/plan', async (req, res) => {
    const { role, currency, dailyIncome, yearlyTarget } = req.body ?? {};

    if (typeof role !== 'string' || !ALLOWED_ROLES.has(role)) {
      res.status(400).json({ error: 'INVALID_ROLE', message: 'Please select a valid profile role.' });
      return;
    }

    if (typeof currency !== 'string' || !ALLOWED_CURRENCIES.has(currency)) {
      res.status(400).json({ error: 'INVALID_CURRENCY', message: 'Currency must be PKR or USD.' });
      return;
    }

    const parsedIncome = Number(dailyIncome);
    const parsedTarget = Number(yearlyTarget);

    if (!Number.isFinite(parsedIncome) || parsedIncome <= 0 || parsedIncome > 100_000_000) {
      res.status(400).json({ error: 'INVALID_INCOME', message: 'Daily income must be greater than zero.' });
      return;
    }

    if (!Number.isFinite(parsedTarget) || parsedTarget <= 0 || parsedTarget > 10_000_000_000) {
      res.status(400).json({ error: 'INVALID_TARGET', message: 'Yearly saving target must be greater than zero.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_API_KEY_NOT_CONFIGURED',
        message: 'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Secrets.',
      });
      return;
    }

    const dailySavingGoal = roundCurrency(parsedTarget / WORKING_DAYS_PER_YEAR, currency);
    const dailySafeToSpend = Math.max(0, roundCurrency(parsedIncome - dailySavingGoal, currency));
    const yearlyMonFriIncome = roundCurrency(parsedIncome * WORKING_DAYS_PER_YEAR, currency);
    const savingsRatioPercent =
      yearlyMonFriIncome > 0
        ? Math.round((parsedTarget / yearlyMonFriIncome) * 1000) / 10
        : 100;
    const isTargetAggressive = savingsRatioPercent > 70;
    const suggestedYearlyTarget = isTargetAggressive
      ? roundCurrency(yearlyMonFriIncome * 0.55, currency)
      : null;

    const prompt = `Role: ${role}. Currency: ${currency}. Daily income: ${formatMoney(parsedIncome, currency)}. Daily saving goal (Mon-Fri): ${formatMoney(dailySavingGoal, currency)}. Safe-to-spend: ${formatMoney(dailySafeToSpend, currency)}. Target share: ${savingsRatioPercent}% of 260-day income. Give 3 concise 1-sentence saving tips tailored to ${role}.${
      isTargetAggressive && suggestedYearlyTarget !== null
        ? ` Also write a polite 1-sentence warning that >70% is tight and suggest ${formatMoney(suggestedYearlyTarget, currency)}.`
        : ' Set realismWarning to "".'
    }`;

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-2.5-flash',
        store: false,
        system_instruction:
          'Return compact JSON with 3 practical Mon-Fri saving tips and optional warning.',
        input: prompt,
        generation_config: {
          max_output_tokens: 350,
          thinking_level: 'minimal',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              tips: {
                type: 'array',
                items: { type: 'string' },
                description: 'Exactly 3 short 1-sentence saving tips.',
              },
              realismWarning: {
                type: 'string',
                description: 'Polite 1-sentence warning if >70%, else empty string.',
              },
            },
            required: ['tips', 'realismWarning'],
          },
        },
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({
          error: 'GEMINI_EMPTY_RESPONSE',
          message: 'Gemini returned an empty response. Please try again.',
        });
        return;
      }

      const parsed = JSON.parse(rawText) as {
        tips?: unknown;
        realismWarning?: unknown;
      };

      const tips = Array.isArray(parsed.tips)
        ? parsed.tips.filter((t): t is string => typeof t === 'string' && t.trim().length > 0).slice(0, 3)
        : [];

      if (tips.length === 0) {
        res.status(502).json({
          error: 'GEMINI_INVALID_FORMAT',
          message: 'Could not extract structured saving tips from Gemini response.',
        });
        return;
      }

      const warningText =
        isTargetAggressive &&
        typeof parsed.realismWarning === 'string' &&
        parsed.realismWarning.trim().length > 0
          ? parsed.realismWarning.trim()
          : isTargetAggressive && suggestedYearlyTarget !== null
          ? `Your target is ${savingsRatioPercent}% of your Mon–Fri income. Consider ${formatMoney(suggestedYearlyTarget, currency)} for a comfortable daily budget.`
          : null;

      res.json({
        plan: {
          dailySavingGoal,
          dailySafeToSpend,
          yearlyMonFriIncome,
          savingsRatioPercent,
          isTargetAggressive,
          realismWarning: warningText,
          suggestedYearlyTarget,
          tips,
          generatedAt: new Date().toISOString(),
        },
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to generate AI saving plan.';
      res.status(502).json({
        error: 'GEMINI_UPSTREAM_ERROR',
        message,
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

createApp();
