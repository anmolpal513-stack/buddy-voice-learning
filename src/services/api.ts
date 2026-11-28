import type {
  AppStatus,
  BuddyReply,
  Chapter,
  ExtractedChapterDraft,
} from '../types/app';
import type {
  AnswerEvaluateRequest,
  AnswerEvaluateResponse,
  ConversationTurnInput,
  LearningLanguage,
  LessonExplainRequest,
  LessonExplainResponse,
  McqAnswerEvaluateRequest,
  QuizGenerateRequest,
  QuizGenerateResponse,
  SessionReportRequest,
  SessionReportResponse,
} from '../../server/learningSchemas';
import {
  activateSessionDemoMode,
  DEMO_MODE_FRIENDLY_NOTE,
  getClientSessionId,
  isSessionDemoModeActive,
  SESSION_ID_HEADER,
} from './aiSessionState';
import {
  getCachedClientLesson,
  getCachedClientQuiz,
  setCachedClientLesson,
  setCachedClientQuiz,
} from './chapterAiCache';
import { extractChapterHeuristics } from './chapterExtractor';
import {
  BUDDY_WELCOME_GREETING,
  buildDemoBuddyReply,
} from './demoResponder';
import type { ChapterMatchCandidate } from './chapterMatcher';

export interface ServerHealthStatus extends AppStatus {
  ok: boolean;
  status: 'healthy';
  timestamp: string;
  endpoints: string[];
}

class ApiHttpError extends Error {
  public readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiHttpError';
    this.status = status;
  }
}

function buildApiHeaders(extra?: Record<string, string>): Record<string, string> {
  return {
    [SESSION_ID_HEADER]: getClientSessionId(),
    ...(isSessionDemoModeActive() ? { 'X-LearnPlay-Demo-Mode': '1' } : {}),
    ...extra,
  };
}

function syncQuotaFallbackState(data: unknown): void {
  if (
    data &&
    typeof data === 'object' &&
    'quotaFallback' in data &&
    (data as { quotaFallback?: unknown }).quotaFallback === true
  ) {
    activateSessionDemoMode();
  }
}

function isClient429Error(error: unknown): boolean {
  if (error instanceof ApiHttpError && error.status === 429) return true;
  const msg = (error instanceof Error ? error.message : String(error)).toLowerCase();
  return /\b429\b/.test(msg) || msg.includes('resource_exhausted') || msg.includes('rate-limited');
}

async function parseJsonResponse<T>(response: Response): Promise<T> {
  const data = (await response.json().catch(() => ({}))) as T & {
    error?: string;
    quotaFallback?: boolean;
  };
  syncQuotaFallbackState(data);
  if (response.status === 429) {
    activateSessionDemoMode();
    throw new ApiHttpError(DEMO_MODE_FRIENDLY_NOTE, 429);
  }
  if (!response.ok) {
    throw new ApiHttpError(
      data.error || `Request failed with status ${response.status}`,
      response.status,
    );
  }
  return data;
}

/**
 * Scores multiple-choice answers 100% locally on the client with ZERO network or AI calls.
 */
export function scoreMcqLocallyClient(
  input: McqAnswerEvaluateRequest,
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

  const inDemo = isSessionDemoModeActive();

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
    mode: inDemo ? 'demo' : 'live',
    model: 'local-mcq-scorer',
    ...(inDemo ? { quotaFallback: true, demoNotice: DEMO_MODE_FRIENDLY_NOTE } : {}),
  };
}

function buildLocalFallbackSessionReport(
  payload: SessionReportRequest,
): SessionReportResponse {
  const totalQuestions = payload.results.length;
  const correctCount = payload.results.filter((r) => r.isCorrect).length;
  const accuracyPercent =
    totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
  const starsEarned: 1 | 2 | 3 =
    accuracyPercent >= 80 ? 3 : accuracyPercent >= 50 ? 2 : 1;

  const strongConcepts = Array.from(
    new Set(
      payload.results
        .filter((r) => r.isCorrect && r.concept)
        .map((r) => r.concept as string),
    ),
  ).slice(0, 3);
  const weakConcepts = Array.from(
    new Set(
      payload.results
        .filter((r) => !r.isCorrect && r.concept)
        .map((r) => r.concept as string),
    ),
  ).slice(0, 3);

  return {
    chapterTitle: payload.chapterTitle,
    totalQuestions,
    correctCount,
    accuracyPercent,
    starsEarned,
    headline:
      starsEarned === 3
        ? `Superstar work on ${payload.chapterTitle}!`
        : starsEarned === 2
          ? `Great progress on ${payload.chapterTitle}!`
          : `Awesome first try on ${payload.chapterTitle}!`,
    strengths:
      strongConcepts.length > 0
        ? strongConcepts.map((c) => `Strong understanding of ${c}`)
        : [`Completed all ${totalQuestions} practice questions in "${payload.chapterTitle}"`],
    focusAreas:
      weakConcepts.length > 0
        ? weakConcepts.map((c) => `Review the chapter notes on ${c}`)
        : [],
    nextStepSuggestion:
      weakConcepts.length > 0
        ? `Revisit ${weakConcepts[0]} and try a quick voice round.`
        : 'Try explaining the whole chapter to Buddy in 3 short sentences!',
    buddyMessage: `Shabash! You answered ${correctCount} out of ${totalQuestions} questions right on "${payload.chapterTitle}". Buddy is proud of how hard you tried!`,
    extraInfo: null,
    mode: 'demo',
    model: 'local-demo-fallback',
    quotaFallback: true,
    demoNotice: DEMO_MODE_FRIENDLY_NOTE,
  };
}

function buildLocalFallbackLesson(
  payload: LessonExplainRequest,
): LessonExplainResponse {
  const excerpt = payload.chapterText.replace(/\s+/g, ' ').trim().slice(0, 260);
  return {
    chapterTitle: payload.chapterTitle,
    ageGroup: payload.ageGroup ?? '9-11',
    summary: `Buddy broke down "${payload.chapterTitle}" using your chapter notes.`,
    steps: [
      {
        stepNumber: 1,
        title: payload.concept || payload.chapterTitle,
        explanation: `From your chapter notes: ${excerpt}`,
        sourceExcerpt: excerpt,
        takeaway: `Remember this key line from "${payload.chapterTitle}": ${excerpt.slice(0, 160)}`,
        extraInfo: null,
      },
    ],
    keyVocabulary: [],
    extraInfoNotes: [],
    mode: 'demo',
    model: 'local-demo-fallback',
    quotaFallback: true,
    demoNotice: DEMO_MODE_FRIENDLY_NOTE,
  };
}

function buildLocalFallbackQuiz(
  payload: QuizGenerateRequest,
): QuizGenerateResponse {
  const excerpt = payload.chapterText.replace(/\s+/g, ' ').trim().slice(0, 260);
  const concept = payload.concepts?.[0] || payload.chapterTitle;
  return {
    chapterTitle: payload.chapterTitle,
    ageGroup: payload.ageGroup ?? '9-11',
    questions: [
      {
        id: 'local-fallback-q1',
        questionType: 'spoken',
        difficulty: 'easy',
        prompt: `In your own words, what do your notes say about "${concept}"?`,
        expectedKeyPoints: [concept],
        sampleAnswer: excerpt,
        hint: `Think about what "${payload.chapterTitle}" explains.`,
        sourceExcerpt: excerpt,
        extraInfo: null,
      },
    ],
    discardedUnverifiedCount: 0,
    mode: 'demo',
    model: 'local-demo-fallback',
    quotaFallback: true,
    demoNotice: DEMO_MODE_FRIENDLY_NOTE,
  };
}

export async function fetchHealth(): Promise<ServerHealthStatus> {
  const response = await fetch('/api/health', {
    headers: buildApiHeaders({ Accept: 'application/json' }),
  });
  return parseJsonResponse<ServerHealthStatus>(response);
}

export async function fetchAppStatus(): Promise<AppStatus> {
  const response = await fetch('/api/status', {
    headers: buildApiHeaders({ Accept: 'application/json' }),
  });
  return parseJsonResponse<AppStatus>(response);
}

export async function fetchChapter(chapterId: string): Promise<Chapter> {
  const response = await fetch(`/api/chapters/${encodeURIComponent(chapterId)}`, {
    headers: buildApiHeaders({ Accept: 'application/json' }),
  });
  const payload = await parseJsonResponse<{ chapter: Chapter }>(response);
  return payload.chapter;
}

export interface BuddyContextOptions {
  chapterId?: string;
  chapterTitle?: string;
  chapterText?: string;
  language?: LearningLanguage;
  selectedClass?: string;
  ageGroup?: '6-8' | '9-11' | '12-14';
  conversationTurns?: ConversationTurnInput[];
  customChapters?: ChapterMatchCandidate[];
}

function capRecentTurns(
  turns: ConversationTurnInput[] | undefined,
): ConversationTurnInput[] | undefined {
  if (!turns || turns.length === 0) return undefined;
  return turns.slice(-6);
}

export async function requestBuddyGreeting(
  options?: BuddyContextOptions,
): Promise<BuddyReply> {
  const fallbackLanguage =
    options?.language === 'hi-IN'
      ? 'hi'
      : options?.language === 'hinglish'
        ? 'hinglish'
        : 'en';

  if (isSessionDemoModeActive()) {
    return {
      reply: BUDDY_WELCOME_GREETING,
      language: fallbackLanguage,
      groundedInChapter: true,
      usedExtraInfo: false,
      followUpQuestion: 'Which part of the chapter shall we start with?',
      mood: 'welcome',
      expression: 'welcome',
      mode: 'demo',
      model: 'local-demo-fallback',
      quotaFallback: true,
      demoNotice: DEMO_MODE_FRIENDLY_NOTE,
    };
  }

  const payload = options
    ? {
        chapterId: options.chapterId,
        chapterTitle: options.chapterTitle,
        chapterText: options.chapterText,
        language: options.language ?? 'en-IN',
        selectedClass: options.selectedClass,
        ageGroup: options.ageGroup,
        conversationTurns: capRecentTurns(options.conversationTurns),
      }
    : {};

  try {
    const response = await fetch('/api/buddy/greet', {
      method: 'POST',
      headers: buildApiHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    });
    return await parseJsonResponse<BuddyReply>(response);
  } catch (err) {
    if (isClient429Error(err)) {
      activateSessionDemoMode();
      return {
        reply: BUDDY_WELCOME_GREETING,
        language: fallbackLanguage,
        groundedInChapter: true,
        usedExtraInfo: false,
        followUpQuestion: 'Which part of the chapter shall we start with?',
        mood: 'welcome',
        expression: 'welcome',
        mode: 'demo',
        model: 'local-demo-fallback',
        quotaFallback: true,
        demoNotice: DEMO_MODE_FRIENDLY_NOTE,
      };
    }
    throw err;
  }
}

export async function sendBuddyQuestion(
  question: string,
  chapterIdOrOptions?: string | BuddyContextOptions,
  extraOptions?: Omit<BuddyContextOptions, 'chapterId'>,
): Promise<BuddyReply> {
  const options: BuddyContextOptions =
    typeof chapterIdOrOptions === 'string'
      ? { chapterId: chapterIdOrOptions, ...extraOptions }
      : { ...(chapterIdOrOptions ?? {}), ...extraOptions };

  const demoContext = {
    chapterId: options.chapterId,
    chapterTitle: options.chapterTitle,
    chapterText: options.chapterText,
    language: options.language,
    selectedClass: options.selectedClass,
    availableChapters: options.customChapters,
  };

  if (isSessionDemoModeActive()) {
    const demo = buildDemoBuddyReply(question, demoContext);
    return {
      reply: demo.reply,
      language: demo.language,
      groundedInChapter: demo.groundedInChapter,
      usedExtraInfo: demo.usedExtraInfo,
      followUpQuestion: demo.followUpQuestion,
      mood: demo.mood,
      expression: demo.mood,
      mode: 'demo',
      model: 'local-demo-fallback',
      quotaFallback: true,
      demoNotice: DEMO_MODE_FRIENDLY_NOTE,
      suggestedChapterSwitch: demo.suggestedChapterSwitch ?? null,
      offerReturnToChapter: demo.offerReturnToChapter ?? false,
    };
  }

  const body = {
    question,
    chapterId: options.chapterId,
    chapterTitle: options.chapterTitle,
    chapterText: options.chapterText,
    language: options.language ?? 'en-IN',
    selectedClass: options.selectedClass,
    ageGroup: options.ageGroup,
    conversationTurns: capRecentTurns(options.conversationTurns),
    customChapters: options.customChapters,
  };

  try {
    const response = await fetch('/api/buddy/ask', {
      method: 'POST',
      headers: buildApiHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(body),
    });
    return await parseJsonResponse<BuddyReply>(response);
  } catch (err) {
    if (isClient429Error(err)) {
      activateSessionDemoMode();
      const demo = buildDemoBuddyReply(question, demoContext);
      return {
        reply: demo.reply,
        language: demo.language,
        groundedInChapter: demo.groundedInChapter,
        usedExtraInfo: demo.usedExtraInfo,
        followUpQuestion: demo.followUpQuestion,
        mood: demo.mood,
        expression: demo.mood,
        mode: 'demo',
        model: 'local-demo-fallback',
        quotaFallback: true,
        demoNotice: DEMO_MODE_FRIENDLY_NOTE,
        suggestedChapterSwitch: demo.suggestedChapterSwitch ?? null,
        offerReturnToChapter: demo.offerReturnToChapter ?? false,
      };
    }
    throw err;
  }
}

export async function extractChapterMetadata(
  text: string,
  fileName?: string,
): Promise<ExtractedChapterDraft> {
  if (isSessionDemoModeActive()) {
    const heuristic = extractChapterHeuristics(text, fileName);
    return {
      ...heuristic,
      mode: 'demo',
      model: 'local-heuristic',
      fallbackNotice: DEMO_MODE_FRIENDLY_NOTE,
      quotaFallback: true,
      demoNotice: DEMO_MODE_FRIENDLY_NOTE,
    };
  }

  try {
    const response = await fetch('/api/chapters/extract', {
      method: 'POST',
      headers: buildApiHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ text, fileName }),
    });
    return await parseJsonResponse<ExtractedChapterDraft>(response);
  } catch (err) {
    if (isClient429Error(err)) {
      activateSessionDemoMode();
      const heuristic = extractChapterHeuristics(text, fileName);
      return {
        ...heuristic,
        mode: 'demo',
        model: 'local-heuristic',
        fallbackNotice: DEMO_MODE_FRIENDLY_NOTE,
        quotaFallback: true,
        demoNotice: DEMO_MODE_FRIENDLY_NOTE,
      };
    }
    throw err;
  }
}

export async function requestLessonExplanation(
  payload: LessonExplainRequest,
): Promise<LessonExplainResponse> {
  // Return cached lesson from memory or localStorage so the same chapter never triggers a second AI call
  const cached = getCachedClientLesson(payload);
  if (cached) {
    return cached;
  }

  try {
    const response = await fetch('/api/lesson/explain', {
      method: 'POST',
      headers: buildApiHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    });
    const result = await parseJsonResponse<LessonExplainResponse>(response);
    setCachedClientLesson(payload, result);
    return result;
  } catch (err) {
    if (isClient429Error(err)) {
      activateSessionDemoMode();
      const fallback = buildLocalFallbackLesson(payload);
      setCachedClientLesson(payload, fallback);
      return fallback;
    }
    throw err;
  }
}

export async function requestGeneratedQuiz(
  payload: QuizGenerateRequest,
): Promise<QuizGenerateResponse> {
  // Return cached full quiz from memory or localStorage so the same chapter never triggers a second AI call
  const cached = getCachedClientQuiz(payload);
  if (cached) {
    return cached;
  }

  try {
    const response = await fetch('/api/quiz/generate', {
      method: 'POST',
      headers: buildApiHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    });
    const result = await parseJsonResponse<QuizGenerateResponse>(response);
    setCachedClientQuiz(payload, result);
    return result;
  } catch (err) {
    if (isClient429Error(err)) {
      activateSessionDemoMode();
      const fallback = buildLocalFallbackQuiz(payload);
      setCachedClientQuiz(payload, fallback);
      return fallback;
    }
    throw err;
  }
}

export async function evaluateQuizAnswer(
  payload: AnswerEvaluateRequest,
): Promise<AnswerEvaluateResponse> {
  // Score multiple-choice answers locally with ZERO AI or network calls; use AI only for spoken answers.
  if (payload.questionType === 'mcq') {
    return scoreMcqLocallyClient(payload);
  }

  try {
    const safePayload = {
      ...payload,
      conversationTurns: capRecentTurns(payload.conversationTurns),
    };
    const response = await fetch('/api/answers/evaluate', {
      method: 'POST',
      headers: buildApiHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(safePayload),
    });
    return await parseJsonResponse<AnswerEvaluateResponse>(response);
  } catch (err) {
    if (isClient429Error(err)) {
      activateSessionDemoMode();
      const normalizedSpoken = payload.spokenAnswer.toLowerCase();
      const matched = payload.expectedKeyPoints.filter((point) =>
        normalizedSpoken.includes(point.toLowerCase().trim()),
      );
      const isCorrect = matched.length > 0;
      return {
        status: isCorrect ? 'correct' : 'partially_correct',
        confidence: isCorrect ? 0.85 : 0.55,
        feedback: isCorrect
          ? 'Shabash! Buddy understood your answer.'
          : 'Good try! Buddy is in demo mode right now—check the chapter clue below or pick one of the choices.',
        matchedConcepts: matched,
        explanation: `From the chapter: "${payload.sourceExcerpt}"`,
        needsClarification: false,
        extraInfo: null,
        isCorrect,
        score: isCorrect ? 85 : 55,
        canRetry: !isCorrect,
        questionType: 'spoken',
        scoredBy: 'local',
        sourceExcerpt: payload.sourceExcerpt,
        mode: 'demo',
        model: 'local-demo-fallback',
        quotaFallback: true,
        demoNotice: DEMO_MODE_FRIENDLY_NOTE,
      };
    }
    throw err;
  }
}

export async function evaluateSpokenAnswerDevLocal(
  payload: Extract<AnswerEvaluateRequest, { questionType: 'spoken' }>,
): Promise<AnswerEvaluateResponse> {
  const response = await fetch('/api/dev/evaluate-spoken-local', {
    method: 'POST',
    headers: buildApiHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  });
  return parseJsonResponse<AnswerEvaluateResponse>(response);
}

export async function requestSessionReport(
  payload: SessionReportRequest,
): Promise<SessionReportResponse> {
  try {
    const response = await fetch('/api/session/report', {
      method: 'POST',
      headers: buildApiHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    });
    return await parseJsonResponse<SessionReportResponse>(response);
  } catch (err) {
    if (isClient429Error(err)) {
      activateSessionDemoMode();
      return buildLocalFallbackSessionReport(payload);
    }
    throw err;
  }
}

