import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildGameSessionReportRequest,
  calculateAnswerReward,
  calculateExplorerLevel,
  DEFAULT_SCORING_PROFILE,
  getUnlockedLevel,
  parseScoringProfile,
  recordCompletedRound,
} from './scoringService';

test('calculateAnswerReward awards stars, points, and gentle streak bonuses', () => {
  const first = calculateAnswerReward({
    isCorrect: true,
    currentStreak: 0,
    difficulty: 'easy',
  });
  assert.equal(first.starsGained, 1);
  assert.equal(first.pointsGained, 20);
  assert.equal(first.nextStreak, 1);

  const second = calculateAnswerReward({
    isCorrect: true,
    currentStreak: 1,
    difficulty: 'medium',
  });
  assert.equal(second.starsGained, 1);
  assert.equal(second.pointsGained, 30); // 20 + 5 medium + 5 streak
  assert.equal(second.nextStreak, 2);

  const partial = calculateAnswerReward({
    isCorrect: false,
    isPartial: true,
    currentStreak: 2,
    difficulty: 'easy',
  });
  assert.equal(partial.starsGained, 0);
  assert.equal(partial.pointsGained, 10);
  assert.equal(partial.nextStreak, 0);

  const wrong = calculateAnswerReward({
    isCorrect: false,
    currentStreak: 2,
    difficulty: 'challenge',
  });
  assert.equal(wrong.starsGained, 0);
  assert.equal(wrong.pointsGained, 0);
  assert.equal(wrong.nextStreak, 0);
});

test('recordCompletedRound updates stars/points, unlocks next round level, and levels up Explorer', () => {
  assert.equal(
    getUnlockedLevel(DEFAULT_SCORING_PROFILE, 'star-collector', 'photosynthesis'),
    1,
  );

  const outcomes = Array.from({ length: 5 }, (_, i) => ({
    questionId: `q-${i + 1}`,
    questionType: 'mcq' as const,
    difficulty: 'easy' as const,
    concept: 'Chlorophyll',
    isCorrect: i < 4,
    score: i < 4 ? 100 : 0,
  }));

  const round1 = recordCompletedRound(DEFAULT_SCORING_PROFILE, {
    gameId: 'star-collector',
    chapterId: 'photosynthesis',
    chapterTitle: 'Photosynthesis',
    roundLevel: 1,
    outcomes,
    pointsFromAnswers: 110,
    starsFromAnswers: 4,
    now: 1700000000000,
  });

  assert.equal(round1.unlockedNewLevel, 2);
  assert.equal(
    getUnlockedLevel(round1.updatedProfile, 'star-collector', 'photosynthesis'),
    2,
  );
  assert.equal(round1.updatedProfile.totalStars, 4);
  assert.equal(round1.updatedProfile.totalPoints, 125); // 110 + 15 completion bonus
  assert.equal(round1.leveledUpExplorer, true);
  assert.equal(round1.newExplorerLevel, 2);
  assert.equal(calculateExplorerLevel(round1.updatedProfile.totalPoints).title, 'Star Seeker');

  // Replaying Level 1 does NOT re-unlock Level 2
  const replay = recordCompletedRound(round1.updatedProfile, {
    gameId: 'star-collector',
    chapterId: 'photosynthesis',
    chapterTitle: 'Photosynthesis',
    roundLevel: 1,
    outcomes,
    pointsFromAnswers: 80,
    starsFromAnswers: 3,
    now: 1700000005000,
  });
  assert.equal(replay.unlockedNewLevel, null);
  assert.equal(
    getUnlockedLevel(replay.updatedProfile, 'star-collector', 'photosynthesis'),
    2,
  );
});

test('parseScoringProfile handles malformed storage safely and buildGameSessionReportRequest maps difficulty', () => {
  assert.deepEqual(parseScoringProfile(null), DEFAULT_SCORING_PROFILE);
  assert.deepEqual(parseScoringProfile('{bad json'), DEFAULT_SCORING_PROFILE);

  const payload = buildGameSessionReportRequest({
    chapterTitle: 'Photosynthesis',
    chapterText: 'Green plants make food using sunlight.',
    language: 'hinglish',
    outcomes: [
      {
        questionId: 'q1',
        questionType: 'spoken',
        difficulty: 'challenge',
        concept: 'Chlorophyll',
        isCorrect: true,
        score: 95,
      },
    ],
  });

  assert.equal(payload.results[0].difficulty, 'challenging');
  assert.equal(payload.language, 'hinglish');
});
