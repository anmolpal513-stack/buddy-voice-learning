import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDemoBuddyReply,
  calculateQuizProgress,
  DEFAULT_GEMINI_MODEL,
  isLiveModeAvailable,
  resolveModelName,
  resolveRuntimeMode,
  validateBuddyQuestion,
} from './demoResponder.ts';
import { hasForcedRedirectSentence } from './chapterMatcher.ts';
import {
  findChapterById,
  FOOD_CHAIN_CHAPTER,
  INDIAN_MONUMENTS_CHAPTER,
  MAPS_AND_DIRECTIONS_CHAPTER,
  PERCENTAGE_CHAPTER,
  PHOTOSYNTHESIS_CHAPTER,
  RIVERS_OF_INDIA_CHAPTER,
} from '../data/chapters.ts';

test('runtime mode falls back to demo when API key is missing or placeholder', () => {
  assert.equal(isLiveModeAvailable(undefined), false);
  assert.equal(isLiveModeAvailable(''), false);
  assert.equal(isLiveModeAvailable('   '), false);
  assert.equal(isLiveModeAvailable('MY_GEMINI_API_KEY'), false);
  assert.equal(resolveRuntimeMode(undefined), 'demo');
  assert.equal(resolveRuntimeMode('real-secret-token'), 'live');
});

test('model name defaults cleanly when env variable is absent', () => {
  assert.equal(resolveModelName(undefined), DEFAULT_GEMINI_MODEL);
  assert.equal(resolveModelName('   '), DEFAULT_GEMINI_MODEL);
  assert.equal(resolveModelName('gemini-4-hydrogen'), 'gemini-4-hydrogen');
});

test('validateBuddyQuestion enforces non-empty string and length bounds', () => {
  assert.equal(validateBuddyQuestion(null).ok, false);
  assert.equal(validateBuddyQuestion('   ').ok, false);
  assert.equal(validateBuddyQuestion('a').ok, false);
  assert.equal(validateBuddyQuestion('x'.repeat(301)).ok, false);

  const valid = validateBuddyQuestion('  Why   are leaves green?  ');
  assert.equal(valid.ok, true);
  assert.equal(valid.sanitized, 'Why are leaves green?');
});

test('buildDemoBuddyReply answers strictly from the active chapter across Science, Maths, and Social Science', () => {
  // Photosynthesis when active
  const greenReply = buildDemoBuddyReply('Why are leaves green?', {
    chapterId: PHOTOSYNTHESIS_CHAPTER.id,
  });
  assert.equal(greenReply.groundedInChapter, true);
  assert.match(greenReply.reply.toLowerCase(), /chlorophyll/);

  const foodReply = buildDemoBuddyReply('What food do plants make during photosynthesis?', {
    chapterId: PHOTOSYNTHESIS_CHAPTER.id,
  });
  assert.equal(foodReply.groundedInChapter, true);
  assert.match(foodReply.reply.toLowerCase(), /glucose/);

  // Indian Monuments when active
  const tajReply = buildDemoBuddyReply('Why is the Taj Mahal famous?', {
    chapterId: INDIAN_MONUMENTS_CHAPTER.id,
  });
  assert.equal(tajReply.groundedInChapter, true);
  assert.match(tajReply.reply.toLowerCase(), /marble|shah jahan/);

  // Percentage when active
  const pctReply = buildDemoBuddyReply('What does percent mean?', {
    chapterId: PERCENTAGE_CHAPTER.id,
  });
  assert.equal(pctReply.groundedInChapter, true);
  assert.match(pctReply.reply.toLowerCase(), /100|hundred/);

  // Food Chain when active
  const chainReply = buildDemoBuddyReply('Why are decomposers important in a food chain?', {
    chapterId: FOOD_CHAIN_CHAPTER.id,
  });
  assert.equal(chainReply.groundedInChapter, true);
  assert.match(chainReply.reply.toLowerCase(), /bacteria|fungi|nutrients/);

  // Rivers of India when active
  const riverReply = buildDemoBuddyReply('Which rivers flow west into the Arabian Sea?', {
    chapterId: RIVERS_OF_INDIA_CHAPTER.id,
  });
  assert.equal(riverReply.groundedInChapter, true);
  assert.match(riverReply.reply.toLowerCase(), /narmada|tapi/);

  // Maps and Directions when active
  const mapReply = buildDemoBuddyReply('What are the four cardinal directions?', {
    chapterId: MAPS_AND_DIRECTIONS_CHAPTER.id,
  });
  assert.equal(mapReply.groundedInChapter, true);
  assert.match(mapReply.reply.toLowerCase(), /north.*south.*east.*west/i);
});

test('buildDemoBuddyReply offers a chapter switch for another chapter and short Extra info with no forced redirect for unrelated questions', () => {
  // Asking a Photosynthesis question while Indian Monuments is active must NOT answer about chlorophyll;
  // instead it replies in one short sentence and offers to switch to Photosynthesis.
  const crossChapter = buildDemoBuddyReply('Why are leaves green?', {
    chapterId: INDIAN_MONUMENTS_CHAPTER.id,
  });
  assert.equal(crossChapter.groundedInChapter, false);
  assert.equal(crossChapter.usedExtraInfo, false);
  assert.equal(crossChapter.mood, 'thinking');
  assert.equal(crossChapter.followUpQuestion, null);
  assert.equal(crossChapter.offerReturnToChapter, false);
  assert.doesNotMatch(crossChapter.reply.toLowerCase(), /chlorophyll/);
  assert.equal(crossChapter.suggestedChapterSwitch?.chapterId, PHOTOSYNTHESIS_CHAPTER.id);
  assert.equal(crossChapter.suggestedChapterSwitch?.chapterTitle, PHOTOSYNTHESIS_CHAPTER.title);

  // Asking an unrelated question while Percentage is active returns short Extra info (<= 2 sentences),
  // sets offerReturnToChapter=true, and NEVER adds a forced redirect follow-up.
  const cricketInPct = buildDemoBuddyReply('Who won the cricket World Cup in 2011?', {
    chapterId: PERCENTAGE_CHAPTER.id,
  });
  assert.equal(cricketInPct.groundedInChapter, false);
  assert.equal(cricketInPct.usedExtraInfo, true);
  assert.equal(cricketInPct.suggestedChapterSwitch ?? null, null);
  assert.equal(cricketInPct.followUpQuestion, null);
  assert.equal(cricketInPct.offerReturnToChapter, true);
  assert.equal(hasForcedRedirectSentence(cricketInPct.reply), false);
  const cricketSentences = cricketInPct.reply
    .split(/(?<=[.!?।])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  assert.ok(cricketSentences.length <= 2, `Expected <= 2 sentences, got ${cricketSentences.length}`);

  // Calling with NO chapter context must NOT leak chlorophyll facts from Photosynthesis
  const noContext = buildDemoBuddyReply('Why are leaves green?');
  assert.equal(noContext.groundedInChapter, false);
  assert.doesNotMatch(noContext.reply.toLowerCase(), /chlorophyll/);
  assert.equal(noContext.followUpQuestion, null);
});

test('Chapter lookup and quiz progress calculation work deterministically', () => {
  assert.equal(findChapterById('photosynthesis')?.title, 'Photosynthesis');
  assert.equal(findChapterById('indian-monuments')?.title, 'Indian Monuments');
  assert.equal(findChapterById('basic-geometry')?.title, 'Basic Geometry');
  assert.equal(findChapterById('non-existent'), undefined);
  assert.equal(PHOTOSYNTHESIS_CHAPTER.steps.length, 4);

  const partial = calculateQuizProgress(
    { 'q-energy-source': 0 },
    PHOTOSYNTHESIS_CHAPTER.quiz,
  );
  assert.deepEqual(partial, {
    answeredCount: 1,
    correctCount: 1,
    totalCount: PHOTOSYNTHESIS_CHAPTER.quiz.length,
    isComplete: false,
  });

  const allCorrect: Record<string, number> = {};
  for (const q of PHOTOSYNTHESIS_CHAPTER.quiz) {
    allCorrect[q.id] = q.correctIndex;
  }
  const complete = calculateQuizProgress(allCorrect, PHOTOSYNTHESIS_CHAPTER.quiz);
  assert.deepEqual(complete, {
    answeredCount: PHOTOSYNTHESIS_CHAPTER.quiz.length,
    correctCount: PHOTOSYNTHESIS_CHAPTER.quiz.length,
    totalCount: PHOTOSYNTHESIS_CHAPTER.quiz.length,
    isComplete: true,
  });
});
