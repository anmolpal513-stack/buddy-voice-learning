import { z } from 'zod';

export const AgeGroupSchema = z.enum(['6-8', '9-11', '12-14']);
export type AgeGroup = z.infer<typeof AgeGroupSchema>;

export const LearningLanguageSchema = z.enum(['en-IN', 'hi-IN', 'hinglish']);
export type LearningLanguage = z.infer<typeof LearningLanguageSchema>;

export const LearningDifficultySchema = z.enum(['easy', 'medium', 'challenging']);
export type LearningDifficulty = z.infer<typeof LearningDifficultySchema>;

export const SelectedClassSchema = z.string().trim().min(1).max(40);

export const ConversationTurnSchema = z.object({
  role: z.enum(['child', 'buddy', 'user', 'model']),
  text: z.string().trim().min(1).max(1_000),
});
export type ConversationTurnInput = z.infer<typeof ConversationTurnSchema>;

// ---------------------------------------------------------------------------
// 0. POST /api/buddy/ask & /api/buddy/greet
// ---------------------------------------------------------------------------
export const CustomChapterSummarySchema = z.object({
  id: z.string().trim().min(1).max(120),
  title: z.string().trim().min(1).max(140),
  subject: z.string().trim().min(1).max(60),
  concepts: z.array(z.string().trim().min(1).max(100)).max(12).optional(),
  sourceText: z.string().trim().max(2_000).optional(),
});
export type CustomChapterSummaryInput = z.infer<typeof CustomChapterSummarySchema>;

export const BuddyAskRequestSchema = z.object({
  question: z.string(),
  chapterId: z.string().trim().min(1).max(120).optional(),
  chapterTitle: z.string().trim().min(1).max(140).optional(),
  chapterText: z.string().trim().max(60_000).optional(),
  language: LearningLanguageSchema.default('en-IN'),
  selectedClass: SelectedClassSchema.optional(),
  ageGroup: AgeGroupSchema.optional(),
  conversationTurns: z.array(ConversationTurnSchema).max(30).optional(),
  customChapters: z.array(CustomChapterSummarySchema).max(20).optional(),
});
export type BuddyAskRequest = z.infer<typeof BuddyAskRequestSchema>;

export const BuddyGreetRequestSchema = z.object({
  chapterId: z.string().trim().min(1).max(120).optional(),
  chapterTitle: z.string().trim().min(1).max(140).optional(),
  chapterText: z.string().trim().max(60_000).optional(),
  language: LearningLanguageSchema.default('en-IN'),
  selectedClass: SelectedClassSchema.optional(),
  ageGroup: AgeGroupSchema.optional(),
  conversationTurns: z.array(ConversationTurnSchema).max(30).optional(),
});
export type BuddyGreetRequest = z.infer<typeof BuddyGreetRequestSchema>;

export const BuddyReplyLanguageSchema = z.enum(['hi', 'en', 'hinglish']);
export type BuddyReplyLanguage = z.infer<typeof BuddyReplyLanguageSchema>;

export const BuddyMoodSchema = z.enum(['welcome', 'thinking', 'celebrating']);
export type BuddyMood = z.infer<typeof BuddyMoodSchema>;

export const BuddyStructuredOutputSchema = z.object({
  reply: z.string().trim().min(2).max(1_200),
  language: BuddyReplyLanguageSchema,
  groundedInChapter: z.boolean(),
  usedExtraInfo: z.boolean(),
  followUpQuestion: z
    .union([z.null(), z.string().trim().max(300)])
    .transform((val) => (typeof val === 'string' && val.length === 0 ? null : val)),
  mood: BuddyMoodSchema,
});
export type BuddyStructuredOutput = z.infer<typeof BuddyStructuredOutputSchema>;

// ---------------------------------------------------------------------------
// 1. POST /api/lesson/explain
// ---------------------------------------------------------------------------
export const LessonExplainRequestSchema = z.object({
  chapterId: z.string().trim().min(1).max(120).optional(),
  chapterTitle: z.string().trim().min(2).max(120),
  chapterText: z.string().trim().min(20).max(60_000),
  concept: z.string().trim().min(2).max(120).optional(),
  ageGroup: AgeGroupSchema.default('9-11'),
  selectedClass: SelectedClassSchema.optional(),
  language: LearningLanguageSchema.default('en-IN'),
  conversationTurns: z.array(ConversationTurnSchema).max(30).optional(),
});

export type LessonExplainRequest = z.infer<typeof LessonExplainRequestSchema>;

export const LessonStepOutputSchema = z.object({
  stepNumber: z.number().int().min(1).max(8),
  title: z.string().trim().min(2).max(120),
  explanation: z.string().trim().min(10).max(900),
  sourceExcerpt: z.string().trim().min(8).max(400),
  takeaway: z.string().trim().min(5).max(300),
  extraInfo: z.string().trim().max(300).nullable().optional(),
});

export const LessonVocabularySchema = z.object({
  term: z.string().trim().min(1).max(80),
  simpleMeaning: z.string().trim().min(4).max(300),
  sourceExcerpt: z.string().trim().min(8).max(400),
});

export const LessonExplainModelOutputSchema = z.object({
  chapterTitle: z.string().trim().min(2).max(120),
  ageGroup: AgeGroupSchema,
  summary: z.string().trim().min(10).max(600),
  steps: z.array(LessonStepOutputSchema).min(1).max(6),
  keyVocabulary: z.array(LessonVocabularySchema).max(8).default([]),
  extraInfoNotes: z.array(z.string().trim().min(4).max(300)).max(5).default([]),
});

export type LessonExplainModelOutput = z.infer<typeof LessonExplainModelOutputSchema>;

export interface LessonExplainResponse extends LessonExplainModelOutput {
  mode: 'demo' | 'live';
  model: string;
  cached?: boolean;
  quotaFallback?: boolean;
  demoNotice?: string;
}

// ---------------------------------------------------------------------------
// 2. POST /api/quiz/generate
// ---------------------------------------------------------------------------
export const QuizGenerateRequestSchema = z.object({
  chapterId: z.string().trim().min(1).max(120).optional(),
  chapterTitle: z.string().trim().min(2).max(120),
  chapterText: z.string().trim().min(20).max(60_000),
  concepts: z.array(z.string().trim().min(2).max(80)).max(12).optional(),
  ageGroup: AgeGroupSchema.default('9-11'),
  selectedClass: SelectedClassSchema.optional(),
  language: LearningLanguageSchema.default('en-IN'),
  questionCount: z.number().int().min(3).max(10).default(6),
  conversationTurns: z.array(ConversationTurnSchema).max(30).optional(),
});

export type QuizGenerateRequest = z.infer<typeof QuizGenerateRequestSchema>;

export const McqQuizQuestionSchema = z.object({
  id: z.string().trim().min(1).max(64),
  questionType: z.literal('mcq'),
  difficulty: LearningDifficultySchema,
  prompt: z.string().trim().min(8).max(360),
  options: z.array(z.string().trim().min(1).max(160)).min(3).max(4),
  correctIndex: z.number().int().min(0).max(3),
  explanation: z.string().trim().min(6).max(400),
  hint: z.string().trim().min(4).max(260),
  sourceExcerpt: z.string().trim().min(8).max(420),
  extraInfo: z.string().trim().max(260).nullable().optional(),
});

export const SpokenQuizQuestionSchema = z.object({
  id: z.string().trim().min(1).max(64),
  questionType: z.literal('spoken'),
  difficulty: LearningDifficultySchema,
  prompt: z.string().trim().min(8).max(360),
  expectedKeyPoints: z.array(z.string().trim().min(2).max(140)).min(1).max(5),
  sampleAnswer: z.string().trim().min(6).max(400),
  hint: z.string().trim().min(4).max(260),
  sourceExcerpt: z.string().trim().min(8).max(420),
  extraInfo: z.string().trim().max(260).nullable().optional(),
});

export const GeneratedQuizQuestionSchema = z.discriminatedUnion('questionType', [
  McqQuizQuestionSchema,
  SpokenQuizQuestionSchema,
]);

export type GeneratedQuizQuestion = z.infer<typeof GeneratedQuizQuestionSchema>;

export const QuizGenerateModelOutputSchema = z.object({
  chapterTitle: z.string().trim().min(2).max(120),
  ageGroup: AgeGroupSchema,
  questions: z.array(GeneratedQuizQuestionSchema).min(1).max(12),
});

export type QuizGenerateModelOutput = z.infer<typeof QuizGenerateModelOutputSchema>;

export interface QuizGenerateResponse extends QuizGenerateModelOutput {
  discardedUnverifiedCount: number;
  mode: 'demo' | 'live';
  model: string;
  cached?: boolean;
  quotaFallback?: boolean;
  demoNotice?: string;
}

// ---------------------------------------------------------------------------
// 3. POST /api/answers/evaluate
// ---------------------------------------------------------------------------
const McqAnswerEvaluateRequestSchema = z.object({
  questionType: z.literal('mcq'),
  questionPrompt: z.string().trim().min(4).max(400),
  options: z.array(z.string().trim().min(1).max(180)).min(2).max(6),
  selectedIndex: z.number().int().min(0).max(5),
  correctIndex: z.number().int().min(0).max(5),
  sourceExcerpt: z.string().trim().min(4).max(500),
  explanation: z.string().trim().max(400).optional(),
  hint: z.string().trim().max(300).optional(),
});

const SpokenAnswerEvaluateRequestSchema = z.object({
  questionType: z.literal('spoken'),
  questionPrompt: z.string().trim().min(4).max(400),
  spokenAnswer: z.string().trim().max(1200),
  sourceExcerpt: z.string().trim().min(8).max(500),
  chapterText: z.string().trim().min(20).max(60_000),
  expectedKeyPoints: z.array(z.string().trim().min(2).max(160)).max(8).default([]),
  sampleAnswer: z.string().trim().max(500).optional(),
  transcriptConfidence: z.number().min(0).max(1).optional(),
  ageGroup: AgeGroupSchema.default('9-11'),
  selectedClass: SelectedClassSchema.optional(),
  language: LearningLanguageSchema.default('en-IN'),
  conversationTurns: z.array(ConversationTurnSchema).max(30).optional(),
});

export const AnswerEvaluateRequestSchema = z.discriminatedUnion('questionType', [
  McqAnswerEvaluateRequestSchema,
  SpokenAnswerEvaluateRequestSchema,
]);

export type AnswerEvaluateRequest = z.infer<typeof AnswerEvaluateRequestSchema>;
export type McqAnswerEvaluateRequest = z.infer<typeof McqAnswerEvaluateRequestSchema>;
export type SpokenAnswerEvaluateRequest = z.infer<typeof SpokenAnswerEvaluateRequestSchema>;

export const SpokenAnswerStatusSchema = z.enum([
  'correct',
  'partially_correct',
  'incorrect',
  'unclear',
]);
export type SpokenAnswerStatus = z.infer<typeof SpokenAnswerStatusSchema>;

export const SpokenEvaluationModelOutputSchema = z.object({
  status: SpokenAnswerStatusSchema,
  confidence: z.number().min(0).max(1),
  feedback: z.string().trim().min(6).max(450),
  matchedConcepts: z.array(z.string().trim().min(1).max(140)).max(8).default([]),
  explanation: z.string().trim().min(6).max(500),
  needsClarification: z.boolean(),
  extraInfo: z.string().trim().max(260).nullable().optional(),
});

export type SpokenEvaluationModelOutput = z.infer<typeof SpokenEvaluationModelOutputSchema>;

export interface AnswerEvaluateResponse extends SpokenEvaluationModelOutput {
  isCorrect: boolean;
  score: number;
  canRetry: boolean;
  questionType: 'mcq' | 'spoken';
  scoredBy: 'local' | 'gemini';
  sourceExcerpt: string;
  mode: 'demo' | 'live';
  model: string;
  quotaFallback?: boolean;
  demoNotice?: string;
}

// ---------------------------------------------------------------------------
// 4. POST /api/session/report
// ---------------------------------------------------------------------------
export const SessionQuestionResultSchema = z.object({
  questionId: z.string().trim().min(1).max(64),
  questionType: z.enum(['mcq', 'spoken']),
  difficulty: LearningDifficultySchema,
  concept: z.string().trim().min(1).max(100).optional(),
  isCorrect: z.boolean(),
  score: z.number().min(0).max(100).optional(),
});

export const SessionReportRequestSchema = z.object({
  chapterTitle: z.string().trim().min(2).max(120),
  chapterText: z.string().trim().max(60_000).optional(),
  ageGroup: AgeGroupSchema.default('9-11'),
  selectedClass: SelectedClassSchema.optional(),
  language: LearningLanguageSchema.default('en-IN'),
  conversationTurns: z.array(ConversationTurnSchema).max(30).optional(),
  results: z.array(SessionQuestionResultSchema).min(1).max(50),
});

export type SessionReportRequest = z.infer<typeof SessionReportRequestSchema>;

export const SessionReportModelOutputSchema = z.object({
  headline: z.string().trim().min(4).max(140),
  strengths: z.array(z.string().trim().min(4).max(200)).min(1).max(4),
  focusAreas: z.array(z.string().trim().min(4).max(200)).max(4).default([]),
  nextStepSuggestion: z.string().trim().min(6).max(260),
  buddyMessage: z.string().trim().min(8).max(360),
  extraInfo: z.string().trim().max(260).nullable().optional(),
});

export type SessionReportModelOutput = z.infer<typeof SessionReportModelOutputSchema>;

export interface SessionReportResponse extends SessionReportModelOutput {
  chapterTitle: string;
  totalQuestions: number;
  correctCount: number;
  accuracyPercent: number;
  starsEarned: 1 | 2 | 3;
  mode: 'demo' | 'live';
  model: string;
  quotaFallback?: boolean;
  demoNotice?: string;
}
