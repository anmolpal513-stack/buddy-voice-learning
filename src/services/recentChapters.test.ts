import test from 'node:test';
import assert from 'node:assert/strict';
import { CHAPTER_LIST } from '../data/chapters';
import {
  formatStudiedAgo,
  parseRecentChapterRecords,
  resolveRecentlyStudiedCards,
  upsertRecentChapterRecord,
} from './recentChapters';

test('resolveRecentlyStudiedCards falls back to sample chapters when history is empty', () => {
  const resolved = resolveRecentlyStudiedCards([], CHAPTER_LIST, 1_700_000_000_000);
  assert.equal(resolved.hasRealHistory, false);
  assert.equal(resolved.items.length, CHAPTER_LIST.length);
  assert.equal(resolved.items[0].isRealHistory, false);
  assert.equal(resolved.items[0].statusLabel, 'Sample chapter');
});

test('resolveRecentlyStudiedCards returns real studied chapters ordered by recency', () => {
  const now = 1_700_000_600_000;
  const records = [
    { chapterId: 'photosynthesis', studiedAt: now - 30_000 },
    { chapterId: 'unknown-chapter', studiedAt: now },
  ];
  const resolved = resolveRecentlyStudiedCards(records, CHAPTER_LIST, now);
  assert.equal(resolved.hasRealHistory, true);
  assert.equal(resolved.items.length, 1);
  assert.equal(resolved.items[0].chapter.id, 'photosynthesis');
  assert.equal(resolved.items[0].statusLabel, 'Studied just now');
});

test('upsertRecentChapterRecord deduplicates and moves latest chapter to top', () => {
  const first = upsertRecentChapterRecord([], 'photosynthesis', 1000);
  const second = upsertRecentChapterRecord(first, 'water-cycle', 2000);
  const third = upsertRecentChapterRecord(second, 'photosynthesis', 3000);

  assert.deepEqual(
    third.map((r) => r.chapterId),
    ['photosynthesis', 'water-cycle'],
  );
  assert.equal(third[0].studiedAt, 3000);
});

test('parseRecentChapterRecords safely handles malformed JSON and formats relative times', () => {
  assert.deepEqual(parseRecentChapterRecords('not-json'), []);
  assert.deepEqual(parseRecentChapterRecords(null), []);
  assert.equal(formatStudiedAgo(10_000, 10_000 + 5 * 60_000), 'Studied 5 min ago');
  assert.equal(formatStudiedAgo(10_000, 10_000 + 2 * 3_600_000), 'Studied 2 hrs ago');
});
