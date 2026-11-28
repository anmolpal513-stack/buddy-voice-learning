import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Clock,
  Lock,
  Play,
  Sparkles,
  Star,
  Trophy,
  Zap,
} from 'lucide-react';
import { BuddyMascot } from '../components/BuddyMascot';
import { StarCollectorGame } from '../components/StarCollectorGame';
import { SubjectSelector } from '../components/SubjectSelector';
import { TrueFalseDashGame } from '../components/TrueFalseDashGame';
import type { SavedLearningSession } from '../services/learningHistoryService';
import {
  calculateExplorerLevel,
  getUnlockedLevel,
  MAX_GAME_LEVEL,
  type GameId,
  type ScoringProfile,
} from '../services/scoringService';
import {
  countChaptersBySubject,
  filterChaptersBySubject,
  groupChaptersBySubject,
  type SubjectFilter,
} from '../services/subjects';
import type { VoiceLanguage } from '../services/voiceService';
import type { Chapter } from '../types/app';

interface PlayScreenProps {
  chapters: Chapter[];
  activeChapterId: string;
  selectedSubject: SubjectFilter;
  scoringProfile: ScoringProfile;
  language: VoiceLanguage;
  audioUnlocked: boolean;
  isMuted: boolean;
  isSpeaking: boolean;
  onSelectChapter: (chapterId: string) => void;
  onChangeSubject: (subject: SubjectFilter) => void;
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
}

const LEVEL_NAMES: Record<number, string> = {
  1: 'Level 1',
  2: 'Level 2',
  3: 'Level 3',
};

export function PlayScreen({
  chapters,
  activeChapterId,
  selectedSubject,
  scoringProfile,
  language,
  audioUnlocked,
  isMuted,
  isSpeaking,
  onSelectChapter,
  onChangeSubject,
  onChangeLanguage,
  onSpeak,
  onUnlockAndSpeak,
  onStopSpeaking,
  onSaveScoringProfile,
  onRecordLearningSession,
  onSessionReportReady,
  onPracticeWeakTopics,
}: PlayScreenProps) {
  const [activeGame, setActiveGame] = useState<GameId | null>(null);
  const [selectedStarLevel, setSelectedStarLevel] = useState(1);
  const [selectedDashLevel, setSelectedDashLevel] = useState(1);
  // Optional timer is strictly OFF by default
  const [timerEnabled, setTimerEnabled] = useState(false);

  const subjectCounts = useMemo(
    () => countChaptersBySubject(chapters),
    [chapters],
  );

  const filteredChapters = useMemo(
    () => filterChaptersBySubject(chapters, selectedSubject),
    [chapters, selectedSubject],
  );

  const selectableChapters = filteredChapters.length > 0 ? filteredChapters : chapters;
  const selectableGroups = useMemo(
    () =>
      groupChaptersBySubject(
        selectableChapters,
        filteredChapters.length > 0 ? selectedSubject : 'All',
      ),
    [filteredChapters.length, selectableChapters, selectedSubject],
  );

  const activeChapter = useMemo(
    () =>
      selectableChapters.find((c) => c.id === activeChapterId) ??
      chapters.find((c) => c.id === activeChapterId) ??
      selectableChapters[0],
    [activeChapterId, chapters, selectableChapters],
  );

  const explorer = useMemo(
    () => calculateExplorerLevel(scoringProfile.totalPoints),
    [scoringProfile.totalPoints],
  );

  const starUnlockedLevel = getUnlockedLevel(
    scoringProfile,
    'star-collector',
    activeChapter.id,
  );
  const dashUnlockedLevel = getUnlockedLevel(
    scoringProfile,
    'true-false-dash',
    activeChapter.id,
  );

  // Keep selected level within unlocked bounds when switching chapters
  useEffect(() => {
    setSelectedStarLevel((prev) => Math.min(prev, starUnlockedLevel));
    setSelectedDashLevel((prev) => Math.min(prev, dashUnlockedLevel));
  }, [activeChapter.id, starUnlockedLevel, dashUnlockedLevel]);

  // Always start cleanly at the top when launching a game or returning to the hub
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [activeGame]);

  const handleLaunchGame = (gameId: GameId) => {
    const intro =
      gameId === 'star-collector'
        ? `Let’s play Star Collector on ${activeChapter.title}! Collect 5 stars with Buddy.`
        : `Ready for True or False Dash on ${activeChapter.title}! Listen carefully and tell Buddy True or False.`;
    if (!isMuted && !audioUnlocked) {
      onUnlockAndSpeak(intro, { playChime: true });
    }
    setActiveGame(gameId);
  };

  if (activeGame === 'star-collector') {
    return (
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-9">
        <StarCollectorGame
          key={`${activeChapter.id}-${selectedStarLevel}`}
          chapter={activeChapter}
          roundLevel={selectedStarLevel}
          timerEnabled={timerEnabled}
          scoringProfile={scoringProfile}
          language={language}
          audioUnlocked={audioUnlocked}
          isMuted={isMuted}
          isSpeaking={isSpeaking}
          onChangeLanguage={onChangeLanguage}
          onSpeak={onSpeak}
          onUnlockAndSpeak={onUnlockAndSpeak}
          onStopSpeaking={onStopSpeaking}
          onSaveScoringProfile={onSaveScoringProfile}
          onRecordLearningSession={onRecordLearningSession}
          onSessionReportReady={onSessionReportReady}
          onPracticeWeakTopics={onPracticeWeakTopics}
          onSelectLevel={(nextLvl) => setSelectedStarLevel(nextLvl)}
          onBackToGames={() => setActiveGame(null)}
        />
      </section>
    );
  }

  if (activeGame === 'true-false-dash') {
    return (
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-9">
        <TrueFalseDashGame
          key={`${activeChapter.id}-${selectedDashLevel}`}
          chapter={activeChapter}
          roundLevel={selectedDashLevel}
          timerEnabled={timerEnabled}
          scoringProfile={scoringProfile}
          language={language}
          audioUnlocked={audioUnlocked}
          isMuted={isMuted}
          isSpeaking={isSpeaking}
          onChangeLanguage={onChangeLanguage}
          onSpeak={onSpeak}
          onUnlockAndSpeak={onUnlockAndSpeak}
          onStopSpeaking={onStopSpeaking}
          onSaveScoringProfile={onSaveScoringProfile}
          onRecordLearningSession={onRecordLearningSession}
          onSessionReportReady={onSessionReportReady}
          onPracticeWeakTopics={onPracticeWeakTopics}
          onSelectLevel={(nextLvl) => setSelectedDashLevel(nextLvl)}
          onBackToGames={() => setActiveGame(null)}
        />
      </section>
    );
  }

  return (
    <section
      data-testid="play-hub-screen"
      className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-9 space-y-6"
    >
      {/* Shared Score & Explorer Level Hero Banner */}
      <div className="bg-[#FFFDF9] border border-[#EAE4D7] rounded-3xl p-5 sm:p-7 shadow-[0_12px_32px_rgba(36,30,56,0.05)]">
        <div className="flex flex-col sm:flex-row items-center gap-5">
          <BuddyMascot expression="celebrating" size="sm" />

          <div className="flex-1 w-full space-y-3 text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center sm:justify-between gap-2">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#6E4CF2]">
                  Play with Buddy
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#241E38]">
                  Level {explorer.level}: {explorer.title}
                </h1>
              </div>

              <div className="flex items-center gap-2.5">
                <div
                  data-testid="shared-total-stars"
                  className="px-3.5 py-2 rounded-2xl bg-[#FEF9E7] border border-[#F3DF9E] inline-flex items-center gap-1.5"
                >
                  <Star className="w-4 h-4 text-[#F5B82E] fill-[#F5B82E]" aria-hidden="true" />
                  <span className="font-display text-base font-bold text-[#241E38]">
                    {scoringProfile.totalStars}
                  </span>
                  <span className="text-xs font-bold text-[#8A5100]">Stars</span>
                </div>

                <div
                  data-testid="shared-total-points"
                  className="px-3.5 py-2 rounded-2xl bg-[#EFEAFE] border border-[#DDD3FB] inline-flex items-center gap-1.5"
                >
                  <Trophy className="w-4 h-4 text-[#6E4CF2]" aria-hidden="true" />
                  <span className="font-display text-base font-bold text-[#241E38]">
                    {scoringProfile.totalPoints}
                  </span>
                  <span className="text-xs font-bold text-[#5835D8]">Pts</span>
                </div>
              </div>
            </div>

            {/* Explorer Level Progress Bar */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs font-bold text-[#5C5574]">
                <span>Explorer Progress</span>
                <span>
                  {explorer.nextLevelPoints
                    ? `${scoringProfile.totalPoints} / ${explorer.nextLevelPoints} pts to Level ${explorer.level + 1}`
                    : 'Max Explorer Level reached!'}
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-[#EFEAE0] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#6E4CF2] to-[#F5B82E] transition-all duration-300"
                  style={{ width: `${explorer.progressPercent}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Subject Filter + Active Chapter Selector + Optional Timer Toggle (Off by Default) */}
        <div className="mt-5 pt-5 border-t border-[#EFEAE0] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-extrabold uppercase tracking-wide text-[#5C5574]">
              Filter Chapters by Subject
            </p>
            <SubjectSelector
              selected={selectedSubject}
              onChange={(nextSubject) => {
                onChangeSubject(nextSubject);
                const nextList = filterChaptersBySubject(chapters, nextSubject);
                if (nextList.length > 0 && !nextList.some((c) => c.id === activeChapterId)) {
                  onSelectChapter(nextList[0].id);
                }
              }}
              counts={subjectCounts}
              compact
              ariaLabel="Play screen subject selector"
              testId="play-subject-selector"
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex-1">
            <label
              htmlFor="play-active-chapter"
              className="text-xs font-extrabold uppercase tracking-wide text-[#5C5574] flex items-center gap-1.5 mb-1.5"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#6E4CF2]" aria-hidden="true" />
              Active Chapter for Games
            </label>
            <div className="relative w-full sm:max-w-sm">
              <select
                id="play-active-chapter"
                value={activeChapter.id}
                onChange={(e) => onSelectChapter(e.target.value)}
                className="w-full appearance-none min-h-[44px] pl-4 pr-10 py-2 rounded-2xl bg-[#FAF7F0] border border-[#DED7C8] text-sm font-bold text-[#241E38] focus:outline-none focus:border-[#6E4CF2] cursor-pointer"
              >
                {selectableGroups.map((group) => (
                  <optgroup key={group.subject} label={group.subject}>
                    {group.chapters.map((ch) => (
                      <option key={ch.id} value={ch.id}>
                        {ch.title} ({ch.classLevel ?? ch.subject})
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
              <ChevronDown
                aria-hidden="true"
                className="w-4 h-4 text-[#5C5574] pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2"
              />
            </div>
            {filteredChapters.length === 0 && selectedSubject !== 'All' && (
              <p className="text-xs font-semibold text-[#8A5100] mt-1.5">
                No {selectedSubject} chapters uploaded yet — showing all available chapters.
              </p>
            )}
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3">
            <div className="text-left sm:text-right">
              <p className="text-xs font-extrabold uppercase tracking-wide text-[#5C5574]">
                Optional Timer
              </p>
              <p className="text-xs font-semibold text-[#6A6282]">
                {timerEnabled ? 'On — gentle countdown' : 'Off — relaxed pace'}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={timerEnabled}
              aria-label="Toggle optional game timer"
              data-testid="optional-timer-toggle"
              onClick={() => setTimerEnabled((prev) => !prev)}
              className={`min-h-[44px] px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                timerEnabled
                  ? 'bg-[#E6F6FE] border border-[#7DD3FC] text-[#075985]'
                  : 'bg-[#FAF7F0] border border-[#DED7C8] text-[#5C5574] hover:bg-[#EFEAFE]'
              }`}
            >
              <Clock className="w-4 h-4" aria-hidden="true" />
              {timerEnabled ? 'Timer On' : 'Timer Off'}
            </button>
          </div>
          </div>
        </div>
      </div>

      {/* Two Games Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* GAME 1: STAR COLLECTOR */}
        <article
          data-testid="game-card-star-collector"
          className="bg-[#FFFDF9] border border-[#EAE4D7] rounded-3xl p-6 shadow-[0_10px_28px_rgba(36,30,56,0.05)] flex flex-col justify-between gap-5"
        >
          <div className="space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#FEF4D6] text-[#8A5100] text-xs font-extrabold">
                <Star className="w-3.5 h-3.5 fill-[#F5B82E] text-[#F5B82E]" aria-hidden="true" />
                Game 1 • 5-Question Rounds
              </span>
              <span className="text-xs font-bold text-[#6A6282]">
                {starUnlockedLevel}/{MAX_GAME_LEVEL} Levels
              </span>
            </div>

            <div>
              <h2 className="font-display text-2xl font-bold text-[#241E38]">
                Star Collector
              </h2>
              <p className="text-sm text-[#5C5574] mt-1 leading-relaxed">
                Answer 5 questions from <strong>{activeChapter.title}</strong> by voice, typing, or tapping choices. Earn a glowing star for every right answer and unlock new levels!
              </p>
            </div>

            {/* Level Unlock Selector */}
            <div className="space-y-1.5">
              <p className="text-xs font-bold text-[#5C5574]">Choose a level:</p>
              <div
                role="group"
                aria-label="Star Collector levels"
                className="grid grid-cols-3 gap-2"
              >
                {[1, 2, 3].map((lvl) => {
                  const unlocked = lvl <= starUnlockedLevel;
                  const selected = selectedStarLevel === lvl;
                  return (
                    <button
                      key={`star-lvl-${lvl}`}
                      type="button"
                      disabled={!unlocked}
                      aria-pressed={selected}
                      onClick={() => setSelectedStarLevel(lvl)}
                      className={`min-h-[42px] px-2.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1 transition-colors cursor-pointer disabled:cursor-not-allowed ${
                        !unlocked
                          ? 'bg-[#F4F0E8] text-[#9A92AE] border border-[#E6DFD0]'
                          : selected
                            ? 'bg-[#6E4CF2] text-white'
                            : 'bg-[#FAF7F0] text-[#241E38] border border-[#DED7C8] hover:bg-[#EFEAFE]'
                      }`}
                    >
                      {!unlocked && <Lock className="w-3 h-3" aria-hidden="true" />}
                      {LEVEL_NAMES[lvl]}
                    </button>
                  );
                })}
              </div>
              {starUnlockedLevel < MAX_GAME_LEVEL && (
                <p className="text-[11px] font-semibold text-[#6A6282]">
                  Complete Level {starUnlockedLevel} to unlock Level {starUnlockedLevel + 1}.
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            data-testid="start-star-collector-btn"
            onClick={() => handleLaunchGame('star-collector')}
            className="w-full min-h-[52px] px-5 py-3 rounded-2xl bg-[#6E4CF2] hover:bg-[#5835D8] text-white font-display text-base sm:text-lg font-bold inline-flex items-center justify-center gap-2 shadow-[0_10px_24px_rgba(110,76,242,0.26)] transition-colors cursor-pointer"
          >
            <Play className="w-5 h-5 fill-current" aria-hidden="true" />
            Play Star Collector (Level {selectedStarLevel})
          </button>
        </article>

        {/* GAME 2: TRUE OR FALSE DASH */}
        <article
          data-testid="game-card-true-false-dash"
          className="bg-[#FFFDF9] border border-[#EAE4D7] rounded-3xl p-6 shadow-[0_10px_28px_rgba(36,30,56,0.05)] flex flex-col justify-between gap-5"
        >
          <div className="space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#E6F6FE] text-[#075985] text-xs font-extrabold">
                <Zap className="w-3.5 h-3.5 text-[#0EA5E9]" aria-hidden="true" />
                Game 2 • Fast Voice &amp; Tap
              </span>
              <span className="text-xs font-bold text-[#6A6282]">
                {dashUnlockedLevel}/{MAX_GAME_LEVEL} Levels
              </span>
            </div>

            <div>
              <h2 className="font-display text-2xl font-bold text-[#241E38]">
                True or False Dash
              </h2>
              <p className="text-sm text-[#5C5574] mt-1 leading-relaxed">
                Buddy reads a statement from <strong>{activeChapter.title}</strong>. Shout &ldquo;True&rdquo; or &ldquo;False&rdquo; (or &ldquo;Sahi&rdquo;/&ldquo;Galat&rdquo;) or tap big buttons for instant friendly explanations!
              </p>
            </div>

            {/* Level Unlock Selector */}
            <div className="space-y-1.5">
              <p className="text-xs font-bold text-[#5C5574]">Choose a level:</p>
              <div
                role="group"
                aria-label="True or False Dash levels"
                className="grid grid-cols-3 gap-2"
              >
                {[1, 2, 3].map((lvl) => {
                  const unlocked = lvl <= dashUnlockedLevel;
                  const selected = selectedDashLevel === lvl;
                  return (
                    <button
                      key={`dash-lvl-${lvl}`}
                      type="button"
                      disabled={!unlocked}
                      aria-pressed={selected}
                      onClick={() => setSelectedDashLevel(lvl)}
                      className={`min-h-[42px] px-2.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1 transition-colors cursor-pointer disabled:cursor-not-allowed ${
                        !unlocked
                          ? 'bg-[#F4F0E8] text-[#9A92AE] border border-[#E6DFD0]'
                          : selected
                            ? 'bg-[#0284C7] text-white'
                            : 'bg-[#FAF7F0] text-[#241E38] border border-[#DED7C8] hover:bg-[#E6F6FE]'
                      }`}
                    >
                      {!unlocked && <Lock className="w-3 h-3" aria-hidden="true" />}
                      {LEVEL_NAMES[lvl]}
                    </button>
                  );
                })}
              </div>
              {dashUnlockedLevel < MAX_GAME_LEVEL && (
                <p className="text-[11px] font-semibold text-[#6A6282]">
                  Complete Level {dashUnlockedLevel} to unlock Level {dashUnlockedLevel + 1}.
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            data-testid="start-true-false-dash-btn"
            onClick={() => handleLaunchGame('true-false-dash')}
            className="w-full min-h-[52px] px-5 py-3 rounded-2xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-display text-base sm:text-lg font-bold inline-flex items-center justify-center gap-2 shadow-[0_10px_24px_rgba(2,132,199,0.24)] transition-colors cursor-pointer"
          >
            <Sparkles className="w-5 h-5" aria-hidden="true" />
            Play True or False Dash (Level {selectedDashLevel})
          </button>
        </article>
      </div>

      {/* Recent Completed Game Rounds */}
      {scoringProfile.recentRounds.length > 0 && (
        <div
          data-testid="recent-game-rounds"
          className="bg-[#FFFDF9] border border-[#EAE4D7] rounded-3xl p-5 sm:p-6 space-y-3"
        >
          <h2 className="font-display text-lg font-bold text-[#241E38]">
            Recent Game Rounds
          </h2>
          <div className="space-y-2">
            {scoringProfile.recentRounds.slice(0, 4).map((round) => (
              <div
                key={round.id}
                className="rounded-2xl bg-[#FAF7F0] border border-[#ECE6D9] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-sm"
              >
                <div className="flex items-center gap-2.5">
                  <CheckCircle2
                    className="w-4 h-4 text-[#146C43] shrink-0"
                    aria-hidden="true"
                  />
                  <span className="font-bold text-[#241E38]">
                    {round.gameId === 'star-collector'
                      ? 'Star Collector'
                      : 'True or False Dash'}
                  </span>
                  <span className="text-xs font-semibold text-[#5C5574]">
                    • {round.chapterTitle} (L{round.roundLevel})
                  </span>
                </div>
                <div className="flex items-center gap-3 text-xs font-extrabold">
                  <span className="text-[#8A5100] inline-flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 text-[#F5B82E] fill-[#F5B82E]" aria-hidden="true" />
                    +{round.starsEarned}
                  </span>
                  <span className="text-[#5835D8]">+{round.pointsEarned} pts</span>
                  <span className="text-[#0369A1]">
                    {round.correctCount}/{round.totalQuestions}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
