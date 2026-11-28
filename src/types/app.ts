export type AppRoute =
  | '/'
  | '/play'
  | '/progress'
  | '/parent'
  | '/settings'
  | '/upload-notes'
  | '/enter-topic'
  | '/dev/spoken-evaluator'
  | '/dev/buddy-tests'
  | `/chapter/${string}`;

export type BuddyExpression = 'welcome' | 'listening' | 'thinking' | 'celebrating';
export type BuddyMood = 'welcome' | 'thinking' | 'celebrating';
export type BuddyReplyLanguage = 'hi' | 'en' | 'hinglish';

export type RuntimeMode = 'demo' | 'live';

export type QuestionDifficulty = 'easy' | 'medium' | 'challenge';

export interface AppStatus {
  mode: RuntimeMode;
  model: string;
  appName: string;
  quotaFallback?: boolean;
  demoNotice?: string;
}

export interface ChapterStep {
  id: string;
  stepNumber: number;
  shortLabel: string;
  title: string;
  subtitle: string;
  narration: string;
  analogy: string;
  takeaway: string;
  expression: BuddyExpression;
  accent: 'sun' | 'sky' | 'violet' | 'leaf';
}

export interface ChapterQuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  celebrationNote: string;
  gentleHint: string;
  difficulty: QuestionDifficulty;
  sourceExcerpt: string;
  numericAnswer?: string;
  requireSimplified?: boolean;
  workedSteps?: string[];
}

export interface ChapterConceptExplanation {
  concept: string;
  explanation: string;
}

export interface ChapterTrueFalseItem {
  id: string;
  statement: string;
  isTrue: boolean;
  explanation: string;
  sourceExcerpt: string;
  concept: string;
  difficulty: QuestionDifficulty;
}

export interface ChapterFaq {
  question: string;
  answer: string;
  concept?: string;
}

export interface Chapter {
  id: string;
  title: string;
  subtitle: string;
  subject: string;
  classLevel?: string;
  ageRange: string;
  durationMinutes: number;
  introSummary: string;
  buddyIntroSpeech: string;
  quickPrompts: string[];
  concepts: string[];
  conceptExplanations?: ChapterConceptExplanation[];
  steps: ChapterStep[];
  quiz: ChapterQuizQuestion[];
  trueFalseStatements?: ChapterTrueFalseItem[];
  faqs?: ChapterFaq[];
  sourceText?: string;
  isCustom?: boolean;
  createdAt?: number;
}

export interface SuggestedChapterSwitch {
  chapterId: string;
  chapterTitle: string;
  subject: string;
}

export interface BuddyReply {
  reply: string;
  language: BuddyReplyLanguage;
  groundedInChapter: boolean;
  usedExtraInfo: boolean;
  followUpQuestion: string | null;
  mood: BuddyMood;
  expression: BuddyExpression;
  mode: RuntimeMode;
  model: string;
  quotaFallback?: boolean;
  demoNotice?: string;
  suggestedChapterSwitch?: SuggestedChapterSwitch | null;
  offerReturnToChapter?: boolean;
}

export interface ExtractedChapterDraft {
  title: string;
  subject: string;
  summary: string;
  concepts: string[];
  mode: RuntimeMode;
  model: string;
  fallbackNotice?: string;
  quotaFallback?: boolean;
  demoNotice?: string;
}
