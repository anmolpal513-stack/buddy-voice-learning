import type { Chapter } from '../types/app';

export const SUBJECT_OPTIONS = ['Science', 'Maths', 'Social Science'] as const;
export type SubjectOption = (typeof SUBJECT_OPTIONS)[number];

export const SUBJECT_FILTERS = ['All', ...SUBJECT_OPTIONS] as const;
export type SubjectFilter = (typeof SUBJECT_FILTERS)[number];

/**
 * Maps chapter subject labels (including custom uploaded notes like "Mathematics" or "History")
 * into one of the three core school subject tabs.
 */
export function normalizeSubjectCategory(rawSubject: string): SubjectOption | 'Other' {
  const lower = rawSubject.trim().toLowerCase();
  if (!lower) return 'Other';

  if (
    lower === 'maths' ||
    lower === 'math' ||
    lower === 'mathematics' ||
    lower.includes('algebra') ||
    lower.includes('geometry') ||
    lower.includes('arithmetic')
  ) {
    return 'Maths';
  }

  if (
    lower === 'social science' ||
    lower === 'social studies' ||
    lower === 'sst' ||
    lower.includes('history') ||
    lower.includes('geography') ||
    lower.includes('civics')
  ) {
    return 'Social Science';
  }

  if (
    lower === 'science' ||
    lower === 'evs' ||
    lower.includes('physics') ||
    lower.includes('chemistry') ||
    lower.includes('biology') ||
    lower.includes('environmental')
  ) {
    return 'Science';
  }

  return 'Other';
}

export function filterChaptersBySubject(
  chapters: Chapter[],
  filter: SubjectFilter,
): Chapter[] {
  if (filter === 'All') return chapters;
  return chapters.filter((chapter) => normalizeSubjectCategory(chapter.subject) === filter);
}

export function countChaptersBySubject(
  chapters: Chapter[],
): Record<SubjectFilter, number> {
  const counts: Record<SubjectFilter, number> = {
    All: chapters.length,
    Science: 0,
    Maths: 0,
    'Social Science': 0,
  };

  for (const ch of chapters) {
    const category = normalizeSubjectCategory(ch.subject);
    if (category !== 'Other') {
      counts[category] += 1;
    }
  }

  return counts;
}

export interface SubjectChapterGroup {
  subject: SubjectOption | 'Other';
  chapters: Chapter[];
}

/**
 * Groups chapters into ordered subject buckets (Science, Maths, Social Science, then Other if present).
 * Respects an optional active SubjectFilter.
 */
export function groupChaptersBySubject(
  chapters: Chapter[],
  filter: SubjectFilter = 'All',
): SubjectChapterGroup[] {
  const filtered = filterChaptersBySubject(chapters, filter);
  const buckets: Record<SubjectOption | 'Other', Chapter[]> = {
    Science: [],
    Maths: [],
    'Social Science': [],
    Other: [],
  };

  for (const ch of filtered) {
    const category = normalizeSubjectCategory(ch.subject);
    buckets[category].push(ch);
  }

  const order: Array<SubjectOption | 'Other'> =
    filter === 'All'
      ? ['Science', 'Maths', 'Social Science', 'Other']
      : [filter];

  return order
    .filter((subject) => buckets[subject].length > 0)
    .map((subject) => ({
      subject,
      chapters: buckets[subject],
    }));
}

