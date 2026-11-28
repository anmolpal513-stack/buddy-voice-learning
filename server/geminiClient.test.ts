import assert from 'node:assert/strict';
import test from 'node:test';
import type { GoogleGenAI } from '@google/genai';
import {
  explainLesson,
  generateQuiz,
  evaluateAnswer,
  generateSessionReport,
} from './aiLearningEngine.ts';
import { clearServerChapterContentCache } from './chapterContentCache.ts';
import {
  callGeminiWithFallback,
  clearSessionQuotaState,
  DEFAULT_FALLBACK_MODELS,
  DEMO_MODE_FRIENDLY_NOTE,
  GeminiQuotaExhaustedError,
  isQuota429Error,
  isSessionQuotaExhausted,
  isTemporaryError,
  MAX_TEMPORARY_RETRIES,
  resolveModelFallbackChain,
} from './geminiClient.ts';

const SAMPLE_CHAPTER_TEXT = [
  'Photosynthesis is the process by which green plants make their own food using sunlight, water, and carbon dioxide.',
  'Leaves contain a green pigment called chlorophyll that absorbs sunlight energy.',
  'Roots absorb water from the soil and carry it up to the leaves through thin tubes.',
  'Tiny pores on leaves called stomata take in carbon dioxide from the air and release oxygen.',
].join(' ');

function make429Error(message = '429 RESOURCE_EXHAUSTED: quota exceeded'): Error & { status: number } {
  const err = new Error(message) as Error & { status: number };
  err.status = 429;
  return err;
}

function make503Error(message = '503 Service Unavailable'): Error & { status: number } {
  const err = new Error(message) as Error & { status: number };
  err.status = 503;
  return err;
}

function makeFakeAiClient(
  handler: (args: { model: string; contents: unknown; config?: unknown }) => Promise<{ text: string }>,
): GoogleGenAI {
  return {
    models: {
      generateContent: handler,
    },
  } as unknown as GoogleGenAI;
}

test('resolveModelFallbackChain reads GEMINI_MODEL, GEMINI_FALLBACK_MODELS, and built-in fallbacks in deduplicated order', () => {
  const chain = resolveModelFallbackChain(
    'gemini-4-hydrogen',
    'gemini-3.1-flash-lite, gemini-4-hydrogen, gemini-3-flash-preview',
  );
  assert.deepEqual(chain, [
    'gemini-4-hydrogen',
    'gemini-3.1-flash-lite',
    'gemini-3-flash-preview',
  ]);

  const defaultChain = resolveModelFallbackChain(undefined, undefined);
  assert.equal(defaultChain[0], DEFAULT_FALLBACK_MODELS[0]);
  assert.ok(defaultChain.length >= 2);
});

test('error classifiers separate 429 quota errors from temporary errors', () => {
  const quotaErr = make429Error();
  assert.equal(isQuota429Error(quotaErr), true);
  assert.equal(isTemporaryError(quotaErr), false);

  const tempErr = make503Error();
  assert.equal(isQuota429Error(tempErr), false);
  assert.equal(isTemporaryError(tempErr), true);

  const badRequestErr = Object.assign(new Error('400 INVALID_ARGUMENT'), { status: 400 });
  assert.equal(isQuota429Error(badRequestErr), false);
  assert.equal(isTemporaryError(badRequestErr), false);
});

test('callGeminiWithFallback automatically falls back to next model on 429 without retrying the rate-limited model', async () => {
  clearSessionQuotaState();
  const attempted: string[] = [];

  const { result, model } = await callGeminiWithFallback({
    sessionId: 'sess-fallback-ok',
    models: ['gemini-primary', 'gemini-backup'],
    retryDelayMs: 10,
    sleep: async () => {},
    invoke: async (candidate) => {
      attempted.push(candidate);
      if (candidate === 'gemini-primary') {
        throw make429Error();
      }
      return 'ok-from-backup';
    },
  });

  assert.equal(result, 'ok-from-backup');
  assert.equal(model, 'gemini-backup');
  assert.deepEqual(attempted, ['gemini-primary', 'gemini-backup']);
  assert.equal(isSessionQuotaExhausted('sess-fallback-ok'), false);
});

test('callGeminiWithFallback marks session exhausted when all models return 429 and stops retrying that session', async () => {
  clearSessionQuotaState();
  let calls = 0;

  await assert.rejects(
    () =>
      callGeminiWithFallback({
        sessionId: 'sess-all-429',
        models: ['gemini-primary', 'gemini-backup'],
        sleep: async () => {},
        invoke: async () => {
          calls += 1;
          throw make429Error();
        },
      }),
    GeminiQuotaExhaustedError,
  );

  assert.equal(calls, 2);
  assert.equal(isSessionQuotaExhausted('sess-all-429'), true);

  // Subsequent call in the same session must short-circuit with 0 invocations
  await assert.rejects(
    () =>
      callGeminiWithFallback({
        sessionId: 'sess-all-429',
        models: ['gemini-primary', 'gemini-backup'],
        sleep: async () => {},
        invoke: async () => {
          calls += 1;
          return 'should-not-run';
        },
      }),
    GeminiQuotaExhaustedError,
  );
  assert.equal(calls, 2);

  // A different session is unaffected
  const other = await callGeminiWithFallback({
    sessionId: 'sess-other',
    models: ['gemini-primary'],
    sleep: async () => {},
    invoke: async () => 'other-ok',
  });
  assert.equal(other.result, 'other-ok');
});

test('callGeminiWithFallback waits a short delay and retries at most ONCE for temporary errors only', async () => {
  clearSessionQuotaState();
  const delays: number[] = [];
  let attempts = 0;

  const successAfterOneRetry = await callGeminiWithFallback({
    sessionId: 'sess-temp-recover',
    models: ['gemini-primary'],
    retryDelayMs: 250,
    sleep: async (ms) => {
      delays.push(ms);
    },
    invoke: async () => {
      attempts += 1;
      if (attempts === 1) throw make503Error();
      return 'recovered';
    },
  });

  assert.equal(successAfterOneRetry.result, 'recovered');
  assert.equal(attempts, 2);
  assert.deepEqual(delays, [250]);

  // Persistent temporary error stops after MAX_TEMPORARY_RETRIES (1 retry = 2 total attempts)
  let persistentAttempts = 0;
  const persistentDelays: number[] = [];
  await assert.rejects(() =>
    callGeminiWithFallback({
      sessionId: 'sess-temp-fail',
      models: ['gemini-primary'],
      retryDelayMs: 250,
      sleep: async (ms) => {
        persistentDelays.push(ms);
      },
      invoke: async () => {
        persistentAttempts += 1;
        throw make503Error();
      },
    }),
  );
  assert.equal(persistentAttempts, 1 + MAX_TEMPORARY_RETRIES);
  assert.equal(persistentDelays.length, MAX_TEMPORARY_RETRIES);

  // Non-temporary 400 error never retries
  let badReqAttempts = 0;
  await assert.rejects(() =>
    callGeminiWithFallback({
      sessionId: 'sess-400',
      models: ['gemini-primary'],
      sleep: async () => {},
      invoke: async () => {
        badReqAttempts += 1;
        throw Object.assign(new Error('400 Bad Request'), { status: 400 });
      },
    }),
  );
  assert.equal(badReqAttempts, 1);
});

test('explainLesson and generateQuiz cache per chapter and generate full quiz in a single AI request', async () => {
  clearSessionQuotaState();
  clearServerChapterContentCache();

  let lessonCalls = 0;
  const lessonAi = makeFakeAiClient(async () => {
    lessonCalls += 1;
    return {
      text: JSON.stringify({
        chapterTitle: 'Photosynthesis',
        ageGroup: '9-11',
        summary: 'Plants make food using sunlight, water, and carbon dioxide.',
        steps: [
          {
            stepNumber: 1,
            title: 'Sunlight and Chlorophyll',
            explanation: 'Green leaves trap sunlight using chlorophyll.',
            sourceExcerpt: 'Leaves contain a green pigment called chlorophyll that absorbs sunlight energy.',
            takeaway: 'Chlorophyll absorbs sunlight.',
            extraInfo: null,
          },
          {
            stepNumber: 2,
            title: 'Water and Carbon Dioxide',
            explanation: 'Roots bring water and stomata take in carbon dioxide.',
            sourceExcerpt: 'Tiny pores on leaves called stomata take in carbon dioxide from the air and release oxygen.',
            takeaway: 'Stomata take in carbon dioxide and release oxygen.',
            extraInfo: null,
          },
        ],
        keyVocabulary: [
          {
            term: 'Chlorophyll',
            simpleMeaning: 'Green pigment in leaves that absorbs sunlight.',
            sourceExcerpt: 'Leaves contain a green pigment called chlorophyll that absorbs sunlight energy.',
          },
        ],
        extraInfoNotes: [],
      }),
    };
  });

  const lessonReq = {
    chapterId: 'ch-photo-cache',
    chapterTitle: 'Photosynthesis',
    chapterText: SAMPLE_CHAPTER_TEXT,
    ageGroup: '9-11' as const,
    language: 'en-IN' as const,
  };

  const firstLesson = await explainLesson(lessonReq, {
    sessionId: 'sess-cache-test',
    aiClient: lessonAi,
    models: ['gemini-4-hydrogen'],
    sleep: async () => {},
  });
  const secondLesson = await explainLesson(lessonReq, {
    sessionId: 'sess-cache-test',
    aiClient: lessonAi,
    models: ['gemini-4-hydrogen'],
    sleep: async () => {},
  });

  assert.equal(lessonCalls, 1);
  assert.equal(firstLesson.mode, 'live');
  assert.equal(secondLesson.cached, true);
  assert.deepEqual(secondLesson.steps, firstLesson.steps);

  // Full multi-question quiz must be generated in 1 single Gemini request and cached on repeat
  let quizCalls = 0;
  const quizAi = makeFakeAiClient(async () => {
    quizCalls += 1;
    return {
      text: JSON.stringify({
        chapterTitle: 'Photosynthesis',
        ageGroup: '9-11',
        questions: [
          {
            id: 'q1',
            questionType: 'mcq',
            difficulty: 'easy',
            prompt: 'Which green pigment in leaves absorbs sunlight?',
            options: ['Chlorophyll', 'Stomata', 'Roots', 'Oxygen'],
            correctIndex: 0,
            explanation: 'Chlorophyll absorbs sunlight energy.',
            hint: 'It makes leaves green.',
            sourceExcerpt: 'Leaves contain a green pigment called chlorophyll that absorbs sunlight energy.',
            extraInfo: null,
          },
          {
            id: 'q2',
            questionType: 'mcq',
            difficulty: 'medium',
            prompt: 'Which plant part absorbs water from the soil?',
            options: ['Stomata', 'Roots', 'Flowers', 'Petals'],
            correctIndex: 1,
            explanation: 'Roots absorb water from the soil.',
            hint: 'They grow under the ground.',
            sourceExcerpt: 'Roots absorb water from the soil and carry it up to the leaves through thin tubes.',
            extraInfo: null,
          },
          {
            id: 'q3',
            questionType: 'spoken',
            difficulty: 'medium',
            prompt: 'What do stomata do in leaves?',
            expectedKeyPoints: ['carbon dioxide', 'oxygen'],
            sampleAnswer: 'Stomata take in carbon dioxide and release oxygen.',
            hint: 'Think about gases going in and out of leaves.',
            sourceExcerpt: 'Tiny pores on leaves called stomata take in carbon dioxide from the air and release oxygen.',
            extraInfo: null,
          },
        ],
      }),
    };
  });

  const quizReq = {
    chapterId: 'ch-photo-cache',
    chapterTitle: 'Photosynthesis',
    chapterText: SAMPLE_CHAPTER_TEXT,
    ageGroup: '9-11' as const,
    language: 'en-IN' as const,
    questionCount: 3,
  };

  const firstQuiz = await generateQuiz(quizReq, {
    sessionId: 'sess-cache-test',
    aiClient: quizAi,
    models: ['gemini-4-hydrogen'],
    sleep: async () => {},
  });
  const secondQuiz = await generateQuiz(quizReq, {
    sessionId: 'sess-cache-test',
    aiClient: quizAi,
    models: ['gemini-4-hydrogen'],
    sleep: async () => {},
  });

  assert.equal(quizCalls, 1, 'Full quiz of 3 questions must take exactly 1 AI request');
  assert.equal(firstQuiz.questions.length, 3);
  assert.equal(secondQuiz.cached, true);
  assert.equal(secondQuiz.questions.length, 3);
});

test('evaluateAnswer scores MCQs locally with ZERO AI calls and uses AI only for spoken answers', async () => {
  clearSessionQuotaState();
  let aiCalls = 0;
  const ai = makeFakeAiClient(async () => {
    aiCalls += 1;
    return {
      text: JSON.stringify({
        status: 'correct',
        confidence: 0.92,
        feedback: 'Shabash! You explained stomata really well.',
        matchedConcepts: ['carbon dioxide', 'oxygen'],
        explanation: 'Stomata take in carbon dioxide and release oxygen.',
        needsClarification: false,
        extraInfo: null,
      }),
    };
  });

  const mcqResult = await evaluateAnswer(
    {
      questionType: 'mcq',
      questionPrompt: 'Which pigment absorbs sunlight?',
      options: ['Chlorophyll', 'Stomata', 'Roots'],
      selectedIndex: 0,
      correctIndex: 0,
      sourceExcerpt: 'Leaves contain a green pigment called chlorophyll that absorbs sunlight energy.',
    },
    { sessionId: 'sess-mcq-zero-ai', aiClient: ai, models: ['gemini-4-hydrogen'] },
  );

  assert.equal(aiCalls, 0, 'MCQ scoring must never call Gemini');
  assert.equal(mcqResult.isCorrect, true);
  assert.equal(mcqResult.scoredBy, 'local');

  const spokenResult = await evaluateAnswer(
    {
      questionType: 'spoken',
      questionPrompt: 'What do stomata do?',
      spokenAnswer: 'Stomata take in carbon dioxide from the air and release oxygen.',
      expectedKeyPoints: ['carbon dioxide', 'oxygen'],
      sourceExcerpt: 'Tiny pores on leaves called stomata take in carbon dioxide from the air and release oxygen.',
      chapterText: SAMPLE_CHAPTER_TEXT,
      ageGroup: '9-11',
      language: 'en-IN',
    },
    { sessionId: 'sess-mcq-zero-ai', aiClient: ai, models: ['gemini-4-hydrogen'] },
  );

  assert.equal(aiCalls, 1, 'Spoken answer should call Gemini once');
  assert.equal(spokenResult.scoredBy, 'gemini');
  assert.equal(spokenResult.status, 'correct');
});

test('on 429 across fallback models, engine switches session to local responder with friendly demo note and stops retrying', async () => {
  clearSessionQuotaState();
  clearServerChapterContentCache();

  let aiCalls = 0;
  const always429Ai = makeFakeAiClient(async () => {
    aiCalls += 1;
    throw make429Error();
  });

  const sessionId = 'sess-429-fallback';
  const opts = {
    sessionId,
    aiClient: always429Ai,
    models: ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'],
    sleep: async () => {},
  };

  // First call tries both fallback models (2 attempts), hits 429 on both, and gracefully returns local demo response
  const lesson = await explainLesson(
    {
      chapterId: 'ch-429-test',
      chapterTitle: 'Photosynthesis',
      chapterText: SAMPLE_CHAPTER_TEXT,
      ageGroup: '9-11',
      language: 'en-IN',
    },
    opts,
  );

  assert.equal(aiCalls, 2);
  assert.equal(lesson.mode, 'demo');
  assert.equal(lesson.quotaFallback, true);
  assert.equal(lesson.demoNotice, DEMO_MODE_FRIENDLY_NOTE);
  assert.ok(lesson.steps.length >= 1);

  // Subsequent calls in the SAME session must NOT call Gemini again (0 additional AI calls)
  const quiz = await generateQuiz(
    {
      chapterId: 'ch-429-test',
      chapterTitle: 'Photosynthesis',
      chapterText: SAMPLE_CHAPTER_TEXT,
      ageGroup: '9-11',
      language: 'en-IN',
      questionCount: 4,
    },
    opts,
  );
  assert.equal(aiCalls, 2);
  assert.equal(quiz.mode, 'demo');
  assert.equal(quiz.quotaFallback, true);
  assert.equal(quiz.demoNotice, DEMO_MODE_FRIENDLY_NOTE);

  const spokenEval = await evaluateAnswer(
    {
      questionType: 'spoken',
      questionPrompt: 'What do stomata do?',
      spokenAnswer: 'They take in carbon dioxide and release oxygen.',
      expectedKeyPoints: ['carbon dioxide', 'oxygen'],
      sourceExcerpt: 'Tiny pores on leaves called stomata take in carbon dioxide from the air and release oxygen.',
      chapterText: SAMPLE_CHAPTER_TEXT,
      ageGroup: '9-11',
      language: 'en-IN',
    },
    opts,
  );
  assert.equal(aiCalls, 2);
  assert.equal(spokenEval.mode, 'demo');
  assert.equal(spokenEval.quotaFallback, true);
  assert.equal(spokenEval.demoNotice, DEMO_MODE_FRIENDLY_NOTE);

  const report = await generateSessionReport(
    {
      chapterTitle: 'Photosynthesis',
      ageGroup: '9-11',
      language: 'en-IN',
      results: [
        {
          questionId: 'q1',
          questionType: 'mcq',
          difficulty: 'easy',
          isCorrect: true,
          score: 100,
          concept: 'Chlorophyll',
        },
      ],
    },
    opts,
  );
  assert.equal(aiCalls, 2);
  assert.equal(report.mode, 'demo');
  assert.equal(report.quotaFallback, true);
  assert.equal(report.demoNotice, DEMO_MODE_FRIENDLY_NOTE);
});
