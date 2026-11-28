import { useMemo } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  Gamepad2,
  Sparkles,
  Star,
  Target,
  Trophy,
} from 'lucide-react';
import { BuddyMascot } from '../components/BuddyMascot';
import { SubjectSelector } from '../components/SubjectSelector';
import {
  buildLearningRecommendations,
  computeTopicMastery,
  formatSessionTimestamp,
  type LearningHistoryData,
  type MasteryStatus,
} from '../services/learningHistoryService';
import {
  calculateExplorerLevel,
  type ScoringProfile,
} from '../services/scoringService';
import {
  countChaptersBySubject,
  filterChaptersBySubject,
  type SubjectFilter,
} from '../services/subjects';
import type { Chapter } from '../types/app';

interface ProgressScreenProps {
  chapters: Chapter[];
  selectedSubject: SubjectFilter;
  onChangeSubject: (subject: SubjectFilter) => void;
  history: LearningHistoryData;
  scoringProfile: ScoringProfile;
  onOpenChapter: (chapterId: string, initialTab?: 'story' | 'quiz') => void;
  onPracticeWeakTopics: (chapterId: string, weakConcepts: string[]) => void;
  onOpenPlay: (chapterId?: string) => void;
}

const MASTERY_STYLES: Record<
  MasteryStatus,
  { label: string; badgeClass: string; barClass: string }
> = {
  mastered: {
    label: 'Mastered',
    badgeClass: 'bg-[#E6F7EE] text-[#146C43] border border-[#B6E7CE]',
    barClass: 'bg-[#22A06B]',
  },
  growing: {
    label: 'Growing',
    badgeClass: 'bg-[#E6F6FE] text-[#0369A1] border border-[#BAE3FA]',
    barClass: 'bg-[#0EA5E9]',
  },
  needs_practice: {
    label: 'Needs Practice',
    badgeClass: 'bg-[#FEF4D6] text-[#8A5100] border border-[#F3D27A]',
    barClass: 'bg-[#F5B82E]',
  },
  not_started: {
    label: 'Not Started',
    badgeClass: 'bg-[#FAF7F0] text-[#5C5574] border border-[#DED7C8]',
    barClass: 'bg-[#D6CFC0]',
  },
};

export function ProgressScreen({
  chapters,
  selectedSubject,
  onChangeSubject,
  history,
  scoringProfile,
  onOpenChapter,
  onPracticeWeakTopics,
  onOpenPlay,
}: ProgressScreenProps) {
  const explorer = useMemo(
    () => calculateExplorerLevel(scoringProfile.totalPoints),
    [scoringProfile.totalPoints],
  );

  const subjectCounts = useMemo(() => countChaptersBySubject(chapters), [chapters]);
  const filteredChapters = useMemo(
    () => filterChaptersBySubject(chapters, selectedSubject),
    [chapters, selectedSubject],
  );

  const topicMastery = useMemo(
    () => computeTopicMastery(history.sessions, filteredChapters),
    [filteredChapters, history.sessions],
  );

  const recommendations = useMemo(
    () =>
      buildLearningRecommendations({
        sessions: history.sessions,
        completedLessons: history.completedLessons,
        chapters,
        scoringProfile,
      }),
    [chapters, history.completedLessons, history.sessions, scoringProfile],
  );

  return (
    <section
      data-testid="progress-screen"
      className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-9 space-y-6"
    >
      {/* Explorer Progress Hero */}
      <div className="bg-[#FFFDF9] border border-[#EAE4D7] rounded-3xl p-5 sm:p-7 shadow-[0_12px_32px_rgba(36,30,56,0.05)]">
        <div className="flex flex-col sm:flex-row items-center gap-5">
          <BuddyMascot
            expression={history.sessions.length > 0 ? 'celebrating' : 'welcome'}
            size="sm"
          />
          <div className="flex-1 w-full space-y-3 text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center sm:justify-between gap-2">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#6E4CF2]">
                  Your Learning Progress
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#241E38]">
                  Level {explorer.level}: {explorer.title}
                </h1>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2">
                <div className="px-3.5 py-2 rounded-2xl bg-[#FEF9E7] border border-[#F3DF9E] inline-flex items-center gap-1.5">
                  <Star className="w-4 h-4 text-[#F5B82E] fill-[#F5B82E]" aria-hidden="true" />
                  <span className="font-display text-base font-bold text-[#241E38] tabular-nums">
                    {scoringProfile.totalStars}
                  </span>
                  <span className="text-xs font-bold text-[#8A5100]">Stars</span>
                </div>

                <div className="px-3.5 py-2 rounded-2xl bg-[#EFEAFE] border border-[#DDD3FB] inline-flex items-center gap-1.5">
                  <Trophy className="w-4 h-4 text-[#6E4CF2]" aria-hidden="true" />
                  <span className="font-display text-base font-bold text-[#241E38] tabular-nums">
                    {scoringProfile.totalPoints}
                  </span>
                  <span className="text-xs font-bold text-[#5835D8]">Pts</span>
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs font-bold text-[#5C5574]">
                <span>
                  {history.completedLessons.length} of {chapters.length} lessons completed •{' '}
                  {history.sessions.length}{' '}
                  {history.sessions.length === 1 ? 'session' : 'sessions'} logged
                </span>
                <span>
                  {explorer.nextLevelPoints
                    ? `${scoringProfile.totalPoints} / ${explorer.nextLevelPoints} pts`
                    : 'Max level!'}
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
      </div>

      {/* Recommendations */}
      <div
        data-testid="progress-recommendations"
        className="bg-[#FFFDF9] border border-[#EAE4D7] rounded-3xl p-5 sm:p-7 space-y-4"
      >
        <div className="flex items-center gap-2">
          <Compass className="w-5 h-5 text-[#6E4CF2]" aria-hidden="true" />
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#241E38]">
            Recommended Next Steps
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {recommendations.map((rec) => {
            const isWeak = rec.kind === 'weak-topic-practice';
            return (
              <article
                key={rec.id}
                className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 ${
                  isWeak
                    ? 'bg-[#FEF9E7] border-[#F3D27A]'
                    : 'bg-[#FAF7F0] border-[#EAE4D7]'
                }`}
              >
                <div className="space-y-1.5">
                  <p
                    className={`text-xs font-extrabold uppercase tracking-wide inline-flex items-center gap-1.5 ${
                      isWeak ? 'text-[#8A5100]' : 'text-[#6E4CF2]'
                    }`}
                  >
                    {isWeak ? (
                      <>
                        <Target className="w-3.5 h-3.5" aria-hidden="true" />
                        Weak-Topic Focus
                      </>
                    ) : rec.kind === 'complete-lesson' ? (
                      <>
                        <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                        Next Lesson
                      </>
                    ) : (
                      <>
                        <Gamepad2 className="w-3.5 h-3.5" aria-hidden="true" />
                        Play &amp; Earn Stars
                      </>
                    )}
                  </p>
                  <h3 className="font-display text-lg font-bold text-[#241E38]">
                    {rec.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#5C5574] leading-relaxed">
                    {rec.description}
                  </p>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => {
                      if (rec.kind === 'weak-topic-practice' && rec.weakConcepts?.length) {
                        onPracticeWeakTopics(rec.chapterId, rec.weakConcepts);
                      } else if (rec.kind === 'complete-lesson') {
                        onOpenChapter(rec.chapterId, 'story');
                      } else {
                        onOpenPlay(rec.chapterId);
                      }
                    }}
                    className={`min-h-[42px] px-4 py-2 rounded-xl font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                      isWeak
                        ? 'bg-[#6E4CF2] hover:bg-[#5835D8] text-white'
                        : 'bg-[#FFFDF9] border border-[#DED7C8] hover:bg-[#EFEAFE] text-[#241E38]'
                    }`}
                  >
                    {rec.actionLabel}
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Topic Mastery */}
      <div
        data-testid="progress-topic-mastery"
        className="bg-[#FFFDF9] border border-[#EAE4D7] rounded-3xl p-5 sm:p-7 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-[#0EA5E9]" aria-hidden="true" />
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#241E38]">
              Topic Mastery
            </h2>
          </div>
          <p className="text-xs font-bold text-[#5C5574]">
            Updated automatically from your quizzes &amp; games
          </p>
        </div>

        <SubjectSelector
          selected={selectedSubject}
          onChange={onChangeSubject}
          counts={subjectCounts}
          compact
          ariaLabel="Progress topic mastery subject selector"
          testId="progress-subject-selector"
        />

        <div className="space-y-3.5">
          {topicMastery.length === 0 && (
            <div className="rounded-2xl bg-[#FAF7F0] border border-[#EAE4D7] p-5 text-center text-sm font-semibold text-[#5C5574]">
              No {selectedSubject} chapters added yet. Upload notes or switch back to All subjects to view mastery.
            </div>
          )}
          {topicMastery.map((item) => {
            const style = MASTERY_STYLES[item.status];
            return (
              <div
                key={item.chapterId}
                className="rounded-2xl bg-[#FAF7F0] border border-[#EAE4D7] p-4 sm:p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wide text-[#5C5574]">
                      {item.subject}
                    </p>
                    <h3 className="font-display text-lg font-bold text-[#241E38]">
                      {item.chapterTitle}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="font-display text-lg font-bold text-[#241E38] tabular-nums">
                      {item.sessionsCount > 0 ? `${item.masteryPercent}%` : '—'}
                    </span>
                    <span
                      className={`px-3 py-1 rounded-xl text-xs font-extrabold ${style.badgeClass}`}
                    >
                      {style.label}
                    </span>
                  </div>
                </div>

                <div className="w-full h-2.5 rounded-full bg-[#EAE4D7] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${style.barClass}`}
                    style={{
                      width: `${item.sessionsCount > 0 ? Math.max(8, item.masteryPercent) : 0}%`,
                    }}
                  />
                </div>

                {item.sessionsCount > 0 ? (
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      {item.understoodConcepts.map((c) => (
                        <span
                          key={`ok-${c}`}
                          className="px-2.5 py-1 rounded-lg bg-[#E6F7EE] border border-[#B6E7CE] font-bold text-[#14532D]"
                        >
                          ✓ {c}
                        </span>
                      ))}
                      {item.weakConcepts.map((c) => (
                        <span
                          key={`weak-${c}`}
                          className="px-2.5 py-1 rounded-lg bg-[#FEF4D6] border border-[#F3D27A] font-bold text-[#7A3E00]"
                        >
                          Revise: {c}
                        </span>
                      ))}
                    </div>

                    {item.weakConcepts.length > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          onPracticeWeakTopics(item.chapterId, item.weakConcepts)
                        }
                        className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#6E4CF2] hover:bg-[#5835D8] text-white font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                      >
                        Practice again
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C5574]">
                    <span>Start this chapter to build mastery with Buddy.</span>
                    <button
                      type="button"
                      onClick={() => onOpenChapter(item.chapterId, 'story')}
                      className="min-h-[36px] px-3 py-1 rounded-xl bg-[#FFFDF9] border border-[#DED7C8] hover:bg-[#EFEAFE] text-[#241E38] font-bold cursor-pointer"
                    >
                      Start chapter
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Completed Lessons + Session History Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Completed Lessons */}
        <div
          data-testid="progress-completed-lessons"
          className="lg:col-span-5 bg-[#FFFDF9] border border-[#EAE4D7] rounded-3xl p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-[#146C43]" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold text-[#241E38]">
              Completed Lessons
            </h2>
          </div>

          {history.completedLessons.length > 0 ? (
            <div className="space-y-3">
              {history.completedLessons.map((lesson) => (
                <div
                  key={lesson.chapterId}
                  className="rounded-2xl bg-[#F2FBF6] border border-[#C6EED8] p-4 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wide text-[#146C43]">
                      {lesson.subject}
                    </p>
                    <p className="font-display text-base font-bold text-[#241E38]">
                      {lesson.chapterTitle}
                    </p>
                    <p className="text-xs text-[#5C5574] mt-0.5">
                      {formatSessionTimestamp(lesson.completedAt)}
                      {lesson.bestAccuracyPercent !== null
                        ? ` • Best ${lesson.bestAccuracyPercent}%`
                        : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenChapter(lesson.chapterId, 'story')}
                    className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#FFFDF9] border border-[#B6E7CE] hover:bg-[#E6F7EE] text-[#14532D] font-bold text-xs cursor-pointer shrink-0"
                  >
                    Review
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl bg-[#FAF7F0] border border-[#EAE4D7] p-5 text-center space-y-3">
              <Sparkles className="w-6 h-6 text-[#6E4CF2] mx-auto" aria-hidden="true" />
              <p className="text-sm font-bold text-[#241E38]">
                No completed lessons yet
              </p>
              <p className="text-xs text-[#5C5574]">
                Finish reading a chapter or play a 5-question round to see your first completed lesson here!
              </p>
              <button
                type="button"
                onClick={() => onOpenChapter(chapters[0].id, 'story')}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-[#6E4CF2] hover:bg-[#5835D8] text-white font-bold text-xs cursor-pointer"
              >
                Start {chapters[0].title}
              </button>
            </div>
          )}
        </div>

        {/* Session History */}
        <div
          data-testid="progress-session-history"
          className="lg:col-span-7 bg-[#FFFDF9] border border-[#EAE4D7] rounded-3xl p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-[#6E4CF2]" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold text-[#241E38]">
              Session History
            </h2>
          </div>

          {history.sessions.length > 0 ? (
            <div className="space-y-3">
              {history.sessions.slice(0, 10).map((session) => (
                <article
                  key={session.id}
                  data-testid="session-history-item"
                  className="rounded-2xl bg-[#FAF7F0] border border-[#EAE4D7] p-4 space-y-2.5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-extrabold uppercase tracking-wide text-[#6E4CF2]">
                        {session.activityLabel}
                      </p>
                      <h3 className="font-display text-base font-bold text-[#241E38]">
                        {session.chapterTitle}
                      </h3>
                    </div>
                    <div className="flex items-center gap-2 text-xs font-bold">
                      <span className="px-2.5 py-1 rounded-xl bg-[#FEF9E7] border border-[#F3DF9E] text-[#8A5100] inline-flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 text-[#F5B82E] fill-[#F5B82E]" aria-hidden="true" />
                        +{session.starsEarned}
                      </span>
                      <span className="text-[#5C5574]">
                        {formatSessionTimestamp(session.completedAt)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#241E38]">
                    <span className="px-2.5 py-1 rounded-lg bg-[#E6F7EE] text-[#146C43]">
                      Correct: {session.correct}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-[#E6F6FE] text-[#0369A1]">
                      Partial: {session.partiallyCorrect}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-[#EFEAFE] text-[#5835D8]">
                      Attempted: {session.attempted}
                    </span>
                  </div>

                  {session.conceptsToRevise.length > 0 && (
                    <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-[#7A3E00]">
                        To revise: {session.conceptsToRevise.join(', ')}
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          onPracticeWeakTopics(
                            session.chapterId,
                            session.conceptsToRevise,
                          )
                        }
                        className="min-h-[36px] px-3 py-1 rounded-xl bg-[#6E4CF2] hover:bg-[#5835D8] text-white font-bold text-xs cursor-pointer"
                      >
                        Practice again
                      </button>
                    </div>
                  )}
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl bg-[#FAF7F0] border border-[#EAE4D7] p-6 text-center space-y-3">
              <Gamepad2 className="w-6 h-6 text-[#0EA5E9] mx-auto" aria-hidden="true" />
              <p className="text-sm font-bold text-[#241E38]">
                No sessions recorded yet
              </p>
              <p className="text-xs text-[#5C5574]">
                Play Star Collector, True or False Dash, or finish a chapter Quick Check to see your full session history here.
              </p>
              <button
                type="button"
                onClick={() => onOpenPlay()}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0EA5E9] hover:bg-[#0284C7] text-white font-bold text-xs cursor-pointer"
              >
                Play a Game with Buddy
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
