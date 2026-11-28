import type {
  LessonExplainRequest,
  LessonExplainResponse,
  QuizGenerateRequest,
  QuizGenerateResponse,
} from '../../server/learningSchemas';

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

const LESSON_CACHE_STORAGE_KEY = 'learnplay_ai_lesson_cache_v1';
const QUIZ_CACHE_STORAGE_KEY = 'learnplay_ai_quiz_cache_v1';
const MAX_LOCAL_CACHE_ENTRIES = 30;

interface StoredCacheRecord<T> {
  updatedAt: number;
  value: T;
}

const memoryLessonCache = new Map<string, LessonExplainResponse>();
const memoryQuizCache = new Map<string, QuizGenerateResponse>();

function getDefaultLocalStorage(): StorageLike | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function hashText(text: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(36);
}

function normalizePart(value: string | undefined): string {
  return (value ?? '').replace(/\s+/g, ' ').trim().toLowerCase();
}

export function buildClientLessonCacheKey(payload: LessonExplainRequest): string {
  const chapterKey = payload.chapterId
    ? `id:${normalizePart(payload.chapterId)}`
    : `title:${normalizePart(payload.chapterTitle)}`;
  const textHash = hashText(normalizePart(payload.chapterText));
  const conceptKey = normalizePart(payload.concept);
  const ageGroup = payload.ageGroup ?? '9-11';
  const classKey = normalizePart(payload.selectedClass);
  const language = payload.language ?? 'en-IN';
  return `lesson|${chapterKey}|${textHash}|${conceptKey}|${ageGroup}|${classKey}|${language}`;
}

export function buildClientQuizCacheKey(payload: QuizGenerateRequest): string {
  const chapterKey = payload.chapterId
    ? `id:${normalizePart(payload.chapterId)}`
    : `title:${normalizePart(payload.chapterTitle)}`;
  const textHash = hashText(normalizePart(payload.chapterText));
  const conceptsKey = (payload.concepts ?? [])
    .map((c) => normalizePart(c))
    .filter(Boolean)
    .sort()
    .join(',');
  const ageGroup = payload.ageGroup ?? '9-11';
  const classKey = normalizePart(payload.selectedClass);
  const language = payload.language ?? 'en-IN';
  const questionCount = payload.questionCount ?? 6;
  return `quiz|${chapterKey}|${textHash}|${conceptsKey}|${ageGroup}|${classKey}|${language}|${questionCount}`;
}

function readStorageMap<T>(
  storage: StorageLike | null,
  storageKey: string,
): Record<string, StoredCacheRecord<T>> {
  if (!storage) return {};
  try {
    const raw = storage.getItem(storageKey);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }
    return parsed as Record<string, StoredCacheRecord<T>>;
  } catch {
    return {};
  }
}

function writeStorageMap<T>(
  storage: StorageLike | null,
  storageKey: string,
  mapObj: Record<string, StoredCacheRecord<T>>,
): void {
  if (!storage) return;
  try {
    const entries = Object.entries(mapObj).sort(
      (a, b) => (b[1]?.updatedAt ?? 0) - (a[1]?.updatedAt ?? 0),
    );
    const trimmed = Object.fromEntries(entries.slice(0, MAX_LOCAL_CACHE_ENTRIES));
    storage.setItem(storageKey, JSON.stringify(trimmed));
  } catch {
    // Ignore localStorage quota/security errors; in-memory cache still works
  }
}

function setMemoryBounded<T>(cache: Map<string, T>, key: string, value: T): void {
  if (cache.has(key)) {
    cache.delete(key);
  } else if (cache.size >= MAX_LOCAL_CACHE_ENTRIES) {
    const oldest = cache.keys().next().value;
    if (typeof oldest === 'string') {
      cache.delete(oldest);
    }
  }
  cache.set(key, value);
}

export function getCachedClientLesson(
  payload: LessonExplainRequest,
  storage: StorageLike | null = getDefaultLocalStorage(),
): LessonExplainResponse | null {
  const key = buildClientLessonCacheKey(payload);
  const memHit = memoryLessonCache.get(key);
  if (memHit) {
    return { ...memHit, cached: true };
  }

  const stored = readStorageMap<LessonExplainResponse>(storage, LESSON_CACHE_STORAGE_KEY);
  const record = stored[key];
  if (record && record.value && Array.isArray(record.value.steps)) {
    setMemoryBounded(memoryLessonCache, key, record.value);
    return { ...record.value, cached: true };
  }

  return null;
}

export function setCachedClientLesson(
  payload: LessonExplainRequest,
  response: LessonExplainResponse,
  storage: StorageLike | null = getDefaultLocalStorage(),
): void {
  const key = buildClientLessonCacheKey(payload);
  const existing = memoryLessonCache.get(key);
  if (existing && existing.mode === 'live' && response.mode !== 'live') {
    return;
  }
  setMemoryBounded(memoryLessonCache, key, response);

  const stored = readStorageMap<LessonExplainResponse>(storage, LESSON_CACHE_STORAGE_KEY);
  if (stored[key]?.value?.mode === 'live' && response.mode !== 'live') {
    return;
  }
  stored[key] = { updatedAt: Date.now(), value: response };
  writeStorageMap(storage, LESSON_CACHE_STORAGE_KEY, stored);
}

export function getCachedClientQuiz(
  payload: QuizGenerateRequest,
  storage: StorageLike | null = getDefaultLocalStorage(),
): QuizGenerateResponse | null {
  const key = buildClientQuizCacheKey(payload);
  const memHit = memoryQuizCache.get(key);
  if (memHit) {
    return { ...memHit, cached: true };
  }

  const stored = readStorageMap<QuizGenerateResponse>(storage, QUIZ_CACHE_STORAGE_KEY);
  const record = stored[key];
  if (record && record.value && Array.isArray(record.value.questions)) {
    setMemoryBounded(memoryQuizCache, key, record.value);
    return { ...record.value, cached: true };
  }

  return null;
}

export function setCachedClientQuiz(
  payload: QuizGenerateRequest,
  response: QuizGenerateResponse,
  storage: StorageLike | null = getDefaultLocalStorage(),
): void {
  const key = buildClientQuizCacheKey(payload);
  const existing = memoryQuizCache.get(key);
  if (existing && existing.mode === 'live' && response.mode !== 'live') {
    return;
  }
  setMemoryBounded(memoryQuizCache, key, response);

  const stored = readStorageMap<QuizGenerateResponse>(storage, QUIZ_CACHE_STORAGE_KEY);
  if (stored[key]?.value?.mode === 'live' && response.mode !== 'live') {
    return;
  }
  stored[key] = { updatedAt: Date.now(), value: response };
  writeStorageMap(storage, QUIZ_CACHE_STORAGE_KEY, stored);
}

export function clearClientChapterAiCache(
  storage: StorageLike | null = getDefaultLocalStorage(),
): void {
  memoryLessonCache.clear();
  memoryQuizCache.clear();
  if (storage) {
    try {
      storage.removeItem(LESSON_CACHE_STORAGE_KEY);
      storage.removeItem(QUIZ_CACHE_STORAGE_KEY);
    } catch {
      // Ignore
    }
  }
}
