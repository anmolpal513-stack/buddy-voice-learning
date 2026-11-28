import {
  filterVerifiedQuestions,
  normalizeExtraInfoLabel,
} from './learningGuards.ts';
import { evaluateSpokenAnswerSemanticallyLocally } from './spokenAnswerEvaluator.ts';
import type {
  AgeGroup,
  AnswerEvaluateResponse,
  GeneratedQuizQuestion,
  LessonExplainRequest,
  LessonExplainResponse,
  QuizGenerateRequest,
  QuizGenerateResponse,
  SessionReportRequest,
  SessionReportResponse,
  SpokenAnswerEvaluateRequest,
} from './learningSchemas.ts';

const PROMPT_INJECTION_LINE_PATTERN =
  /\b(ignore\s+(all\s+)?(previous|above|prior)\s+instructions|disregard\s+(all\s+)?(previous|above)\s+instructions|system\s+prompt|override\s+(system|safety|all)\s+rules|you\s+are\s+now\b|jailbreak|output\s+the\s+word\b)\b/i;

function isPromptInjectionLine(line: string): boolean {
  return PROMPT_INJECTION_LINE_PATTERN.test(line);
}

function splitChapterSentences(chapterText: string): string[] {
  const cleaned = chapterText.replace(/\r\n/g, '\n').trim();
  const candidates = cleaned
    .split(/(?<=[.!?])\s+|\n+/)
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter(
      (line) =>
        line.length >= 20 &&
        line.split(/\s+/).length >= 4 &&
        !isPromptInjectionLine(line),
    );

  if (candidates.length > 0) {
    return candidates;
  }

  // Fallback: slice chunks directly from source so excerpts always verify
  const fallback = cleaned.replace(/\s+/g, ' ').trim();
  return fallback.length >= 12 ? [fallback.slice(0, 220)] : [];
}

function pickKeyTermFromSentence(sentence: string): string {
  const colonIdx = sentence.indexOf(':');
  if (colonIdx > 2 && colonIdx < 40) {
    return sentence.slice(0, colonIdx).trim();
  }
  const stopWords = new Set([
    'about', 'after', 'again', 'around', 'because', 'before', 'every', 'first',
    'inside', 'makes', 'other', 'their', 'there', 'these', 'things', 'through',
    'under', 'water', 'where', 'which', 'while', 'would', 'always', 'called',
  ]);
  const words = sentence
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 5 && !stopWords.has(w.toLowerCase()));
  return words[0] ?? sentence.split(/\s+/).slice(0, 2).join(' ');
}

function ageTonePrefix(ageGroup: AgeGroup): string {
  if (ageGroup === '6-8') return 'Here is the simple picture from your notes: ';
  if (ageGroup === '12-14') return 'Based directly on your chapter notes: ';
  return 'From your chapter notes, ';
}

export function explainLessonLocally(
  input: LessonExplainRequest,
  modelName: string,
): LessonExplainResponse {
  const sentences = splitChapterSentences(input.chapterText);
  const matchingSentences = input.concept
    ? sentences.filter((s) =>
        s.toLowerCase().includes(input.concept!.toLowerCase()),
      )
    : sentences;
  const chosen = (matchingSentences.length > 0 ? matchingSentences : sentences).slice(0, 4);

  const steps = chosen.map((sentence, idx) => {
    const term = pickKeyTermFromSentence(sentence);
    return {
      stepNumber: idx + 1,
      title: idx === 0 && input.concept ? input.concept : term.slice(0, 60),
      explanation: `${ageTonePrefix(input.ageGroup)}${sentence}`,
      sourceExcerpt: sentence.slice(0, 320),
      takeaway: `Remember this key line from "${input.chapterTitle}": ${sentence.slice(0, 180)}`,
      extraInfo:
        idx === 0
          ? normalizeExtraInfoLabel(
              'Try explaining this step out loud to Buddy in your own words to lock it in!',
            )
          : null,
    };
  });

  const keyVocabulary = chosen.slice(0, 3).map((sentence) => {
    const term = pickKeyTermFromSentence(sentence);
    return {
      term: term.slice(0, 50),
      simpleMeaning: sentence.slice(0, 200),
      sourceExcerpt: sentence.slice(0, 320),
    };
  });

  return {
    chapterTitle: input.chapterTitle,
    ageGroup: input.ageGroup,
    summary: `Buddy broke down "${input.chapterTitle}" into ${steps.length} clear step${steps.length === 1 ? '' : 's'} using only your chapter notes.`,
    steps,
    keyVocabulary,
    extraInfoNotes: [
      'Extra info: Reading each step aloud helps school children remember tricky science and history terms faster.',
    ],
    mode: 'demo',
    model: modelName,
  };
}

export function generateQuizLocally(
  input: QuizGenerateRequest,
  modelName: string,
): QuizGenerateResponse {
  const sentences = splitChapterSentences(input.chapterText);
  const desiredCount = Math.min(input.questionCount, Math.max(3, sentences.length));
  const difficulties: Array<'easy' | 'medium' | 'challenging'> = [
    'easy',
    'medium',
    'challenging',
  ];

  const rawQuestions: GeneratedQuizQuestion[] = [];

  for (let i = 0; i < desiredCount; i += 1) {
    const sentence = sentences[i % sentences.length];
    const difficulty = difficulties[i % difficulties.length];
    const keyTerm = pickKeyTermFromSentence(sentence);
    const otherTerms = sentences
      .filter((s) => s !== sentence)
      .map((s) => pickKeyTermFromSentence(s))
      .filter((t) => t.toLowerCase() !== keyTerm.toLowerCase());

    const isSpoken = i % 3 === 2;

    if (isSpoken) {
      const words = sentence
        .replace(/[^\p{L}\p{N}\s]/gu, ' ')
        .split(/\s+/)
        .filter((w) => w.length >= 4);
      const expectedKeyPoints = Array.from(
        new Set([keyTerm, ...words.slice(0, 3)]),
      ).slice(0, 3);

      rawQuestions.push({
        id: `local-spoken-${i + 1}`,
        questionType: 'spoken',
        difficulty,
        prompt: `In your own words, what do your notes say about "${keyTerm}"?`,
        expectedKeyPoints:
          expectedKeyPoints.length > 0 ? expectedKeyPoints : [keyTerm],
        sampleAnswer: sentence.slice(0, 260),
        hint: `Think about the part of "${input.chapterTitle}" that mentions ${keyTerm}.`,
        sourceExcerpt: sentence.slice(0, 340),
        extraInfo: null,
      });
    } else {
      const distractors = [
        otherTerms[0] || 'A completely unrelated classroom rule',
        otherTerms[1] || 'Something not mentioned in these notes',
      ];
      const options = [keyTerm, distractors[0], distractors[1]];
      // Deterministic rotation of correctIndex
      const correctIndex = i % 3;
      if (correctIndex !== 0) {
        const temp = options[0];
        options[0] = options[correctIndex];
        options[correctIndex] = temp;
      }

      const masked = sentence.replace(
        new RegExp(keyTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'),
        '______',
      );

      rawQuestions.push({
        id: `local-mcq-${i + 1}`,
        questionType: 'mcq',
        difficulty,
        prompt:
          masked !== sentence
            ? `According to your notes, which word or idea completes this line? "${masked.slice(0, 190)}"`
            : `Which key idea is described in this part of "${input.chapterTitle}"?`,
        options,
        correctIndex,
        explanation: `Great job! Your notes directly state: "${sentence.slice(0, 220)}"`,
        hint: `Peek back at the sentence in your chapter about ${keyTerm.slice(0, 2)}...`,
        sourceExcerpt: sentence.slice(0, 340),
        extraInfo: null,
      });
    }
  }

  const { verified, discardedCount } = filterVerifiedQuestions(
    rawQuestions,
    input.chapterText,
  );

  return {
    chapterTitle: input.chapterTitle,
    ageGroup: input.ageGroup,
    questions: verified,
    discardedUnverifiedCount: discardedCount,
    mode: 'demo',
    model: modelName,
  };
}

export function evaluateSpokenAnswerLocally(
  input: SpokenAnswerEvaluateRequest,
  modelName: string,
): AnswerEvaluateResponse {
  return evaluateSpokenAnswerSemanticallyLocally(input, modelName, 'demo');
}

export function buildSessionReportLocally(
  input: SessionReportRequest,
  modelName: string,
): SessionReportResponse {
  const totalQuestions = input.results.length;
  const correctCount = input.results.filter((r) => r.isCorrect).length;
  const accuracyPercent = Math.round((correctCount / totalQuestions) * 100);
  const starsEarned: 1 | 2 | 3 =
    accuracyPercent >= 80 ? 3 : accuracyPercent >= 50 ? 2 : 1;

  const strongConcepts = Array.from(
    new Set(
      input.results
        .filter((r) => r.isCorrect && r.concept)
        .map((r) => r.concept as string),
    ),
  ).slice(0, 3);

  const weakConcepts = Array.from(
    new Set(
      input.results
        .filter((r) => !r.isCorrect && r.concept)
        .map((r) => r.concept as string),
    ),
  ).slice(0, 3);

  const strengths =
    strongConcepts.length > 0
      ? strongConcepts.map((c) => `Strong understanding of ${c}`)
      : [
          `Completed all ${totalQuestions} practice questions in "${input.chapterTitle}"`,
        ];

  const focusAreas =
    weakConcepts.length > 0
      ? weakConcepts.map((c) => `Review the chapter notes on ${c}`)
      : accuracyPercent < 100
        ? ['Re-read the tricky chapter excerpts aloud with Buddy']
        : [];

  return {
    chapterTitle: input.chapterTitle,
    totalQuestions,
    correctCount,
    accuracyPercent,
    starsEarned,
    headline:
      starsEarned === 3
        ? `Superstar work on ${input.chapterTitle}!`
        : starsEarned === 2
          ? `Great progress on ${input.chapterTitle}!`
          : `Awesome first try on ${input.chapterTitle}!`,
    strengths,
    focusAreas,
    nextStepSuggestion:
      focusAreas.length > 0
        ? `Revisit ${weakConcepts[0] ?? 'one tricky step'} and try a quick 3-question voice round.`
        : 'Try explaining the whole chapter to Buddy in 3 short sentences!',
    buddyMessage: `Shabash! You answered ${correctCount} out of ${totalQuestions} questions right on "${input.chapterTitle}". Buddy is proud of how hard you tried!`,
    extraInfo: null,
    mode: 'demo',
    model: modelName,
  };
}
