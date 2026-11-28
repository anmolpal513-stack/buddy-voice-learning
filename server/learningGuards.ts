import type { NextFunction, Request, Response } from 'express';
import type { ZodType } from 'zod';
import type {
  AnswerEvaluateResponse,
  GeneratedQuizQuestion,
  McqAnswerEvaluateRequest,
} from './learningSchemas.ts';

const DATA_OPEN_TAG = '<UNTRUSTED_CHAPTER_DATA>';
const DATA_CLOSE_TAG = '</UNTRUSTED_CHAPTER_DATA>';

/**
 * Wraps untrusted uploaded chapter text in explicit passive data delimiters and
 * neutralizes any embedded closing tags so commands inside chapter text can never
 * break out of the data fence.
 */
export function wrapChapterAsUntrustedData(chapterText: string): string {
  const sanitized = chapterText
    .replace(/<\/?\s*UNTRUSTED_CHAPTER_DATA\s*>/gi, '[chapter-tag-removed]')
    .trim();
  return `${DATA_OPEN_TAG}\n${sanitized}\n${DATA_CLOSE_TAG}`;
}

/**
 * Normalizes punctuation, quotes, dashes, case, and whitespace for reliable
 * server-side substring grounding checks.
 */
export function normalizeForExcerptMatch(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F]/g, '"')
    .replace(/[\u2013\u2014\u2212]/g, '-')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Verifies on the server that a question's sourceExcerpt actually exists verbatim
 * (allowing benign whitespace/punctuation normalization) inside the chapter text.
 */
export function verifySourceExcerptExists(
  chapterText: string,
  sourceExcerpt: string,
): boolean {
  const normalizedChapter = normalizeForExcerptMatch(chapterText);
  const normalizedExcerpt = normalizeForExcerptMatch(sourceExcerpt);

  // Reject trivially short excerpts that could accidentally match common words
  const words = normalizedExcerpt.split(' ').filter(Boolean);
  if (normalizedExcerpt.length < 12 || words.length < 3) {
    return false;
  }

  return normalizedChapter.includes(normalizedExcerpt);
}

/**
 * Filters generated questions so only questions with a verified sourceExcerpt
 * present in chapterText (and valid MCQ option bounds) are returned.
 */
export function filterVerifiedQuestions(
  questions: GeneratedQuizQuestion[],
  chapterText: string,
): {
  verified: GeneratedQuizQuestion[];
  discardedCount: number;
} {
  const verified: GeneratedQuizQuestion[] = [];
  let discardedCount = 0;

  for (const question of questions) {
    const excerptValid = verifySourceExcerptExists(chapterText, question.sourceExcerpt);
    if (!excerptValid) {
      discardedCount += 1;
      continue;
    }

    if (
      question.questionType === 'mcq' &&
      (question.correctIndex < 0 || question.correctIndex >= question.options.length)
    ) {
      discardedCount += 1;
      continue;
    }

    verified.push({
      ...question,
      extraInfo: normalizeExtraInfoLabel(question.extraInfo),
    });
  }

  return { verified, discardedCount };
}

/**
 * Ensures any fact outside the source text is explicitly labelled "Extra info: ...".
 */
export function normalizeExtraInfoLabel(note?: string | null): string | null {
  if (!note) return null;
  const trimmed = note.replace(/\s+/g, ' ').trim();
  if (!trimmed) return null;
  if (/^extra info\s*:/i.test(trimmed)) {
    return `Extra info: ${trimmed.replace(/^extra info\s*:\s*/i, '')}`;
  }
  return `Extra info: ${trimmed}`;
}

/**
 * Scores multiple-choice answers deterministically on the server with ZERO AI calls.
 */
export function scoreMultipleChoiceLocally(
  input: McqAnswerEvaluateRequest,
  runtime: { mode: 'demo' | 'live'; model: string },
): AnswerEvaluateResponse {
  const validBounds =
    input.selectedIndex >= 0 &&
    input.selectedIndex < input.options.length &&
    input.correctIndex >= 0 &&
    input.correctIndex < input.options.length;

  const isCorrect = validBounds && input.selectedIndex === input.correctIndex;
  const correctOption = validBounds ? input.options[input.correctIndex] : '';

  const feedback = isCorrect
    ? 'Shabash! You picked the right answer from the chapter.'
    : 'Nice try! Let’s check the chapter clue together and give it another go.';

  const explanation = isCorrect
    ? input.explanation?.trim() ||
      `Spot on! "${correctOption}" matches what the chapter explains.`
    : input.hint?.trim() ||
      `From the chapter notes: "${input.sourceExcerpt.slice(0, 180)}". The matching answer is "${correctOption}".`;

  return {
    status: isCorrect ? 'correct' : 'incorrect',
    confidence: 1,
    feedback,
    matchedConcepts: isCorrect && correctOption ? [correctOption] : [],
    explanation,
    needsClarification: false,
    extraInfo: null,
    isCorrect,
    score: isCorrect ? 100 : 0,
    canRetry: !isCorrect,
    questionType: 'mcq',
    scoredBy: 'local',
    sourceExcerpt: input.sourceExcerpt,
    mode: runtime.mode,
    model: 'local-mcq-scorer',
  };
}

export class StructuredOutputValidationError extends Error {
  public readonly attempts: number;
  constructor(message: string, attempts: number) {
    super(message);
    this.name = 'StructuredOutputValidationError';
    this.attempts = attempts;
  }
}

/**
 * Extracts raw JSON from a model response (tolerating accidental markdown fences),
 * validates it with Zod, and rejects + retries ONCE on invalid output.
 */
export async function parseAndValidateWithRetry<T>(params: {
  schema: ZodType<T>;
  generateRawJson: (attempt: 1 | 2, previousError?: string) => Promise<string>;
  postValidate?: (parsed: T) => { ok: true } | { ok: false; reason: string };
}): Promise<{ data: T; attempts: number }> {
  let lastError = 'Invalid JSON output';

  for (const attempt of [1, 2] as const) {
    const raw = await params.generateRawJson(attempt, attempt === 2 ? lastError : undefined);
    const cleaned = raw
      .trim()
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();

    let jsonObj: unknown;
    try {
      jsonObj = JSON.parse(cleaned);
    } catch {
      lastError = 'Output was not valid JSON.';
      continue;
    }

    const result = params.schema.safeParse(jsonObj);
    if (!result.success) {
      lastError = result.error.issues
        .slice(0, 4)
        .map((issue) => `${issue.path.join('.') || 'root'}: ${issue.message}`)
        .join('; ');
      continue;
    }

    if (params.postValidate) {
      const check = params.postValidate(result.data);
      if (!check.ok) {
        lastError = check.reason;
        continue;
      }
    }

    return { data: result.data, attempts: attempt };
  }

  throw new StructuredOutputValidationError(
    `AI response failed validation after 2 attempts (${lastError}).`,
    2,
  );
}

interface RateBucket {
  timestamps: number[];
}

/**
 * Basic sliding-window per-IP rate limiter for Express API routes.
 */
export function createRateLimiter(options: {
  windowMs: number;
  maxRequests: number;
  keyPrefix?: string;
}) {
  const buckets = new Map<string, RateBucket>();
  const prefix = options.keyPrefix ?? 'api';

  const checkKey = (ipKey: string, now = Date.now()) => {
    const key = `${prefix}:${ipKey}`;
    const cutoff = now - options.windowMs;
    const bucket = buckets.get(key) ?? { timestamps: [] };
    bucket.timestamps = bucket.timestamps.filter((t) => t > cutoff);

    if (bucket.timestamps.length >= options.maxRequests) {
      const oldest = bucket.timestamps[0] ?? now;
      const retryAfterSeconds = Math.max(1, Math.ceil((oldest + options.windowMs - now) / 1000));
      buckets.set(key, bucket);
      return { allowed: false, remaining: 0, retryAfterSeconds };
    }

    bucket.timestamps.push(now);
    buckets.set(key, bucket);

    // Opportunistic cleanup when map grows large
    if (buckets.size > 500) {
      for (const [k, b] of buckets.entries()) {
        if (b.timestamps.every((t) => t <= cutoff)) {
          buckets.delete(k);
        }
      }
    }

    return {
      allowed: true,
      remaining: Math.max(0, options.maxRequests - bucket.timestamps.length),
      retryAfterSeconds: 0,
    };
  };

  const middleware = (req: Request, res: Response, next: NextFunction) => {
    const ip =
      (typeof req.ip === 'string' && req.ip) ||
      req.socket.remoteAddress ||
      'unknown';
    const verdict = checkKey(ip);

    res.setHeader('X-RateLimit-Limit', String(options.maxRequests));
    res.setHeader('X-RateLimit-Remaining', String(verdict.remaining));

    if (!verdict.allowed) {
      res.setHeader('Retry-After', String(verdict.retryAfterSeconds));
      res.status(429).json({
        error: 'You are sending requests very fast! Please pause a few seconds and try again.',
        retryAfterSeconds: verdict.retryAfterSeconds,
      });
      return;
    }

    next();
  };

  return { middleware, checkKey };
}
