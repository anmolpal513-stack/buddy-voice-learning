import { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRightLeft,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Code2,
  FlaskConical,
  Loader2,
  Play,
  RotateCcw,
} from 'lucide-react';
import { sendBuddyQuestion } from '../services/api';
import {
  BUDDY_RESPONDER_TEST_CASES,
  BUDDY_TEST_CHAPTER_ID,
  BUDDY_TEST_CHAPTER_TEXT,
  BUDDY_TEST_CHAPTER_TITLE,
  BUDDY_TEST_CLASS,
  evaluateBuddyTestCase,
  type BuddyCheckEvaluation,
  type BuddyCheckId,
  type BuddyResponderTestCase,
} from '../services/buddyResponderTests';
import { serializeCustomChaptersForMatch } from '../services/chapterMatcher';
import type { BuddyReply, Chapter, RuntimeMode } from '../types/app';

interface BuddyResponderDevScreenProps {
  runtimeMode: RuntimeMode;
  activeChapterId?: string;
  chapters?: Chapter[];
  onSwitchActiveChapter?: (chapterId: string) => void;
  onBackSettings: () => void;
}

interface CheckRunState {
  loading: boolean;
  responses?: BuddyReply[];
  evaluation?: BuddyCheckEvaluation;
  error?: string;
}

function toStructuredJson(res: BuddyReply) {
  return {
    reply: res.reply,
    language: res.language,
    groundedInChapter: res.groundedInChapter,
    usedExtraInfo: res.usedExtraInfo,
    followUpQuestion: res.followUpQuestion,
    mood: res.mood,
    suggestedChapterSwitch: res.suggestedChapterSwitch ?? null,
    offerReturnToChapter: Boolean(res.offerReturnToChapter),
  };
}

export function BuddyResponderDevScreen({
  runtimeMode,
  activeChapterId,
  chapters = [],
  onSwitchActiveChapter,
  onBackSettings,
}: BuddyResponderDevScreenProps) {
  const [results, setResults] = useState<Partial<Record<BuddyCheckId, CheckRunState>>>({});
  const [expandedJson, setExpandedJson] = useState<Partial<Record<BuddyCheckId, boolean>>>({});
  const [isRunningAll, setIsRunningAll] = useState(false);
  const [switchedTargetTitle, setSwitchedTargetTitle] = useState<string | null>(null);

  const activeChapter =
    chapters.find((c) => c.id === activeChapterId) ?? chapters[0] ?? null;

  const runSingleCheck = async (testCase: BuddyResponderTestCase) => {
    setResults((prev) => ({
      ...prev,
      [testCase.id]: { loading: true },
    }));

    try {
      const responses: BuddyReply[] = [];
      const customChapters = serializeCustomChaptersForMatch(chapters);

      for (const probe of testCase.probes) {
        const res = await sendBuddyQuestion(probe.question, {
          chapterId: BUDDY_TEST_CHAPTER_ID,
          chapterTitle: BUDDY_TEST_CHAPTER_TITLE,
          chapterText: BUDDY_TEST_CHAPTER_TEXT,
          language: probe.language,
          selectedClass: BUDDY_TEST_CLASS,
          conversationTurns: [],
          customChapters,
        });
        responses.push(res);
      }

      const evaluation = evaluateBuddyTestCase(testCase.id, responses);
      setResults((prev) => ({
        ...prev,
        [testCase.id]: {
          loading: false,
          responses,
          evaluation,
        },
      }));
    } catch (err) {
      setResults((prev) => ({
        ...prev,
        [testCase.id]: {
          loading: false,
          error: err instanceof Error ? err.message : 'Request failed.',
        },
      }));
    }
  };

  const runAllChecks = async () => {
    if (isRunningAll) return;
    setIsRunningAll(true);
    setSwitchedTargetTitle(null);
    try {
      for (const testCase of BUDDY_RESPONDER_TEST_CASES) {
        await runSingleCheck(testCase);
      }
    } finally {
      setIsRunningAll(false);
    }
  };

  const resetResults = () => {
    setResults({});
    setExpandedJson({});
    setSwitchedTargetTitle(null);
  };

  const handleTapDevSwitch = (chapterId: string, chapterTitle: string) => {
    onSwitchActiveChapter?.(chapterId);
    setSwitchedTargetTitle(chapterTitle);
  };

  const completedCount = BUDDY_RESPONDER_TEST_CASES.filter(
    (tc) => results[tc.id]?.evaluation || results[tc.id]?.error,
  ).length;
  const passedCount = BUDDY_RESPONDER_TEST_CASES.filter(
    (tc) => results[tc.id]?.evaluation?.passed === true,
  ).length;
  const failedCount = completedCount - passedCount;

  return (
    <section
      data-testid="buddy-dev-test-panel"
      className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackSettings}
          className="min-h-[44px] px-4 py-2 rounded-2xl bg-[#FFFDF9] border border-[#E6DFD0] hover:bg-[#EFEAFE] text-[#241E38] font-bold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Settings
        </button>

        <span className="text-xs font-extrabold uppercase tracking-wide px-3 py-1.5 rounded-xl bg-[#FEF4D6] border border-[#F2D170] text-[#8A5A00] inline-flex items-center gap-1.5">
          <FlaskConical className="w-3.5 h-3.5" aria-hidden="true" />
          Dev Only · {runtimeMode === 'live' ? 'Live AI' : 'Demo Fallback'}
        </span>
      </div>

      <div className="bg-[#FFFDF9] border border-[#EAE4D7] rounded-3xl p-6 sm:p-8 shadow-[0_12px_32px_rgba(36,30,56,0.06)] space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#241E38]">
              Buddy Grounded Responder Tests
            </h1>
            <p className="text-sm text-[#5C5574]">
              Verifies structured JSON output, chapter grounding, extra-info labelling,
              Hindi/English switching, prompt-injection resistance, kind wrong-answer feedback,
              cross-chapter switch buttons, and non-pushy off-topic answers against{' '}
              <strong>{BUDDY_TEST_CHAPTER_TITLE}</strong> ({BUDDY_TEST_CLASS}).
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              data-testid="run-all-buddy-checks"
              disabled={isRunningAll}
              onClick={() => void runAllChecks()}
              className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#6E4CF2] hover:bg-[#5835D8] disabled:opacity-60 text-white font-bold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              {isRunningAll ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  Running...
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" aria-hidden="true" />
                  Run All {BUDDY_RESPONDER_TEST_CASES.length} Checks
                </>
              )}
            </button>

            {completedCount > 0 && (
              <button
                type="button"
                disabled={isRunningAll}
                onClick={resetResults}
                aria-label="Reset test results"
                className="min-h-[44px] px-3.5 py-2.5 rounded-2xl bg-[#FAF7F0] border border-[#E6DFD0] hover:bg-[#EFEAFE] text-[#241E38] font-bold text-sm inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Live global active chapter status */}
        {activeChapter && (
          <div
            data-testid="dev-active-chapter-status"
            className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#F4F0FF] border border-[#DFD6FC] px-4 py-3 text-xs sm:text-sm"
          >
            <span className="inline-flex items-center gap-2 text-[#241E38] font-bold">
              <BookOpen className="w-4 h-4 text-[#6E4CF2] shrink-0" aria-hidden="true" />
              Global active chapter (Chat, Quiz, Games &amp; Report):{' '}
              <span className="text-[#5835D8]" data-testid="dev-active-chapter-title">
                {activeChapter.subject} · {activeChapter.title}
              </span>
            </span>

            {activeChapter.id !== BUDDY_TEST_CHAPTER_ID && onSwitchActiveChapter && (
              <button
                type="button"
                data-testid="dev-reset-active-chapter-btn"
                onClick={() => {
                  onSwitchActiveChapter(BUDDY_TEST_CHAPTER_ID);
                  setSwitchedTargetTitle(null);
                }}
                className="px-3 py-1 rounded-xl bg-[#FFFDF9] border border-[#DED7C8] hover:bg-[#EFEAFE] text-[#241E38] font-bold text-xs cursor-pointer"
              >
                Reset to {BUDDY_TEST_CHAPTER_TITLE}
              </button>
            )}
          </div>
        )}

        {/* Summary strip */}
        <div
          data-testid="buddy-checks-summary"
          className="grid grid-cols-3 gap-3 rounded-2xl bg-[#FAF7F0] border border-[#EAE4D7] p-4 text-center"
        >
          <div>
            <p className="text-xs font-bold text-[#5C5574]">Completed</p>
            <p className="font-display text-xl font-bold text-[#241E38]">
              {completedCount} / {BUDDY_RESPONDER_TEST_CASES.length}
            </p>
          </div>
          <div>
            <p className="text-xs font-bold text-[#146C43]">Passed</p>
            <p className="font-display text-xl font-bold text-[#146C43]" data-testid="buddy-checks-passed">
              {passedCount}
            </p>
          </div>
          <div>
            <p className="text-xs font-bold text-[#B42318]">Failed</p>
            <p className="font-display text-xl font-bold text-[#B42318]" data-testid="buddy-checks-failed">
              {failedCount}
            </p>
          </div>
        </div>

        {/* Individual checks */}
        <div className="space-y-4">
          {BUDDY_RESPONDER_TEST_CASES.map((testCase, index) => {
            const state = results[testCase.id];
            const isExpanded = Boolean(expandedJson[testCase.id]);
            const passed = state?.evaluation?.passed === true;
            const failed = Boolean(state?.error) || state?.evaluation?.passed === false;

            return (
              <article
                key={testCase.id}
                data-testid={`buddy-check-${testCase.id}`}
                className="rounded-2xl border border-[#EAE4D7] bg-[#FAF7F0] p-4 sm:p-5 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-extrabold text-[#5835D8]">
                        Check {index + 1}
                      </span>
                      {state?.loading && (
                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-[#E6F6FE] text-[#075985] border border-[#B4E0FA] inline-flex items-center gap-1">
                          <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
                          Running
                        </span>
                      )}
                      {passed && (
                        <span
                          data-testid={`buddy-check-status-${testCase.id}`}
                          className="text-xs font-extrabold px-2.5 py-0.5 rounded-lg bg-[#E6F7EE] text-[#146C43] border border-[#B6E7CE] inline-flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          PASS
                        </span>
                      )}
                      {failed && (
                        <span
                          data-testid={`buddy-check-status-${testCase.id}`}
                          className="text-xs font-extrabold px-2.5 py-0.5 rounded-lg bg-[#FDECEC] text-[#B42318] border border-[#F7C2C2] inline-flex items-center gap-1"
                        >
                          <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                          FAIL
                        </span>
                      )}
                    </div>
                    <h2 className="font-display text-base sm:text-lg font-bold text-[#241E38]">
                      {testCase.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#5C5574]">{testCase.description}</p>
                  </div>

                  <button
                    type="button"
                    disabled={state?.loading || isRunningAll}
                    onClick={() => void runSingleCheck(testCase)}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-[#FFFDF9] hover:bg-[#EFEAFE] border border-[#DED7C8] disabled:opacity-50 text-[#241E38] font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                    Run Check
                  </button>
                </div>

                {/* Probes */}
                <div className="space-y-1.5">
                  {testCase.probes.map((probe) => (
                    <p
                      key={probe.label}
                      className="text-xs text-[#241E38] bg-[#FFFDF9] border border-[#EAE4D7] rounded-xl px-3 py-2"
                    >
                      <span className="font-bold text-[#5835D8]">{probe.label}:</span>{' '}
                      &ldquo;{probe.question}&rdquo;{' '}
                      <span className="text-[#5C5574]">({probe.language})</span>
                    </p>
                  ))}
                </div>

                {/* Error */}
                {state?.error && (
                  <p className="text-xs font-bold text-[#B42318] bg-[#FDECEC] border border-[#F7C2C2] rounded-xl px-3 py-2">
                    Error: {state.error}
                  </p>
                )}

                {/* Evaluation details */}
                {state?.evaluation && (
                  <div className="space-y-2">
                    <ul className="space-y-1">
                      {state.evaluation.reasons.map((reason) => (
                        <li
                          key={reason}
                          className={`text-xs font-semibold px-3 py-1.5 rounded-xl border ${
                            state.evaluation?.passed
                              ? 'bg-[#E6F7EE] border-[#B6E7CE] text-[#146C43]'
                              : 'bg-[#FDECEC] border-[#F7C2C2] text-[#B42318]'
                          }`}
                        >
                          {reason}
                        </li>
                      ))}
                    </ul>

                    {state.responses && state.responses.length > 0 && (
                      <div className="space-y-2">
                        {state.responses.map((res, idx) => (
                          <div
                            key={`${testCase.id}-reply-${idx}`}
                            className="rounded-xl bg-[#FFFDF9] border border-[#E6DFD0] p-3 text-xs space-y-2"
                          >
                            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-[#5C5574]">
                              <span>Probe {idx + 1}</span>
                              <span>· lang: {res.language}</span>
                              <span>· mood: {res.mood}</span>
                              <span>
                                · grounded: {String(res.groundedInChapter)}
                              </span>
                              <span>· extraInfo: {String(res.usedExtraInfo)}</span>
                              {res.suggestedChapterSwitch && (
                                <span className="text-[#5835D8]">
                                  · switch: {res.suggestedChapterSwitch.chapterTitle}
                                </span>
                              )}
                              {res.offerReturnToChapter && (
                                <span className="text-[#8A5A00]">· returnPrompt: true</span>
                              )}
                              <span>· mode: {res.mode}</span>
                            </div>
                            <p className="text-sm text-[#241E38] leading-snug">{res.reply}</p>
                            {res.followUpQuestion && (
                              <p className="text-xs font-semibold text-[#5835D8]">
                                Follow-up: {res.followUpQuestion}
                              </p>
                            )}
                            {res.groundedInChapter === false && !res.suggestedChapterSwitch && (
                              <span className="inline-block text-[11px] font-bold text-[#8A5A00] bg-[#FEF4D6] border border-[#F2D170] rounded-lg px-2 py-0.5">
                                Extra info, not from your chapter
                              </span>
                            )}
                            {res.suggestedChapterSwitch && onSwitchActiveChapter && (
                              <div className="pt-1 flex flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  data-testid="dev-switch-chapter-btn"
                                  onClick={() =>
                                    handleTapDevSwitch(
                                      res.suggestedChapterSwitch!.chapterId,
                                      res.suggestedChapterSwitch!.chapterTitle,
                                    )
                                  }
                                  className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-[#6E4CF2] hover:bg-[#5835D8] text-white font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                                >
                                  <ArrowRightLeft className="w-3.5 h-3.5" aria-hidden="true" />
                                  Switch to {res.suggestedChapterSwitch.chapterTitle}
                                </button>
                                <span className="text-[11px] font-semibold text-[#5C5574]">
                                  Stay on {BUDDY_TEST_CHAPTER_TITLE}
                                </span>

                                {switchedTargetTitle &&
                                  activeChapter?.id === res.suggestedChapterSwitch.chapterId && (
                                    <span
                                      data-testid="dev-switch-verified"
                                      className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#146C43] bg-[#E6F7EE] border border-[#B6E7CE] rounded-lg px-2.5 py-1"
                                    >
                                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                                      Switched everywhere to {activeChapter.title} (Chat, Quiz, Games &amp; Report)
                                    </span>
                                  )}
                              </div>
                            )}
                          </div>
                        ))}

                        <button
                          type="button"
                          onClick={() =>
                            setExpandedJson((prev) => ({
                              ...prev,
                              [testCase.id]: !prev[testCase.id],
                            }))
                          }
                          className="text-xs font-bold text-[#5835D8] hover:underline inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
                          {isExpanded ? 'Hide raw JSON' : 'Inspect structured JSON'}
                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                        </button>

                        {isExpanded && (
                          <pre className="text-xs bg-[#241E38] text-[#FAF7F0] rounded-xl p-3 overflow-x-auto">
                            {JSON.stringify(
                              state.responses.map(toStructuredJson),
                              null,
                              2,
                            )}
                          </pre>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
