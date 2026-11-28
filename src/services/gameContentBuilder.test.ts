import test from 'node:test';
import assert from 'node:assert/strict';
import { CHAPTER_LIST } from '../data/chapters.ts';
import {
  buildStarCollectorRound,
  buildTrueFalseDashRound,
  matchSpokenOptionShortcut,
  parseTrueFalseVoiceAnswer,
} from './gameContentBuilder.ts';

test('buildStarCollectorRound creates 5 chapter-grounded questions per level for all 12 sample chapters', () => {
  assert.equal(CHAPTER_LIST.length, 12);

  for (const chapter of CHAPTER_LIST) {
    const chapterPrompts = new Set(chapter.quiz.map((q) => q.prompt));

    for (const level of [1, 2, 3]) {
      const round = buildStarCollectorRound(chapter, level);
      assert.equal(round.length, 5, `${chapter.title} L${level} should have 5 questions`);
      for (const q of round) {
        assert.ok(
          chapterPrompts.has(q.prompt),
          `${chapter.title} Star Collector question "${q.prompt}" must belong to active chapter`,
        );
        assert.ok(q.prompt.length >= 8);
        assert.ok(q.options.length >= 3);
        assert.ok(q.correctIndex >= 0 && q.correctIndex < q.options.length);
        assert.ok(q.sourceExcerpt.length >= 10);
      }
    }
  }
});

test('buildTrueFalseDashRound creates balanced 5-statement rounds from each chapter’s curated True/False statements for all 12 chapters', () => {
  for (const chapter of CHAPTER_LIST) {
    const curatedStatements = new Set(
      (chapter.trueFalseStatements ?? []).map((item) => item.statement),
    );
    assert.equal(curatedStatements.size, 6);

    const round = buildTrueFalseDashRound(chapter, 1);
    assert.equal(round.length, 5, `${chapter.title} T/F Dash should have 5 statements`);
    assert.ok(round.some((item) => item.isTrue), `${chapter.title} needs True statements`);
    assert.ok(round.some((item) => !item.isTrue), `${chapter.title} needs False statements`);

    for (const item of round) {
      assert.ok(
        curatedStatements.has(item.statement),
        `${chapter.title} T/F statement must come from active chapter`,
      );
      assert.ok(item.statement.length >= 10);
      assert.ok(item.friendlyExplanation.length >= 10);
      assert.ok(item.sourceExcerpt.length >= 10);
    }
  }
});

test('parseTrueFalseVoiceAnswer recognizes English, Hindi, Hinglish and returns null when unclear', () => {
  assert.equal(parseTrueFalseVoiceAnswer('True!'), true);
  assert.equal(parseTrueFalseVoiceAnswer('Yes, that is right'), true);
  assert.equal(parseTrueFalseVoiceAnswer('Haan bilkul sahi hai'), true);
  assert.equal(parseTrueFalseVoiceAnswer('सही है'), true);

  assert.equal(parseTrueFalseVoiceAnswer('False'), false);
  assert.equal(parseTrueFalseVoiceAnswer('No, that is not true'), false);
  assert.equal(parseTrueFalseVoiceAnswer('Nahi ye galat hai'), false);
  assert.equal(parseTrueFalseVoiceAnswer('गलत'), false);

  assert.equal(parseTrueFalseVoiceAnswer('umm maybe I am not sure'), null);
  assert.equal(parseTrueFalseVoiceAnswer(''), null);
});

test('matchSpokenOptionShortcut matches option letter or clear option label', () => {
  const options = ['Warm sunlight', 'Chlorophyll', 'Oxygen'];
  assert.equal(matchSpokenOptionShortcut('option B', options), 1);
  assert.equal(matchSpokenOptionShortcut('I think it is chlorophyll', options), 1);
  assert.equal(matchSpokenOptionShortcut('a', options), 0);
  assert.equal(matchSpokenOptionShortcut('maybe plants eat water', options), null);
});
