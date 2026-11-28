import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  HelpCircle,
  Mic,
  MicOff,
  Sparkles,
  Square,
  Star,
  Volume2,
  XCircle,
} from 'lucide-react';
import { useSpeechInput } from '../hooks/useSpeechInput';
import {
  buildChapterReferenceText,
  buildTrueFalseDashRound,
  parseTrueFalseVoiceAnswer,
} from '../services/gameContentBuilder';
import {
  summarizeSessionOutcomes,
  type SavedLearningSession,
} from '../services/learningHistoryService';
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

interface TrueFalseDashGameProps {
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

interface DashFeedbackState {
  status: 'correct' | 'incorrect' | 'unclear';
  chosenAnswer?: boolean;
  spokenTranscript?: string;
  headline: string;
  explanation: string;
  sourceExcerpt: string;
  pointsGained: number;
  locked: boolean;
}

const DASH_TIMER_SECONDS = 25;

export function TrueFalseDashGame({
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
}: TrueFalseDashGameProps) {
  const statements = useMemo(
    () => buildTrueFalseDashRound(chapter, roundLevel),
    [chapter, roundLevel],
  );
  const chapterText = useMemo(() => buildChapterReferenceText(chapter), [chapter]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [starsCollected, setStarsCollected] = useState(0);
  const [roundPoints, setRoundPoints] = useState(0);
  const [streak, setStreak] = useState(0);
  const [outcomes, setOutcomes] = useState<RoundQuestionOutcome[]>([]);
  const [feedback, setFeedback] = useState<DashFeedbackState | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(DASH_TIMER_SECONDS);
  const [completedSummary, setCompletedSummary] = useState<{
    roundRecord: CompletedRoundRecord;
    unlockedNewLevel: number | null;
    leveledUpExplorer: boolean;
    newExplorerLevel: number;
    newExplorerTitle: string;
  } | null>(null);

  const currentStatement = statements[currentIndex] ?? null;

  useEffect(() => {
    setCurrentIndex(0);
    setStarsCollected(0);
    setRoundPoints(0);
    setStreak(0);
    setOutcomes([]);
    setFeedback(null);
    setSecondsLeft(DASH_TIMER_SECONDS);
    setCompletedSummary(null);
  }, [chapter.id, roundLevel]);

  const speakStatement = useCallback(
    (text: string) => {
      if (isMuted) return;
      if (audioUnlocked) {
        onSpeak(text);
      } else {
        onUnlockAndSpeak(text, { playChime: false });
      }
    },
    [audioUnlocked, isMuted, onSpeak, onUnlockAndSpeak],
  );

  // Read statement aloud automatically ONLY if the user has already unlocked audio via a tap
  useEffect(() => {
    if (!currentStatement || completedSummary || feedback?.locked) return;
    if (audioUnlocked && !isMuted) {
      onSpeak(`True or False? ${currentStatement.statement}`);
    }
  }, [
    audioUnlocked,
    completedSummary,
    currentIndex,
    currentStatement,
    feedback?.locked,
    isMuted,
    onSpeak,
  ]);

  // Optional timer (strictly off by default)
  useEffect(() => {
    if (!timerEnabled || !currentStatement || feedback?.locked || completedSummary) {
      return;
    }
    setSecondsLeft(DASH_TIMER_SECONDS);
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
  }, [timerEnabled, currentIndex, currentStatement, feedback?.locked, completedSummary]);

  const submitTrueFalseChoice = useCallback(
    (chosen: boolean, viaVoice = false, spokenTranscript?: string) => {
      if (!currentStatement || feedback?.locked) return;
      onStopSpeaking();

      const isCorrect = chosen === currentStatement.isTrue;
      const reward = calculateAnswerReward({
        isCorrect,
        currentStreak: streak,
        difficulty: currentStatement.difficulty,
      });

      setStarsCollected((prev) => prev + reward.starsGained);
      setRoundPoints((prev) => prev + reward.pointsGained);
      setStreak(reward.nextStreak);

      setOutcomes((prev) => [
        ...prev,
        {
          questionId: currentStatement.id,
          questionType: viaVoice ? 'spoken' : 'mcq',
          difficulty: currentStatement.difficulty,
          concept: currentStatement.concept,
          isCorrect,
          score: isCorrect ? 100 : 0,
        },
      ]);

      const headline = isCorrect
        ? `Shabash! +${reward.pointsGained} pts`
        : 'Good try! Here is what the chapter says:';

      setFeedback({
        status: isCorrect ? 'correct' : 'incorrect',
        chosenAnswer: chosen,
        spokenTranscript,
        headline,
        explanation: currentStatement.friendlyExplanation,
        sourceExcerpt: currentStatement.sourceExcerpt,
        pointsGained: reward.pointsGained,
        locked: true,
      });

      if (audioUnlocked && !isMuted) {
        onSpeak(currentStatement.friendlyExplanation);
      }
    },
    [audioUnlocked, currentStatement, feedback?.locked, isMuted, onSpeak, onStopSpeaking, streak],
  );

  const speech = useSpeechInput({
    language,
    onAcceptedTranscript: (transcript) => {
      if (!currentStatement || feedback?.locked) return;
      const parsed = parseTrueFalseVoiceAnswer(transcript);
      if (parsed === null) {
        const clarifyMsg =
          'Buddy heard you, but could not tell if you meant True or False. Say "True", "False", "Sahi", or "Galat", or tap a button below!';
        setFeedback({
          status: 'unclear',
          spokenTranscript: transcript,
          headline: 'Could you say True or False again?',
          explanation: clarifyMsg,
          sourceExcerpt: currentStatement.sourceExcerpt,
          pointsGained: 0,
          locked: false,
        });
        if (audioUnlocked && !isMuted) {
          onSpeak(clarifyMsg);
        }
        return;
      }
      submitTrueFalseChoice(parsed, true, transcript);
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

  const handleAdvance = () => {
    onStopSpeaking();
    speech.stopListening();
    speech.dismissPendingTranscript();

    const isLast = currentIndex + 1 >= statements.length;
    if (!isLast) {
      setCurrentIndex((prev) => prev + 1);
      setFeedback(null);
      return;
    }

    const recorded = recordCompletedRound(scoringProfile, {
      gameId: 'true-false-dash',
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
        source: 'true-false-dash',
        activityLabel: `True or False Dash • Level ${roundLevel}`,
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
    setCompletedSummary(null);
  };

  if (completedSummary) {
    const nextLevelNumber = Math.min(MAX_GAME_LEVEL, roundLevel + 1);
    const canPlayNextLevel = roundLevel < MAX_GAME_LEVEL;

    return (
      <GameSessionReportCard
        gameTitle="True or False Dash"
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
    );
  }

  if (!currentStatement) {
    return null;
  }

  const buddyExpression: BuddyExpression = speech.isListening
    ? 'listening'
    : feedback?.status === 'correct'
      ? 'celebrating'
      : feedback?.status === 'incorrect' || feedback?.status === 'unclear'
        ? 'listening'
        : 'thinking';

  return (
    <div data-testid="true-false-dash-game" className="space-y-5">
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
            <p className="text-xs font-extrabold uppercase tracking-wide text-[#0369A1]">
              True or False Dash • Level {roundLevel}
            </p>
            <p className="text-sm font-bold text-[#241E38]">
              {chapter.title} ({currentIndex + 1}/{statements.length})
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            data-testid="dash-star-tray"
            aria-label={`${starsCollected} of ${statements.length} stars collected`}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-2xl bg-[#FEF9E7] border border-[#F3DF9E]"
          >
            {statements.map((s, idx) => {
              const earned = idx < starsCollected;
              return (
                <Star
                  key={s.id}
                  aria-hidden="true"
                  className={`w-5 h-5 ${
                    earned
                      ? 'text-[#F5B82E] fill-[#F5B82E] animate-star-pop'
                      : 'text-[#DDD3B8]'
                  }`}
                />
              );
            })}
          </div>

          <span
            data-testid="dash-points-badge"
            className="px-3 py-1.5 rounded-2xl bg-[#E6F6FE] text-[#075985] font-extrabold text-xs sm:text-sm"
          >
            {roundPoints} pts
          </span>

          {timerEnabled && (
            <span
              data-testid="dash-timer-badge"
              className={`px-3 py-1.5 rounded-2xl font-extrabold text-xs sm:text-sm inline-flex items-center gap-1.5 ${
                secondsLeft <= 5
                  ? 'bg-[#FEF4D6] text-[#9A3412] border border-[#F2B749]'
                  : 'bg-[#EFEAFE] text-[#5835D8]'
              }`}
            >
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              {secondsLeft > 0 ? `${secondsLeft}s` : 'No rush!'}
            </span>
          )}
        </div>
      </div>

      {/* Buddy Statement Card */}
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
            <p className="text-xs font-extrabold uppercase tracking-wide text-[#6E4CF2]">
              Buddy says • Statement {currentIndex + 1} of {statements.length}
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#241E38] leading-snug">
              &ldquo;{currentStatement.statement}&rdquo;
            </h2>
            <div className="pt-1 flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <button
                type="button"
                onClick={() =>
                  isSpeaking
                    ? onStopSpeaking()
                    : speakStatement(`True or False? ${currentStatement.statement}`)
                }
                disabled={isMuted}
                className="min-h-[40px] px-4 py-1.5 rounded-xl bg-[#E6F6FE] hover:bg-[#D2EEFD] disabled:opacity-50 text-[#075985] text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                {isSpeaking ? (
                  <>
                    <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                    Stop reading
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4" aria-hidden="true" />
                    Read statement aloud
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Large Accessible TRUE / FALSE Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <button
            type="button"
            data-testid="dash-true-button"
            onClick={() => submitTrueFalseChoice(true, false)}
            disabled={Boolean(feedback?.locked)}
            className={`min-h-[72px] px-6 py-4 rounded-3xl border-2 font-display text-xl sm:text-2xl font-bold flex items-center justify-center gap-3 transition-all cursor-pointer disabled:cursor-default ${
              feedback?.locked && currentStatement.isTrue
                ? 'bg-[#E6F7EE] border-[#22A06B] text-[#146C43]'
                : feedback?.locked && feedback.chosenAnswer === true && !currentStatement.isTrue
                  ? 'bg-[#FEF4D6] border-[#F2B749] text-[#7A3E00]'
                  : 'bg-[#EBF9F2] border-[#A7E3C6] hover:bg-[#D8F3E5] hover:border-[#22A06B] text-[#146C43]'
            }`}
          >
            <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
            TRUE
          </button>

          <button
            type="button"
            data-testid="dash-false-button"
            onClick={() => submitTrueFalseChoice(false, false)}
            disabled={Boolean(feedback?.locked)}
            className={`min-h-[72px] px-6 py-4 rounded-3xl border-2 font-display text-xl sm:text-2xl font-bold flex items-center justify-center gap-3 transition-all cursor-pointer disabled:cursor-default ${
              feedback?.locked && !currentStatement.isTrue
                ? 'bg-[#E6F7EE] border-[#22A06B] text-[#146C43]'
                : feedback?.locked && feedback.chosenAnswer === false && currentStatement.isTrue
                  ? 'bg-[#FEF4D6] border-[#F2B749] text-[#7A3E00]'
                  : 'bg-[#FEF4F2] border-[#F6C8C3] hover:bg-[#FDE6E2] hover:border-[#E06D60] text-[#B42318]'
            }`}
          >
            <XCircle className="w-7 h-7" aria-hidden="true" />
            FALSE
          </button>
        </div>

        {/* Voice Answer Controls */}
        {!feedback?.locked && (
          <div className="pt-4 border-t border-[#EFEAE0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs font-bold text-[#5C5574]">
                Or answer by voice: say &ldquo;True&rdquo;, &ldquo;False&rdquo;, &ldquo;Sahi&rdquo;, or &ldquo;Galat&rdquo;
              </p>
              <div className="inline-flex items-center gap-1 rounded-xl bg-[#FAF7F0] border border-[#E4DDD0] p-0.5">
                {VOICE_LANGUAGE_ORDER.map((langId) => (
                  <button
                    key={langId}
                    type="button"
                    disabled={speech.isListening}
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

            <button
              type="button"
              onClick={handleMicPress}
              disabled={!speech.isSupported}
              aria-pressed={speech.isListening}
              className={`min-h-[48px] px-5 py-2.5 rounded-2xl font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition-colors shrink-0 ${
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
              ) : speech.isListening ? (
                <>
                  <Mic className="w-4 h-4" aria-hidden="true" />
                  Listening... Tap to stop
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4" aria-hidden="true" />
                  Answer by Voice
                </>
              )}
            </button>
          </div>
        )}

        {speech.pendingConfirmation && !feedback?.locked && (
          <div className="rounded-2xl bg-[#FEF7DF] border border-[#F2D170] p-3.5 flex flex-wrap items-center justify-between gap-2.5">
            <p className="text-xs sm:text-sm font-bold text-[#241E38]">
              Did you say: &ldquo;{speech.pendingConfirmation.transcript}&rdquo;?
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

        {speech.errorMessage && !feedback?.locked && (
          <p className="text-xs font-semibold text-[#9A3412] bg-[#FEF4D6] border border-[#F2D170] rounded-xl px-3 py-2">
            {speech.errorMessage}
          </p>
        )}

        {/* Immediate Friendly Explanation Card */}
        {feedback && (
          <div
            data-testid="dash-feedback-card"
            className={`rounded-2xl border p-4 sm:p-5 space-y-2.5 ${
              feedback.status === 'correct'
                ? 'bg-[#E6F7EE] border-[#B6E7CE]'
                : feedback.status === 'unclear'
                  ? 'bg-[#E6F6FE] border-[#B4E0FA]'
                  : 'bg-[#FEF7DF] border-[#F3D27A]'
            }`}
          >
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
                {feedback.headline}
              </span>
            </div>

            {feedback.spokenTranscript && (
              <p className="text-xs font-semibold text-[#5C5574]">
                Buddy heard: &ldquo;{feedback.spokenTranscript}&rdquo;
              </p>
            )}

            <p className="text-sm sm:text-base font-bold text-[#241E38]">
              {feedback.explanation}
            </p>
            <p className="text-xs sm:text-sm text-[#5C5574]">
              Chapter note: &ldquo;{feedback.sourceExcerpt}&rdquo;
            </p>

            {feedback.locked && (
              <div className="pt-1 flex justify-end">
                <button
                  type="button"
                  onClick={handleAdvance}
                  className="min-h-[46px] px-6 py-2.5 rounded-2xl bg-[#6E4CF2] hover:bg-[#5835D8] text-white font-bold text-sm sm:text-base inline-flex items-center gap-2 cursor-pointer"
                >
                  {currentIndex + 1 >= statements.length
                    ? 'Finish & View Report'
                    : 'Next Statement'}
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
