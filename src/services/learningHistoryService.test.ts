import test from 'node:test';
import assert from 'node:assert/strict';
import { CHAPTER_LIST, PHOTOSYNTHESIS_CHAPTER } from '../data/chapters';
import { DEFAULT_SCORING_PROFILE, type RoundQuestionOutcome } from './scoringService';
import {
  appendLearningSession,
  buildLearningRecommendations,
  buildParentSummary,
  computeTopicMastery,
  filterQuestionsForWeakTopics,
  generateAdultGateQuestion,
  parseAccessibilityPrefs,
  parseLearningHistory,
  summarizeSessionOutcomes,
  verifyAdultGateAnswer,
  type SavedLearningSession,
} from './learningHistoryService';

test('summarizeSessionOutcomes separates correct, partially correct, incorrect, understood and revise concepts cleanly', () => {
  const outcomes: RoundQuestionOutcome[] = [
    {
      questionId: 'q1',
      questionType: 'mcq',
      difficulty: 'easy',
      concept: 'Sunlight energy',
      isCorrect: true,
      score: 100,
    },
    {
      questionId: 'q2',
      questionType: 'spoken',
      difficulty: 'medium',
      concept: 'Chlorophyll',
      isCorrect: false,
      score: 60,
    },
    {
      questionId: 'q3',
      questionType: 'mcq',
      difficulty: 'medium',
      concept: 'Stomata',
      isCorrect: false,
      score: 0,
    },
    {
      questionId: 'q4',
      questionType: 'mcq',
      difficulty: 'easy',
      concept: 'Sunlight energy',
      isCorrect: true,
      score: 100,
    },
  ];

  const summary = summarizeSessionOutcomes(outcomes, 2, 75);
  assert.equal(summary.attempted, 4);
  assert.equal(summary.correct, 2);
  assert.equal(summary.partiallyCorrect, 1);
  assert.equal(summary.incorrect, 1);
  assert.equal(summary.starsEarned, 2);
  assert.equal(summary.accuracyPercent, 63);
  assert.deepEqual(summary.conceptsUnderstood, ['Sunlight energy']);
  assert.deepEqual(summary.conceptsToRevise, ['Chlorophyll', 'Stomata']);
});

test('filterQuestionsForWeakTopics returns only chapter questions matching weak concepts', () => {
  const stomataConcept =
    PHOTOSYNTHESIS_CHAPTER.concepts.find((c) => c.toLowerCase().includes('stomata')) ??
    PHOTOSYNTHESIS_CHAPTER.concepts[0];
  const filtered = filterQuestionsForWeakTopics(PHOTOSYNTHESIS_CHAPTER, [stomataConcept]);

  assert.ok(filtered.length >= 1 && filtered.length <= 3, `Expected 1-3 focused questions, got ${filtered.length}`);
  assert.ok(
    filtered.every((q) =>
      `${q.prompt} ${q.sourceExcerpt} ${q.options.join(' ')}`.toLowerCase().includes('stomata') ||
      `${q.prompt} ${q.sourceExcerpt}`.toLowerCase().includes('pore'),
    ),
    'Every filtered question should genuinely relate to stomata/pores',
  );
});

test('computeTopicMastery and buildLearningRecommendations prioritize weak concepts and uncompleted lessons', () => {
  const session: SavedLearningSession = {
    id: 'sess-1',
    source: 'star-collector',
    activityLabel: 'Star Collector • Level 1',
    chapterId: PHOTOSYNTHESIS_CHAPTER.id,
    chapterTitle: PHOTOSYNTHESIS_CHAPTER.title,
    attempted: 5,
    correct: 3,
    partiallyCorrect: 1,
    incorrect: 1,
    starsEarned: 3,
    pointsEarned: 95,
    accuracyPercent: 70,
    conceptsUnderstood: ['Sunlight'],
    conceptsToRevise: ['Chlorophyll'],
    completedAt: 1_700_000_000_000,
  };

  const history = appendLearningSession(
    { sessions: [], completedLessons: [] },
    session,
    PHOTOSYNTHESIS_CHAPTER.subject,
  );
  assert.equal(history.completedLessons.length, 1);

  const mastery = computeTopicMastery(history.sessions, CHAPTER_LIST);
  const photoMastery = mastery.find((m) => m.chapterId === PHOTOSYNTHESIS_CHAPTER.id)!;
  assert.equal(photoMastery.status, 'growing');
  assert.deepEqual(photoMastery.weakConcepts, ['Chlorophyll']);
  assert.deepEqual(photoMastery.understoodConcepts, ['Sunlight']);

  const recs = buildLearningRecommendations({
    sessions: history.sessions,
    completedLessons: history.completedLessons,
    chapters: CHAPTER_LIST,
    scoringProfile: DEFAULT_SCORING_PROFILE,
  });
  assert.equal(recs[0].kind, 'weak-topic-practice');
  assert.equal(recs[0].chapterId, PHOTOSYNTHESIS_CHAPTER.id);
  assert.deepEqual(recs[0].weakConcepts, ['Chlorophyll']);

  const parentSummary = buildParentSummary(
    history,
    { ...DEFAULT_SCORING_PROFILE, totalStars: 3, totalPoints: 95 },
    CHAPTER_LIST,
  );
  assert.equal(parentSummary.totalSessions, 1);
  assert.equal(parentSummary.revisionSuggestions.length, 1);
  assert.deepEqual(parentSummary.revisionSuggestions[0].concepts, ['Chlorophyll']);
});

test('adult gate generates deterministic math questions and validates answers strictly', () => {
  const q = generateAdultGateQuestion(0);
  assert.equal(q.prompt, 'What is 14 × 3 + 7?');
  assert.equal(verifyAdultGateAnswer(q, '49'), true);
  assert.equal(verifyAdultGateAnswer(q, ' 49 '), true);
  assert.equal(verifyAdultGateAnswer(q, '48'), false);
  assert.equal(verifyAdultGateAnswer(q, '49abc'), false);
  assert.equal(verifyAdultGateAnswer(q, ''), false);
});

test('parseLearningHistory and parseAccessibilityPrefs safely handle malformed local storage', () => {
  const badHistory = parseLearningHistory('{broken json');
  assert.equal(badHistory.sessions.length, 0);
  assert.equal(badHistory.completedLessons.length, 0);

  const badPrefs = parseAccessibilityPrefs('not-json');
  assert.equal(badPrefs.largeText, false);
  assert.equal(badPrefs.reducedMotion, false);
  assert.equal(badPrefs.highContrast, false);
  assert.equal(badPrefs.slowSpeech, false);
});
