import type { SessionQuestionResultSchema, SessionReportRequest } from '../../server/learningSchemas';
import type { z } from 'zod';
import type { QuestionDifficulty } from '../types/app';

export type GameId = 'star-collector' | 'true-false-dash';

export const SCORING_STORAGE_KEY = 'learnplay_scoring_profile_v1';
export const MAX_GAME_LEVEL = 3;

export interface ExplorerLevelInfo {
  level: number;
  title: string;
  minPoints: number;
  nextLevelPoints: number | null;
  progressPercent: number;
}

export interface RoundQuestionOutcome {
  questionId: string;
  questionType: 'mcq' | 'spoken';
  difficulty: QuestionDifficulty;
  concept?: string;
  isCorrect: boolean;
  score: number;
}

export interface CompletedRoundRecord {
  id: string;
  gameId: GameId;
  chapterId: string;
  chapterTitle: string;
  roundLevel: number;
  correctCount: number;
  totalQuestions: number;
  accuracyPercent: number;
  starsEarned: number;
  pointsEarned: number;
  playedAt: number;
}

export interface ScoringProfile {
  totalStars: number;
  totalPoints: number;
  /** Keyed by `${gameId}:${chapterId}` -> highest unlocked round level (1..MAX_GAME_LEVEL) */
  unlockedLevels: Record<string, number>;
  recentRounds: CompletedRoundRecord[];
}

export const EXPLORER_LEVELS: Array<{ level: number; title: string; minPoints: number }> = [
  { level: 1, title: 'Curious Cub', minPoints: 0 },
  { level: 2, title: 'Star Seeker', minPoints: 120 },
  { level: 3, title: 'Leaf Detective', minPoints: 280 },
  { level: 4, title: 'Sky Navigator', minPoints: 480 },
  { level: 5, title: 'Wisdom Ranger', minPoints: 720 },
  { level: 6, title: 'Super Scholar', minPoints: 1000 },
];

export const DEFAULT_SCORING_PROFILE: ScoringProfile = {
  totalStars: 0,
  totalPoints: 0,
  unlockedLevels: {},
  recentRounds: [],
};

export function getLevelKey(gameId: GameId, chapterId: string): string {
  return `${gameId}:${chapterId}`;
}

export function getUnlockedLevel(
  profile: ScoringProfile,
  gameId: GameId,
  chapterId: string,
): number {
  const saved = profile.unlockedLevels[getLevelKey(gameId, chapterId)];
  if (typeof saved !== 'number' || !Number.isFinite(saved)) {
    return 1;
  }
  return Math.max(1, Math.min(MAX_GAME_LEVEL, Math.floor(saved)));
}

export function calculateExplorerLevel(totalPoints: number): ExplorerLevelInfo {
  const safePoints = Math.max(0, Math.floor(totalPoints));
  let current = EXPLORER_LEVELS[0];
  let next: (typeof EXPLORER_LEVELS)[number] | null = EXPLORER_LEVELS[1] ?? null;

  for (let i = 0; i < EXPLORER_LEVELS.length; i += 1) {
    if (safePoints >= EXPLORER_LEVELS[i].minPoints) {
      current = EXPLORER_LEVELS[i];
      next = EXPLORER_LEVELS[i + 1] ?? null;
    }
  }

  if (!next) {
    return {
      level: current.level,
      title: current.title,
      minPoints: current.minPoints,
      nextLevelPoints: null,
      progressPercent: 100,
    };
  }

  const span = Math.max(1, next.minPoints - current.minPoints);
  const progressPercent = Math.min(
    100,
    Math.max(0, Math.round(((safePoints - current.minPoints) / span) * 100)),
  );

  return {
    level: current.level,
    title: current.title,
    minPoints: current.minPoints,
    nextLevelPoints: next.minPoints,
    progressPercent,
  };
}

/**
 * Calculates points and star award for a single question answer.
 * Gentle, encouraging math: correct answers always earn 1 star + base points + streak bonus.
 */
export function calculateAnswerReward(params: {
  isCorrect: boolean;
  isPartial?: boolean;
  currentStreak: number;
  difficulty: QuestionDifficulty;
}): {
  starsGained: number;
  pointsGained: number;
  nextStreak: number;
} {
  if (params.isCorrect) {
    const nextStreak = params.currentStreak + 1;
    const difficultyBonus =
      params.difficulty === 'challenge' ? 10 : params.difficulty === 'medium' ? 5 : 0;
    const streakBonus = nextStreak >= 2 ? Math.min(20, (nextStreak - 1) * 5) : 0;
    return {
      starsGained: 1,
      pointsGained: 20 + difficultyBonus + streakBonus,
      nextStreak,
    };
  }

  if (params.isPartial) {
    return {
      starsGained: 0,
      pointsGained: 10,
      nextStreak: 0,
    };
  }

  return {
    starsGained: 0,
    pointsGained: 0,
    nextStreak: 0,
  };
}

/**
 * Applies a completed round to the shared scoring profile, unlocking the next level
 * once the child completes a round!
 */
export function recordCompletedRound(
  profile: ScoringProfile,
  params: {
    gameId: GameId;
    chapterId: string;
    chapterTitle: string;
    roundLevel: number;
    outcomes: RoundQuestionOutcome[];
    pointsFromAnswers: number;
    starsFromAnswers: number;
    now?: number;
  },
): {
  updatedProfile: ScoringProfile;
  roundRecord: CompletedRoundRecord;
  unlockedNewLevel: number | null;
  leveledUpExplorer: boolean;
  previousExplorerLevel: number;
  newExplorerLevel: number;
} {
  const totalQuestions = Math.max(1, params.outcomes.length);
  const correctCount = params.outcomes.filter((o) => o.isCorrect).length;
  const accuracyPercent = Math.round((correctCount / totalQuestions) * 100);

  // Round completion bonus points so every finished round feels rewarding
  const completionBonusPoints = 15;
  const pointsEarned = Math.max(0, params.pointsFromAnswers + completionBonusPoints);
  const starsEarned = Math.max(0, params.starsFromAnswers);

  const prevExplorer = calculateExplorerLevel(profile.totalPoints);
  const nextTotalPoints = profile.totalPoints + pointsEarned;
  const nextExplorer = calculateExplorerLevel(nextTotalPoints);

  const key = getLevelKey(params.gameId, params.chapterId);
  const currentUnlocked = getUnlockedLevel(profile, params.gameId, params.chapterId);
  const candidateUnlock = Math.min(MAX_GAME_LEVEL, params.roundLevel + 1);
  const unlockedNewLevel =
    candidateUnlock > currentUnlocked ? candidateUnlock : null;
  const nextUnlockedValue = unlockedNewLevel ?? currentUnlocked;

  const roundRecord: CompletedRoundRecord = {
    id: `${params.gameId}-${params.chapterId}-${params.now ?? Date.now()}`,
    gameId: params.gameId,
    chapterId: params.chapterId,
    chapterTitle: params.chapterTitle,
    roundLevel: params.roundLevel,
    correctCount,
    totalQuestions,
    accuracyPercent,
    starsEarned,
    pointsEarned,
    playedAt: params.now ?? Date.now(),
  };

  const updatedProfile: ScoringProfile = {
    totalStars: profile.totalStars + starsEarned,
    totalPoints: nextTotalPoints,
    unlockedLevels: {
      ...profile.unlockedLevels,
      [key]: nextUnlockedValue,
    },
    recentRounds: [roundRecord, ...profile.recentRounds].slice(0, 20),
  };

  return {
    updatedProfile,
    roundRecord,
    unlockedNewLevel,
    leveledUpExplorer: nextExplorer.level > prevExplorer.level,
    previousExplorerLevel: prevExplorer.level,
    newExplorerLevel: nextExplorer.level,
  };
}

function mapDifficultyForReport(
  difficulty: QuestionDifficulty,
): z.infer<typeof SessionQuestionResultSchema>['difficulty'] {
  if (difficulty === 'challenge') return 'challenging';
  return difficulty;
}

/**
 * Converts a completed game round's outcomes directly into a SessionReportRequest
 * for POST /api/session/report.
 */
export function buildGameSessionReportRequest(params: {
  chapterTitle: string;
  chapterText?: string;
  language: 'en-IN' | 'hi-IN' | 'hinglish';
  outcomes: RoundQuestionOutcome[];
}): SessionReportRequest {
  return {
    chapterTitle: params.chapterTitle,
    chapterText: params.chapterText?.slice(0, 12_000),
    ageGroup: '9-11',
    language: params.language,
    results: params.outcomes.map((o) => ({
      questionId: o.questionId,
      questionType: o.questionType,
      difficulty: mapDifficultyForReport(o.difficulty),
      concept: o.concept,
      isCorrect: o.isCorrect,
      score: o.score,
    })),
  };
}

export function parseScoringProfile(raw: string | null): ScoringProfile {
  if (!raw) return DEFAULT_SCORING_PROFILE;
  try {
    const parsed = JSON.parse(raw) as Partial<ScoringProfile>;
    if (!parsed || typeof parsed !== 'object') return DEFAULT_SCORING_PROFILE;

    const totalStars =
      typeof parsed.totalStars === 'number' && Number.isFinite(parsed.totalStars)
        ? Math.max(0, Math.floor(parsed.totalStars))
        : 0;
    const totalPoints =
      typeof parsed.totalPoints === 'number' && Number.isFinite(parsed.totalPoints)
        ? Math.max(0, Math.floor(parsed.totalPoints))
        : 0;

    const unlockedLevels: Record<string, number> = {};
    if (parsed.unlockedLevels && typeof parsed.unlockedLevels === 'object') {
      for (const [k, v] of Object.entries(parsed.unlockedLevels)) {
        if (typeof v === 'number' && Number.isFinite(v)) {
          unlockedLevels[k] = Math.max(1, Math.min(MAX_GAME_LEVEL, Math.floor(v)));
        }
      }
    }

    const recentRounds = Array.isArray(parsed.recentRounds)
      ? parsed.recentRounds
          .filter(
            (r): r is CompletedRoundRecord =>
              Boolean(r) &&
              typeof r === 'object' &&
              typeof r.id === 'string' &&
              typeof r.chapterId === 'string' &&
              typeof r.correctCount === 'number' &&
              typeof r.totalQuestions === 'number',
          )
          .slice(0, 20)
      : [];

    return {
      totalStars,
      totalPoints,
      unlockedLevels,
      recentRounds,
    };
  } catch {
    return DEFAULT_SCORING_PROFILE;
  }
}

export function loadScoringProfile(): ScoringProfile {
  if (typeof window === 'undefined') return DEFAULT_SCORING_PROFILE;
  try {
    return parseScoringProfile(window.localStorage.getItem(SCORING_STORAGE_KEY));
  } catch {
    return DEFAULT_SCORING_PROFILE;
  }
}

export function saveScoringProfile(profile: ScoringProfile): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SCORING_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota / privacy mode errors gracefully
  }
}
