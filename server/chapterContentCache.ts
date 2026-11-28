import type { BuddyReply, RuntimeMode } from '../src/types/app.ts';
import type {
  LessonExplainRequest,
  LessonExplainResponse,
  QuizGenerateRequest,
  QuizGenerateResponse,
} from './learningSchemas.ts';

const MAX_CACHE_ENTRIES = 100;

const lessonCache = new Map<string, LessonExplainResponse>();
const quizCache = new Map<string, QuizGenerateResponse>();
const buddyQaCache = new Map<string, BuddyReply>();

/**
 * Fast, deterministic FNV-1a 32-bit hash for chapter text fingerprinting.
 */
function hashText(text: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(36);
}

function normalizeKeyPart(value: string | undefined): string {
  return (value ?? '').replace(/\s+/g, ' ').trim().toLowerCase();
}

export function buildChapterLessonCacheKey(input: LessonExplainRequest): string {
  const chapterKey = input.chapterId
    ? `id:${normalizeKeyPart(input.chapterId)}`
    : `title:${normalizeKeyPart(input.chapterTitle)}`;
  const textFingerprint = hashText(normalizeKeyPart(input.chapterText));
  const conceptKey = normalizeKeyPart(input.concept);
  const classKey = normalizeKeyPart(input.selectedClass);
  return `lesson|${chapterKey}|${textFingerprint}|${conceptKey}|${input.ageGroup}|${classKey}|${input.language}`;
}

export function buildChapterQuizCacheKey(input: QuizGenerateRequest): string {
  const chapterKey = input.chapterId
    ? `id:${normalizeKeyPart(input.chapterId)}`
    : `title:${normalizeKeyPart(input.chapterTitle)}`;
  const textFingerprint = hashText(normalizeKeyPart(input.chapterText));
  const conceptsKey = (input.concepts ?? [])
    .map((c) => normalizeKeyPart(c))
    .filter(Boolean)
    .sort()
    .join(',');
  const classKey = normalizeKeyPart(input.selectedClass);
  return `quiz|${chapterKey}|${textFingerprint}|${conceptsKey}|${input.ageGroup}|${classKey}|${input.language}|${input.questionCount}`;
}

export function buildBuddyQaCacheKey(params: {
  chapterId?: string;
  chapterTitle?: string;
  chapterText: string;
  question: string;
  language: string;
  selectedClass: string;
  turnsFingerprint?: string;
}): string {
  const chapterKey = params.chapterId
    ? `id:${normalizeKeyPart(params.chapterId)}`
    : `title:${normalizeKeyPart(params.chapterTitle)}`;
  const textFingerprint = hashText(normalizeKeyPart(params.chapterText));
  const questionKey = hashText(normalizeKeyPart(params.question));
  const turnsKey = hashText(normalizeKeyPart(params.turnsFingerprint));
  return `qa|${chapterKey}|${textFingerprint}|${questionKey}|${normalizeKeyPart(params.language)}|${normalizeKeyPart(params.selectedClass)}|${turnsKey}`;
}

function setBounded<T>(cache: Map<string, T>, key: string, value: T): void {
  if (cache.has(key)) {
    cache.delete(key);
  } else if (cache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = cache.keys().next().value;
    if (typeof oldestKey === 'string') {
      cache.delete(oldestKey);
    }
  }
  cache.set(key, value);
}

export function getCachedServerLesson(
  key: string,
  currentMode: RuntimeMode,
): LessonExplainResponse | null {
  const hit = lessonCache.get(key);
  if (!hit) return null;
  if (hit.mode === 'live' || currentMode === 'demo') {
    return { ...hit, cached: true };
  }
  return null;
}

export function setCachedServerLesson(
  key: string,
  value: LessonExplainResponse,
): void {
  const existing = lessonCache.get(key);
  if (existing && existing.mode === 'live' && value.mode !== 'live') {
    return;
  }
  setBounded(lessonCache, key, value);
}

export function getCachedServerQuiz(
  key: string,
  currentMode: RuntimeMode,
): QuizGenerateResponse | null {
  const hit = quizCache.get(key);
  if (!hit) return null;
  if (hit.mode === 'live' || currentMode === 'demo') {
    return { ...hit, cached: true };
  }
  return null;
}

export function setCachedServerQuiz(
  key: string,
  value: QuizGenerateResponse,
): void {
  const existing = quizCache.get(key);
  if (existing && existing.mode === 'live' && value.mode !== 'live') {
    return;
  }
  setBounded(quizCache, key, value);
}

export function getCachedServerBuddyReply(
  key: string,
  currentMode: RuntimeMode,
): BuddyReply | null {
  const hit = buddyQaCache.get(key);
  if (!hit) return null;
  if (hit.mode === 'live' || currentMode === 'demo') {
    return { ...hit };
  }
  return null;
}

export function setCachedServerBuddyReply(key: string, value: BuddyReply): void {
  const existing = buddyQaCache.get(key);
  if (existing && existing.mode === 'live' && value.mode !== 'live') {
    return;
  }
  setBounded(buddyQaCache, key, value);
}

export function clearServerChapterContentCache(): void {
  lessonCache.clear();
  quizCache.clear();
  buddyQaCache.clear();
}
