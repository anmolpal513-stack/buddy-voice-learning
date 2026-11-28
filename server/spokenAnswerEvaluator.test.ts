import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SPOKEN_EVAL_REFERENCE,
  SPOKEN_EVALUATOR_TEST_CASES,
} from '../src/data/spokenEvaluatorTestCases.ts';
import { SpokenEvaluationModelOutputSchema } from './learningSchemas.ts';
import {
  assessTranscriptClarity,
  enforceSpokenEvaluationInvariants,
  evaluateSpokenAnswerSemanticallyLocally,
  pickCoreSpokenEvaluationJson,
} from './spokenAnswerEvaluator.ts';

test('all 12 curated spoken-answer test cases evaluate to expected status and schema', () => {
  assert.ok(SPOKEN_EVALUATOR_TEST_CASES.length >= 10);

  for (const tc of SPOKEN_EVALUATOR_TEST_CASES) {
    const result = evaluateSpokenAnswerSemanticallyLocally(
      {
        questionType: 'spoken',
        questionPrompt: SPOKEN_EVAL_REFERENCE.questionPrompt,
        spokenAnswer: tc.spokenAnswer,
        sourceExcerpt: SPOKEN_EVAL_REFERENCE.sourceExcerpt,
        chapterText: SPOKEN_EVAL_REFERENCE.chapterText,
        expectedKeyPoints: SPOKEN_EVAL_REFERENCE.expectedKeyPoints,
        sampleAnswer: SPOKEN_EVAL_REFERENCE.sampleAnswer,
        transcriptConfidence: tc.transcriptConfidence,
        ageGroup: '9-11',
        language: tc.language,
      },
      'local-semantic-evaluator',
      'demo',
    );

    const parsed = SpokenEvaluationModelOutputSchema.safeParse(result);
    assert.equal(parsed.success, true, `Schema failed for ${tc.id}`);

    const coreJson = pickCoreSpokenEvaluationJson(result);
    assert.deepEqual(
      Object.keys(coreJson).sort(),
      ['confidence', 'explanation', 'feedback', 'matchedConcepts', 'needsClarification', 'status'],
    );
    assert.ok(coreJson.confidence >= 0 && coreJson.confidence <= 1);
    assert.equal(
      coreJson.status,
      tc.expectedStatus,
      `[${tc.id}] "${tc.spokenAnswer}" expected "${tc.expectedStatus}" but got "${coreJson.status}" (matched: ${coreJson.matchedConcepts.join(', ')})`,
    );
    assert.equal(
      coreJson.needsClarification,
      tc.expectedNeedsClarification,
      `[${tc.id}] expected needsClarification=${tc.expectedNeedsClarification}`,
    );

    // Never scold
    assert.equal(
      /\b(stupid|dumb|wrong answer|you failed|terrible|bad job)\b/i.test(coreJson.feedback),
      false,
      `[${tc.id}] feedback must never scold: ${coreJson.feedback}`,
    );

    // Wrong and partial answers always offer a retry
    if (coreJson.status === 'incorrect' || coreJson.status === 'partially_correct') {
      assert.equal(result.canRetry, true, `[${tc.id}] should allow retry`);
    }
  }
});

test('low confidence or ambiguous transcripts ALWAYS become unclear and NEVER incorrect', () => {
  const lowConf = assessTranscriptClarity('plants use sunlight and water', 0.38);
  assert.equal(lowConf.isUnclear, true);

  const empty = assessTranscriptClarity('   ', 0.9);
  assert.equal(empty.isUnclear, true);

  const fillerOnly = assessTranscriptClarity('umm... hmm idk', 0.85);
  assert.equal(fillerOnly.isUnclear, true);

  // Even if an upstream AI model wrongly returns status="incorrect" with low confidence,
  // enforceSpokenEvaluationInvariants MUST coerce it to "unclear" + needsClarification=true.
  const coerced = enforceSpokenEvaluationInvariants(
    {
      status: 'incorrect',
      confidence: 0.35,
      feedback: 'You are completely wrong and stupid.',
      matchedConcepts: [],
      explanation: 'Plants need sunlight.',
      needsClarification: false,
      extraInfo: null,
    },
    {
      questionType: 'spoken',
      questionPrompt: SPOKEN_EVAL_REFERENCE.questionPrompt,
      spokenAnswer: 'sun... uh...',
      sourceExcerpt: SPOKEN_EVAL_REFERENCE.sourceExcerpt,
      chapterText: SPOKEN_EVAL_REFERENCE.chapterText,
      expectedKeyPoints: SPOKEN_EVAL_REFERENCE.expectedKeyPoints,
      transcriptConfidence: 0.4,
      ageGroup: '9-11',
      language: 'en-IN',
    },
  );

  assert.equal(coerced.status, 'unclear');
  assert.equal(coerced.needsClarification, true);
  assert.equal(/stupid|completely wrong/i.test(coerced.feedback), false);
});
