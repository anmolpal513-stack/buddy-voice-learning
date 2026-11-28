import type { Chapter, ChapterQuizQuestion, QuestionDifficulty } from '../types/app';
import { resolveQuestionConcept } from './learningHistoryService';

export const ROUND_QUESTION_COUNT = 5;

export interface StarCollectorQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  correctAnswerText: string;
  celebrationNote: string;
  gentleHint: string;
  difficulty: QuestionDifficulty;
  sourceExcerpt: string;
  concept: string;
  numericAnswer?: string;
  requireSimplified?: boolean;
  workedSteps?: string[];
}

export interface TrueFalseStatement {
  id: string;
  statement: string;
  isTrue: boolean;
  friendlyExplanation: string;
  sourceExcerpt: string;
  difficulty: QuestionDifficulty;
  concept: string;
}

/**
 * Extracts full reference text from any sample or custom uploaded chapter.
 */
export function buildChapterReferenceText(chapter: Chapter): string {
  const parts: string[] = [];
  if (chapter.sourceText && chapter.sourceText.trim().length >= 40) {
    parts.push(chapter.sourceText.trim());
  } else {
    parts.push(
      `${chapter.title}: ${chapter.subtitle}.`,
      chapter.introSummary,
      ...chapter.steps.map((s) => `${s.title}. ${s.narration} ${s.takeaway}`),
    );
  }
  if (chapter.conceptExplanations && chapter.conceptExplanations.length > 0) {
    parts.push(
      ...chapter.conceptExplanations.map(
        (item) => `${item.concept}: ${item.explanation}`,
      ),
    );
  }
  if (chapter.faqs && chapter.faqs.length > 0) {
    parts.push(...chapter.faqs.map((faq) => `${faq.question} ${faq.answer}`));
  }
  return parts.filter(Boolean).join(' ');
}

function inferConceptForQuestion(question: ChapterQuizQuestion, chapter: Chapter, idx: number): string {
  return resolveQuestionConcept(chapter, question, idx);
}

/**
 * Builds a 5-question Star Collector round from the active chapter tailored to the
 * selected round level (Level 1 = easiest first, Level 2 = medium mix, Level 3 = challenge mix).
 */
export function buildStarCollectorRound(
  chapter: Chapter,
  roundLevel: number,
  count = ROUND_QUESTION_COUNT,
): StarCollectorQuestion[] {
  const easy = chapter.quiz.filter((q) => q.difficulty === 'easy');
  const medium = chapter.quiz.filter((q) => q.difficulty === 'medium');
  const challenge = chapter.quiz.filter((q) => q.difficulty === 'challenge');

  let orderedPool: ChapterQuizQuestion[];
  if (roundLevel <= 1) {
    orderedPool = [...easy, ...medium, ...challenge];
  } else if (roundLevel === 2) {
    orderedPool = [...medium, ...challenge, ...easy];
  } else {
    orderedPool = [...challenge, ...medium, ...easy];
  }

  // Fallback if a custom chapter somehow has fewer than 5 quiz items
  if (orderedPool.length === 0) {
    return [];
  }

  const picked: ChapterQuizQuestion[] = [];
  for (let i = 0; i < count; i += 1) {
    picked.push(orderedPool[i % orderedPool.length]);
  }

  return picked.map((q, idx) => ({
    id: `${q.id}-l${roundLevel}-${idx + 1}`,
    prompt: q.prompt,
    options: q.options,
    correctIndex: q.correctIndex,
    correctAnswerText: q.options[q.correctIndex] ?? '',
    celebrationNote: q.celebrationNote,
    gentleHint: q.gentleHint,
    difficulty: q.difficulty,
    sourceExcerpt: q.sourceExcerpt,
    concept: inferConceptForQuestion(q, chapter, idx),
    numericAnswer: q.numericAnswer,
    requireSimplified: q.requireSimplified,
    workedSteps: q.workedSteps,
  }));
}

function buildFalseStatementFromQuiz(q: ChapterQuizQuestion): {
  statement: string;
  wrongChoice: string;
} {
  const wrongIndex = q.options.findIndex((_, idx) => idx !== q.correctIndex);
  const wrongChoice = wrongIndex >= 0 ? q.options[wrongIndex] : 'something unrelated';
  const correctChoice = q.options[q.correctIndex] ?? '';

  // Cleanly turn the question + wrong option into a crisp declarative statement for kids
  const cleanedPrompt = q.prompt
    .replace(/\?+$/, '')
    .replace(/^(what|which|how|why)\s+(is|are|does|do|gives|gas)\s+/i, '')
    .trim();

  // Tailored, crystal-clear phrasing when the prompt asks a "What/Which..." question
  if (/^what\b/i.test(q.prompt) || /^which\b/i.test(q.prompt)) {
    return {
      statement: `According to this chapter, "${wrongChoice}" is the answer to: ${q.prompt}`,
      wrongChoice,
    };
  }

  return {
    statement: `In this chapter, ${cleanedPrompt.charAt(0).toLowerCase()}${cleanedPrompt.slice(1)} — and the answer is "${wrongChoice}" (not "${correctChoice}").`,
    wrongChoice,
  };
}

function cleanTrueStatement(excerpt: string): string {
  const trimmed = excerpt.replace(/\s+/g, ' ').trim();
  const stripped = trimmed.replace(/^(First|Second|Third),\s+/i, '');
  return stripped.charAt(0).toUpperCase() + stripped.slice(1);
}

/**
 * Builds a 5-statement True or False Dash round strictly grounded in the active chapter.
 * Alternates True and False statements deterministically per round level.
 */
export function buildTrueFalseDashRound(
  chapter: Chapter,
  roundLevel: number,
  count = ROUND_QUESTION_COUNT,
): TrueFalseStatement[] {
  // Prefer the chapter's curated True/False statements when present (all 12 sample chapters have 6)
  if (chapter.trueFalseStatements && chapter.trueFalseStatements.length >= 2) {
    const curated = chapter.trueFalseStatements;
    const offset = Math.max(0, roundLevel - 1) % curated.length;
    const rotated = [...curated.slice(offset), ...curated.slice(0, offset)];
    const picked: TrueFalseStatement[] = [];
    for (let i = 0; i < count; i += 1) {
      const item = rotated[i % rotated.length];
      picked.push({
        id: `${item.id}-l${roundLevel}-${i + 1}`,
        statement: item.statement,
        isTrue: item.isTrue,
        friendlyExplanation: item.explanation,
        sourceExcerpt: item.sourceExcerpt,
        difficulty: item.difficulty,
        concept: item.concept,
      });
    }
    return picked;
  }

  const pool = buildStarCollectorRound(chapter, roundLevel, count);
  if (pool.length === 0) return [];

  // Deterministic mix: Level 1 -> T, F, T, F, T; Level 2 -> F, T, F, T, F; Level 3 -> T, F, F, T, T
  const patterns: Record<number, boolean[]> = {
    1: [true, false, true, false, true],
    2: [false, true, false, true, false],
    3: [true, false, false, true, true],
  };
  const truthPattern = patterns[roundLevel] ?? patterns[1];

  return pool.map((q, idx) => {
    const isTrue = truthPattern[idx % truthPattern.length];
    if (isTrue) {
      const statement = cleanTrueStatement(q.sourceExcerpt);
      return {
        id: `tf-${q.id}-true`,
        statement,
        isTrue: true,
        friendlyExplanation: `True! ${q.celebrationNote}`,
        sourceExcerpt: q.sourceExcerpt,
        difficulty: q.difficulty,
        concept: q.concept,
      };
    }

    const { statement, wrongChoice } = buildFalseStatementFromQuiz(q);
    return {
      id: `tf-${q.id}-false`,
      statement,
      isTrue: false,
      friendlyExplanation: `That one is False! It is not "${wrongChoice}" — the chapter tells us it is "${q.correctAnswerText}". ${q.celebrationNote}`,
      sourceExcerpt: q.sourceExcerpt,
      difficulty: q.difficulty,
      concept: q.concept,
    };
  });
}

/**
 * Parses a child's spoken True/False response across English, Hindi, and Hinglish.
 * Returns null when ambiguous so the game gently asks the child to repeat rather than
 * marking an unclear transcript wrong.
 */
export function parseTrueFalseVoiceAnswer(transcript: string): boolean | null {
  const lower = transcript.toLowerCase().trim();
  if (!lower) return null;

  const saysFalse =
    /\b(false|no|nope|wrong|not true|incorrect|nahi|nahin|na|galat|jhoot|jhooth|गलत|नहीं|झूठ|असत्य)\b/i.test(
      lower,
    ) || /(गलत|नहीं|झूठ|असत्य)/.test(transcript);

  const saysTrue =
    /\b(true|yes|yep|yeah|right|correct|sahi|sach|haan|han|bilkul|सही|सच|हाँ|हां|सत्य)\b/i.test(
      lower,
    ) || /(सही|सच|हाँ|हां|सत्य)/.test(transcript);

  // If both appear (e.g. "not true"), "not true" means false!
  if (/\b(not true|not right|not correct|sahi nahi|sach nahi)\b/i.test(lower)) {
    return false;
  }
  if (saysTrue && saysFalse) {
    return null;
  }
  if (saysTrue) return true;
  if (saysFalse) return false;
  return null;
}

/**
 * Checks if a child's spoken/typed answer clearly matches one of the Star Collector option labels
 * (e.g. "option B", "chlorophyll", "sunlight") before falling back to semantic spoken evaluation.
 */
export function matchSpokenOptionShortcut(
  transcript: string,
  options: string[],
): number | null {
  const normalized = transcript
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!normalized) return null;

  // Check letter shortcuts like "option a", "answer b", "b"
  const letterMatch = normalized.match(/^(?:option|choice|answer|number)?\s*([a-d]|[1-4])$/i);
  if (letterMatch) {
    const token = letterMatch[1].toLowerCase();
    const map: Record<string, number> = { a: 0, b: 1, c: 2, d: 3, '1': 0, '2': 1, '3': 2, '4': 3 };
    const idx = map[token];
    if (typeof idx === 'number' && idx < options.length) {
      return idx;
    }
  }

  // Exact or clear substring match with an option label
  const matchedIndices: number[] = [];
  options.forEach((opt, idx) => {
    const normOpt = opt
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!normOpt) return;
    if (normalized === normOpt || (normOpt.length >= 4 && normalized.includes(normOpt))) {
      matchedIndices.push(idx);
    }
  });

  return matchedIndices.length === 1 ? matchedIndices[0] : null;
}
