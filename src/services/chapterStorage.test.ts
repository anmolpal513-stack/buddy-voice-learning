import test from 'node:test';
import assert from 'node:assert/strict';
import { CHAPTER_LIST } from '../data/chapters.ts';
import { buildCustomChapterFromDraft } from './chapterExtractor.ts';
import {
  mergeChaptersCatalog,
  parseCustomChapters,
  upsertCustomChapterList,
} from './chapterStorage.ts';

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

test('all 12 built-in sample chapters meet the full Class 6-8 schema (250-350 words, 5 concepts, 10 questions 4e/4m/2c, 6 T/F, 5 FAQs)', () => {
  assert.equal(CHAPTER_LIST.length, 12);
  assert.deepEqual(
    CHAPTER_LIST.map((c) => c.id),
    [
      'photosynthesis',
      'solar-system',
      'water-cycle',
      'food-chain',
      'parts-of-a-plant',
      'states-of-matter',
      'fractions-class-6',
      'percentage',
      'basic-geometry',
      'indian-monuments',
      'rivers-of-india',
      'maps-and-directions',
    ],
  );

  for (const chapter of CHAPTER_LIST) {
    assert.ok(chapter.title.trim().length > 2, `${chapter.id} missing title`);
    assert.ok(chapter.subject.trim().length > 2, `${chapter.id} missing subject`);
    assert.ok(
      chapter.classLevel && /Class\s+[678]/.test(chapter.classLevel),
      `${chapter.title} missing valid classLevel (got ${String(chapter.classLevel)})`,
    );

    const words = countWords(chapter.sourceText ?? '');
    assert.ok(
      words >= 250 && words <= 350,
      `${chapter.title} sourceText should be 250-350 words, got ${words}`,
    );

    assert.equal(
      chapter.concepts.length,
      5,
      `${chapter.title} should have 5 key concepts, got ${chapter.concepts.length}`,
    );

    assert.equal(
      chapter.conceptExplanations?.length,
      5,
      `${chapter.title} should have 5 kid-friendly concept explanations`,
    );
    for (const item of chapter.conceptExplanations ?? []) {
      assert.ok(item.concept.trim().length > 2);
      assert.ok(item.explanation.trim().length > 20);
    }

    assert.equal(
      chapter.quiz.length,
      10,
      `${chapter.title} should have 10 quiz questions, got ${chapter.quiz.length}`,
    );

    const easyCount = chapter.quiz.filter((q) => q.difficulty === 'easy').length;
    const mediumCount = chapter.quiz.filter((q) => q.difficulty === 'medium').length;
    const challengeCount = chapter.quiz.filter((q) => q.difficulty === 'challenge').length;
    assert.equal(easyCount, 4, `${chapter.title} should have 4 easy questions`);
    assert.equal(mediumCount, 4, `${chapter.title} should have 4 medium questions`);
    assert.equal(challengeCount, 2, `${chapter.title} should have 2 challenging questions`);

    for (const q of chapter.quiz) {
      assert.ok(
        q.sourceExcerpt.trim().length > 15,
        `${chapter.title} question ${q.id} missing sourceExcerpt`,
      );
      assert.ok(q.correctIndex >= 0 && q.correctIndex < q.options.length);
    }

    assert.equal(
      chapter.trueFalseStatements?.length,
      6,
      `${chapter.title} should have 6 True/False statements`,
    );
    const trueCount = (chapter.trueFalseStatements ?? []).filter((s) => s.isTrue).length;
    const falseCount = (chapter.trueFalseStatements ?? []).filter((s) => !s.isTrue).length;
    assert.equal(trueCount, 3, `${chapter.title} should have 3 True statements`);
    assert.equal(falseCount, 3, `${chapter.title} should have 3 False statements`);

    assert.equal(
      chapter.faqs?.length,
      5,
      `${chapter.title} should have 5 short FAQs`,
    );
    for (const faq of chapter.faqs ?? []) {
      assert.ok(faq.question.trim().endsWith('?'), `${chapter.title} FAQ should be a question`);
      assert.ok(faq.answer.trim().length > 15, `${chapter.title} FAQ answer too short`);
    }
  }
});

test('custom chapter storage parses defensively and merges cleanly with all 12 sample chapters', () => {
  assert.deepEqual(parseCustomChapters(null), []);
  assert.deepEqual(parseCustomChapters('corrupted-json'), []);

  const custom = buildCustomChapterFromDraft({
    title: 'Force and Friction',
    subject: 'Science',
    summary: 'Friction slows sliding objects and helps our shoes grip the road.',
    concepts: ['Force', 'Friction', 'Grip'],
    sourceText:
      'Force is a push or pull. Friction slows sliding objects and helps our shoes grip the playground road.',
    now: 1_700_000_000_000,
  });

  const saved = upsertCustomChapterList([], custom);
  const roundTripped = parseCustomChapters(JSON.stringify(saved));
  assert.equal(roundTripped.length, 1);
  assert.equal(roundTripped[0].title, 'Force and Friction');

  const merged = mergeChaptersCatalog(CHAPTER_LIST, roundTripped);
  assert.equal(merged.length, 13);
  assert.equal(merged[0].id, custom.id);
});
