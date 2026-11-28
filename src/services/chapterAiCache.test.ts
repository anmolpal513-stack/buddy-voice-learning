import assert from 'node:assert/strict';
import test from 'node:test';
import type { LessonExplainResponse, QuizGenerateResponse } from '../../server/learningSchemas.ts';
import {
  activateSessionDemoMode,
  DEMO_MODE_FRIENDLY_NOTE,
  getClientSessionId,
  isSessionDemoModeActive,
  resetSessionDemoModeForTest,
  subscribeSessionDemoMode,
  type SessionStorageLike,
} from './aiSessionState.ts';
import {
  clearClientChapterAiCache,
  getCachedClientLesson,
  getCachedClientQuiz,
  setCachedClientLesson,
  setCachedClientQuiz,
  type StorageLike,
} from './chapterAiCache.ts';
import { scoreMcqLocallyClient } from './api.ts';

function createMemoryStorage(): StorageLike & SessionStorageLike {
  const store = new Map<string, string>();
  return {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, value);
    },
    removeItem: (key) => {
      store.delete(key);
    },
  };
}

const SAMPLE_LESSON_REQ = {
  chapterId: 'ch-water-cycle',
  chapterTitle: 'The Water Cycle',
  chapterText:
    'The sun heats water in rivers and oceans causing evaporation. Water vapour cools to form clouds in condensation.',
  ageGroup: '9-11' as const,
  language: 'en-IN' as const,
};

const SAMPLE_LESSON_RES: LessonExplainResponse = {
  chapterTitle: 'The Water Cycle',
  ageGroup: '9-11',
  summary: 'Water moves in a continuous cycle through evaporation and condensation.',
  steps: [
    {
      stepNumber: 1,
      title: 'Evaporation',
      explanation: 'Heat from the sun turns water into water vapour.',
      sourceExcerpt: 'The sun heats water in rivers and oceans causing evaporation.',
      takeaway: 'Sun heats water into vapour.',
      extraInfo: null,
    },
  ],
  keyVocabulary: [],
  extraInfoNotes: [],
  mode: 'live',
  model: 'gemini-4-hydrogen',
};

const SAMPLE_QUIZ_REQ = {
  chapterId: 'ch-water-cycle',
  chapterTitle: 'The Water Cycle',
  chapterText: SAMPLE_LESSON_REQ.chapterText,
  ageGroup: '9-11' as const,
  language: 'en-IN' as const,
  questionCount: 4,
};

const SAMPLE_QUIZ_RES: QuizGenerateResponse = {
  chapterTitle: 'The Water Cycle',
  ageGroup: '9-11',
  questions: [
    {
      id: 'wc-1',
      questionType: 'mcq',
      difficulty: 'easy',
      prompt: 'What causes water in rivers and oceans to evaporate?',
      options: ['Heat from the sun', 'Moonlight', 'Snowfall', 'Wind only'],
      correctIndex: 0,
      explanation: 'The sun heats water causing evaporation.',
      hint: 'Think of what warms water up during the day.',
      sourceExcerpt: 'The sun heats water in rivers and oceans causing evaporation.',
      extraInfo: null,
    },
  ],
  discardedUnverifiedCount: 0,
  mode: 'live',
  model: 'gemini-4-hydrogen',
};

test('chapterAiCache stores lessons and quizzes in both memory and localStorage and survives memory clear', () => {
  const storage = createMemoryStorage();
  clearClientChapterAiCache(storage);

  assert.equal(getCachedClientLesson(SAMPLE_LESSON_REQ, storage), null);
  assert.equal(getCachedClientQuiz(SAMPLE_QUIZ_REQ, storage), null);

  setCachedClientLesson(SAMPLE_LESSON_REQ, SAMPLE_LESSON_RES, storage);
  setCachedClientQuiz(SAMPLE_QUIZ_REQ, SAMPLE_QUIZ_RES, storage);

  // Hit from in-memory cache
  const memLesson = getCachedClientLesson(SAMPLE_LESSON_REQ, storage);
  assert.ok(memLesson);
  assert.equal(memLesson.cached, true);
  assert.equal(memLesson.summary, SAMPLE_LESSON_RES.summary);

  const memQuiz = getCachedClientQuiz(SAMPLE_QUIZ_REQ, storage);
  assert.ok(memQuiz);
  assert.equal(memQuiz.cached, true);
  assert.equal(memQuiz.questions.length, 1);

  // Clear in-memory cache ONLY (simulate browser page reload) while keeping localStorage intact
  clearClientChapterAiCache(null);

  const persistedLesson = getCachedClientLesson(SAMPLE_LESSON_REQ, storage);
  assert.ok(persistedLesson, 'Lesson must be restored from localStorage after reload');
  assert.equal(persistedLesson.cached, true);
  assert.equal(persistedLesson.steps[0].title, 'Evaporation');

  const persistedQuiz = getCachedClientQuiz(SAMPLE_QUIZ_REQ, storage);
  assert.ok(persistedQuiz, 'Quiz must be restored from localStorage after reload');
  assert.equal(persistedQuiz.cached, true);
  assert.equal(persistedQuiz.questions[0].id, 'wc-1');
});

test('chapterAiCache preserves live cached chapter content over later demo fallback writes', () => {
  const storage = createMemoryStorage();
  clearClientChapterAiCache(storage);

  setCachedClientLesson(SAMPLE_LESSON_REQ, SAMPLE_LESSON_RES, storage);
  setCachedClientLesson(
    SAMPLE_LESSON_REQ,
    {
      ...SAMPLE_LESSON_RES,
      summary: 'Demo summary should not overwrite live cached lesson',
      mode: 'demo',
      model: 'local-demo-fallback',
    },
    storage,
  );

  const hit = getCachedClientLesson(SAMPLE_LESSON_REQ, storage);
  assert.ok(hit);
  assert.equal(hit.mode, 'live');
  assert.equal(hit.summary, SAMPLE_LESSON_RES.summary);
});

test('aiSessionState persists session ID and 429 demo fallback state and notifies subscribers', () => {
  const storage = createMemoryStorage();
  resetSessionDemoModeForTest(storage);

  const sessionId = getClientSessionId(storage);
  assert.ok(sessionId.length > 0);
  assert.equal(getClientSessionId(storage), sessionId);
  assert.equal(isSessionDemoModeActive(storage), false);

  const events: boolean[] = [];
  const unsubscribe = subscribeSessionDemoMode((active) => events.push(active));

  activateSessionDemoMode(storage);
  assert.equal(isSessionDemoModeActive(storage), true);
  assert.deepEqual(events, [true]);

  // Activating again does not emit duplicate notifications
  activateSessionDemoMode(storage);
  assert.deepEqual(events, [true]);

  unsubscribe();
  assert.equal(DEMO_MODE_FRIENDLY_NOTE, 'Buddy is in demo mode right now');
});

test('scoreMcqLocallyClient scores multiple-choice answers deterministically with zero network calls', () => {
  const storage = createMemoryStorage();
  resetSessionDemoModeForTest(storage);

  const correct = scoreMcqLocallyClient({
    questionType: 'mcq',
    questionPrompt: 'What causes evaporation?',
    options: ['Heat from the sun', 'Moonlight', 'Snowfall'],
    selectedIndex: 0,
    correctIndex: 0,
    explanation: 'The sun heats water causing evaporation.',
    sourceExcerpt: 'The sun heats water in rivers and oceans causing evaporation.',
  });
  assert.equal(correct.isCorrect, true);
  assert.equal(correct.score, 100);
  assert.equal(correct.scoredBy, 'local');

  const incorrect = scoreMcqLocallyClient({
    questionType: 'mcq',
    questionPrompt: 'What causes evaporation?',
    options: ['Heat from the sun', 'Moonlight', 'Snowfall'],
    selectedIndex: 2,
    correctIndex: 0,
    hint: 'Think of the bright star in our daytime sky.',
    sourceExcerpt: 'The sun heats water in rivers and oceans causing evaporation.',
  });
  assert.equal(incorrect.isCorrect, false);
  assert.equal(incorrect.score, 0);
  assert.equal(incorrect.scoredBy, 'local');
  assert.equal(incorrect.canRetry, true);
});
