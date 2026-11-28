import type { Chapter } from '../types/app';

export const RECENT_CHAPTERS_STORAGE_KEY = 'learnplay_recent_chapters_v1';

export interface RecentChapterRecord {
  chapterId: string;
  studiedAt: number;
}

export interface RecentlyStudiedCardItem {
  chapter: Chapter;
  isRealHistory: boolean;
  statusLabel: string;
}

export function formatStudiedAgo(studiedAt: number, now = Date.now()): string {
  const diffMs = Math.max(0, now - studiedAt);
  const diffMinutes = Math.floor(diffMs / 60_000);
  if (diffMinutes < 2) return 'Studied just now';
  if (diffMinutes < 60) return `Studied ${diffMinutes} min ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return diffHours === 1 ? 'Studied 1 hr ago' : `Studied ${diffHours} hrs ago`;
  }
  const diffDays = Math.floor(diffHours / 24);
  return diffDays === 1 ? 'Studied yesterday' : `Studied ${diffDays} days ago`;
}

export function parseRecentChapterRecords(raw: string | null): RecentChapterRecord[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is RecentChapterRecord =>
          typeof item === 'object' &&
          item !== null &&
          typeof (item as RecentChapterRecord).chapterId === 'string' &&
          typeof (item as RecentChapterRecord).studiedAt === 'number' &&
          Number.isFinite((item as RecentChapterRecord).studiedAt),
      )
      .sort((a, b) => b.studiedAt - a.studiedAt);
  } catch {
    return [];
  }
}

export function upsertRecentChapterRecord(
  existing: RecentChapterRecord[],
  chapterId: string,
  now = Date.now(),
  maxItems = 4,
): RecentChapterRecord[] {
  const filtered = existing.filter((entry) => entry.chapterId !== chapterId);
  return [{ chapterId, studiedAt: now }, ...filtered].slice(0, maxItems);
}

export function resolveRecentlyStudiedCards(
  records: RecentChapterRecord[],
  availableChapters: Chapter[],
  now = Date.now(),
): { hasRealHistory: boolean; items: RecentlyStudiedCardItem[] } {
  const chapterById = new Map(availableChapters.map((ch) => [ch.id, ch]));

  const validRecords = records
    .filter((rec) => chapterById.has(rec.chapterId))
    .sort((a, b) => b.studiedAt - a.studiedAt);

  if (validRecords.length > 0) {
    return {
      hasRealHistory: true,
      items: validRecords.map((rec) => ({
        chapter: chapterById.get(rec.chapterId)!,
        isRealHistory: true,
        statusLabel: formatStudiedAgo(rec.studiedAt, now),
      })),
    };
  }

  return {
    hasRealHistory: false,
    items: availableChapters.map((chapter) => ({
      chapter,
      isRealHistory: false,
      statusLabel: 'Sample chapter',
    })),
  };
}

export function loadRecentChapters(): RecentChapterRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    return parseRecentChapterRecords(
      window.localStorage.getItem(RECENT_CHAPTERS_STORAGE_KEY),
    );
  } catch {
    return [];
  }
}

export function saveRecentChapterStudy(chapterId: string): RecentChapterRecord[] {
  const current = loadRecentChapters();
  const updated = upsertRecentChapterRecord(current, chapterId);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(
        RECENT_CHAPTERS_STORAGE_KEY,
        JSON.stringify(updated),
      );
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }
  return updated;
}
