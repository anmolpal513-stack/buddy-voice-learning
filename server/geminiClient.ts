import { GoogleGenAI } from '@google/genai';
import {
  DEFAULT_GEMINI_MODEL,
  resolveModelName,
  resolveRuntimeMode,
} from '../src/services/demoResponder.ts';

export const DEMO_MODE_FRIENDLY_NOTE = 'Buddy is in demo mode right now';

/**
 * Valid, non-deprecated Gemini models tried in order if the primary model
 * returns a 429 quota/rate-limit error.
 */
export const DEFAULT_FALLBACK_MODELS: readonly string[] = [
  DEFAULT_GEMINI_MODEL,
  'gemini-3.1-flash-lite',
];

export const TEMPORARY_RETRY_DELAY_MS = 600;
export const MAX_TEMPORARY_RETRIES = 1;

const MAX_TRACKED_SESSIONS = 1_000;
const exhaustedSessions = new Set<string>();

export class GeminiQuotaExhaustedError extends Error {
  public readonly attemptedModels: string[];

  constructor(attemptedModels: string[], message?: string) {
    super(
      message ??
        `Gemini quota (429) exhausted across models: ${attemptedModels.join(', ') || 'none'}`,
    );
    this.name = 'GeminiQuotaExhaustedError';
    this.attemptedModels = attemptedModels;
  }
}

export function extractSessionIdFromHeader(headerValue: unknown): string {
  if (typeof headerValue === 'string') {
    const cleaned = headerValue.trim().slice(0, 128);
    if (cleaned.length > 0) return cleaned;
  }
  if (Array.isArray(headerValue) && typeof headerValue[0] === 'string') {
    const cleaned = headerValue[0].trim().slice(0, 128);
    if (cleaned.length > 0) return cleaned;
  }
  return 'default-session';
}

export function isSessionQuotaExhausted(sessionId = 'default-session'): boolean {
  return exhaustedSessions.has(sessionId);
}

export function markSessionQuotaExhausted(sessionId = 'default-session'): void {
  if (exhaustedSessions.size >= MAX_TRACKED_SESSIONS) {
    const oldest = exhaustedSessions.values().next().value;
    if (typeof oldest === 'string') {
      exhaustedSessions.delete(oldest);
    }
  }
  exhaustedSessions.add(sessionId);
}

export function clearSessionQuotaState(sessionId?: string): void {
  if (sessionId) {
    exhaustedSessions.delete(sessionId);
  } else {
    exhaustedSessions.clear();
  }
}

/**
 * Resolves the primary model from GEMINI_MODEL followed by any models in
 * GEMINI_FALLBACK_MODELS and the built-in valid fallback chain, deduplicated
 * while preserving order.
 */
export function resolveModelFallbackChain(
  primaryEnv: string | undefined = process.env.GEMINI_MODEL,
  fallbackEnv: string | undefined = process.env.GEMINI_FALLBACK_MODELS,
): string[] {
  const primary = resolveModelName(primaryEnv);
  const envFallbacks = (fallbackEnv ?? '')
    .split(',')
    .map((m) => m.trim())
    .filter(Boolean);

  const candidates = [primary, ...envFallbacks, ...DEFAULT_FALLBACK_MODELS];
  const seen = new Set<string>();
  const chain: string[] = [];

  for (const model of candidates) {
    if (!model || seen.has(model)) continue;
    seen.add(model);
    chain.push(model);
  }

  return chain;
}

export function supportsThinkingLevel(model: string): boolean {
  return model.startsWith('gemini-4-') || model.startsWith('gemini-3');
}

function getNumericErrorStatus(error: unknown): number | null {
  if (!error || typeof error !== 'object') return null;
  const record = error as Record<string, unknown>;
  const candidates = [
    record.status,
    record.statusCode,
    record.code,
    (record.error as Record<string, unknown> | undefined)?.code,
    (record.response as Record<string, unknown> | undefined)?.status,
  ];
  for (const candidate of candidates) {
    if (typeof candidate === 'number' && Number.isFinite(candidate)) {
      return candidate;
    }
    if (typeof candidate === 'string' && /^\d{3}$/.test(candidate.trim())) {
      return Number(candidate.trim());
    }
  }
  return null;
}

function getErrorText(error: unknown): string {
  if (error instanceof Error) {
    const causeText =
      error.cause instanceof Error ? ` ${error.cause.message}` : '';
    return `${error.message}${causeText}`.toLowerCase();
  }
  return String(error ?? '').toLowerCase();
}

/**
 * Returns true if the error indicates a Gemini 429 / quota / rate-limit failure.
 */
export function isQuota429Error(error: unknown): boolean {
  if (error instanceof GeminiQuotaExhaustedError) return true;
  const status = getNumericErrorStatus(error);
  if (status === 429) return true;
  const text = getErrorText(error);
  return (
    /\b429\b/.test(text) ||
    text.includes('resource_exhausted') ||
    text.includes('too many requests') ||
    text.includes('quota exceeded') ||
    text.includes('rate limit')
  );
}

export function isModelNotFoundError(error: unknown): boolean {
  const status = getNumericErrorStatus(error);
  if (status === 404) return true;
  const text = getErrorText(error);
  return /\b404\b/.test(text) || text.includes('not_found') || text.includes('model not found');
}

/**
 * Returns true ONLY for temporary non-quota upstream/network errors
 * (500, 502, 503, 504, timeout, unavailable, transient network reset).
 * Explicitly returns false for 429 quota errors so 429s never retry the same model.
 */
export function isTemporaryError(error: unknown): boolean {
  if (isQuota429Error(error)) return false;
  const status = getNumericErrorStatus(error);
  if (status === 500 || status === 502 || status === 503 || status === 504 || status === 408) {
    return true;
  }
  const text = getErrorText(error);
  return (
    /\b(500|502|503|504|408)\b/.test(text) ||
    text.includes('unavailable') ||
    text.includes('deadline_exceeded') ||
    text.includes('timed out') ||
    text.includes('timeout') ||
    text.includes('internal error') ||
    text.includes('econnreset') ||
    text.includes('etimedout') ||
    text.includes('fetch failed') ||
    text.includes('socket hang up')
  );
}

export function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (resolveRuntimeMode(apiKey) !== 'live' || !apiKey) {
    return null;
  }

  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function defaultSleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export interface CallGeminiWithFallbackOptions<T> {
  sessionId?: string;
  models?: string[];
  timeoutMs?: number;
  retryDelayMs?: number;
  sleep?: (ms: number) => Promise<void>;
  invoke: (model: string) => Promise<T>;
}

/**
 * Runs a Gemini API call with:
 * - Immediate short-circuit when the session has already hit a 429 quota limit
 * - Automatic model fallback when a model returns 429 (or 404 model not found)
 * - Short delay + at most 1 retry ONLY for temporary non-429 errors
 * - Session-level circuit breaker when all fallback models return 429
 */
export async function callGeminiWithFallback<T>(
  options: CallGeminiWithFallbackOptions<T>,
): Promise<{ result: T; model: string }> {
  const sessionId = options.sessionId ?? 'default-session';
  const models =
    options.models && options.models.length > 0
      ? options.models
      : resolveModelFallbackChain();
  const timeoutMs = options.timeoutMs ?? 20_000;
  const retryDelayMs = options.retryDelayMs ?? TEMPORARY_RETRY_DELAY_MS;
  const sleep = options.sleep ?? defaultSleep;

  if (isSessionQuotaExhausted(sessionId)) {
    throw new GeminiQuotaExhaustedError(
      [],
      'Session already switched to demo mode after Gemini 429 quota error.',
    );
  }

  const attemptedModels: string[] = [];
  let sawQuota429 = false;
  let lastError: unknown;

  for (let modelIdx = 0; modelIdx < models.length; modelIdx += 1) {
    const model = models[modelIdx];
    attemptedModels.push(model);

    let temporaryRetriesUsed = 0;

    while (true) {
      let timer: ReturnType<typeof setTimeout> | undefined;
      try {
        const result = await Promise.race([
          options.invoke(model),
          new Promise<never>((_, reject) => {
            timer = setTimeout(() => {
              reject(new Error(`Gemini request timed out on model ${model}.`));
            }, timeoutMs);
          }),
        ]);
        return { result, model };
      } catch (error) {
        lastError = error;

        if (isQuota429Error(error)) {
          sawQuota429 = true;
          // Do NOT retry the same model on 429 — try the next fallback model immediately.
          break;
        }

        if (isModelNotFoundError(error) && modelIdx + 1 < models.length) {
          // Try the next fallback model if the configured model name is unavailable.
          break;
        }

        if (isTemporaryError(error) && temporaryRetriesUsed < MAX_TEMPORARY_RETRIES) {
          temporaryRetriesUsed += 1;
          await sleep(retryDelayMs);
          continue;
        }

        // Non-quota, non-fallback error (or temporary error already retried once).
        throw error;
      } finally {
        if (timer) clearTimeout(timer);
      }
    }
  }

  if (sawQuota429) {
    markSessionQuotaExhausted(sessionId);
    throw new GeminiQuotaExhaustedError(attemptedModels);
  }

  throw lastError instanceof Error
    ? lastError
    : new Error('Gemini request failed across fallback models.');
}
