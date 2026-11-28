import type { Chapter, ChapterQuizQuestion } from '../types/app';
import { RECENT_CHAPTERS_STORAGE_KEY } from './recentChapters';
import {
  DEFAULT_SCORING_PROFILE,
  SCORING_STORAGE_KEY,
  type RoundQuestionOutcome,
  type ScoringProfile,
} from './scoringService';

export const LEARNING_HISTORY_STORAGE_KEY = 'learnplay_learning_history_v1';
export const ACCESSIBILITY_STORAGE_KEY = 'learnplay_accessibility_v1';

export type SessionSource =
  | 'star-collector'
  | 'true-false-dash'
  | 'chapter-quiz'
  | 'weak-topic-practice';

export interface SessionResultSummary {
  attempted: number;
  correct: number;
  partiallyCorrect: number;
  incorrect: number;
  starsEarned: number;
  pointsEarned: number;
  accuracyPercent: number;
  conceptsUnderstood: string[];
  conceptsToRevise: string[];
}

export interface SavedLearningSession {
  id: string;
  source: SessionSource;
  activityLabel: string;
  chapterId: string;
  chapterTitle: string;
  attempted: number;
  correct: number;
  partiallyCorrect: number;
  incorrect: number;
  starsEarned: number;
  pointsEarned: number;
  accuracyPercent: number;
  conceptsUnderstood: string[];
  conceptsToRevise: string[];
  buddyHeadline?: string;
  buddySummary?: string;
  nextStepSuggestion?: string;
  completedAt: number;
}

export interface CompletedLessonRecord {
  chapterId: string;
  chapterTitle: string;
  subject: string;
  completedAt: number;
  bestAccuracyPercent: number | null;
}

export interface LearningHistoryData {
  sessions: SavedLearningSession[];
  completedLessons: CompletedLessonRecord[];
}

export interface AccessibilityPreferences {
  largeText: boolean;
  reducedMotion: boolean;
  highContrast: boolean;
  slowSpeech: boolean;
}

export type MasteryStatus = 'mastered' | 'growing' | 'needs_practice' | 'not_started';

export interface ConceptMasteryItem {
  concept: string;
  understoodCount: number;
  reviseCount: number;
  masteryPercent: number;
  status: Exclude<MasteryStatus, 'not_started'>;
}

export interface ChapterMasteryItem {
  chapterId: string;
  chapterTitle: string;
  subject: string;
  sessionsCount: number;
  attempted: number;
  correct: number;
  partiallyCorrect: number;
  masteryPercent: number;
  status: MasteryStatus;
  understoodConcepts: string[];
  weakConcepts: string[];
  conceptBreakdown: ConceptMasteryItem[];
}

export interface LearningRecommendation {
  id: string;
  priority: 'high' | 'medium' | 'normal';
  kind: 'weak-topic-practice' | 'complete-lesson' | 'play-game';
  title: string;
  description: string;
  actionLabel: string;
  chapterId: string;
  weakConcepts?: string[];
}

export interface ParentRevisionSuggestion {
  id: string;
  chapterId: string;
  chapterTitle: string;
  concepts: string[];
  parentTip: string;
}

export interface ParentSummaryData {
  totalSessions: number;
  totalQuestionsAttempted: number;
  totalCorrect: number;
  totalPartiallyCorrect: number;
  overallAccuracyPercent: number;
  completedLessonsCount: number;
  totalChaptersCount: number;
  totalStars: number;
  totalPoints: number;
  strongConcepts: string[];
  conceptsNeedingRevision: string[];
  revisionSuggestions: ParentRevisionSuggestion[];
}

export interface AdultGateQuestion {
  id: string;
  prompt: string;
  expectedAnswer: number;
}

export const DEFAULT_LEARNING_HISTORY: LearningHistoryData = {
  sessions: [],
  completedLessons: [],
};

export const DEFAULT_ACCESSIBILITY_PREFS: AccessibilityPreferences = {
  largeText: false,
  reducedMotion: false,
  highContrast: false,
  slowSpeech: false,
};

const ADULT_GATE_POOL: AdultGateQuestion[] = [
  { id: 'gate-1', prompt: 'What is 14 × 3 + 7?', expectedAnswer: 49 },
  { id: 'gate-2', prompt: 'What is 16 × 4 − 9?', expectedAnswer: 55 },
  { id: 'gate-3', prompt: 'What is 18 × 3 + 8?', expectedAnswer: 62 },
  { id: 'gate-4', prompt: 'What is 15 × 5 − 12?', expectedAnswer: 63 },
  { id: 'gate-5', prompt: 'What is 12 × 6 + 9?', expectedAnswer: 81 },
  { id: 'gate-6', prompt: 'What is 17 × 4 − 11?', expectedAnswer: 57 },
  { id: 'gate-7', prompt: 'What is 19 × 3 + 6?', expectedAnswer: 63 },
  { id: 'gate-8', prompt: 'What is 23 × 3 − 8?', expectedAnswer: 61 },
];

export function generateAdultGateQuestion(seed?: number): AdultGateQuestion {
  const index =
    typeof seed === 'number' && Number.isFinite(seed)
      ? Math.abs(Math.floor(seed)) % ADULT_GATE_POOL.length
      : Math.floor(Math.random() * ADULT_GATE_POOL.length);
  return ADULT_GATE_POOL[index];
}

export function verifyAdultGateAnswer(
  question: AdultGateQuestion,
  rawInput: string,
): boolean {
  const trimmed = rawInput.trim();
  if (!/^-?\d+$/.test(trimmed)) return false;
  return Number.parseInt(trimmed, 10) === question.expectedAnswer;
}

function normalizeConcept(raw: string): string {
  return raw.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

const GENERIC_CONCEPT_WORDS = new Set([
  'leaf',
  'leaves',
  'plant',
  'plants',
  'energy',
  'water',
  'earth',
  'space',
  'cycle',
  'system',
  'from',
  'with',
  'that',
  'this',
  'into',
]);

export function resolveQuestionConcept(
  chapter: Chapter,
  question: ChapterQuizQuestion,
  index: number,
): string {
  const concepts =
    chapter.concepts && chapter.concepts.length > 0
      ? chapter.concepts
      : chapter.steps.map((s) => s.shortLabel);

  const promptNorm = normalizeConcept(question.prompt);
  const excerptNorm = normalizeConcept(question.sourceExcerpt ?? '');
  const optionsNorm = normalizeConcept(question.options[question.correctIndex] ?? '');
  const haystack = `${promptNorm} ${excerptNorm} ${optionsNorm}`;

  let bestConcept: string | null = null;
  let bestScore = 0;

  for (const concept of concepts) {
    const normConcept = normalizeConcept(concept);
    if (!normConcept) continue;

    let score = 0;
    if (haystack.includes(normConcept)) {
      score += 12;
    }

    const words = normConcept.split(' ').filter((w) => w.length >= 4);
    for (const w of words) {
      if (haystack.includes(w)) {
        score += GENERIC_CONCEPT_WORDS.has(w) ? 1 : 5;
      }
    }

    if (score > bestScore) {
      bestScore = score;
      bestConcept = concept;
    }
  }

  return bestConcept ?? concepts[index % Math.max(1, concepts.length)] ?? chapter.title;
}

/**
 * Computes structured session results: attempted, correct, partially correct,
 * stars, concepts understood, and concepts to revise (never placing the same concept in both).
 */
export function summarizeSessionOutcomes(
  outcomes: RoundQuestionOutcome[],
  starsEarned: number,
  pointsEarned: number,
): SessionResultSummary {
  const attempted = outcomes.length;
  let correct = 0;
  let partiallyCorrect = 0;
  let incorrect = 0;

  const conceptStats = new Map<
    string,
    { label: string; correct: number; partialOrWrong: number }
  >();

  for (const outcome of outcomes) {
    const isCorrect = outcome.isCorrect;
    const isPartial = !isCorrect && outcome.score >= 40;

    if (isCorrect) {
      correct += 1;
    } else if (isPartial) {
      partiallyCorrect += 1;
    } else {
      incorrect += 1;
    }

    const label = (outcome.concept ?? '').trim() || 'Key chapter idea';
    const key = normalizeConcept(label) || 'key chapter idea';
    const entry = conceptStats.get(key) ?? { label, correct: 0, partialOrWrong: 0 };
    if (isCorrect) {
      entry.correct += 1;
    } else {
      entry.partialOrWrong += 1;
    }
    conceptStats.set(key, entry);
  }

  const conceptsUnderstood: string[] = [];
  const conceptsToRevise: string[] = [];

  for (const entry of conceptStats.values()) {
    if (entry.partialOrWrong > 0) {
      conceptsToRevise.push(entry.label);
    } else if (entry.correct > 0) {
      conceptsUnderstood.push(entry.label);
    }
  }

  const weightedScore = correct + partiallyCorrect * 0.5;
  const accuracyPercent =
    attempted > 0 ? Math.round((weightedScore / attempted) * 100) : 0;

  return {
    attempted,
    correct,
    partiallyCorrect,
    incorrect,
    starsEarned: Math.max(0, starsEarned),
    pointsEarned: Math.max(0, pointsEarned),
    accuracyPercent,
    conceptsUnderstood,
    conceptsToRevise,
  };
}

/**
 * Filters a chapter's quiz to ONLY questions covering the requested weak concepts.
 * Used by the Session Results "Practice again" button.
 */
export function filterQuestionsForWeakTopics(
  chapter: Chapter,
  weakConcepts: string[],
): ChapterQuizQuestion[] {
  const normalizedTargets = weakConcepts
    .map((c) => normalizeConcept(c))
    .filter((c) => c.length > 0);

  if (normalizedTargets.length === 0) {
    return chapter.quiz;
  }

  // Pass 1: canonical concept match via resolveQuestionConcept (identical across games & quizzes)
  const canonicalMatches = chapter.quiz.filter((q, idx) => {
    const resolved = normalizeConcept(resolveQuestionConcept(chapter, q, idx));
    return normalizedTargets.some(
      (target) =>
        resolved === target ||
        resolved.includes(target) ||
        target.includes(resolved),
    );
  });

  if (canonicalMatches.length > 0) {
    return canonicalMatches;
  }

  // Pass 2: specific non-generic token match against prompt + sourceExcerpt + answer
  const specificTokens = Array.from(
    new Set(
      normalizedTargets
        .flatMap((c) => c.split(' '))
        .filter((tok) => tok.length >= 4 && !GENERIC_CONCEPT_WORDS.has(tok)),
    ),
  );

  if (specificTokens.length > 0) {
    const tokenMatches = chapter.quiz.filter((q) => {
      const text = normalizeConcept(
        `${q.prompt} ${q.sourceExcerpt ?? ''} ${q.options[q.correctIndex] ?? ''}`,
      );
      return specificTokens.some((tok) => text.includes(tok));
    });
    if (tokenMatches.length > 0) {
      return tokenMatches;
    }
  }

  return [];
}

export function computeTopicMastery(
  sessions: SavedLearningSession[],
  chapters: Chapter[],
): ChapterMasteryItem[] {
  return chapters.map((chapter) => {
    const chapterSessions = sessions.filter((s) => s.chapterId === chapter.id);

    if (chapterSessions.length === 0) {
      return {
        chapterId: chapter.id,
        chapterTitle: chapter.title,
        subject: chapter.subject,
        sessionsCount: 0,
        attempted: 0,
        correct: 0,
        partiallyCorrect: 0,
        masteryPercent: 0,
        status: 'not_started',
        understoodConcepts: [],
        weakConcepts: [],
        conceptBreakdown: [],
      };
    }

    let attempted = 0;
    let correct = 0;
    let partiallyCorrect = 0;

    // Track chronological mastery per concept (sessions are newest-first, so inspect oldest -> newest)
    const conceptMap = new Map<
      string,
      { label: string; understood: number; revise: number; latestWasUnderstood: boolean }
    >();

    const chronological = [...chapterSessions].sort(
      (a, b) => a.completedAt - b.completedAt,
    );

    for (const s of chronological) {
      attempted += s.attempted;
      correct += s.correct;
      partiallyCorrect += s.partiallyCorrect;

      for (const c of s.conceptsUnderstood) {
        const key = normalizeConcept(c) || c.toLowerCase();
        const curr = conceptMap.get(key) ?? {
          label: c,
          understood: 0,
          revise: 0,
          latestWasUnderstood: true,
        };
        curr.understood += 1;
        curr.latestWasUnderstood = true;
        conceptMap.set(key, curr);
      }

      for (const c of s.conceptsToRevise) {
        const key = normalizeConcept(c) || c.toLowerCase();
        const curr = conceptMap.get(key) ?? {
          label: c,
          understood: 0,
          revise: 0,
          latestWasUnderstood: false,
        };
        curr.revise += 1;
        curr.latestWasUnderstood = false;
        conceptMap.set(key, curr);
      }
    }

    const masteryPercent =
      attempted > 0
        ? Math.min(100, Math.round(((correct + partiallyCorrect * 0.5) / attempted) * 100))
        : 0;

    const status: MasteryStatus =
      masteryPercent >= 80
        ? 'mastered'
        : masteryPercent >= 50
          ? 'growing'
          : 'needs_practice';

    const conceptBreakdown: ConceptMasteryItem[] = [];
    const understoodConcepts: string[] = [];
    const weakConcepts: string[] = [];

    for (const entry of conceptMap.values()) {
      const total = entry.understood + entry.revise;
      const pct = total > 0 ? Math.round((entry.understood / total) * 100) : 0;
      const conceptStatus: Exclude<MasteryStatus, 'not_started'> =
        entry.latestWasUnderstood && pct >= 60
          ? 'mastered'
          : pct >= 50
            ? 'growing'
            : 'needs_practice';

      conceptBreakdown.push({
        concept: entry.label,
        understoodCount: entry.understood,
        reviseCount: entry.revise,
        masteryPercent: pct,
        status: conceptStatus,
      });

      if (conceptStatus === 'needs_practice' || !entry.latestWasUnderstood) {
        weakConcepts.push(entry.label);
      } else {
        understoodConcepts.push(entry.label);
      }
    }

    return {
      chapterId: chapter.id,
      chapterTitle: chapter.title,
      subject: chapter.subject,
      sessionsCount: chapterSessions.length,
      attempted,
      correct,
      partiallyCorrect,
      masteryPercent,
      status,
      understoodConcepts,
      weakConcepts,
      conceptBreakdown,
    };
  });
}

export function buildLearningRecommendations(params: {
  sessions: SavedLearningSession[];
  completedLessons: CompletedLessonRecord[];
  chapters: Chapter[];
  scoringProfile: ScoringProfile;
}): LearningRecommendation[] {
  const recommendations: LearningRecommendation[] = [];
  const mastery = computeTopicMastery(params.sessions, params.chapters);
  const completedIds = new Set(params.completedLessons.map((l) => l.chapterId));

  // 1. Weak-topic focused revision recommendations first
  for (const ch of mastery) {
    if (ch.weakConcepts.length > 0) {
      const focusList = ch.weakConcepts.slice(0, 3);
      recommendations.push({
        id: `revise-${ch.chapterId}`,
        priority: 'high',
        kind: 'weak-topic-practice',
        title: `Practice weak topics in ${ch.chapterTitle}`,
        description: `Focus on: ${focusList.join(', ')}. A short targeted quiz helps lock these ideas in.`,
        actionLabel: 'Practice again',
        chapterId: ch.chapterId,
        weakConcepts: focusList,
      });
    }
  }

  // 2. Next uncompleted lesson
  for (const ch of params.chapters) {
    if (!completedIds.has(ch.id)) {
      recommendations.push({
        id: `lesson-${ch.id}`,
        priority: 'medium',
        kind: 'complete-lesson',
        title: `Explore the ${ch.title} lesson`,
        description: `Read ${ch.steps.length} short story steps with Buddy and finish the Quick Check.`,
        actionLabel: 'Open Lesson',
        chapterId: ch.id,
      });
      if (recommendations.length >= 4) break;
    }
  }

  // 3. Game practice suggestion
  if (recommendations.length < 4 && params.chapters.length > 0) {
    const targetChapter = params.chapters[0];
    const hasPlayed = params.scoringProfile.recentRounds.length > 0;
    recommendations.push({
      id: `game-${targetChapter.id}`,
      priority: 'normal',
      kind: 'play-game',
      title: hasPlayed
        ? `Unlock the next level in ${targetChapter.title}`
        : `Play Star Collector on ${targetChapter.title}`,
      description:
        'Collect 5 golden stars by answering by voice, typing, or tapping choices.',
      actionLabel: 'Go to Play',
      chapterId: targetChapter.id,
    });
  }

  return recommendations.slice(0, 4);
}

export function buildParentSummary(
  history: LearningHistoryData,
  scoringProfile: ScoringProfile,
  chapters: Chapter[],
): ParentSummaryData {
  const totalSessions = history.sessions.length;
  let totalQuestionsAttempted = 0;
  let totalCorrect = 0;
  let totalPartiallyCorrect = 0;

  for (const s of history.sessions) {
    totalQuestionsAttempted += s.attempted;
    totalCorrect += s.correct;
    totalPartiallyCorrect += s.partiallyCorrect;
  }

  const overallAccuracyPercent =
    totalQuestionsAttempted > 0
      ? Math.round(
          ((totalCorrect + totalPartiallyCorrect * 0.5) / totalQuestionsAttempted) * 100,
        )
      : 0;

  const mastery = computeTopicMastery(history.sessions, chapters);
  const strongConcepts = Array.from(
    new Set(mastery.flatMap((m) => m.understoodConcepts)),
  ).slice(0, 8);
  const conceptsNeedingRevision = Array.from(
    new Set(mastery.flatMap((m) => m.weakConcepts)),
  ).slice(0, 8);

  const revisionSuggestions: ParentRevisionSuggestion[] = mastery
    .filter((m) => m.weakConcepts.length > 0)
    .map((m) => ({
      id: `parent-revise-${m.chapterId}`,
      chapterId: m.chapterId,
      chapterTitle: m.chapterTitle,
      concepts: m.weakConcepts,
      parentTip: `Ask your child to explain ${m.weakConcepts.slice(0, 2).join(' and ')} in their own words, then try a 2-minute focused practice quiz together.`,
    }));

  return {
    totalSessions,
    totalQuestionsAttempted,
    totalCorrect,
    totalPartiallyCorrect,
    overallAccuracyPercent,
    completedLessonsCount: history.completedLessons.length,
    totalChaptersCount: chapters.length,
    totalStars: scoringProfile.totalStars,
    totalPoints: scoringProfile.totalPoints,
    strongConcepts,
    conceptsNeedingRevision,
    revisionSuggestions,
  };
}

export function formatSessionTimestamp(timestamp: number, now = Date.now()): string {
  const diffMs = Math.max(0, now - timestamp);
  const diffMins = Math.floor(diffMs / 60_000);
  if (diffMins < 2) return 'Just now';
  if (diffMins < 60) return `${diffMins} min ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return diffHours === 1 ? '1 hr ago' : `${diffHours} hrs ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  return new Date(timestamp).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  });
}

export function parseLearningHistory(raw: string | null): LearningHistoryData {
  if (!raw) return DEFAULT_LEARNING_HISTORY;
  try {
    const parsed = JSON.parse(raw) as Partial<LearningHistoryData>;
    if (!parsed || typeof parsed !== 'object') return DEFAULT_LEARNING_HISTORY;

    const sessions = Array.isArray(parsed.sessions)
      ? parsed.sessions
          .filter(
            (s): s is SavedLearningSession =>
              Boolean(s) &&
              typeof s === 'object' &&
              typeof s.id === 'string' &&
              typeof s.chapterId === 'string' &&
              typeof s.attempted === 'number' &&
              typeof s.correct === 'number',
          )
          .map((s) => ({
            ...s,
            partiallyCorrect:
              typeof s.partiallyCorrect === 'number' ? s.partiallyCorrect : 0,
            incorrect:
              typeof s.incorrect === 'number'
                ? s.incorrect
                : Math.max(0, s.attempted - s.correct),
            starsEarned: typeof s.starsEarned === 'number' ? s.starsEarned : 0,
            pointsEarned: typeof s.pointsEarned === 'number' ? s.pointsEarned : 0,
            accuracyPercent:
              typeof s.accuracyPercent === 'number' ? s.accuracyPercent : 0,
            conceptsUnderstood: Array.isArray(s.conceptsUnderstood)
              ? s.conceptsUnderstood.filter((c): c is string => typeof c === 'string')
              : [],
            conceptsToRevise: Array.isArray(s.conceptsToRevise)
              ? s.conceptsToRevise.filter((c): c is string => typeof c === 'string')
              : [],
          }))
          .slice(0, 50)
      : [];

    const completedLessons = Array.isArray(parsed.completedLessons)
      ? parsed.completedLessons.filter(
          (l): l is CompletedLessonRecord =>
            Boolean(l) &&
            typeof l === 'object' &&
            typeof l.chapterId === 'string' &&
            typeof l.chapterTitle === 'string',
        )
      : [];

    return { sessions, completedLessons };
  } catch {
    return DEFAULT_LEARNING_HISTORY;
  }
}

export function loadLearningHistory(): LearningHistoryData {
  if (typeof window === 'undefined') return DEFAULT_LEARNING_HISTORY;
  try {
    return parseLearningHistory(
      window.localStorage.getItem(LEARNING_HISTORY_STORAGE_KEY),
    );
  } catch {
    return DEFAULT_LEARNING_HISTORY;
  }
}

export function saveLearningHistory(history: LearningHistoryData): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      LEARNING_HISTORY_STORAGE_KEY,
      JSON.stringify(history),
    );
  } catch {
    // Ignore storage quota or private-mode restrictions gracefully
  }
}

export function appendLearningSession(
  history: LearningHistoryData,
  session: SavedLearningSession,
  chapterSubject = 'General',
): LearningHistoryData {
  const withoutDup = history.sessions.filter((s) => s.id !== session.id);
  const nextSessions = [session, ...withoutDup].slice(0, 50);

  // Also ensure the chapter appears as completed if the child finished a full chapter quiz or game round
  const existingLesson = history.completedLessons.find(
    (l) => l.chapterId === session.chapterId,
  );
  let nextLessons = history.completedLessons;
  if (session.attempted >= 3) {
    const bestAccuracy =
      existingLesson && existingLesson.bestAccuracyPercent !== null
        ? Math.max(existingLesson.bestAccuracyPercent, session.accuracyPercent)
        : session.accuracyPercent;
    const updatedLesson: CompletedLessonRecord = {
      chapterId: session.chapterId,
      chapterTitle: session.chapterTitle,
      subject: existingLesson?.subject ?? chapterSubject,
      completedAt: session.completedAt,
      bestAccuracyPercent: bestAccuracy,
    };
    nextLessons = [
      updatedLesson,
      ...history.completedLessons.filter((l) => l.chapterId !== session.chapterId),
    ];
  }

  return {
    sessions: nextSessions,
    completedLessons: nextLessons,
  };
}

export function updateSessionReportDetails(
  history: LearningHistoryData,
  sessionId: string,
  details: {
    buddyHeadline?: string;
    buddySummary?: string;
    nextStepSuggestion?: string;
  },
): LearningHistoryData {
  return {
    ...history,
    sessions: history.sessions.map((s) =>
      s.id === sessionId
        ? {
            ...s,
            buddyHeadline: details.buddyHeadline ?? s.buddyHeadline,
            buddySummary: details.buddySummary ?? s.buddySummary,
            nextStepSuggestion: details.nextStepSuggestion ?? s.nextStepSuggestion,
          }
        : s,
    ),
  };
}

export function upsertCompletedLesson(
  history: LearningHistoryData,
  params: {
    chapterId: string;
    chapterTitle: string;
    subject: string;
    accuracyPercent?: number | null;
    completedAt?: number;
  },
): LearningHistoryData {
  const existing = history.completedLessons.find(
    (l) => l.chapterId === params.chapterId,
  );
  const bestAccuracyPercent =
    typeof params.accuracyPercent === 'number'
      ? existing?.bestAccuracyPercent !== null &&
        typeof existing?.bestAccuracyPercent === 'number'
        ? Math.max(existing.bestAccuracyPercent, params.accuracyPercent)
        : params.accuracyPercent
      : existing?.bestAccuracyPercent ?? null;

  const nextRecord: CompletedLessonRecord = {
    chapterId: params.chapterId,
    chapterTitle: params.chapterTitle,
    subject: params.subject,
    completedAt: params.completedAt ?? Date.now(),
    bestAccuracyPercent,
  };

  return {
    ...history,
    completedLessons: [
      nextRecord,
      ...history.completedLessons.filter((l) => l.chapterId !== params.chapterId),
    ],
  };
}

export function parseAccessibilityPrefs(raw: string | null): AccessibilityPreferences {
  if (!raw) return DEFAULT_ACCESSIBILITY_PREFS;
  try {
    const parsed = JSON.parse(raw) as Partial<AccessibilityPreferences>;
    if (!parsed || typeof parsed !== 'object') return DEFAULT_ACCESSIBILITY_PREFS;
    return {
      largeText: Boolean(parsed.largeText),
      reducedMotion: Boolean(parsed.reducedMotion),
      highContrast: Boolean(parsed.highContrast),
      slowSpeech: Boolean(parsed.slowSpeech),
    };
  } catch {
    return DEFAULT_ACCESSIBILITY_PREFS;
  }
}

export function loadAccessibilityPrefs(): AccessibilityPreferences {
  if (typeof window === 'undefined') return DEFAULT_ACCESSIBILITY_PREFS;
  try {
    return parseAccessibilityPrefs(
      window.localStorage.getItem(ACCESSIBILITY_STORAGE_KEY),
    );
  } catch {
    return DEFAULT_ACCESSIBILITY_PREFS;
  }
}

export function saveAccessibilityPrefs(prefs: AccessibilityPreferences): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ACCESSIBILITY_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

/**
 * Clears all locally persisted learning history (sessions, completed lessons,
 * scoring profile, and recently studied records). Never touches raw audio because
 * none is ever stored.
 */
export function clearLocalLearningHistory(): {
  history: LearningHistoryData;
  scoringProfile: ScoringProfile;
} {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(LEARNING_HISTORY_STORAGE_KEY);
      window.localStorage.removeItem(SCORING_STORAGE_KEY);
      window.localStorage.removeItem(RECENT_CHAPTERS_STORAGE_KEY);
    } catch {
      // Ignore storage access errors
    }
  }
  return {
    history: DEFAULT_LEARNING_HISTORY,
    scoringProfile: DEFAULT_SCORING_PROFILE,
  };
}
