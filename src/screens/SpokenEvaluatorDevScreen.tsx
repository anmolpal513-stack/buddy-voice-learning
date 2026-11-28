import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Code2,
  FlaskConical,
  HelpCircle,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import type {
  AnswerEvaluateResponse,
  LearningLanguage,
  SpokenAnswerStatus,
} from '../../server/learningSchemas';
import {
  SPOKEN_EVAL_REFERENCE,
  SPOKEN_EVALUATOR_TEST_CASES,
  type SpokenEvaluatorTestCase,
  type SpokenTestCategory,
} from '../data/spokenEvaluatorTestCases';
import { evaluateQuizAnswer, evaluateSpokenAnswerDevLocal } from '../services/api';
import type { RuntimeMode } from '../types/app';

interface SpokenEvaluatorDevScreenProps {
  runtimeMode: RuntimeMode;
  onBackSettings: () => void;
}

type TestEngineMode = 'local' | 'server';

interface CaseRunResult {
  response?: AnswerEvaluateResponse;
  error?: string;
  loading: boolean;
}

const STATUS_STYLES: Record<
  SpokenAnswerStatus,
  { label: string; bg: string; text: string; border: string }
> = {
  correct: {
    label: 'correct',
    bg: 'bg-[#E6F7EE]',
    text: 'text-[#146C43]',
    border: 'border-[#B6E7CE]',
  },
  partially_correct: {
    label: 'partially_correct',
    bg: 'bg-[#FEF4D6]',
    text: 'text-[#9A5B00]',
    border: 'border-[#F7DA85]',
  },
  incorrect: {
    label: 'incorrect',
    bg: 'bg-[#FDECEC]',
    text: 'text-[#B42318]',
    border: 'border-[#F7C2C2]',
  },
  unclear: {
    label: 'unclear',
    bg: 'bg-[#E6F6FE]',
    text: 'text-[#075985]',
    border: 'border-[#B4E0FA]',
  },
};

function toSixFieldJson(res: AnswerEvaluateResponse) {
  return {
    status: res.status,
    confidence: res.confidence,
    feedback: res.feedback,
    matchedConcepts: res.matchedConcepts,
    explanation: res.explanation,
    needsClarification: res.needsClarification,
  };
}

export function SpokenEvaluatorDevScreen({
  runtimeMode,
  onBackSettings,
}: SpokenEvaluatorDevScreenProps) {
  const [engineMode, setEngineMode] = useState<TestEngineMode>('local');
  const [categoryFilter, setCategoryFilter] = useState<'all' | SpokenTestCategory>('all');
  const [showReference, setShowReference] = useState(false);
  const [results, setResults] = useState<Record<string, CaseRunResult>>({});
  const [expandedJson, setExpandedJson] = useState<Record<string, boolean>>({});
  const [isRunningAll, setIsRunningAll] = useState(false);

  // Custom playground state
  const [customAnswer, setCustomAnswer] = useState(
    'Paudhe suraj ki roshni aur paani aur hawa se apna khana banate hain',
  );
  const [customLanguage, setCustomLanguage] = useState<LearningLanguage>('hinglish');
  const [customConfidence, setCustomConfidence] = useState<number>(0.9);
  const [customResult, setCustomResult] = useState<CaseRunResult>({ loading: false });

  const filteredCases = useMemo(() => {
    if (categoryFilter === 'all') return SPOKEN_EVALUATOR_TEST_CASES;
    return SPOKEN_EVALUATOR_TEST_CASES.filter((tc) => tc.category === categoryFilter);
  }, [categoryFilter]);

  const runEvaluation = async (params: {
    spokenAnswer: string;
    language: LearningLanguage;
    transcriptConfidence: number;
  }): Promise<AnswerEvaluateResponse> => {
    const payload = {
      questionType: 'spoken' as const,
      questionPrompt: SPOKEN_EVAL_REFERENCE.questionPrompt,
      spokenAnswer: params.spokenAnswer,
      sourceExcerpt: SPOKEN_EVAL_REFERENCE.sourceExcerpt,
      chapterText: SPOKEN_EVAL_REFERENCE.chapterText,
      expectedKeyPoints: SPOKEN_EVAL_REFERENCE.expectedKeyPoints,
      sampleAnswer: SPOKEN_EVAL_REFERENCE.sampleAnswer,
      transcriptConfidence: params.transcriptConfidence,
      ageGroup: '9-11' as const,
      language: params.language,
    };

    if (engineMode === 'local') {
      return evaluateSpokenAnswerDevLocal(payload);
    }
    return evaluateQuizAnswer(payload);
  };

  const handleRunSingleCase = async (tc: SpokenEvaluatorTestCase) => {
    setResults((prev) => ({
      ...prev,
      [tc.id]: { loading: true },
    }));

    try {
      const response = await runEvaluation({
        spokenAnswer: tc.spokenAnswer,
        language: tc.language,
        transcriptConfidence: tc.transcriptConfidence,
      });
      setResults((prev) => ({
        ...prev,
        [tc.id]: { response, loading: false },
      }));
    } catch (error) {
      setResults((prev) => ({
        ...prev,
        [tc.id]: {
          error: error instanceof Error ? error.message : 'Evaluation request failed.',
          loading: false,
        },
      }));
    }
  };

  const handleRunAllCases = async () => {
    setIsRunningAll(true);
    for (const tc of SPOKEN_EVALUATOR_TEST_CASES) {
      await handleRunSingleCase(tc);
    }
    setIsRunningAll(false);
  };

  const handleClearResults = () => {
    setResults({});
    setExpandedJson({});
  };

  const handleRunCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    setCustomResult({ loading: true });
    try {
      const response = await runEvaluation({
        spokenAnswer: customAnswer,
        language: customLanguage,
        transcriptConfidence: customConfidence,
      });
      setCustomResult({ response, loading: false });
    } catch (error) {
      setCustomResult({
        error: error instanceof Error ? error.message : 'Evaluation failed.',
        loading: false,
      });
    }
  };

  const summary = useMemo(() => {
    let completed = 0;
    let matchedExpected = 0;
    let errored = 0;

    for (const tc of SPOKEN_EVALUATOR_TEST_CASES) {
      const r = results[tc.id];
      if (!r || r.loading) continue;
      if (r.error) {
        errored += 1;
      } else if (r.response) {
        completed += 1;
        if (
          r.response.status === tc.expectedStatus &&
          r.response.needsClarification === tc.expectedNeedsClarification
        ) {
          matchedExpected += 1;
        }
      }
    }
    return {
      total: SPOKEN_EVALUATOR_TEST_CASES.length,
      completed,
      matchedExpected,
      errored,
    };
  }, [results]);

  return (
    <section
      data-testid="spoken-evaluator-dev-panel"
      className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-9 space-y-6"
    >
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackSettings}
          className="min-h-[44px] px-4 py-2 rounded-2xl bg-[#FFFDF9] border border-[#E6DFD0] hover:bg-[#EFEAFE] text-[#241E38] font-bold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Settings
        </button>

        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FEF4D6] border border-[#F3D27A] text-xs font-extrabold uppercase tracking-wide text-[#8A5100]">
          <FlaskConical className="w-3.5 h-3.5" aria-hidden="true" />
          Dev-Only Local Test Panel
        </span>
      </div>

      {/* Hero Header Card */}
      <div className="bg-[#FFFDF9] border border-[#EAE4D7] rounded-3xl p-5 sm:p-7 space-y-5">
        <div className="space-y-1.5">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#241E38]">
            Spoken-Answer Evaluator Lab
          </h1>
          <p className="text-sm sm:text-base text-[#5C5574]">
            Verifies meaning-based evaluation across Hindi, English, and Hinglish without penalising grammar or pronunciation. Low-confidence or ambiguous transcripts always return{' '}
            <code className="px-1.5 py-0.5 rounded bg-[#E6F6FE] text-[#075985] font-bold text-xs">
              unclear
            </code>{' '}
            instead of{' '}
            <code className="px-1.5 py-0.5 rounded bg-[#FDECEC] text-[#B42318] font-bold text-xs">
              incorrect
            </code>
            .
          </p>
        </div>

        {/* Engine Mode + Bulk Action Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-[#EFEAE0]">
          <div className="space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wide text-[#6A6282]">
              Evaluator Target
            </p>
            <div
              role="group"
              aria-label="Evaluator engine mode"
              className="inline-flex rounded-2xl bg-[#FAF7F0] border border-[#E4DDD0] p-1 gap-1"
            >
              <button
                type="button"
                aria-pressed={engineMode === 'local'}
                onClick={() => setEngineMode('local')}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                  engineMode === 'local'
                    ? 'bg-[#6E4CF2] text-white'
                    : 'text-[#4F4866] hover:bg-[#EFEAFE]'
                }`}
              >
                Local Semantic Engine
              </button>
              <button
                type="button"
                aria-pressed={engineMode === 'server'}
                onClick={() => setEngineMode('server')}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                  engineMode === 'server'
                    ? 'bg-[#6E4CF2] text-white'
                    : 'text-[#4F4866] hover:bg-[#EFEAFE]'
                }`}
              >
                Server API ({runtimeMode === 'live' ? 'Live Gemini' : 'Demo'})
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleRunAllCases}
              disabled={isRunningAll}
              className="min-h-[46px] px-5 py-2.5 rounded-2xl bg-[#6E4CF2] hover:bg-[#5835D8] disabled:opacity-60 text-white font-bold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Play className="w-4 h-4" aria-hidden="true" />
              {isRunningAll
                ? 'Running 12 cases...'
                : `Run All ${SPOKEN_EVALUATOR_TEST_CASES.length} Test Cases`}
            </button>
            <button
              type="button"
              onClick={handleClearResults}
              disabled={isRunningAll || Object.keys(results).length === 0}
              className="min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#FAF7F0] border border-[#DED7C8] hover:bg-[#EFEAFE] disabled:opacity-50 text-[#241E38] font-bold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Reset
            </button>
          </div>
        </div>

        {/* Summary Bar */}
        {(summary.completed > 0 || summary.errored > 0) && (
          <div
            data-testid="evaluator-summary-bar"
            className="rounded-2xl bg-[#FAF7F0] border border-[#E6DFD0] px-4 py-3 flex flex-wrap items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-[#146C43]" aria-hidden="true" />
              <span className="font-bold text-sm text-[#241E38]">
                Matched expected behaviour: {summary.matchedExpected} / {summary.total}
              </span>
            </div>
            <div className="text-xs font-semibold text-[#5C5574]">
              Evaluated: {summary.completed}/{summary.total}
              {summary.errored > 0 ? ` • Errors: ${summary.errored}` : ''}
            </div>
          </div>
        )}

        {/* Collapsible Chapter Reference */}
        <div className="border-t border-[#EFEAE0] pt-4">
          <button
            type="button"
            onClick={() => setShowReference((prev) => !prev)}
            aria-expanded={showReference}
            className="min-h-[40px] text-sm font-bold text-[#5835D8] hover:text-[#4424B8] inline-flex items-center gap-2 cursor-pointer"
          >
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            {showReference ? 'Hide Chapter Reference & Question' : 'View Chapter Reference & Question'}
            {showReference ? (
              <ChevronUp className="w-4 h-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          {showReference && (
            <div className="mt-3 rounded-2xl bg-[#FAF7F0] border border-[#EAE4D7] p-4 space-y-2.5 text-sm">
              <p className="font-bold text-[#241E38]">
                Question: {SPOKEN_EVAL_REFERENCE.questionPrompt}
              </p>
              <p className="text-[#4F4866] leading-relaxed">
                <span className="font-bold text-[#241E38]">Chapter source: </span>
                {SPOKEN_EVAL_REFERENCE.chapterText}
              </p>
              <p className="text-xs font-semibold text-[#5C5574]">
                <span className="font-bold text-[#241E38]">Expected concepts: </span>
                {SPOKEN_EVAL_REFERENCE.expectedKeyPoints.join(' • ')}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Custom Spoken Answer Playground */}
      <form
        onSubmit={handleRunCustom}
        className="bg-[#FFFDF9] border border-[#EAE4D7] rounded-3xl p-5 sm:p-6 space-y-4"
      >
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#6E4CF2]" aria-hidden="true" />
          <h2 className="font-display text-lg sm:text-xl font-bold text-[#241E38]">
            Try Any Spoken Transcript
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="custom-eval-lang"
              className="block text-xs font-bold uppercase tracking-wide text-[#6A6282] mb-1.5"
            >
              Language
            </label>
            <select
              id="custom-eval-lang"
              value={customLanguage}
              onChange={(e) => setCustomLanguage(e.target.value as LearningLanguage)}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-2xl bg-[#FAF7F0] border border-[#DED7C8] text-sm font-semibold text-[#241E38]"
            >
              <option value="en-IN">English (en-IN)</option>
              <option value="hinglish">Hinglish</option>
              <option value="hi-IN">Hindi (hi-IN)</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="custom-eval-conf"
              className="block text-xs font-bold uppercase tracking-wide text-[#6A6282] mb-1.5"
            >
              Simulated Speech Confidence: {customConfidence.toFixed(2)}
              {customConfidence < 0.55 ? ' (triggers unclear)' : ''}
            </label>
            <input
              id="custom-eval-conf"
              type="range"
              min="0.1"
              max="1"
              step="0.05"
              value={customConfidence}
              onChange={(e) => setCustomConfidence(Number(e.target.value))}
              className="w-full accent-[#6E4CF2] cursor-pointer mt-2"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="custom-eval-transcript"
            className="block text-xs font-bold uppercase tracking-wide text-[#6A6282] mb-1.5"
          >
            Child&apos;s Spoken Transcript
          </label>
          <textarea
            id="custom-eval-transcript"
            rows={2}
            value={customAnswer}
            onChange={(e) => setCustomAnswer(e.target.value)}
            placeholder="Type any English, Hindi, Hinglish, or unclear spoken transcript..."
            className="w-full px-4 py-3 rounded-2xl bg-[#FAF7F0] border border-[#DED7C8] text-sm text-[#241E38] focus:outline-2 focus:outline-[#6E4CF2]"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={customResult.loading}
            className="min-h-[44px] px-5 py-2 rounded-2xl bg-[#241E38] hover:bg-[#3A3159] disabled:opacity-60 text-white font-bold text-sm cursor-pointer transition-colors"
          >
            {customResult.loading ? 'Evaluating...' : 'Evaluate Custom Transcript'}
          </button>
        </div>

        {customResult.error && (
          <div className="rounded-2xl bg-[#FDECEC] border border-[#F7C2C2] px-4 py-3 text-sm text-[#B42318] font-semibold">
            {customResult.error}
          </div>
        )}

        {customResult.response && (
          <div
            data-testid="custom-eval-result"
            className="rounded-2xl bg-[#FAF7F0] border border-[#E4DDD0] p-4 space-y-3"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`px-2.5 py-1 rounded-xl border text-xs font-extrabold ${STATUS_STYLES[customResult.response.status].bg} ${STATUS_STYLES[customResult.response.status].text} ${STATUS_STYLES[customResult.response.status].border}`}
              >
                status: {customResult.response.status}
              </span>
              <span className="text-xs font-bold text-[#5C5574]">
                confidence: {customResult.response.confidence.toFixed(2)}
              </span>
              <span className="text-xs font-bold text-[#5C5574]">
                needsClarification: {String(customResult.response.needsClarification)}
              </span>
            </div>
            <p className="text-sm font-bold text-[#241E38]">{customResult.response.feedback}</p>
            <p className="text-xs sm:text-sm text-[#5C5574]">{customResult.response.explanation}</p>
            <pre className="text-xs bg-[#241E38] text-[#FAF7F0] rounded-xl p-3.5 overflow-x-auto whitespace-pre-wrap break-words leading-relaxed">
              {JSON.stringify(toSixFieldJson(customResult.response), null, 2)}
            </pre>
          </div>
        )}
      </form>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter test cases">
        {(
          [
            { id: 'all', label: `All (${SPOKEN_EVALUATOR_TEST_CASES.length})` },
            { id: 'correct_paraphrase', label: 'Correct (4)' },
            { id: 'partial', label: 'Partial (3)' },
            { id: 'wrong', label: 'Wrong (2)' },
            { id: 'off_topic', label: 'Off-topic (1)' },
            { id: 'unclear', label: 'Unclear (2)' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            aria-pressed={categoryFilter === tab.id}
            onClick={() => setCategoryFilter(tab.id)}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
              categoryFilter === tab.id
                ? 'bg-[#6E4CF2] text-white'
                : 'bg-[#FFFDF9] border border-[#E4DDD0] text-[#4F4866] hover:bg-[#EFEAFE]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 12 Sample Answer Cards */}
      <div className="space-y-3.5">
        {filteredCases.map((tc, index) => {
          const run = results[tc.id];
          const resp = run?.response;
          const isMatch =
            resp &&
            resp.status === tc.expectedStatus &&
            resp.needsClarification === tc.expectedNeedsClarification;
          const jsonOpen = Boolean(expandedJson[tc.id]);

          return (
            <article
              key={tc.id}
              data-testid={`test-case-${tc.id}`}
              className="bg-[#FFFDF9] border border-[#EAE4D7] rounded-3xl p-4 sm:p-5 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-extrabold text-[#6E4CF2]">
                      #{index + 1}
                    </span>
                    <h3 className="font-display text-base sm:text-lg font-bold text-[#241E38]">
                      {tc.label}
                    </h3>
                    <span className="px-2 py-0.5 rounded-lg bg-[#FAF7F0] border border-[#E4DDD0] text-[11px] font-bold text-[#5C5574]">
                      {tc.language}
                    </span>
                    <span className="px-2 py-0.5 rounded-lg bg-[#FAF7F0] border border-[#E4DDD0] text-[11px] font-bold text-[#5C5574]">
                      STT conf: {tc.transcriptConfidence.toFixed(2)}
                    </span>
                  </div>
                  <p className="text-xs text-[#6A6282]">{tc.notes}</p>
                </div>

                <button
                  type="button"
                  onClick={() => handleRunSingleCase(tc)}
                  disabled={run?.loading || isRunningAll}
                  aria-label={`Run test case: ${tc.label}`}
                  className="min-h-[40px] px-4 py-1.5 rounded-xl bg-[#EFEAFE] hover:bg-[#E1D6FD] disabled:opacity-50 text-[#4F2CD9] font-bold text-xs sm:text-sm cursor-pointer transition-colors shrink-0"
                >
                  {run?.loading ? 'Checking...' : 'Test'}
                </button>
              </div>

              <blockquote className="rounded-2xl bg-[#FAF7F0] border border-[#ECE6D9] px-4 py-2.5 text-sm font-semibold text-[#241E38]">
                &ldquo;{tc.spokenAnswer}&rdquo;
              </blockquote>

              <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#6A6282]">
                <span>Expected:</span>
                <span
                  className={`px-2 py-0.5 rounded-lg border ${STATUS_STYLES[tc.expectedStatus].bg} ${STATUS_STYLES[tc.expectedStatus].text} ${STATUS_STYLES[tc.expectedStatus].border}`}
                >
                  {tc.expectedStatus}
                </span>
                {tc.expectedNeedsClarification && (
                  <span className="inline-flex items-center gap-1 text-[#075985]">
                    <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    needsClarification: true
                  </span>
                )}
              </div>

              {run?.error && (
                <div className="rounded-2xl bg-[#FDECEC] border border-[#F7C2C2] px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-[#B42318] flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{run.error}</span>
                </div>
              )}

              {resp && (
                <div className="rounded-2xl bg-[#FAF7F0] border border-[#E4DDD0] p-3.5 sm:p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-lg text-xs font-extrabold ${
                          isMatch
                            ? 'bg-[#E6F7EE] text-[#146C43]'
                            : 'bg-[#FEF4D6] text-[#9A5B00]'
                        }`}
                      >
                        {isMatch ? 'PASS' : 'DIFF'}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-lg border text-xs font-extrabold ${STATUS_STYLES[resp.status].bg} ${STATUS_STYLES[resp.status].text} ${STATUS_STYLES[resp.status].border}`}
                      >
                        Actual: {resp.status}
                      </span>
                      <span className="text-xs font-bold text-[#5C5574]">
                        conf: {resp.confidence.toFixed(2)}
                      </span>
                      <span className="text-xs font-bold text-[#5C5574]">
                        needsClarification: {String(resp.needsClarification)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setExpandedJson((prev) => ({ ...prev, [tc.id]: !prev[tc.id] }))
                      }
                      className="text-xs font-bold text-[#5835D8] hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
                      {jsonOpen ? 'Hide JSON' : 'View JSON'}
                    </button>
                  </div>

                  <p className="text-sm font-bold text-[#241E38]">{resp.feedback}</p>
                  <p className="text-xs sm:text-sm text-[#5C5574]">{resp.explanation}</p>

                  {resp.matchedConcepts.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      <span className="text-[11px] font-bold text-[#6A6282]">
                        Matched concepts:
                      </span>
                      {resp.matchedConcepts.map((concept) => (
                        <span
                          key={concept}
                          className="px-2 py-0.5 rounded-lg bg-[#EFEAFE] text-[#4F2CD9] text-[11px] font-bold"
                        >
                          {concept}
                        </span>
                      ))}
                    </div>
                  )}

                  {jsonOpen && (
                    <pre className="text-xs bg-[#241E38] text-[#FAF7F0] rounded-xl p-3.5 overflow-x-auto whitespace-pre-wrap break-words leading-relaxed">
                      {JSON.stringify(toSixFieldJson(resp), null, 2)}
                    </pre>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
