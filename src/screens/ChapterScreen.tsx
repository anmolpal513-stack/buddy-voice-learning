import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Star,
  Target,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ActiveChapterChip } from '../components/ActiveChapterChip';
import { BuddyMascot } from '../components/BuddyMascot';
import { useSpeechInput } from '../hooks/useSpeechInput';
import {
  filterQuestionsForWeakTopics,
  resolveQuestionConcept,
  summarizeSessionOutcomes,
  type SavedLearningSession,
} from '../services/learningHistoryService';
import {
  evaluateMathAnswerLocally,
  type LocalMathEvaluationResult,
} from '../services/mathEvaluator';
import type { RoundQuestionOutcome } from '../services/scoringService';
import type { VoiceLanguage } from '../services/voiceService';
import type { BuddyExpression, Chapter, ChapterQuizQuestion, QuestionDifficulty } from '../types/app';

interface ChapterScreenProps {
  chapter: Chapter;
  chapters?: Chapter[];
  initialTab?: 'story' | 'quiz';
  initialFocusConcepts?: string[];
  audioUnlocked: boolean;
  isMuted: boolean;
  isSpeaking: boolean;
  language?: VoiceLanguage;
  voiceNotice?: string | null;
  onUnlockAndSpeak: (text: string, options?: { playChime?: boolean }) => void;
  onSpeak: (text: string) => void;
  onStopSpeaking: () => void;
  onChangeChapter?: (chapterId: string, tab: 'story' | 'quiz') => void;
  onLessonCompleted?: (params: {
    chapterId: string;
    chapterTitle: string;
    subject: string;
    accuracyPercent?: number | null;
  }) => void;
  onRecordQuizSession?: (
    session: SavedLearningSession,
    subject: string,
    starsEarned: number,
    pointsEarned: number,
  ) => void;
  onBackHome: () => void;
}

const ACCENT_SURFACE: Record<'sun' | 'sky' | 'violet' | 'leaf', string> = {
  sun: 'bg-[#FEF4D6] text-[#6B4800]',
  sky: 'bg-[#E6F6FE] text-[#075985]',
  violet: 'bg-[#EFEAFE] text-[#4C2EC2]',
  leaf: 'bg-[#E8F7EC] text-[#1E6B3A]',
};

const DIFFICULTY_LABEL: Record<QuestionDifficulty, { text: string; color: string }> = {
  easy: { text: 'Easy', color: 'text-[#1E6B3A]' },
  medium: { text: 'Medium', color: 'text-[#0369A1]' },
  challenge: { text: 'Challenge', color: 'text-[#5835D8]' },
};

export function ChapterScreen({
  chapter,
  chapters = [chapter],
  initialTab = 'story',
  initialFocusConcepts = [],
  audioUnlocked,
  isMuted,
  isSpeaking,
  language = 'en-IN',
  voiceNotice = null,
  onUnlockAndSpeak,
  onSpeak,
  onStopSpeaking,
  onChangeChapter,
  onLessonCompleted,
  onRecordQuizSession,
  onBackHome,
}: ChapterScreenProps) {
  const [focusConcepts, setFocusConcepts] = useState<string[]>(initialFocusConcepts);
  // 0..steps.length - 1 are story steps; steps.length is the Quick Check / Voice Quiz view
  const [activeIndex, setActiveIndex] = useState(() =>
    initialTab === 'quiz' || initialFocusConcepts.length > 0
      ? chapter.steps.length
      : 0,
  );
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [mathInputs, setMathInputs] = useState<Record<string, string>>({});
  const [mathEvaluations, setMathEvaluations] = useState<
    Record<string, LocalMathEvaluationResult>
  >({});
  const [listeningQuestionId, setListeningQuestionId] = useState<string | null>(null);
  const [quizBuddyExpression, setQuizBuddyExpression] =
    useState<BuddyExpression>('thinking');
  const [quizAttemptKey, setQuizAttemptKey] = useState(0);

  const recordedAttemptRef = useRef<number>(-1);
  const lessonMarkedRef = useRef<string | null>(null);
  const listeningQuestionRef = useRef<ChapterQuizQuestion | null>(null);

  useEffect(() => {
    setFocusConcepts(initialFocusConcepts);
    setActiveIndex(
      initialTab === 'quiz' || initialFocusConcepts.length > 0
        ? chapter.steps.length
        : 0,
    );
    setQuizAnswers({});
    setMathInputs({});
    setMathEvaluations({});
    setListeningQuestionId(null);
    setQuizBuddyExpression('thinking');
    setQuizAttemptKey((k) => k + 1);
    lessonMarkedRef.current = null;
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [chapter.id, chapter.steps.length, initialTab, initialFocusConcepts]);

  const isWeakTopicMode = focusConcepts.length > 0;

  const activeQuizQuestions = useMemo(() => {
    if (!isWeakTopicMode) return chapter.quiz;
    const filtered = filterQuestionsForWeakTopics(chapter, focusConcepts);
    return filtered.length > 0 ? filtered : chapter.quiz.slice(0, 3);
  }, [chapter, focusConcepts, isWeakTopicMode]);

  const isQuizView = activeIndex === chapter.steps.length;
  const currentStep = !isQuizView ? chapter.steps[activeIndex] : null;

  const quizProgress = useMemo(() => {
    const totalCount = activeQuizQuestions.length;
    let answeredCount = 0;
    let correctCount = 0;
    for (const q of activeQuizQuestions) {
      const selected = quizAnswers[q.id];
      const mathEval = mathEvaluations[q.id];
      const hasMathFinal = mathEval && mathEval.status !== 'unclear';
      if (typeof selected === 'number' || hasMathFinal) {
        answeredCount += 1;
        const isCorrect = hasMathFinal
          ? mathEval.isCorrect
          : selected === q.correctIndex;
        if (isCorrect) correctCount += 1;
      }
    }
    return {
      answeredCount,
      correctCount,
      totalCount,
      isComplete: totalCount > 0 && answeredCount === totalCount,
    };
  }, [activeQuizQuestions, mathEvaluations, quizAnswers]);

  // Mark lesson completed when the child reaches the final story step
  useEffect(() => {
    if (
      !isQuizView &&
      activeIndex === chapter.steps.length - 1 &&
      lessonMarkedRef.current !== chapter.id
    ) {
      lessonMarkedRef.current = chapter.id;
      onLessonCompleted?.({
        chapterId: chapter.id,
        chapterTitle: chapter.title,
        subject: chapter.subject,
        accuracyPercent: null,
      });
    }
  }, [activeIndex, chapter.id, chapter.steps.length, chapter.subject, chapter.title, isQuizView, onLessonCompleted]);

  const quizSessionSummary = useMemo(() => {
    if (!quizProgress.isComplete || activeQuizQuestions.length === 0) return null;
    const outcomes: RoundQuestionOutcome[] = activeQuizQuestions.map((q, idx) => {
      const selected = quizAnswers[q.id];
      const mathEval = mathEvaluations[q.id];
      const hasMathFinal = mathEval && mathEval.status !== 'unclear';
      const isCorrect = hasMathFinal
        ? mathEval.isCorrect
        : selected === q.correctIndex;
      const isPartial = Boolean(hasMathFinal && mathEval.status === 'partially_correct');
      const concept = resolveQuestionConcept(chapter, q, idx);
      return {
        questionId: q.id,
        questionType: hasMathFinal ? 'spoken' : 'mcq',
        difficulty: q.difficulty,
        concept,
        isCorrect,
        score: isCorrect ? 100 : isPartial ? 60 : 0,
      };
    });
    const starsEarned = outcomes.filter((o) => o.isCorrect).length;
    const pointsEarned = starsEarned * 15 + 10;
    return summarizeSessionOutcomes(outcomes, starsEarned, pointsEarned);
  }, [activeQuizQuestions, chapter, mathEvaluations, quizAnswers, quizProgress.isComplete]);

  // Persist completed quiz results once per attempt
  useEffect(() => {
    if (!quizSessionSummary || recordedAttemptRef.current === quizAttemptKey) {
      return;
    }
    recordedAttemptRef.current = quizAttemptKey;

    const now = Date.now();
    const session: SavedLearningSession = {
      id: `${isWeakTopicMode ? 'weak-practice' : 'chapter-quiz'}-${chapter.id}-${now}`,
      source: isWeakTopicMode ? 'weak-topic-practice' : 'chapter-quiz',
      activityLabel: isWeakTopicMode
        ? 'Weak-Topic Practice'
        : 'Chapter Quick Check',
      chapterId: chapter.id,
      chapterTitle: chapter.title,
      attempted: quizSessionSummary.attempted,
      correct: quizSessionSummary.correct,
      partiallyCorrect: quizSessionSummary.partiallyCorrect,
      incorrect: quizSessionSummary.incorrect,
      starsEarned: quizSessionSummary.starsEarned,
      pointsEarned: quizSessionSummary.pointsEarned,
      accuracyPercent: quizSessionSummary.accuracyPercent,
      conceptsUnderstood: quizSessionSummary.conceptsUnderstood,
      conceptsToRevise: quizSessionSummary.conceptsToRevise,
      completedAt: now,
    };

    onRecordQuizSession?.(
      session,
      chapter.subject,
      quizSessionSummary.starsEarned,
      quizSessionSummary.pointsEarned,
    );

    if (!isWeakTopicMode) {
      onLessonCompleted?.({
        chapterId: chapter.id,
        chapterTitle: chapter.title,
        subject: chapter.subject,
        accuracyPercent: quizSessionSummary.accuracyPercent,
      });
    }
  }, [
    chapter.id,
    chapter.subject,
    chapter.title,
    isWeakTopicMode,
    onLessonCompleted,
    onRecordQuizSession,
    quizAttemptKey,
    quizSessionSummary,
  ]);

  const buddyExpression: BuddyExpression = isQuizView
    ? quizProgress.isComplete && quizProgress.correctCount === quizProgress.totalCount
      ? 'celebrating'
      : quizBuddyExpression
    : currentStep?.expression ?? 'welcome';

  const handleSelectStep = (nextIndex: number) => {
    onStopSpeaking();
    setActiveIndex(nextIndex);
  };

  const speakText = (text: string) => {
    if (isMuted) return;
    if (audioUnlocked) {
      onSpeak(text);
    } else {
      onUnlockAndSpeak(text, { playChime: false });
    }
  };

  const handleReadStepAloud = () => {
    if (isSpeaking) {
      onStopSpeaking();
      return;
    }
    const textToRead = currentStep
      ? `${currentStep.title}. ${currentStep.narration} ${currentStep.takeaway}`
      : isWeakTopicMode
        ? `Let’s practice your tricky concepts in ${chapter.title}: ${focusConcepts.join(', ')}.`
        : `Time for a Voice Quiz on ${chapter.title}! Tap Listen on any question or pick the best answer.`;

    speakText(textToRead);
  };

  const handleCheckMathNumericAnswer = (
    question: ChapterQuizQuestion,
    rawInput: string,
  ) => {
    if (!question.numericAnswer) return;
    const evaluation = evaluateMathAnswerLocally({
      studentAnswer: rawInput,
      expectedAnswer: question.numericAnswer,
      requireSimplified: question.requireSimplified,
      workedSteps: question.workedSteps,
      celebrationNote: question.celebrationNote,
      gentleHint: question.gentleHint,
    });

    setMathEvaluations((prev) => ({ ...prev, [question.id]: evaluation }));
    if (evaluation.isCorrect) {
      setQuizAnswers((prev) => ({ ...prev, [question.id]: question.correctIndex }));
      setQuizBuddyExpression('celebrating');
    } else if (evaluation.status === 'unclear') {
      setQuizBuddyExpression('thinking');
    } else {
      setQuizBuddyExpression('listening');
    }

    if (audioUnlocked && !isMuted) {
      onSpeak(evaluation.feedback);
    }
  };

  const mathSpeech = useSpeechInput({
    language,
    onAcceptedTranscript: (transcript) => {
      const targetQuestion = listeningQuestionRef.current;
      setListeningQuestionId(null);
      if (!targetQuestion) return;
      setMathInputs((prev) => ({ ...prev, [targetQuestion.id]: transcript }));
      handleCheckMathNumericAnswer(targetQuestion, transcript);
    },
  });

  const handleToggleMathMic = (question: ChapterQuizQuestion) => {
    if (mathSpeech.isListening && listeningQuestionId === question.id) {
      mathSpeech.stopListening();
      setListeningQuestionId(null);
      listeningQuestionRef.current = null;
      return;
    }
    onStopSpeaking();
    listeningQuestionRef.current = question;
    setListeningQuestionId(question.id);
    mathSpeech.startListening();
  };

  const handleAnswerSelect = (
    questionId: string,
    optionIndex: number,
    correctIndex: number,
    feedbackText: string,
  ) => {
    setMathEvaluations((prev) => {
      if (!(questionId in prev)) return prev;
      const next = { ...prev };
      delete next[questionId];
      return next;
    });
    setQuizAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
    setQuizBuddyExpression(optionIndex === correctIndex ? 'celebrating' : 'listening');
    if (audioUnlocked && !isMuted) {
      onSpeak(feedbackText);
    }
  };

  const handleResetQuiz = () => {
    mathSpeech.stopListening();
    setListeningQuestionId(null);
    listeningQuestionRef.current = null;
    setQuizAnswers({});
    setMathInputs({});
    setMathEvaluations({});
    setQuizBuddyExpression('thinking');
    setQuizAttemptKey((k) => k + 1);
    onStopSpeaking();
  };

  const handlePracticeWeakTopicsInline = (weakConcepts: string[]) => {
    mathSpeech.stopListening();
    setListeningQuestionId(null);
    listeningQuestionRef.current = null;
    setFocusConcepts(weakConcepts);
    setQuizAnswers({});
    setMathInputs({});
    setMathEvaluations({});
    setQuizBuddyExpression('thinking');
    setQuizAttemptKey((k) => k + 1);
    setActiveIndex(chapter.steps.length);
    onStopSpeaking();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      {/* Chapter Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <button
          type="button"
          onClick={() => {
            onStopSpeaking();
            onBackHome();
          }}
          className="min-h-[44px] px-4 py-2 rounded-2xl bg-[#FFFDF9] border border-[#E6DFD0] hover:bg-[#EFEAFE] text-[#241E38] font-bold text-sm inline-flex items-center gap-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E4CF2] cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Home
        </button>

        <p className="text-xs sm:text-sm font-bold text-[#5C5574] tabular-nums">
          {chapter.subject}
          <span aria-hidden="true" className="mx-2 text-[#C8C0B0]">
            ·
          </span>
          {isQuizView
            ? `${isWeakTopicMode ? 'Weak-Topic Quiz' : 'Quick Check'} (${quizProgress.answeredCount}/${quizProgress.totalCount})`
            : `Step ${activeIndex + 1} of ${chapter.steps.length}`}
        </p>
      </div>

      {/* Visible Active Chapter Chip (Teaching Room & Quiz) */}
      <div className="mb-5">
        <ActiveChapterChip
          activeChapter={chapter}
          chapters={chapters}
          contextLabel={isQuizView ? 'Quiz chapter' : 'Teaching Room'}
          onSelectChapter={(nextChapterId) => {
            onStopSpeaking();
            if (onChangeChapter) {
              onChangeChapter(nextChapterId, isQuizView ? 'quiz' : 'story');
            }
          }}
        />
      </div>

      {/* Step Selector Bar */}
      <div
        role="tablist"
        aria-label="Chapter steps"
        className="flex flex-wrap items-center gap-2 mb-6"
      >
        {chapter.steps.map((step, idx) => {
          const selected = activeIndex === idx;
          return (
            <button
              key={step.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => handleSelectStep(idx)}
              className={`min-h-[44px] px-4 py-2 rounded-2xl text-sm font-bold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E4CF2] cursor-pointer whitespace-nowrap tabular-nums ${
                selected
                  ? 'bg-[#6E4CF2] text-white'
                  : 'bg-[#FFFDF9] text-[#5C5574] border border-[#E6DFD0] hover:text-[#241E38]'
              }`}
            >
              {step.stepNumber}. {step.shortLabel}
            </button>
          );
        })}

        <button
          type="button"
          role="tab"
          aria-selected={isQuizView}
          onClick={() => handleSelectStep(chapter.steps.length)}
          className={`min-h-[44px] px-4 py-2 rounded-2xl text-sm font-bold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E4CF2] cursor-pointer whitespace-nowrap ${
            isQuizView
              ? 'bg-[#6E4CF2] text-white'
              : 'bg-[#FEF4D6] text-[#6B4800] border border-[#F2D170] hover:bg-[#FDE9B0]'
          }`}
        >
          {isWeakTopicMode ? 'Weak-Topic Quiz' : 'Quick Check'}
        </button>
      </div>

      {/* Main Content Card */}
      <div className="bg-[#FFFDF9] border border-[#EAE4D7] rounded-3xl p-6 sm:p-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-start">
          {/* Buddy Column */}
          <div className="md:col-span-4 flex flex-col items-center text-center">
            <BuddyMascot
              expression={buddyExpression}
              size="md"
              isSpeaking={isSpeaking}
            />
            <button
              type="button"
              onClick={handleReadStepAloud}
              disabled={isMuted}
              className="mt-4 min-h-[48px] px-5 py-2.5 rounded-2xl bg-[#EFEAFE] hover:bg-[#E2D9FD] disabled:opacity-50 text-[#5835D8] font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E4CF2] cursor-pointer whitespace-nowrap"
            >
              {isMuted ? (
                <>
                  <VolumeX className="w-4 h-4" aria-hidden="true" />
                  Sound muted
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                  {isSpeaking ? 'Stop speaking' : 'Listen to Buddy'}
                </>
              )}
            </button>

            {voiceNotice && (
              <p
                role="status"
                className="mt-3 text-xs font-semibold text-[#075985] bg-[#E6F6FE] border border-[#BAE3FA] rounded-xl px-3 py-2 text-center"
              >
                {voiceNotice}
              </p>
            )}
          </div>

          {/* Story or Quiz Column */}
          <div className="md:col-span-8">
            {currentStep ? (
              <div>
                <p className="text-xs sm:text-sm font-bold text-[#6E4CF2] mb-1.5 tabular-nums">
                  Step {currentStep.stepNumber} of {chapter.steps.length}
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#241E38] mb-1.5">
                  {currentStep.title}
                </h1>
                <p className="text-sm sm:text-base font-bold text-[#5C5574] mb-5">
                  {currentStep.subtitle}
                </p>

                <p className="text-base sm:text-lg text-[#241E38] leading-relaxed mb-5">
                  {currentStep.narration}
                </p>

                <div
                  className={`rounded-2xl p-4 sm:p-5 mb-5 ${ACCENT_SURFACE[currentStep.accent]}`}
                >
                  <p className="text-xs font-extrabold mb-1">Everyday picture</p>
                  <p className="text-sm sm:text-base font-semibold leading-relaxed">
                    {currentStep.analogy}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#FAF7F0] border border-[#EAE4D7] p-4 sm:p-5">
                  <p className="text-xs font-extrabold text-[#5C5574] mb-1">
                    Remember this
                  </p>
                  <p className="text-sm sm:text-base font-bold text-[#241E38]">
                    {currentStep.takeaway}
                  </p>
                </div>
              </div>
            ) : (
              <div>
                {/* Weak-Topic Practice Banner */}
                {isWeakTopicMode && (
                  <div
                    data-testid="weak-topic-practice-banner"
                    className="mb-5 rounded-2xl bg-[#FEF9E7] border border-[#F3D27A] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <p className="text-xs font-extrabold uppercase tracking-wide text-[#8A5100] inline-flex items-center gap-1.5">
                        <Target className="w-4 h-4" aria-hidden="true" />
                        Weak-Topic Practice Mode
                      </p>
                      <p className="text-sm font-bold text-[#241E38]">
                        Focused quiz on: {focusConcepts.join(', ')} ({activeQuizQuestions.length}{' '}
                        {activeQuizQuestions.length === 1 ? 'question' : 'questions'})
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setFocusConcepts([]);
                        handleResetQuiz();
                      }}
                      className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#FFFDF9] border border-[#E4C266] hover:bg-[#EFEAFE] text-xs font-bold text-[#241E38] cursor-pointer shrink-0 whitespace-nowrap"
                    >
                      Show full quiz ({chapter.quiz.length})
                    </button>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <div>
                    <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#241E38]">
                      {isWeakTopicMode ? 'Practice Weak Topics' : 'Quick Check'}
                    </h1>
                    <p className="text-sm sm:text-base text-[#5C5574]">
                      {isWeakTopicMode
                        ? `Practicing only the tricky concepts from ${chapter.title}.`
                        : 'Test what you discovered with Buddy.'}
                    </p>
                  </div>

                  {quizProgress.answeredCount > 0 && (
                    <button
                      type="button"
                      onClick={handleResetQuiz}
                      className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#FAF7F0] border border-[#E6DFD0] text-xs sm:text-sm font-bold text-[#241E38] hover:bg-[#EFEAFE] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <RotateCcw className="w-4 h-4" aria-hidden="true" />
                      Try again
                    </button>
                  )}
                </div>

                <div className="space-y-5">
                  {activeQuizQuestions.map((q, qIdx) => {
                    const selected = quizAnswers[q.id];
                    const mathEval = mathEvaluations[q.id];
                    const hasMathEval = Boolean(mathEval);
                    const hasAnswered =
                      typeof selected === 'number' ||
                      Boolean(mathEval && mathEval.status !== 'unclear');
                    const isCorrect =
                      mathEval && mathEval.status !== 'unclear'
                        ? mathEval.isCorrect
                        : selected === q.correctIndex;
                    const diffMeta = DIFFICULTY_LABEL[q.difficulty] ?? DIFFICULTY_LABEL.easy;
                    const conceptLabel = resolveQuestionConcept(chapter, q, qIdx);
                    const isThisMicListening =
                      mathSpeech.isListening && listeningQuestionId === q.id;
                    const showWorkedSteps =
                      hasAnswered &&
                      !isCorrect &&
                      Array.isArray(q.workedSteps) &&
                      q.workedSteps.length > 0;

                    return (
                      <div
                        key={q.id}
                        data-testid={`chapter-quiz-question-${qIdx}`}
                        className="rounded-2xl bg-[#FAF7F0] border border-[#EAE4D7] p-4 sm:p-5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                          <p className="text-xs font-extrabold tabular-nums text-[#5C5574]">
                            Question {qIdx + 1} of {activeQuizQuestions.length}
                            <span aria-hidden="true" className="mx-1.5 text-[#C8C0B0]">
                              ·
                            </span>
                            <span className={diffMeta.color}>{diffMeta.text}</span>
                            <span aria-hidden="true" className="mx-1.5 text-[#C8C0B0]">
                              ·
                            </span>
                            <span className="text-[#5C5574]">{conceptLabel}</span>
                          </p>

                          <button
                            type="button"
                            disabled={isMuted}
                            onClick={() =>
                              speakText(
                                `Question ${qIdx + 1}. ${q.prompt} Options are: ${q.options.join(', ')}.`,
                              )
                            }
                            className="min-h-[36px] px-3 py-1 rounded-xl bg-[#FFFDF9] border border-[#E6DFD0] hover:bg-[#EFEAFE] disabled:opacity-50 text-xs font-bold text-[#5835D8] inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer whitespace-nowrap"
                          >
                            <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                            Read aloud
                          </button>
                        </div>

                        <p className="text-base font-bold text-[#241E38] mb-3">
                          {q.prompt}
                        </p>

                        {/* Local Zero-AI Voice/Typed Numeric Answer Box for Maths Questions */}
                        {q.numericAnswer && (
                          <form
                            onSubmit={(e: FormEvent<HTMLFormElement>) => {
                              e.preventDefault();
                              handleCheckMathNumericAnswer(q, mathInputs[q.id] ?? '');
                            }}
                            className="mb-3.5 rounded-2xl bg-[#FFFDF9] border border-[#DFD7F8] p-3 space-y-2"
                          >
                            <p className="text-xs font-bold text-[#5835D8] inline-flex items-center gap-1.5">
                              <Calculator className="w-3.5 h-3.5" aria-hidden="true" />
                              Say or type your answer (e.g. 5, five, paanch, 3/4, 3 by 4, teen bata chaar)
                            </p>
                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                              <button
                                type="button"
                                disabled={!mathSpeech.isSupported}
                                onClick={() => handleToggleMathMic(q)}
                                aria-label={`Speak answer for question ${qIdx + 1}`}
                                className={`min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0 ${
                                  !mathSpeech.isSupported
                                    ? 'bg-[#EFEAE0] text-[#7D7496] cursor-not-allowed'
                                    : isThisMicListening
                                      ? 'bg-[#0EA5E9] text-white'
                                      : 'bg-[#EFEAFE] text-[#5835D8] hover:bg-[#E2D9FD]'
                                }`}
                              >
                                {!mathSpeech.isSupported ? (
                                  <>
                                    <MicOff className="w-3.5 h-3.5" aria-hidden="true" />
                                    Mic unavailable
                                  </>
                                ) : isThisMicListening ? (
                                  <>
                                    <Mic className="w-3.5 h-3.5" aria-hidden="true" />
                                    Listening...
                                  </>
                                ) : (
                                  <>
                                    <Mic className="w-3.5 h-3.5" aria-hidden="true" />
                                    Speak
                                  </>
                                )}
                              </button>

                              <label htmlFor={`math-input-${q.id}`} className="sr-only">
                                Type numeric or fraction answer for question {qIdx + 1}
                              </label>
                              <input
                                id={`math-input-${q.id}`}
                                data-testid={`math-input-${q.id}`}
                                type="text"
                                value={mathInputs[q.id] ?? ''}
                                onChange={(e) =>
                                  setMathInputs((prev) => ({
                                    ...prev,
                                    [q.id]: e.target.value,
                                  }))
                                }
                                placeholder="Type e.g. 5, paanch, 3/4, teen bata chaar..."
                                className="flex-1 min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FAF7F0] border border-[#DED7C8] text-sm font-semibold text-[#241E38] focus:outline-none focus:border-[#6E4CF2]"
                              />

                              <button
                                type="submit"
                                data-testid={`math-check-${q.id}`}
                                className="min-h-[42px] px-4 py-2 rounded-xl bg-[#6E4CF2] hover:bg-[#5835D8] text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
                              >
                                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                                Check
                              </button>
                            </div>

                            {listeningQuestionId === q.id && mathSpeech.errorMessage && (
                              <p
                                role="alert"
                                className="text-xs font-semibold text-[#9A3412] bg-[#FEF4D6] border border-[#F2D170] rounded-xl px-3 py-2"
                              >
                                {mathSpeech.errorMessage}
                              </p>
                            )}

                            {listeningQuestionId === q.id && mathSpeech.pendingConfirmation && (
                              <div className="rounded-xl bg-[#FEF7DF] border border-[#F2D170] px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                                <p className="text-xs font-bold text-[#241E38]">
                                  Did you say: &ldquo;{mathSpeech.pendingConfirmation.transcript}&rdquo;?
                                </p>
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => mathSpeech.confirmPendingTranscript()}
                                    className="min-h-[32px] px-2.5 py-1 rounded-lg bg-[#6E4CF2] text-white text-xs font-bold cursor-pointer"
                                  >
                                    Yes
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      mathSpeech.dismissPendingTranscript();
                                      setListeningQuestionId(null);
                                      listeningQuestionRef.current = null;
                                    }}
                                    className="min-h-[32px] px-2.5 py-1 rounded-lg bg-[#FFFDF9] border border-[#DED7C8] text-[#241E38] text-xs font-bold cursor-pointer"
                                  >
                                    Try again
                                  </button>
                                </div>
                              </div>
                            )}
                          </form>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          {q.options.map((option, optIdx) => {
                            const picked = selected === optIdx;
                            const correctOption = optIdx === q.correctIndex;
                            let buttonStyle =
                              'bg-[#FFFDF9] border-[#E6DFD0] text-[#241E38] hover:bg-[#EFEAFE]';
                            if (picked && correctOption) {
                              buttonStyle =
                                'bg-[#E8F7EC] border-[#2E8B57] text-[#14532D]';
                            } else if (picked && !correctOption) {
                              buttonStyle =
                                'bg-[#FEF4D6] border-[#E59E0B] text-[#6B4800]';
                            }

                            return (
                              <button
                                key={option}
                                type="button"
                                onClick={() =>
                                  handleAnswerSelect(
                                    q.id,
                                    optIdx,
                                    q.correctIndex,
                                    optIdx === q.correctIndex
                                      ? q.celebrationNote
                                      : q.gentleHint,
                                  )
                                }
                                aria-pressed={picked}
                                className={`min-h-[48px] px-4 py-2.5 rounded-xl border text-sm font-bold text-left sm:text-center transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E4CF2] cursor-pointer ${buttonStyle}`}
                              >
                                {option}
                              </button>
                            );
                          })}
                        </div>

                        {(hasAnswered || hasMathEval) && (
                          <div className="mt-3 space-y-2.5">
                            <p
                              data-testid={`quiz-feedback-${q.id}`}
                              className={`text-sm font-bold flex items-start gap-2 ${
                                mathEval?.status === 'unclear'
                                  ? 'text-[#0369A1]'
                                  : isCorrect
                                    ? 'text-[#166534]'
                                    : 'text-[#854D0E]'
                              }`}
                            >
                              {isCorrect && (
                                <CheckCircle2
                                  className="w-4 h-4 mt-0.5 shrink-0"
                                  aria-hidden="true"
                                />
                              )}
                              <span>
                                {mathEval
                                  ? mathEval.feedback
                                  : isCorrect
                                    ? q.celebrationNote
                                    : q.gentleHint}
                              </span>
                            </p>

                            {showWorkedSteps && (
                              <div
                                data-testid={`worked-steps-${q.id}`}
                                className="rounded-xl bg-[#FFFDF9] border border-[#E6D199] p-3.5 space-y-1.5"
                              >
                                <p className="text-xs font-extrabold uppercase tracking-wide text-[#5835D8]">
                                  Step-by-step solution
                                </p>
                                <ol className="list-decimal list-inside space-y-1 text-xs sm:text-sm font-semibold text-[#241E38]">
                                  {q.workedSteps!.map((step, sIdx) => (
                                    <li key={sIdx}>{step}</li>
                                  ))}
                                </ol>
                              </div>
                            )}

                            {q.sourceExcerpt && (
                              <p
                                data-testid={`source-excerpt-${q.id}`}
                                className="text-xs sm:text-sm text-[#5C5574] bg-[#FFFDF9] border border-[#EAE4D7] rounded-xl px-3.5 py-2 leading-relaxed"
                              >
                                <span className="font-bold text-[#241E38]">From the chapter: </span>
                                &ldquo;{q.sourceExcerpt}&rdquo;
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Full Session Results Summary */}
                {quizSessionSummary && (
                  <div
                    data-testid="quiz-summary"
                    className="mt-6 rounded-3xl bg-[#FAF7F0] border border-[#DED7C8] p-5 sm:p-6 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-extrabold uppercase tracking-wider text-[#6E4CF2]">
                          Session Results
                        </p>
                        <h2 className="font-display text-xl sm:text-2xl font-bold text-[#241E38]">
                          Great effort on {chapter.title}!
                        </h2>
                      </div>
                      <span className="px-3.5 py-1.5 rounded-2xl bg-[#FEF9E7] border border-[#F3DF9E] text-sm font-extrabold text-[#8A5100] inline-flex items-center gap-1.5">
                        <Star className="w-4 h-4 text-[#F5B82E] fill-[#F5B82E]" aria-hidden="true" />
                        +{quizSessionSummary.starsEarned} Stars
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      <div className="rounded-2xl bg-[#E6F7EE] border border-[#B6E7CE] p-3 text-center">
                        <p className="text-xs font-bold text-[#146C43]">Correct</p>
                        <p className="font-display text-xl font-bold text-[#241E38] tabular-nums">
                          {quizSessionSummary.correct}
                        </p>
                      </div>
                      <div className="rounded-2xl bg-[#E6F6FE] border border-[#BAE3FA] p-3 text-center">
                        <p className="text-xs font-bold text-[#0369A1]">Partially Correct</p>
                        <p className="font-display text-xl font-bold text-[#241E38] tabular-nums">
                          {quizSessionSummary.partiallyCorrect}
                        </p>
                      </div>
                      <div className="rounded-2xl bg-[#EFEAFE] border border-[#DDD3FB] p-3 text-center">
                        <p className="text-xs font-bold text-[#5835D8]">Attempted</p>
                        <p className="font-display text-xl font-bold text-[#241E38] tabular-nums">
                          {quizSessionSummary.attempted}
                        </p>
                      </div>
                      <div className="rounded-2xl bg-[#FEF9E7] border border-[#F3DF9E] p-3 text-center">
                        <p className="text-xs font-bold text-[#8A5100]">Stars</p>
                        <p className="font-display text-xl font-bold text-[#241E38] tabular-nums">
                          +{quizSessionSummary.starsEarned}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="rounded-2xl bg-[#F2FBF6] border border-[#C6EED8] p-3.5 space-y-2">
                        <p className="text-xs font-extrabold uppercase tracking-wide text-[#146C43]">
                          Concepts Understood
                        </p>
                        {quizSessionSummary.conceptsUnderstood.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {quizSessionSummary.conceptsUnderstood.map((c) => (
                              <span
                                key={c}
                                className="px-2.5 py-1 rounded-xl bg-[#FFFDF9] border border-[#B6E7CE] text-xs font-bold text-[#14532D]"
                              >
                                {c}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-[#5C5574]">
                            Keep going — practicing builds mastery!
                          </p>
                        )}
                      </div>

                      <div className="rounded-2xl bg-[#FEF9E7] border border-[#F3DF9E] p-3.5 space-y-2.5">
                        <p className="text-xs font-extrabold uppercase tracking-wide text-[#8A5100]">
                          Concepts to Revise
                        </p>
                        {quizSessionSummary.conceptsToRevise.length > 0 ? (
                          <>
                            <div className="flex flex-wrap gap-1.5">
                              {quizSessionSummary.conceptsToRevise.map((c) => (
                                <span
                                  key={c}
                                  className="px-2.5 py-1 rounded-xl bg-[#FFFDF9] border border-[#F2D170] text-xs font-bold text-[#7A3E00]"
                                >
                                  {c}
                                </span>
                              ))}
                            </div>
                            <button
                              type="button"
                              data-testid="chapter-practice-weak-btn"
                              onClick={() =>
                                handlePracticeWeakTopicsInline(
                                  quizSessionSummary.conceptsToRevise,
                                )
                              }
                              className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-[#6E4CF2] hover:bg-[#5835D8] text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <BookOpen className="w-4 h-4" aria-hidden="true" />
                              Practice again (weak topics only)
                            </button>
                          </>
                        ) : (
                          <p className="text-xs font-semibold text-[#146C43]">
                            All concepts mastered in this quiz!
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Step Footer Navigation */}
            <div className="mt-8 pt-6 border-t border-[#EFEAE0] flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={activeIndex === 0}
                onClick={() => handleSelectStep(activeIndex - 1)}
                className="min-h-[48px] px-5 py-2.5 rounded-2xl bg-[#FAF7F0] border border-[#E6DFD0] text-[#241E38] font-bold text-sm sm:text-base disabled:opacity-40 inline-flex items-center gap-2 hover:bg-[#EFEAFE] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E4CF2] cursor-pointer whitespace-nowrap"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                Previous
              </button>

              {!isQuizView ? (
                <button
                  type="button"
                  onClick={() => handleSelectStep(activeIndex + 1)}
                  className="min-h-[48px] px-6 py-2.5 rounded-2xl bg-[#6E4CF2] hover:bg-[#5835D8] text-white font-bold text-sm sm:text-base inline-flex items-center gap-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E4CF2] cursor-pointer whitespace-nowrap"
                >
                  {activeIndex === chapter.steps.length - 1
                    ? 'Go to Quick Check'
                    : 'Next step'}
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onStopSpeaking();
                    onBackHome();
                  }}
                  className="min-h-[48px] px-6 py-2.5 rounded-2xl bg-[#6E4CF2] hover:bg-[#5835D8] text-white font-bold text-sm sm:text-base inline-flex items-center gap-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E4CF2] cursor-pointer whitespace-nowrap"
                >
                  Finish Chapter
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
