import { useMemo, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  Lock,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  Unlock,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { BuddyMascot } from '../components/BuddyMascot';
import {
  buildParentSummary,
  formatSessionTimestamp,
  generateAdultGateQuestion,
  verifyAdultGateAnswer,
  type AccessibilityPreferences,
  type AdultGateQuestion,
  type LearningHistoryData,
} from '../services/learningHistoryService';
import type { ScoringProfile } from '../services/scoringService';
import {
  VOICE_LANGUAGE_ORDER,
  VOICE_LANGUAGES,
  VOICE_PRIVACY_NOTE,
  type VoiceLanguage,
} from '../services/voiceService';
import type { Chapter } from '../types/app';

interface ParentScreenProps {
  chapters: Chapter[];
  history: LearningHistoryData;
  scoringProfile: ScoringProfile;
  language: VoiceLanguage;
  isMuted: boolean;
  accessibility: AccessibilityPreferences;
  onChangeLanguage: (lang: VoiceLanguage) => void;
  onToggleMute: () => void;
  onChangeAccessibility: (next: AccessibilityPreferences) => void;
  onPracticeWeakTopics: (chapterId: string, weakConcepts: string[]) => void;
  onClearLearningHistory: () => void;
}

export const PROTOTYPE_GATE_LABEL =
  'Prototype gate. Production requires verified parental consent.';

export function ParentScreen({
  chapters,
  history,
  scoringProfile,
  language,
  isMuted,
  accessibility,
  onChangeLanguage,
  onToggleMute,
  onChangeAccessibility,
  onPracticeWeakTopics,
  onClearLearningHistory,
}: ParentScreenProps) {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [questionSeed, setQuestionSeed] = useState(() =>
    Math.floor(Math.random() * 8),
  );
  const [gateInput, setGateInput] = useState('');
  const [gateError, setGateError] = useState<string | null>(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [clearedBanner, setClearedBanner] = useState(false);

  const gateQuestion: AdultGateQuestion = useMemo(
    () => generateAdultGateQuestion(questionSeed),
    [questionSeed],
  );

  const summary = useMemo(
    () => buildParentSummary(history, scoringProfile, chapters),
    [chapters, history, scoringProfile],
  );

  const handleUnlockSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (verifyAdultGateAnswer(gateQuestion, gateInput)) {
      setIsUnlocked(true);
      setGateError(null);
      setGateInput('');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setGateError('Not quite right — please check the maths answer and try again.');
    }
  };

  const handleNewQuestion = () => {
    setQuestionSeed((prev) => prev + 1);
    setGateInput('');
    setGateError(null);
  };

  const handleConfirmClear = () => {
    onClearLearningHistory();
    setConfirmClearOpen(false);
    setClearedBanner(true);
  };

  const toggleAccessibilityKey = (key: keyof AccessibilityPreferences) => {
    onChangeAccessibility({
      ...accessibility,
      [key]: !accessibility[key],
    });
  };

  // Locked Adult Gate View
  if (!isUnlocked) {
    return (
      <section
        data-testid="parent-adult-gate"
        className="max-w-xl mx-auto px-4 sm:px-6 py-8 sm:py-12"
      >
        <div className="bg-[#FFFDF9] border border-[#EAE4D7] rounded-3xl p-6 sm:p-8 shadow-[0_14px_34px_rgba(36,30,56,0.06)] space-y-6">
          <div className="flex flex-col items-center text-center space-y-3">
            <BuddyMascot expression="listening" size="sm" />
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#EFEAFE] text-[#5835D8] text-xs font-extrabold uppercase tracking-wide">
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              Grown-Up Check
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#241E38]">
              Parent Corner
            </h1>
            <p className="text-sm text-[#5C5574] max-w-md leading-relaxed">
              Solve this quick maths question to view learning reports, revision suggestions, and accessibility controls.
            </p>
          </div>

          {/* Explicit Prototype Gate Label */}
          <div
            data-testid="prototype-gate-notice"
            className="rounded-2xl bg-[#FEF9E7] border border-[#F3D27A] px-4 py-3 flex items-start gap-2.5"
          >
            <AlertTriangle
              className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <p className="text-xs sm:text-sm font-bold text-[#7A3E00]">
              {PROTOTYPE_GATE_LABEL}
            </p>
          </div>

          <form onSubmit={handleUnlockSubmit} className="space-y-4">
            <div className="rounded-2xl bg-[#FAF7F0] border border-[#EAE4D7] p-5 text-center space-y-2">
              <p className="text-xs font-extrabold uppercase tracking-wide text-[#5C5574]">
                Adult Maths Question
              </p>
              <p
                data-testid="adult-gate-question"
                className="font-display text-2xl sm:text-3xl font-bold text-[#241E38]"
              >
                {gateQuestion.prompt}
              </p>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="adult-gate-answer"
                className="block text-xs font-extrabold uppercase tracking-wide text-[#5C5574]"
              >
                Your Answer
              </label>
              <input
                id="adult-gate-answer"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                value={gateInput}
                onChange={(e) => {
                  setGateInput(e.target.value);
                  if (gateError) setGateError(null);
                }}
                placeholder="Enter number..."
                className="w-full min-h-[50px] px-4 py-2.5 rounded-2xl bg-[#FAF7F0] border border-[#DED7C8] text-base font-bold text-[#241E38] focus:outline-none focus:border-[#6E4CF2]"
              />
            </div>

            {gateError && (
              <p
                role="alert"
                className="text-xs sm:text-sm font-bold text-[#9A3412] bg-[#FEF4D6] border border-[#F2D170] rounded-xl px-3.5 py-2.5"
              >
                {gateError}
              </p>
            )}

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <button
                type="submit"
                className="flex-1 min-h-[48px] px-5 py-2.5 rounded-2xl bg-[#6E4CF2] hover:bg-[#5835D8] text-white font-bold text-sm sm:text-base inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Unlock className="w-4 h-4" aria-hidden="true" />
                Unlock Parent Corner
              </button>
              <button
                type="button"
                onClick={handleNewQuestion}
                className="min-h-[48px] px-4 py-2.5 rounded-2xl bg-[#FAF7F0] border border-[#DED7C8] hover:bg-[#EFEAFE] text-[#241E38] font-bold text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                New question
              </button>
            </div>
          </form>

          {/* Local-only privacy reassurance */}
          <div className="rounded-2xl bg-[#E6F6FE] border border-[#BAE3FA] px-4 py-3 flex items-start gap-2.5">
            <ShieldCheck
              className="w-4 h-4 text-[#0369A1] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <p className="text-xs font-semibold text-[#075985] leading-relaxed">
              Learning progress is stored locally in this browser only. We do not save raw voice recordings or collect unnecessary personal information.
            </p>
          </div>
        </div>
      </section>
    );
  }

  // Unlocked Parent Dashboard View
  return (
    <section
      data-testid="parent-dashboard"
      className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-9 space-y-6"
    >
      {/* Top Banner + Privacy Notice */}
      <div className="bg-[#FFFDF9] border border-[#EAE4D7] rounded-3xl p-5 sm:p-7 space-y-5 shadow-[0_12px_32px_rgba(36,30,56,0.05)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#6E4CF2]">
              Parent &amp; Guardian View
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#241E38]">
              Learning Summary &amp; Controls
            </h1>
            <p className="text-xs font-semibold text-[#8A5100] mt-1">
              {PROTOTYPE_GATE_LABEL}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsUnlocked(false)}
            className="min-h-[44px] px-4 py-2 rounded-2xl bg-[#FAF7F0] border border-[#DED7C8] hover:bg-[#EFEAFE] text-[#241E38] font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
          >
            <Lock className="w-4 h-4" aria-hidden="true" />
            Lock Parent Corner
          </button>
        </div>

        {/* Summary KPI Grid */}
        <div
          data-testid="parent-summary-grid"
          className="grid grid-cols-2 sm:grid-cols-4 gap-3"
        >
          <div className="rounded-2xl bg-[#EFEAFE] border border-[#DDD3FB] p-4">
            <p className="text-xs font-bold text-[#5835D8]">Sessions Completed</p>
            <p
              data-testid="parent-total-sessions"
              className="font-display text-2xl sm:text-3xl font-bold text-[#241E38] mt-1 tabular-nums"
            >
              {summary.totalSessions}
            </p>
          </div>

          <div className="rounded-2xl bg-[#E6F7EE] border border-[#B6E7CE] p-4">
            <p className="text-xs font-bold text-[#146C43]">Lessons Completed</p>
            <p className="font-display text-2xl sm:text-3xl font-bold text-[#241E38] mt-1 tabular-nums">
              {summary.completedLessonsCount}/{summary.totalChaptersCount}
            </p>
          </div>

          <div className="rounded-2xl bg-[#E6F6FE] border border-[#BAE3FA] p-4">
            <p className="text-xs font-bold text-[#0369A1]">Overall Accuracy</p>
            <p className="font-display text-2xl sm:text-3xl font-bold text-[#241E38] mt-1 tabular-nums">
              {summary.totalSessions > 0 ? `${summary.overallAccuracyPercent}%` : '—'}
            </p>
          </div>

          <div className="rounded-2xl bg-[#FEF9E7] border border-[#F3DF9E] p-4">
            <p className="text-xs font-bold text-[#8A5100]">Stars Earned</p>
            <p
              data-testid="parent-total-stars"
              className="font-display text-2xl sm:text-3xl font-bold text-[#241E38] mt-1 inline-flex items-center gap-1 tabular-nums"
            >
              <Star className="w-5 h-5 text-[#F5B82E] fill-[#F5B82E]" aria-hidden="true" />
              {summary.totalStars}
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-[#E6F6FE] border border-[#BAE3FA] px-4 py-3 flex items-start gap-2.5">
          <ShieldCheck
            className="w-4 h-4 text-[#0369A1] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <p className="text-xs sm:text-sm font-semibold text-[#075985] leading-relaxed">
            Local-only storage: all progress and settings stay on this device. No raw voice recordings or unnecessary personal information are stored.
          </p>
        </div>
      </div>

      {clearedBanner && (
        <div
          role="status"
          data-testid="history-cleared-banner"
          className="rounded-2xl bg-[#E6F7EE] border border-[#B6E7CE] px-4 py-3 flex items-center gap-2 text-sm font-bold text-[#146C43]"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          Local learning history, stars, completed lessons, and session reports have been cleared.
        </div>
      )}

      {/* Revision Suggestions */}
      <div
        data-testid="parent-revision-suggestions"
        className="bg-[#FFFDF9] border border-[#EAE4D7] rounded-3xl p-5 sm:p-7 space-y-4"
      >
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#6E4CF2]" aria-hidden="true" />
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#241E38]">
            Revision Suggestions
          </h2>
        </div>

        {summary.revisionSuggestions.length > 0 ? (
          <div className="space-y-3">
            {summary.revisionSuggestions.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl bg-[#FEF9E7] border border-[#F3D27A] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <p className="text-xs font-extrabold uppercase tracking-wide text-[#8A5100]">
                    {item.chapterTitle}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {item.concepts.map((c) => (
                      <span
                        key={c}
                        className="px-2.5 py-0.5 rounded-lg bg-[#FFFDF9] border border-[#F2D170] text-xs font-bold text-[#7A3E00]"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                  <p className="text-xs sm:text-sm text-[#5C5574] leading-relaxed">
                    {item.parentTip}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onPracticeWeakTopics(item.chapterId, item.concepts)}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#6E4CF2] hover:bg-[#5835D8] text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
                >
                  Practice weak topics
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl bg-[#FAF7F0] border border-[#EAE4D7] p-5 text-sm text-[#5C5574]">
            {summary.totalSessions > 0
              ? 'Great news — no weak concepts are currently flagged for revision! Encourage your child to try the next chapter or higher game level.'
              : 'Once your child finishes a quiz or game round, revision suggestions for tricky concepts will appear here automatically.'}
          </div>
        )}
      </div>

      {/* Session Reports */}
      <div
        data-testid="parent-session-reports"
        className="bg-[#FFFDF9] border border-[#EAE4D7] rounded-3xl p-5 sm:p-7 space-y-4"
      >
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-[#0EA5E9]" aria-hidden="true" />
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#241E38]">
            Session Reports
          </h2>
        </div>

        {history.sessions.length > 0 ? (
          <div className="space-y-3">
            {history.sessions.slice(0, 12).map((session) => (
              <article
                key={session.id}
                className="rounded-2xl bg-[#FAF7F0] border border-[#EAE4D7] p-4 sm:p-5 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wide text-[#6E4CF2]">
                      {session.activityLabel}
                    </p>
                    <h3 className="font-display text-lg font-bold text-[#241E38]">
                      {session.chapterTitle}
                    </h3>
                  </div>
                  <span className="text-xs font-bold text-[#5C5574]">
                    {formatSessionTimestamp(session.completedAt)}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                  <span className="px-2.5 py-1 rounded-lg bg-[#E6F7EE] text-[#146C43]">
                    Correct: {session.correct}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-[#E6F6FE] text-[#0369A1]">
                    Partially Correct: {session.partiallyCorrect}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-[#EFEAFE] text-[#5835D8]">
                    Attempted: {session.attempted}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-[#FEF9E7] text-[#8A5100]">
                    Stars: +{session.starsEarned}
                  </span>
                </div>

                {session.buddySummary && (
                  <p className="text-xs sm:text-sm text-[#241E38] bg-[#FFFDF9] border border-[#EAE4D7] rounded-xl px-3.5 py-2.5 leading-relaxed">
                    <span className="font-bold text-[#5835D8]">Buddy note: </span>
                    {session.buddySummary}
                  </p>
                )}

                <div className="flex flex-wrap gap-3 text-xs">
                  {session.conceptsUnderstood.length > 0 && (
                    <p className="text-[#146C43] font-semibold">
                      Understood: {session.conceptsUnderstood.join(', ')}
                    </p>
                  )}
                  {session.conceptsToRevise.length > 0 && (
                    <p className="text-[#8A5100] font-semibold">
                      To revise: {session.conceptsToRevise.join(', ')}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="rounded-2xl bg-[#FAF7F0] border border-[#EAE4D7] p-5 text-sm text-[#5C5574]">
            No session reports saved yet. Completed Star Collector, True or False Dash, and chapter quizzes will appear here.
          </p>
        )}
      </div>

      {/* Language & Accessibility Settings */}
      <div
        data-testid="parent-language-accessibility"
        className="bg-[#FFFDF9] border border-[#EAE4D7] rounded-3xl p-5 sm:p-7 space-y-6"
      >
        <div className="flex items-center gap-2">
          <Eye className="w-5 h-5 text-[#6E4CF2]" aria-hidden="true" />
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#241E38]">
            Language &amp; Accessibility Settings
          </h2>
        </div>

        {/* Language Selector */}
        <div className="space-y-2.5">
          <p className="text-sm font-bold text-[#241E38]">Voice &amp; learning language</p>
          <div
            role="group"
            aria-label="Parent language preference"
            className="grid grid-cols-1 sm:grid-cols-3 gap-2"
          >
            {VOICE_LANGUAGE_ORDER.map((langId) => {
              const opt = VOICE_LANGUAGES[langId];
              const selected = language === langId;
              return (
                <button
                  key={langId}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onChangeLanguage(langId)}
                  className={`min-h-[46px] px-4 py-2.5 rounded-2xl text-sm font-bold transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#6E4CF2] text-white'
                      : 'bg-[#FAF7F0] text-[#241E38] border border-[#E4DDD0] hover:bg-[#EFEAFE]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-[#5C5574]">{VOICE_PRIVACY_NOTE}</p>
        </div>

        {/* Audio & Symmetrical 2x2 Accessibility Toggles */}
        <div className="pt-4 border-t border-[#EFEAE0] space-y-3.5">
          <div className="rounded-2xl bg-[#FAF7F0] border border-[#EAE4D7] p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-[#241E38]">Buddy voice &amp; audio</p>
              <p className="text-xs text-[#5C5574]">
                {isMuted ? 'Sound is muted' : 'Audio always waits for a tap before playing'}
              </p>
            </div>
            <button
              type="button"
              onClick={onToggleMute}
              aria-pressed={!isMuted}
              className={`min-h-[40px] px-4 py-1.5 rounded-xl font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer shrink-0 ${
                isMuted
                  ? 'bg-[#FFFDF9] border border-[#DED7C8] text-[#5C5574]'
                  : 'bg-[#6E4CF2] text-white'
              }`}
            >
              {isMuted ? (
                <>
                  <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                  Muted
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Sound On
                </>
              )}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {(
              [
                {
                  key: 'largeText',
                  title: 'Larger readable text',
                  desc: 'Scales text up gently across all screens',
                },
                {
                  key: 'reducedMotion',
                  title: 'Reduced motion',
                  desc: 'Turns off floating stars and gentle animations',
                },
                {
                  key: 'highContrast',
                  title: 'Higher contrast',
                  desc: 'Strengthens ink and card clarity',
                },
                {
                  key: 'slowSpeech',
                  title: 'Slower Buddy voice',
                  desc: 'Reads aloud at a calmer pace for younger learners',
                },
              ] as const
            ).map((item) => {
              const active = accessibility[item.key];
              return (
                <div
                  key={item.key}
                  className="rounded-2xl bg-[#FAF7F0] border border-[#EAE4D7] p-4 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-bold text-[#241E38]">{item.title}</p>
                    <p className="text-xs text-[#5C5574]">{item.desc}</p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={active}
                    aria-label={item.title}
                    onClick={() => toggleAccessibilityKey(item.key)}
                    className={`min-h-[40px] px-3.5 py-1.5 rounded-xl font-bold text-xs cursor-pointer shrink-0 transition-colors ${
                      active
                        ? 'bg-[#0EA5E9] text-white'
                        : 'bg-[#FFFDF9] border border-[#DED7C8] text-[#5C5574]'
                    }`}
                  >
                    {active ? 'On' : 'Off'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Clear Learning History */}
      <div
        data-testid="parent-clear-history-card"
        className="bg-[#FFFDF9] border border-[#EAE4D7] rounded-3xl p-5 sm:p-7 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-[#241E38]">
              Clear learning history
            </h2>
            <p className="text-xs sm:text-sm text-[#5C5574]">
              Removes all locally saved session reports, completed lessons, stars, points, and level unlocks from this browser.
            </p>
          </div>

          {!confirmClearOpen && (
            <button
              type="button"
              data-testid="clear-learning-history-btn"
              onClick={() => {
                setConfirmClearOpen(true);
                setClearedBanner(false);
              }}
              className="min-h-[46px] px-5 py-2.5 rounded-2xl bg-[#FFFDF9] border-2 border-[#F2B749] hover:bg-[#FEF4D6] text-[#9A3412] font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer shrink-0 whitespace-nowrap"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              Clear learning history
            </button>
          )}
        </div>

        {confirmClearOpen && (
          <div
            data-testid="confirm-clear-history-panel"
            className="rounded-2xl bg-[#FEF4D6] border border-[#F2B749] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <p className="text-xs sm:text-sm font-bold text-[#7A3E00]">
              Are you sure? This deletes all local stars, completed lessons, and session reports on this device.
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                data-testid="confirm-clear-history-yes"
                onClick={handleConfirmClear}
                className="min-h-[40px] px-4 py-1.5 rounded-xl bg-[#B45309] hover:bg-[#92400E] text-white font-bold text-xs cursor-pointer"
              >
                Yes, clear history
              </button>
              <button
                type="button"
                onClick={() => setConfirmClearOpen(false)}
                className="min-h-[40px] px-4 py-1.5 rounded-xl bg-[#FFFDF9] border border-[#DED7C8] text-[#241E38] font-bold text-xs cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
