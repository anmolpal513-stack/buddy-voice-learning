import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  HelpCircle,
  Loader2,
  Mic,
  MicOff,
  Send,
  Sparkles,
  Square,
  Star,
  Volume2,
} from 'lucide-react';
import type { ConversationTurnInput } from '../../server/learningSchemas';
import { useSpeechInput } from '../hooks/useSpeechInput';
import { evaluateQuizAnswer } from '../services/api';
import { deriveClassFromChapter } from '../services/demoResponder';
import {
  buildChapterReferenceText,
  buildStarCollectorRound,
  matchSpokenOptionShortcut,
} from '../services/gameContentBuilder';
import {
  summarizeSessionOutcomes,
  type SavedLearningSession,
} from '../services/learningHistoryService';
import { evaluateMathAnswerLocally } from '../services/mathEvaluator';
import {
  calculateAnswerReward,
  calculateExplorerLevel,
  MAX_GAME_LEVEL,
  recordCompletedRound,
  type CompletedRoundRecord,
  type RoundQuestionOutcome,
  type ScoringProfile,
} from '../services/scoringService';
import {
  VOICE_LANGUAGE_ORDER,
  VOICE_LANGUAGES,
  type VoiceLanguage,
} from '../services/voiceService';
import type { BuddyExpression, Chapter } from '../types/app';
import { BuddyMascot } from './BuddyMascot';
import { GameSessionReportCard } from './GameSessionReportCard';

interface StarCollectorGameProps {
  chapter: Chapter;
  roundLevel: number;
  timerEnabled: boolean;
  scoringProfile: ScoringProfile;
  language: VoiceLanguage;
  audioUnlocked: boolean;
  isMuted: boolean;
  isSpeaking: boolean;
  onChangeLanguage: (lang: VoiceLanguage) => void;
  onSpeak: (text: string) => void;
  onUnlockAndSpeak: (text: string, options?: { playChime?: boolean }) => void;
  onStopSpeaking: () => void;
  onSaveScoringProfile: (nextProfile: ScoringProfile) => void;
  onRecordLearningSession: (session: SavedLearningSession, subject: string) => void;
  onSessionReportReady: (
    sessionId: string,
    details: {
      buddyHeadline: string;
      buddySummary: string;
      nextStepSuggestion: string;
    },
  ) => void;
  onPracticeWeakTopics: (chapterId: string, weakConcepts: string[]) => void;
  onSelectLevel: (nextLevel: number) => void;
  onBackToGames: () => void;
}

interface QuestionFeedbackState {
  status: 'correct' | 'partially_correct' | 'incorrect' | 'unclear';
  feedback: string;
  explanation: string;
  selectedOptionIndex?: number;
  spokenTranscript?: string;
  starsGained: number;
  pointsGained: number;
  locked: boolean;
  workedSteps?: string[];
}

const QUESTION_TIMER_SECONDS = 30;
const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export function StarCollectorGame({
  chapter,
  roundLevel,
  timerEnabled,
  scoringProfile,
  language,
  audioUnlocked,
  isMuted,
  isSpeaking,
  onChangeLanguage,
  onSpeak,
  onUnlockAndSpeak,
  onStopSpeaking,
  onSaveScoringProfile,
  onRecordLearningSession,
  onSessionReportReady,
  onPracticeWeakTopics,
  onSelectLevel,
  onBackToGames,
}: StarCollectorGameProps) {
  const questions = useMemo(
    () => buildStarCollectorRound(chapter, roundLevel),
    [chapter, roundLevel],
  );
  const chapterText = useMemo(() => buildChapterReferenceText(chapter), [chapter]);
  const selectedClass = useMemo(() => deriveClassFromChapter(chapter), [chapter]);
  const conversationTurnsRef = useRef<ConversationTurnInput[]>([]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [starsCollected, setStarsCollected] = useState(0);
  const [roundPoints, setRoundPoints] = useState(0);
  const [streak, setStreak] = useState(0);
  const [outcomes, setOutcomes] = useState<RoundQuestionOutcome[]>([]);
  const [feedback, setFeedback] = useState<QuestionFeedbackState | null>(null);
  const [typedAnswer, setTypedAnswer] = useState('');
  const [isEvaluatingSpoken, setIsEvaluatingSpoken] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(QUESTION_TIMER_SECONDS);
  const [completedSummary, setCompletedSummary] = useState<{
    roundRecord: CompletedRoundRecord;
    unlockedNewLevel: number | null;
    leveledUpExplorer: boolean;
    newExplorerLevel: number;
    newExplorerTitle: string;
  } | null>(null);

  const currentQuestion = questions[currentIndex] ?? null;

  // Reset when round level or chapter changes
  useEffect(() => {
    setCurrentIndex(0);
    setStarsCollected(0);
    setRoundPoints(0);
    setStreak(0);
    setOutcomes([]);
    setFeedback(null);
    setTypedAnswer('');
    setIsEvaluatingSpoken(false);
    setSecondsLeft(QUESTION_TIMER_SECONDS);
    setCompletedSummary(null);
    conversationTurnsRef.current = [];
  }, [chapter.id, roundLevel]);

  const speakFriendly = useCallback(
    (text: string, playChime = false) => {
      if (isMuted) return;
      if (audioUnlocked) {
        onSpeak(text);
      } else {
        onUnlockAndSpeak(text, { playChime });
      }
    },
    [audioUnlocked, isMuted, onSpeak, onUnlockAndSpeak],
  );

  // Optional timer (strictly off by default!)
  useEffect(() => {
    if (!timerEnabled || !currentQuestion || feedback?.locked || completedSummary) {
      return;
    }
    setSecondsLeft(QUESTION_TIMER_SECONDS);
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerEnabled, currentIndex, currentQuestion, feedback?.locked, completedSummary]);

  const recordAnswerOutcome = useCallback(
    (params: {
      status: 'correct' | 'partially_correct' | 'incorrect';
      feedbackText: string;
      explanationText: string;
      questionType: 'mcq' | 'spoken';
      selectedOptionIndex?: number;
      spokenTranscript?: string;
      workedSteps?: string[];
    }) => {
      if (!currentQuestion) return;
      const isCorrect = params.status === 'correct';
      const isPartial = params.status === 'partially_correct';

      const reward = calculateAnswerReward({
        isCorrect,
        isPartial,
        currentStreak: streak,
        difficulty: currentQuestion.difficulty,
      });

      setStarsCollected((prev) => prev + reward.starsGained);
      setRoundPoints((prev) => prev + reward.pointsGained);
      setStreak(reward.nextStreak);

      setOutcomes((prev) => [
        ...prev,
        {
          questionId: currentQuestion.id,
          questionType: params.questionType,
          difficulty: currentQuestion.difficulty,
          concept: currentQuestion.concept,
          isCorrect,
          score: isCorrect ? 100 : isPartial ? 60 : 0,
        },
      ]);

      setFeedback({
        status: params.status,
        feedback: params.feedbackText,
        explanation: params.explanationText,
        selectedOptionIndex: params.selectedOptionIndex,
        spokenTranscript: params.spokenTranscript,
        starsGained: reward.starsGained,
        pointsGained: reward.pointsGained,
        locked: true,
        workedSteps: params.workedSteps,
      });

      if (audioUnlocked && !isMuted) {
        onSpeak(params.feedbackText);
      }
    },
    [audioUnlocked, currentQuestion, isMuted, onSpeak, streak],
  );

  // Local zero-AI scoring when the child taps an option button
  const handleSelectOption = useCallback(
    (optionIndex: number) => {
      if (!currentQuestion || feedback?.locked || isEvaluatingSpoken) return;
      const isCorrect = optionIndex === currentQuestion.correctIndex;
      recordAnswerOutcome({
        status: isCorrect ? 'correct' : 'incorrect',
        feedbackText: isCorrect
          ? currentQuestion.celebrationNote
          : `${currentQuestion.gentleHint} The best answer is "${currentQuestion.correctAnswerText}".`,
        explanationText: `Chapter clue: "${currentQuestion.sourceExcerpt}"`,
        questionType: 'mcq',
        selectedOptionIndex: optionIndex,
        workedSteps: !isCorrect ? currentQuestion.workedSteps : undefined,
      });
    },
    [currentQuestion, feedback?.locked, isEvaluatingSpoken, recordAnswerOutcome],
  );

  // Voice or typed answer: evaluate Maths numeric/fraction answers 100% locally in code (zero AI);
  // for non-Maths questions, check option shortcut first, else evaluate by meaning via /api/answers/evaluate
  const handleSubmitSpokenOrTyped = useCallback(
    async (rawAnswer: string) => {
      if (!currentQuestion || feedback?.locked || isEvaluatingSpoken) return;
      const trimmed = rawAnswer.trim();
      if (!trimmed) return;

      // Local zero-AI evaluator for Maths questions with numeric/fraction answers
      if (currentQuestion.numericAnswer) {
        const mathEval = evaluateMathAnswerLocally({
          studentAnswer: trimmed,
          expectedAnswer: currentQuestion.numericAnswer,
          requireSimplified: currentQuestion.requireSimplified,
          celebrationNote: currentQuestion.celebrationNote,
          gentleHint: currentQuestion.gentleHint,
          workedSteps: currentQuestion.workedSteps,
        });

        if (mathEval.status === 'unclear' || mathEval.needsClarification) {
          setFeedback({
            status: 'unclear',
            feedback: mathEval.feedback,
            explanation: `Chapter clue: "${currentQuestion.sourceExcerpt}"`,
            spokenTranscript: trimmed,
            starsGained: 0,
            pointsGained: 0,
            locked: false,
          });
          if (audioUnlocked && !isMuted) {
            onSpeak(mathEval.feedback);
          }
          return;
        }

        recordAnswerOutcome({
          status: mathEval.status,
          feedbackText: mathEval.feedback,
          explanationText: `Chapter clue: "${currentQuestion.sourceExcerpt}"`,
          questionType: 'spoken',
          selectedOptionIndex: mathEval.isCorrect ? currentQuestion.correctIndex : undefined,
          spokenTranscript: trimmed,
          workedSteps: mathEval.isCorrect ? undefined : mathEval.workedSteps,
        });
        return;
      }

      // Fast local match if the child spoke an exact option label or letter ("Option B", "Chlorophyll")
      const shortcutIndex = matchSpokenOptionShortcut(trimmed, currentQuestion.options);
      if (shortcutIndex !== null) {
        const isCorrect = shortcutIndex === currentQuestion.correctIndex;
        recordAnswerOutcome({
          status: isCorrect ? 'correct' : 'incorrect',
          feedbackText: isCorrect
            ? currentQuestion.celebrationNote
            : `${currentQuestion.gentleHint} The best answer is "${currentQuestion.correctAnswerText}".`,
          explanationText: `Chapter clue: "${currentQuestion.sourceExcerpt}"`,
          questionType: 'spoken',
          selectedOptionIndex: shortcutIndex,
          spokenTranscript: trimmed,
          workedSteps: !isCorrect ? currentQuestion.workedSteps : undefined,
        });
        return;
      }

      setIsEvaluatingSpoken(true);
      const priorTurns = conversationTurnsRef.current.slice(-6);
      try {
        const result = await evaluateQuizAnswer({
          questionType: 'spoken',
          questionPrompt: currentQuestion.prompt,
          spokenAnswer: trimmed,
          sourceExcerpt: currentQuestion.sourceExcerpt,
          chapterText,
          expectedKeyPoints: [currentQuestion.correctAnswerText, currentQuestion.concept],
          sampleAnswer: currentQuestion.correctAnswerText,
          ageGroup: '9-11',
          selectedClass,
          language,
          conversationTurns: priorTurns,
        });

        conversationTurnsRef.current = [
          ...priorTurns,
          { role: 'child' as const, text: trimmed },
          { role: 'buddy' as const, text: result.feedback },
        ].slice(-6);

        // Unclear transcripts NEVER count as wrong—gently ask the child to repeat or confirm
        if (result.status === 'unclear' || result.needsClarification) {
          setFeedback({
            status: 'unclear',
            feedback: result.feedback,
            explanation: result.explanation,
            spokenTranscript: trimmed,
            starsGained: 0,
            pointsGained: 0,
            locked: false,
          });
          if (audioUnlocked && !isMuted) {
            onSpeak(result.feedback);
          }
          return;
        }

        recordAnswerOutcome({
          status: result.status,
          feedbackText: result.feedback,
          explanationText: result.explanation,
          questionType: 'spoken',
          spokenTranscript: trimmed,
        });
      } catch (err) {
        setFeedback({
          status: 'unclear',
          feedback:
            err instanceof Error
              ? `${err.message} You can also tap one of the answer buttons below!`
              : 'Buddy could not check that spoken answer right now. Try tapping one of the answer buttons below!',
          explanation: `Chapter clue: "${currentQuestion.sourceExcerpt}"`,
          spokenTranscript: trimmed,
          starsGained: 0,
          pointsGained: 0,
          locked: false,
        });
      } finally {
        setIsEvaluatingSpoken(false);
      }
    },
    [
      audioUnlocked,
      chapterText,
      currentQuestion,
      feedback?.locked,
      isEvaluatingSpoken,
      isMuted,
      language,
      onSpeak,
      recordAnswerOutcome,
      selectedClass,
    ],
  );

  const speech = useSpeechInput({
    language,
    onAcceptedTranscript: (transcript) => {
      void handleSubmitSpokenOrTyped(transcript);
    },
  });

  const handleMicPress = () => {
    onStopSpeaking();
    if (speech.isListening) {
      speech.stopListening();
    } else {
      speech.startListening();
    }
  };

  const handleTypedSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleaned = typedAnswer.trim();
    if (!cleaned || feedback?.locked || isEvaluatingSpoken) return;
    setTypedAnswer('');
    void handleSubmitSpokenOrTyped(cleaned);
  };

  const handleAdvance = () => {
    onStopSpeaking();
    speech.stopListening();
    speech.dismissPendingTranscript();

    const isLastQuestion = currentIndex + 1 >= questions.length;
    if (!isLastQuestion) {
      setCurrentIndex((prev) => prev + 1);
      setFeedback(null);
      setTypedAnswer('');
      return;
    }

    // Complete round, update shared scoring service & unlock next level
    const recorded = recordCompletedRound(scoringProfile, {
      gameId: 'star-collector',
      chapterId: chapter.id,
      chapterTitle: chapter.title,
      roundLevel,
      outcomes,
      pointsFromAnswers: roundPoints,
      starsFromAnswers: starsCollected,
    });

    onSaveScoringProfile(recorded.updatedProfile);
    const summary = summarizeSessionOutcomes(
      outcomes,
      recorded.roundRecord.starsEarned,
      recorded.roundRecord.pointsEarned,
    );
    onRecordLearningSession(
      {
        id: recorded.roundRecord.id,
        source: 'star-collector',
        activityLabel: `Star Collector • Level ${roundLevel}`,
        chapterId: chapter.id,
        chapterTitle: chapter.title,
        attempted: summary.attempted,
        correct: summary.correct,
        partiallyCorrect: summary.partiallyCorrect,
        incorrect: summary.incorrect,
        starsEarned: summary.starsEarned,
        pointsEarned: summary.pointsEarned,
        accuracyPercent: summary.accuracyPercent,
        conceptsUnderstood: summary.conceptsUnderstood,
        conceptsToRevise: summary.conceptsToRevise,
        completedAt: recorded.roundRecord.playedAt,
      },
      chapter.subject,
    );

    const explorerInfo = calculateExplorerLevel(recorded.updatedProfile.totalPoints);

    setCompletedSummary({
      roundRecord: recorded.roundRecord,
      unlockedNewLevel: recorded.unlockedNewLevel,
      leveledUpExplorer: recorded.leveledUpExplorer,
      newExplorerLevel: explorerInfo.level,
      newExplorerTitle: explorerInfo.title,
    });
  };

  const handleReplayRound = () => {
    setCurrentIndex(0);
    setStarsCollected(0);
    setRoundPoints(0);
    setStreak(0);
    setOutcomes([]);
    setFeedback(null);
    setTypedAnswer('');
    setCompletedSummary(null);
  };

  if (completedSummary) {
    const nextLevelNumber = Math.min(MAX_GAME_LEVEL, roundLevel + 1);
    const canPlayNextLevel = roundLevel < MAX_GAME_LEVEL;

    return (
      <div className="space-y-4">
        <GameSessionReportCard
          gameTitle="Star Collector"
          chapterId={chapter.id}
          chapterTitle={chapter.title}
          chapterText={chapterText}
          language={language}
          roundRecord={completedSummary.roundRecord}
          outcomes={outcomes}
          unlockedNewLevel={completedSummary.unlockedNewLevel}
          leveledUpExplorer={completedSummary.leveledUpExplorer}
          newExplorerLevel={completedSummary.newExplorerLevel}
          newExplorerTitle={completedSummary.newExplorerTitle}
          canPlayNextLevel={canPlayNextLevel}
          nextLevelNumber={nextLevelNumber}
          isMuted={isMuted}
          audioUnlocked={audioUnlocked}
          onSpeak={onSpeak}
          onUnlockAndSpeak={onUnlockAndSpeak}
          onPracticeWeakTopics={onPracticeWeakTopics}
          onSessionReportReady={onSessionReportReady}
          onPlayNextLevel={() => onSelectLevel(nextLevelNumber)}
          onPlayAgain={handleReplayRound}
          onBackToGames={onBackToGames}
        />
      </div>
    );
  }

  if (!currentQuestion) {
    return (
      <div className="bg-[#FFFDF9] border border-[#EAE4D7] rounded-3xl p-6 text-center space-y-4">
        <p className="font-bold text-[#241E38]">
          No questions available for this chapter yet.
        </p>
        <button
          type="button"
          onClick={onBackToGames}
          className="min-h-[44px] px-5 py-2 rounded-2xl bg-[#6E4CF2] text-white font-bold text-sm cursor-pointer"
        >
          Back to Games
        </button>
      </div>
    );
  }

  const buddyExpression: BuddyExpression = speech.isListening
    ? 'listening'
    : isEvaluatingSpoken
      ? 'thinking'
      : feedback?.status === 'correct'
        ? 'celebrating'
        : feedback?.status === 'incorrect' || feedback?.status === 'unclear'
          ? 'listening'
          : 'welcome';

  return (
    <div data-testid="star-collector-game" className="space-y-5">
      {/* Top Game HUD */}
      <div className="bg-[#FFFDF9] border border-[#EAE4D7] rounded-3xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 shadow-[0_6px_20px_rgba(36,30,56,0.04)]">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              onStopSpeaking();
              speech.stopListening();
              onBackToGames();
            }}
            className="min-h-[42px] px-3.5 py-1.5 rounded-2xl bg-[#FAF7F0] border border-[#E4DDD0] hover:bg-[#EFEAFE] text-[#241E38] font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Games
          </button>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wide text-[#6E4CF2]">
              Star Collector • Level {roundLevel}
            </p>
            <p className="text-sm font-bold text-[#241E38]">
              {chapter.title} ({currentIndex + 1}/{questions.length})
            </p>
          </div>
        </div>

        {/* 5-Star Collector Tray + Points + Optional Timer */}
        <div className="flex flex-wrap items-center gap-3">
          <div
            data-testid="star-collector-tray"
            aria-label={`${starsCollected} of ${questions.length} stars collected`}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-2xl bg-[#FEF9E7] border border-[#F3DF9E]"
          >
            {questions.map((q, idx) => {
              const earned = idx < starsCollected;
              return (
                <Star
                  key={q.id}
                  aria-hidden="true"
                  className={`w-5 h-5 transition-all ${
                    earned
                      ? 'text-[#F5B82E] fill-[#F5B82E] animate-star-pop'
                      : 'text-[#DDD3B8]'
                  }`}
                />
              );
            })}
          </div>

          <span
            data-testid="round-points-badge"
            className="px-3 py-1.5 rounded-2xl bg-[#EFEAFE] text-[#4F2CD9] font-extrabold text-xs sm:text-sm"
          >
            {roundPoints} pts
          </span>

          {timerEnabled && (
            <span
              data-testid="optional-timer-badge"
              className={`px-3 py-1.5 rounded-2xl font-extrabold text-xs sm:text-sm inline-flex items-center gap-1.5 ${
                secondsLeft <= 5
                  ? 'bg-[#FEF4D6] text-[#9A3412] border border-[#F2B749]'
                  : 'bg-[#E6F6FE] text-[#075985]'
              }`}
            >
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              {secondsLeft > 0 ? `${secondsLeft}s` : 'Take your time!'}
            </span>
          )}
        </div>
      </div>

      {/* Main Question Card with Buddy */}
      <div className="bg-[#FFFDF9] border border-[#EAE4D7] rounded-3xl p-5 sm:p-7 shadow-[0_12px_32px_rgba(36,30,56,0.05)] space-y-6">
        <div className="flex flex-col sm:flex-row items-center gap-5">
          <div className="relative shrink-0">
            {feedback?.status === 'correct' && (
              <Sparkles
                aria-hidden="true"
                className="w-7 h-7 text-[#F5B82E] absolute -top-2 -right-2 animate-star-pop"
              />
            )}
            <BuddyMascot
              expression={buddyExpression}
              size="sm"
              isSpeaking={isSpeaking}
            />
          </div>

          <div className="flex-1 text-center sm:text-left space-y-2.5">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wide text-[#0369A1]">
                Question {currentIndex + 1} of {questions.length}
              </span>
              <span className="text-xs font-bold text-[#6A6282]">
                • {currentQuestion.concept}
              </span>
            </div>

            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#241E38] leading-snug">
              {currentQuestion.prompt}
            </h2>

            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
              <button
                type="button"
                onClick={() =>
                  isSpeaking
                    ? onStopSpeaking()
                    : speakFriendly(
                        `${currentQuestion.prompt} Your choices are: ${currentQuestion.options.join(', ')}.`,
                      )
                }
                disabled={isMuted}
                className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#EFEAFE] hover:bg-[#E1D6FD] disabled:opacity-50 text-[#5835D8] text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                {isSpeaking ? (
                  <>
                    <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                    Stop reading
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4" aria-hidden="true" />
                    Hear Buddy read
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Large Accessible Choice Buttons */}
        <div className="grid grid-cols-1 gap-2.5" role="group" aria-label="Answer choices">
          {currentQuestion.options.map((opt, idx) => {
            const isSelected = feedback?.selectedOptionIndex === idx;
            const isRightOption = idx === currentQuestion.correctIndex;
            const showCorrectHighlight = feedback?.locked && isRightOption;
            const showWrongHighlight = feedback?.locked && isSelected && !isRightOption;

            return (
              <button
                key={`${currentQuestion.id}-opt-${idx}`}
                type="button"
                onClick={() => handleSelectOption(idx)}
                disabled={Boolean(feedback?.locked) || isEvaluatingSpoken}
                className={`min-h-[54px] w-full text-left px-4 py-3 rounded-2xl border-2 font-bold text-sm sm:text-base flex items-center justify-between gap-3 transition-all cursor-pointer disabled:cursor-default ${
                  showCorrectHighlight
                    ? 'bg-[#E6F7EE] border-[#22A06B] text-[#146C43]'
                    : showWrongHighlight
                      ? 'bg-[#FEF4D6] border-[#F2B749] text-[#7A3E00]'
                      : 'bg-[#FAF7F0] border-[#E6DFD0] hover:border-[#6E4CF2] hover:bg-[#EFEAFE]/60 text-[#241E38]'
                }`}
              >
                <span className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-xl bg-[#FFFDF9] border border-[#DED7C8] text-xs font-extrabold text-[#5835D8] inline-flex items-center justify-center shrink-0">
                    {OPTION_LETTERS[idx]}
                  </span>
                  <span>{opt}</span>
                </span>
                {showCorrectHighlight && (
                  <CheckCircle2 className="w-5 h-5 text-[#146C43] shrink-0" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>

        {/* Voice Answer + Text Alternative Bar */}
        {!feedback?.locked && (
          <div className="pt-4 border-t border-[#EFEAE0] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold text-[#5C5574]">
                Or answer Buddy by voice or typing (English, Hindi, Hinglish)
              </p>
              <div className="inline-flex items-center gap-1 rounded-xl bg-[#FAF7F0] border border-[#E4DDD0] p-0.5">
                {VOICE_LANGUAGE_ORDER.map((langId) => (
                  <button
                    key={langId}
                    type="button"
                    disabled={speech.isListening || isEvaluatingSpoken}
                    aria-pressed={language === langId}
                    onClick={() => onChangeLanguage(langId)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                      language === langId
                        ? 'bg-[#6E4CF2] text-white'
                        : 'text-[#5C5574] hover:text-[#241E38]'
                    }`}
                  >
                    {VOICE_LANGUAGES[langId].shortLabel}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <button
                type="button"
                onClick={handleMicPress}
                disabled={!speech.isSupported || isEvaluatingSpoken}
                aria-pressed={speech.isListening}
                className={`min-h-[48px] px-4 py-2.5 rounded-2xl font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0 ${
                  !speech.isSupported
                    ? 'bg-[#ECE8F4] text-[#7D7496] cursor-not-allowed'
                    : speech.isListening
                      ? 'bg-[#0EA5E9] text-white'
                      : 'bg-[#6E4CF2] hover:bg-[#5835D8] text-white'
                }`}
              >
                {!speech.isSupported ? (
                  <>
                    <MicOff className="w-4 h-4" aria-hidden="true" />
                    Mic unavailable
                  </>
                ) : isEvaluatingSpoken ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    Checking...
                  </>
                ) : speech.isListening ? (
                  <>
                    <Mic className="w-4 h-4" aria-hidden="true" />
                    Listening... Tap to stop
                  </>
                ) : (
                  <>
                    <Mic className="w-4 h-4" aria-hidden="true" />
                    Speak Answer
                  </>
                )}
              </button>

              <form onSubmit={handleTypedSubmit} className="flex-1 flex items-center gap-2">
                <label htmlFor="star-collector-text-answer" className="sr-only">
                  Type your answer
                </label>
                <input
                  id="star-collector-text-answer"
                  type="text"
                  value={typedAnswer}
                  onChange={(e) => setTypedAnswer(e.target.value)}
                  disabled={isEvaluatingSpoken}
                  placeholder="Type your answer in your own words..."
                  maxLength={240}
                  className="flex-1 min-h-[48px] px-4 py-2 rounded-2xl bg-[#FAF7F0] border border-[#DED7C8] text-sm font-semibold text-[#241E38] focus:outline-none focus:border-[#6E4CF2]"
                />
                <button
                  type="submit"
                  disabled={isEvaluatingSpoken || typedAnswer.trim().length < 1}
                  className="min-h-[48px] px-4 py-2 rounded-2xl bg-[#241E38] hover:bg-[#3A3159] disabled:opacity-45 text-white font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  Send
                </button>
              </form>
            </div>

            {speech.interimTranscript && (
              <p className="text-xs font-bold text-[#0369A1]">
                Hearing: &ldquo;{speech.interimTranscript}&rdquo;
              </p>
            )}

            {speech.errorMessage && (
              <p className="text-xs font-semibold text-[#9A3412] bg-[#FEF4D6] border border-[#F2D170] rounded-xl px-3 py-2">
                {speech.errorMessage}
              </p>
            )}

            {speech.pendingConfirmation && (
              <div className="rounded-2xl bg-[#FEF7DF] border border-[#F2D170] p-3.5 flex flex-wrap items-center justify-between gap-2.5">
                <p className="text-xs sm:text-sm font-bold text-[#241E38]">
                  Did you mean: &ldquo;{speech.pendingConfirmation.transcript}&rdquo;?
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => speech.confirmPendingTranscript()}
                    className="min-h-[36px] px-3 py-1 rounded-xl bg-[#6E4CF2] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    Yes
                  </button>
                  <button
                    type="button"
                    onClick={speech.dismissPendingTranscript}
                    className="min-h-[36px] px-3 py-1 rounded-xl bg-[#FFFDF9] border border-[#DED7C8] text-[#241E38] text-xs font-bold cursor-pointer"
                  >
                    Try again
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Immediate Friendly Feedback & Next Button */}
        {feedback && (
          <div
            data-testid="star-collector-feedback"
            className={`rounded-2xl border p-4 sm:p-5 space-y-3 ${
              feedback.status === 'correct'
                ? 'bg-[#E6F7EE] border-[#B6E7CE]'
                : feedback.status === 'unclear'
                  ? 'bg-[#E6F6FE] border-[#B4E0FA]'
                  : 'bg-[#FEF7DF] border-[#F3D27A]'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {feedback.status === 'correct' ? (
                  <Star
                    aria-hidden="true"
                    className="w-5 h-5 text-[#F5B82E] fill-[#F5B82E] animate-star-pop"
                  />
                ) : (
                  <HelpCircle className="w-5 h-5 text-[#075985]" aria-hidden="true" />
                )}
                <span className="font-display text-base sm:text-lg font-bold text-[#241E38]">
                  {feedback.status === 'correct'
                    ? `Star collected! +${feedback.pointsGained} pts`
                    : feedback.status === 'partially_correct'
                      ? `So close! +${feedback.pointsGained} pts`
                      : feedback.status === 'unclear'
                        ? 'Could you repeat that?'
                        : 'Good try! Let’s learn this together'}
                </span>
              </div>
            </div>

            {feedback.spokenTranscript && (
              <p className="text-xs font-semibold text-[#5C5574]">
                Your answer: &ldquo;{feedback.spokenTranscript}&rdquo;
              </p>
            )}

            <p className="text-sm sm:text-base font-bold text-[#241E38]">
              {feedback.feedback}
            </p>
            {feedback.workedSteps && feedback.workedSteps.length > 0 && (
              <div
                data-testid="star-collector-worked-steps"
                className="rounded-xl bg-[#FFFDF9] border border-[#E8D59E] p-3.5 space-y-1.5"
              >
                <p className="text-xs font-extrabold uppercase tracking-wide text-[#5835D8]">
                  Step-by-step solution
                </p>
                <ol className="list-decimal list-inside space-y-1 text-xs sm:text-sm font-semibold text-[#241E38]">
                  {feedback.workedSteps.map((step, sIdx) => (
                    <li key={sIdx}>{step}</li>
                  ))}
                </ol>
              </div>
            )}
            <p className="text-xs sm:text-sm text-[#5C5574]">{feedback.explanation}</p>

            {feedback.locked && (
              <div className="pt-1 flex justify-end">
                <button
                  type="button"
                  onClick={handleAdvance}
                  className="min-h-[46px] px-6 py-2.5 rounded-2xl bg-[#6E4CF2] hover:bg-[#5835D8] text-white font-bold text-sm sm:text-base inline-flex items-center gap-2 cursor-pointer"
                >
                  {currentIndex + 1 >= questions.length
                    ? 'Finish & View Report'
                    : 'Next Question'}
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
