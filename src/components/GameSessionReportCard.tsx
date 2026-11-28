import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Loader2,
  RotateCcw,
  Sparkles,
  Star,
  Target,
  Trophy,
  Volume2,
} from 'lucide-react';
import type { SessionReportResponse } from '../../server/learningSchemas';
import { requestSessionReport } from '../services/api';
import { summarizeSessionOutcomes } from '../services/learningHistoryService';
import {
  buildGameSessionReportRequest,
  type CompletedRoundRecord,
  type RoundQuestionOutcome,
} from '../services/scoringService';
import type { VoiceLanguage } from '../services/voiceService';
import { BuddyMascot } from './BuddyMascot';

interface GameSessionReportCardProps {
  gameTitle: string;
  chapterId: string;
  chapterTitle: string;
  chapterText: string;
  language: VoiceLanguage;
  roundRecord: CompletedRoundRecord;
  outcomes: RoundQuestionOutcome[];
  unlockedNewLevel: number | null;
  leveledUpExplorer: boolean;
  newExplorerLevel: number;
  newExplorerTitle: string;
  canPlayNextLevel: boolean;
  nextLevelNumber: number;
  isMuted: boolean;
  audioUnlocked: boolean;
  onSpeak: (text: string) => void;
  onUnlockAndSpeak: (text: string, options?: { playChime?: boolean }) => void;
  onPracticeWeakTopics: (chapterId: string, weakConcepts: string[]) => void;
  onSessionReportReady?: (
    sessionId: string,
    details: {
      buddyHeadline: string;
      buddySummary: string;
      nextStepSuggestion: string;
    },
  ) => void;
  onPlayNextLevel: () => void;
  onPlayAgain: () => void;
  onBackToGames: () => void;
}

export function GameSessionReportCard({
  gameTitle,
  chapterId,
  chapterTitle,
  chapterText,
  language,
  roundRecord,
  outcomes,
  unlockedNewLevel,
  leveledUpExplorer,
  newExplorerLevel,
  newExplorerTitle,
  canPlayNextLevel,
  nextLevelNumber,
  isMuted,
  audioUnlocked,
  onSpeak,
  onUnlockAndSpeak,
  onPracticeWeakTopics,
  onSessionReportReady,
  onPlayNextLevel,
  onPlayAgain,
  onBackToGames,
}: GameSessionReportCardProps) {
  const [report, setReport] = useState<SessionReportResponse | null>(null);
  const [loadingReport, setLoadingReport] = useState(true);
  const [reportError, setReportError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const onReportReadyRef = useRef(onSessionReportReady);
  onReportReadyRef.current = onSessionReportReady;

  const summary = useMemo(
    () =>
      summarizeSessionOutcomes(
        outcomes,
        roundRecord.starsEarned,
        roundRecord.pointsEarned,
      ),
    [outcomes, roundRecord.pointsEarned, roundRecord.starsEarned],
  );

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    let active = true;
    setLoadingReport(true);
    setReportError(null);

    const payload = buildGameSessionReportRequest({
      chapterTitle,
      chapterText,
      language,
      outcomes,
    });

    requestSessionReport(payload)
      .then((res) => {
        if (active) {
          setReport(res);
          setLoadingReport(false);
          onReportReadyRef.current?.(roundRecord.id, {
            buddyHeadline: res.headline,
            buddySummary: res.buddyMessage,
            nextStepSuggestion: res.nextStepSuggestion,
          });
        }
      })
      .catch((err) => {
        if (active) {
          setReportError(
            err instanceof Error
              ? err.message
              : 'Could not fetch detailed AI report right now.',
          );
          setLoadingReport(false);
        }
      });

    return () => {
      active = false;
    };
  }, [chapterTitle, chapterText, language, outcomes, retryCount, roundRecord.id]);

  const handleHearBuddyCelebrate = () => {
    if (isMuted) return;
    const speech =
      report?.buddyMessage ??
      `Shabash! You finished ${gameTitle} on ${chapterTitle} and earned ${summary.starsEarned} stars and ${summary.pointsEarned} points!`;
    if (audioUnlocked) {
      onSpeak(speech);
    } else {
      onUnlockAndSpeak(speech, { playChime: true });
    }
  };

  return (
    <div
      data-testid="game-session-report"
      className="bg-[#FFFDF9] border border-[#EAE4D7] rounded-3xl p-6 sm:p-8 shadow-[0_14px_34px_rgba(36,30,56,0.06)] space-y-6"
    >
      {/* Buddy Celebration Hero with Floating Stars */}
      <div className="flex flex-col items-center text-center space-y-4">
        <div className="relative inline-flex items-center justify-center pt-2">
          <Star
            aria-hidden="true"
            className="w-7 h-7 text-[#F5B82E] fill-[#F5B82E] absolute -top-1 -left-8 animate-star-float"
          />
          <Star
            aria-hidden="true"
            className="w-6 h-6 text-[#6E4CF2] fill-[#6E4CF2] absolute top-4 -right-8 animate-star-float"
            style={{ animationDelay: '0.5s' }}
          />
          <Star
            aria-hidden="true"
            className="w-5 h-5 text-[#0EA5E9] fill-[#0EA5E9] absolute -bottom-1 -left-6 animate-star-float"
            style={{ animationDelay: '1s' }}
          />
          <BuddyMascot expression="celebrating" size="md" />
        </div>

        <div className="space-y-1.5">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#6E4CF2]">
            {gameTitle} • Level {roundRecord.roundLevel} • Session Results
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#241E38]">
            {report?.headline ?? `Super work on ${chapterTitle}!`}
          </h2>
          <p className="text-sm sm:text-base text-[#5C5574]">
            +{summary.pointsEarned} Explorer points added to your journey ({summary.accuracyPercent}% accuracy).
          </p>
        </div>

        {/* Unlock & Level-Up Callouts */}
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {unlockedNewLevel && (
            <div
              data-testid="level-unlocked-banner"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-[#FEF4D6] border border-[#F3D27A] text-sm font-extrabold text-[#8A5100] animate-star-pop"
            >
              <Sparkles className="w-4 h-4 text-[#D97706]" aria-hidden="true" />
              Level {unlockedNewLevel} Unlocked!
            </div>
          )}

          {leveledUpExplorer && (
            <div
              data-testid="explorer-level-up-banner"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-[#EFEAFE] border border-[#D4C6FB] text-sm font-extrabold text-[#4F2CD9] animate-star-pop"
            >
              <Trophy className="w-4 h-4" aria-hidden="true" />
              Explorer Level {newExplorerLevel}: {newExplorerTitle}!
            </div>
          )}
        </div>
      </div>

      {/* Session Results Metrics Grid: Correct, Partially Correct, Attempted, Stars */}
      <div
        data-testid="session-results-metrics"
        className="grid grid-cols-2 sm:grid-cols-4 gap-3"
      >
        <div className="rounded-2xl bg-[#E6F7EE] border border-[#B6E7CE] p-3.5 text-center">
          <p className="text-xs font-bold text-[#146C43]">Correct</p>
          <p
            data-testid="result-correct-count"
            className="font-display text-2xl sm:text-3xl font-bold text-[#241E38] mt-1 tabular-nums"
          >
            {summary.correct}
          </p>
        </div>
        <div className="rounded-2xl bg-[#E6F6FE] border border-[#BAE3FA] p-3.5 text-center">
          <p className="text-xs font-bold text-[#0369A1]">Partially Correct</p>
          <p
            data-testid="result-partial-count"
            className="font-display text-2xl sm:text-3xl font-bold text-[#241E38] mt-1 tabular-nums"
          >
            {summary.partiallyCorrect}
          </p>
        </div>
        <div className="rounded-2xl bg-[#EFEAFE] border border-[#DDD3FB] p-3.5 text-center">
          <p className="text-xs font-bold text-[#5835D8]">Attempted</p>
          <p
            data-testid="result-attempted-count"
            className="font-display text-2xl sm:text-3xl font-bold text-[#241E38] mt-1 tabular-nums"
          >
            {summary.attempted}
          </p>
        </div>
        <div className="rounded-2xl bg-[#FEF9E7] border border-[#F3DF9E] p-3.5 text-center">
          <p className="text-xs font-bold text-[#8A5100]">Stars</p>
          <p
            data-testid="result-stars-count"
            className="font-display text-2xl sm:text-3xl font-bold text-[#241E38] mt-1 inline-flex items-center justify-center gap-1 tabular-nums"
          >
            <Star className="w-5 h-5 text-[#F5B82E] fill-[#F5B82E]" aria-hidden="true" />
            +{summary.starsEarned}
          </p>
        </div>
      </div>

      {/* Concepts Understood vs Concepts to Revise + Weak-Topic Practice Again */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div
          data-testid="concepts-understood-box"
          className="rounded-2xl bg-[#F2FBF6] border border-[#C6EED8] p-4 space-y-2.5"
        >
          <p className="text-xs font-extrabold uppercase tracking-wide text-[#146C43] flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            Concepts Understood
          </p>
          {summary.conceptsUnderstood.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {summary.conceptsUnderstood.map((concept) => (
                <span
                  key={concept}
                  className="px-3 py-1 rounded-xl bg-[#FFFDF9] border border-[#B6E7CE] text-xs sm:text-sm font-bold text-[#14532D]"
                >
                  {concept}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs sm:text-sm text-[#5C5574]">
              Every attempt helps your brain grow — let’s practice these concepts together!
            </p>
          )}
        </div>

        <div
          data-testid="concepts-to-revise-box"
          className="rounded-2xl bg-[#FEF9E7] border border-[#F3DF9E] p-4 space-y-3"
        >
          <p className="text-xs font-extrabold uppercase tracking-wide text-[#8A5100] flex items-center gap-1.5">
            <Target className="w-4 h-4" aria-hidden="true" />
            Concepts to Revise
          </p>
          {summary.conceptsToRevise.length > 0 ? (
            <>
              <div className="flex flex-wrap gap-2">
                {summary.conceptsToRevise.map((concept) => (
                  <span
                    key={concept}
                    className="px-3 py-1 rounded-xl bg-[#FFFDF9] border border-[#F2D170] text-xs sm:text-sm font-bold text-[#7A3E00]"
                  >
                    {concept}
                  </span>
                ))}
              </div>
              <button
                type="button"
                data-testid="practice-weak-topics-btn"
                onClick={() =>
                  onPracticeWeakTopics(chapterId, summary.conceptsToRevise)
                }
                className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-[#6E4CF2] hover:bg-[#5835D8] text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <BookOpen className="w-4 h-4" aria-hidden="true" />
                Practice again ({summary.conceptsToRevise.length}{' '}
                {summary.conceptsToRevise.length === 1 ? 'weak topic' : 'weak topics'})
              </button>
            </>
          ) : (
            <p className="text-xs sm:text-sm font-semibold text-[#146C43]">
              Awesome! You got every concept right in this round — nothing weak to revise.
            </p>
          )}
        </div>
      </div>

      {/* Session Report from /api/session/report */}
      <div className="rounded-2xl bg-[#FAF7F0] border border-[#EAE4D7] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-lg font-bold text-[#241E38]">
            Buddy&apos;s Session Report
          </h3>
          <button
            type="button"
            onClick={handleHearBuddyCelebrate}
            disabled={isMuted}
            className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#EFEAFE] hover:bg-[#E1D6FD] disabled:opacity-50 text-[#5835D8] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Volume2 className="w-4 h-4" aria-hidden="true" />
            Hear Buddy
          </button>
        </div>

        {loadingReport && (
          <div className="flex items-center gap-2.5 text-sm font-semibold text-[#5C5574]">
            <Loader2 className="w-4 h-4 animate-spin text-[#6E4CF2]" aria-hidden="true" />
            Buddy is writing your session report...
          </div>
        )}

        {!loadingReport && report && (
          <div className="space-y-3 text-sm">
            <p className="font-bold text-[#241E38] leading-relaxed">
              {report.buddyMessage}
            </p>
            <p className="text-xs sm:text-sm font-semibold text-[#5835D8] bg-[#EFEAFE]/70 rounded-xl px-3.5 py-2.5">
              Next step: {report.nextStepSuggestion}
            </p>
          </div>
        )}

        {!loadingReport && reportError && (
          <div className="space-y-2.5 text-sm text-[#5C5574]">
            <p className="font-bold text-[#241E38]">
              Shabash! Your results, stars, and revision topics for {chapterTitle} are saved locally.
            </p>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#7A5200] bg-[#FEF4D6] border border-[#F3D27A] rounded-xl px-3 py-2">
              <span>{reportError}</span>
              <button
                type="button"
                onClick={() => setRetryCount((n) => n + 1)}
                className="px-2.5 py-1 rounded-lg bg-[#FFFDF9] border border-[#E4C266] text-[#7A5200] font-extrabold hover:bg-[#FEF9E7] cursor-pointer shrink-0"
              >
                Retry AI Report
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
        {canPlayNextLevel && (
          <button
            type="button"
            onClick={onPlayNextLevel}
            className="min-h-[48px] px-6 py-2.5 rounded-2xl bg-[#6E4CF2] hover:bg-[#5835D8] text-white font-bold text-sm sm:text-base inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            Play Level {nextLevelNumber}
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        )}

        <button
          type="button"
          onClick={onPlayAgain}
          className="min-h-[48px] px-5 py-2.5 rounded-2xl bg-[#EFEAFE] hover:bg-[#E1D6FD] text-[#4F2CD9] font-bold text-sm sm:text-base inline-flex items-center gap-2 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          Play Again
        </button>

        <button
          type="button"
          onClick={onBackToGames}
          className="min-h-[48px] px-5 py-2.5 rounded-2xl bg-[#FAF7F0] border border-[#DED7C8] hover:bg-[#EFEAFE] text-[#241E38] font-bold text-sm sm:text-base transition-colors cursor-pointer"
        >
          Back to Games
        </button>
      </div>
    </div>
  );
}
