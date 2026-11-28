import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BASIC_GEOMETRY_CHAPTER,
  CHAPTER_LIST,
  FRACTIONS_CHAPTER,
  PERCENTAGE_CHAPTER,
} from '../data/chapters.ts';
import {
  evaluateMathAnswerLocally,
  parseMathNumberOrFraction,
} from './mathEvaluator.ts';
import {
  countChaptersBySubject,
  filterChaptersBySubject,
  groupChaptersBySubject,
  normalizeSubjectCategory,
} from './subjects.ts';

test('parses digits, units, and spoken number words in English, Hindi, and Hinglish', () => {
  const inputs: Array<[string, number, number]> = [
    ['5', 5, 1],
    ['five', 5, 1],
    ['paanch', 5, 1],
    ['panch', 5, 1],
    ['पांच', 5, 1],
    ['पाँच', 5, 1],
    ['५', 5, 1],
    ['The answer is five', 5, 1],
    ['Mera jawab paanch hai', 5, 1],
    ['six', 6, 1],
    ['chhe', 6, 1],
    ['छह', 6, 1],
    ['four', 4, 1],
    ['chaar', 4, 1],
    ['चार', 4, 1],
    ['two', 2, 1],
    ['do', 2, 1],
    ['दो', 2, 1],
    ['twenty four', 24, 1],
    ['75%', 75, 1],
    ['80 percent', 80, 1],
    ['90°', 90, 1],
    ['180 degrees', 180, 1],
    ['20 cm', 20, 1],
    ['₹400', 400, 1],
    ['400 rupees', 400, 1],
    ['0.45', 9, 20],
  ];

  for (const [raw, expectedNum, expectedDen] of inputs) {
    const parsed = parseMathNumberOrFraction(raw);
    assert.ok(parsed, `Expected "${raw}" to parse as ${expectedNum}/${expectedDen}`);
    assert.equal(parsed.num, expectedNum, `Wrong numerator for "${raw}"`);
    assert.equal(parsed.den, expectedDen, `Wrong denominator for "${raw}"`);
  }
});

test('parses simple fractions in digits, English, Hindi, and Hinglish', () => {
  const fractionInputs: Array<[string, number, number]> = [
    ['3/4', 3, 4],
    ['3 by 4', 3, 4],
    ['three by four', 3, 4],
    ['three over four', 3, 4],
    ['three fourths', 3, 4],
    ['three quarters', 3, 4],
    ['three out of four', 3, 4],
    ['teen bata chaar', 3, 4],
    ['teen batta char', 3, 4],
    ['तीन बटा चार', 3, 4],
    ['pauna', 3, 4],
    ['aadha', 1, 2],
    ['a half', 1, 2],
    ['one half', 1, 2],
    ['5 by 8', 5, 8],
    ['paanch bata aath', 5, 8],
    ['दो बटा तीन', 2, 3],
    ['1 1/2', 3, 2],
    ['one and a half', 3, 2],
  ];

  for (const [raw, expectedNum, expectedDen] of fractionInputs) {
    const parsed = parseMathNumberOrFraction(raw);
    assert.ok(parsed, `Expected "${raw}" to parse as ${expectedNum}/${expectedDen}`);
    assert.equal(parsed.num, expectedNum, `Wrong numerator for "${raw}"`);
    assert.equal(parsed.den, expectedDen, `Wrong denominator for "${raw}"`);
  }
});

test('evaluates Maths answers locally across Fractions, Percentage, and Basic Geometry', () => {
  const workedSteps = [
    'Count total equal slices: 4.',
    'Count slices eaten: 3.',
    'Write numerator over denominator: 3/4.',
  ];

  const correctHinglish = evaluateMathAnswerLocally({
    studentAnswer: 'teen bata chaar',
    expectedAnswer: '3/4',
    workedSteps,
  });
  assert.equal(correctHinglish.status, 'correct');
  assert.equal(correctHinglish.isCorrect, true);
  assert.equal(correctHinglish.scoredBy, 'local');

  const pctCorrect = evaluateMathAnswerLocally({
    studentAnswer: '75%',
    expectedAnswer: '75',
    workedSteps: ['Multiply 3/4 by 100 to get 75%.'],
  });
  assert.equal(pctCorrect.isCorrect, true);
  assert.equal(pctCorrect.scoredBy, 'local');

  const geoCorrect = evaluateMathAnswerLocally({
    studentAnswer: '90 degrees',
    expectedAnswer: '90',
    workedSteps: ['A right angle measures 90°.'],
  });
  assert.equal(geoCorrect.isCorrect, true);
  assert.equal(geoCorrect.scoredBy, 'local');

  const wrongResult = evaluateMathAnswerLocally({
    studentAnswer: '1 by 4',
    expectedAnswer: '3/4',
    workedSteps,
  });
  assert.equal(wrongResult.status, 'incorrect');
  assert.equal(wrongResult.isCorrect, false);
  assert.equal(wrongResult.scoredBy, 'local');
  assert.deepEqual(wrongResult.workedSteps, workedSteps);
  assert.doesNotMatch(wrongResult.feedback, /wrong!|bad|stupid|terrible/i);

  const unsimplifiedResult = evaluateMathAnswerLocally({
    studentAnswer: '6/8',
    expectedAnswer: '3/4',
    requireSimplified: true,
    workedSteps,
  });
  assert.equal(unsimplifiedResult.status, 'partially_correct');
  assert.equal(unsimplifiedResult.scoredBy, 'local');
  assert.equal(unsimplifiedResult.workedSteps.length, 3);

  const unclearResult = evaluateMathAnswerLocally({
    studentAnswer: 'umm maybe paratha',
    expectedAnswer: '3/4',
    workedSteps,
  });
  assert.equal(unclearResult.status, 'unclear');
  assert.equal(unclearResult.needsClarification, true);
});

test('all 3 Maths chapters have 10 locally evaluable numeric questions and subject grouping/filtering works for all 12 chapters', () => {
  const mathsSampleChapters = [
    FRACTIONS_CHAPTER,
    PERCENTAGE_CHAPTER,
    BASIC_GEOMETRY_CHAPTER,
  ];

  for (const chapter of mathsSampleChapters) {
    assert.equal(chapter.subject, 'Maths');
    assert.equal(chapter.quiz.length, 10);

    for (const q of chapter.quiz) {
      assert.ok(q.numericAnswer, `Question ${q.id} should define numericAnswer`);
      assert.ok(
        q.workedSteps && q.workedSteps.length >= 2,
        `Question ${q.id} should define worked step-by-step explanation`,
      );
      const parsedExpected = parseMathNumberOrFraction(q.numericAnswer);
      assert.ok(parsedExpected, `Expected numericAnswer ${q.numericAnswer} to be parseable`);

      // Also verify the correct MCQ option text parses to the same numeric value!
      const correctOptionText = q.options[q.correctIndex];
      const evalOption = evaluateMathAnswerLocally({
        studentAnswer: correctOptionText,
        expectedAnswer: q.numericAnswer,
        requireSimplified: q.requireSimplified,
        workedSteps: q.workedSteps,
      });
      assert.equal(
        evalOption.isCorrect,
        true,
        `Question ${q.id} correct option "${correctOptionText}" must evaluate true against "${q.numericAnswer}"`,
      );
    }
  }

  assert.equal(normalizeSubjectCategory('Maths'), 'Maths');
  assert.equal(normalizeSubjectCategory('Mathematics'), 'Maths');
  assert.equal(normalizeSubjectCategory('Science'), 'Science');
  assert.equal(normalizeSubjectCategory('Social Science'), 'Social Science');
  assert.equal(normalizeSubjectCategory('History'), 'Social Science');

  const scienceChapters = filterChaptersBySubject(CHAPTER_LIST, 'Science');
  const mathsChapters = filterChaptersBySubject(CHAPTER_LIST, 'Maths');
  const sstChapters = filterChaptersBySubject(CHAPTER_LIST, 'Social Science');

  assert.equal(scienceChapters.length, 6);
  assert.equal(mathsChapters.length, 3);
  assert.equal(sstChapters.length, 3);

  const counts = countChaptersBySubject(CHAPTER_LIST);
  assert.equal(counts.All, 12);
  assert.equal(counts.Science, 6);
  assert.equal(counts.Maths, 3);
  assert.equal(counts['Social Science'], 3);

  const allGroups = groupChaptersBySubject(CHAPTER_LIST, 'All');
  assert.deepEqual(
    allGroups.map((g) => g.subject),
    ['Science', 'Maths', 'Social Science'],
  );
  assert.equal(allGroups[0].chapters.length, 6);
  assert.equal(allGroups[1].chapters.length, 3);
  assert.equal(allGroups[2].chapters.length, 3);

  const mathsOnlyGroups = groupChaptersBySubject(CHAPTER_LIST, 'Maths');
  assert.equal(mathsOnlyGroups.length, 1);
  assert.equal(mathsOnlyGroups[0].subject, 'Maths');
  assert.equal(mathsOnlyGroups[0].chapters.length, 3);
});
