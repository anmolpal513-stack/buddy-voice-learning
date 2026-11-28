import type { Chapter } from '../types/app';

export const CUSTOM_CHAPTERS_STORAGE_KEY = 'learnplay_custom_chapters_v1';

/**
 * Safely parses persisted custom chapters from localStorage.
 * Stores structured chapter text/concepts only—never raw voice recordings.
 */
export function parseCustomChapters(raw: string | null): Chapter[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is Chapter =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as Chapter).id === 'string' &&
        typeof (item as Chapter).title === 'string' &&
        Array.isArray((item as Chapter).steps) &&
        (item as Chapter).steps.length > 0 &&
        Array.isArray((item as Chapter).quiz),
    );
  } catch {
    return [];
  }
}

export function loadCustomChapters(): Chapter[] {
  if (typeof window === 'undefined') return [];
  try {
    return parseCustomChapters(
      window.localStorage.getItem(CUSTOM_CHAPTERS_STORAGE_KEY),
    );
  } catch {
    return [];
  }
}

export function upsertCustomChapterList(
  existing: Chapter[],
  chapter: Chapter,
  maxStored = 12,
): Chapter[] {
  const withoutDuplicate = existing.filter((item) => item.id !== chapter.id);
  return [chapter, ...withoutDuplicate].slice(0, maxStored);
}

export function saveCustomChapter(chapter: Chapter): Chapter[] {
  const existing = loadCustomChapters();
  const updated = upsertCustomChapterList(existing, chapter);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(
        CUSTOM_CHAPTERS_STORAGE_KEY,
        JSON.stringify(updated),
      );
    } catch {
      // Ignore storage quota or private-mode restrictions gracefully
    }
  }
  return updated;
}

export function mergeChaptersCatalog(
  sampleChapters: Chapter[],
  customChapters: Chapter[],
): Chapter[] {
  const byId = new Map<string, Chapter>();
  for (const ch of customChapters) {
    byId.set(ch.id, ch);
  }
  for (const ch of sampleChapters) {
    if (!byId.has(ch.id)) {
      byId.set(ch.id, ch);
    }
  }
  return [...byId.values()];
}
