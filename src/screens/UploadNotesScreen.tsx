import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  FileText,
  FileUp,
  Globe2,
  Leaf,
  Type as TypeIcon,
} from 'lucide-react';
import { BuddyMascot } from '../components/BuddyMascot';
import { ChapterConfirmationCard } from '../components/ChapterConfirmationCard';
import { SubjectSelector } from '../components/SubjectSelector';
import { extractChapterMetadata } from '../services/api';
import {
  buildCustomChapterFromDraft,
  extractChapterHeuristics,
  validateChapterTextInput,
} from '../services/chapterExtractor';
import {
  extractTextFromUploadedFile,
  type ExtractionProgress,
} from '../services/pdfReader';
import {
  countChaptersBySubject,
  groupChaptersBySubject,
  normalizeSubjectCategory,
  type SubjectFilter,
} from '../services/subjects';
import type { Chapter, ExtractedChapterDraft, RuntimeMode } from '../types/app';

type UploadTab = 'pdf' | 'txt' | 'paste';
type ScreenStage = 'upload' | 'confirm';

interface UploadNotesScreenProps {
  runtimeMode: RuntimeMode;
  chapters?: Chapter[];
  selectedSubject?: SubjectFilter;
  onChangeSubject?: (subject: SubjectFilter) => void;
  onOpenChapter?: (chapterId: string) => void;
  onSaveChapter: (chapter: Chapter) => void;
  onUnderstandChapter: (chapterId: string) => void;
  onStartVoiceQuiz: (chapterId: string) => void;
  onPlayGames: () => void;
  onBackHome: () => void;
}

export function UploadNotesScreen({
  runtimeMode,
  chapters = [],
  selectedSubject = 'All',
  onChangeSubject,
  onOpenChapter,
  onSaveChapter,
  onUnderstandChapter,
  onStartVoiceQuiz,
  onPlayGames,
  onBackHome,
}: UploadNotesScreenProps) {
  const [localSubject, setLocalSubject] = useState<SubjectFilter>(selectedSubject);
  const activeSubject = onChangeSubject ? selectedSubject : localSubject;
  const handleSubjectChange = (next: SubjectFilter) => {
    if (onChangeSubject) {
      onChangeSubject(next);
    } else {
      setLocalSubject(next);
    }
  };
  const subjectCounts = countChaptersBySubject(chapters);
  const groupedChapters = groupChaptersBySubject(chapters, activeSubject);
  const [activeTab, setActiveTab] = useState<UploadTab>('pdf');
  const [stage, setStage] = useState<ScreenStage>('upload');
  const [pastedText, setPastedText] = useState('');

  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState<ExtractionProgress | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [extractedText, setExtractedText] = useState('');
  const [pendingSource, setPendingSource] = useState<{
    sourceLabel: string;
    fileName?: string;
    pageCount?: number;
  } | null>(null);
  const [extractionMeta, setExtractionMeta] = useState<{
    sourceLabel: string;
    wordCount: number;
    pageCount?: number;
    detectionMode: RuntimeMode;
    fallbackNotice?: string;
  } | null>(null);
  const [draft, setDraft] = useState<ExtractedChapterDraft | null>(null);
  const [savedChapter, setSavedChapter] = useState<Chapter | null>(null);

  const pdfInputRef = useRef<HTMLInputElement | null>(null);
  const txtInputRef = useRef<HTMLInputElement | null>(null);

  const analyzeAndPreview = async (params: {
    text: string;
    sourceLabel: string;
    fileName?: string;
    pageCount?: number;
  }) => {
    const validated = validateChapterTextInput(params.text);
    if (!validated.ok || !validated.cleaned) {
      setErrorMessage(validated.error ?? 'Please provide readable chapter text.');
      setIsProcessing(false);
      setProgress(null);
      return;
    }

    const cleanText = validated.cleaned;
    const wordCount = cleanText.split(/\s+/).filter(Boolean).length;

    setExtractedText(cleanText);
    setPendingSource({
      sourceLabel: params.sourceLabel,
      fileName: params.fileName,
      pageCount: params.pageCount,
    });
    setProgress({
      percent: 92,
      stageLabel:
        runtimeMode === 'demo'
          ? 'Detecting chapter title & key concepts...'
          : 'Asking server AI to detect title & key concepts...',
    });

    try {
      const serverDraft = await extractChapterMetadata(cleanText, params.fileName);
      setDraft(serverDraft);
      setExtractionMeta({
        sourceLabel: params.sourceLabel,
        wordCount,
        pageCount: params.pageCount,
        detectionMode: serverDraft.mode,
        fallbackNotice: serverDraft.fallbackNotice,
      });
      setProgress({ percent: 100, stageLabel: 'Extraction complete!' });
    } catch (err) {
      // If server AI call fails while in live mode, show honest error AND let user retry or use local heuristics
      if (runtimeMode === 'live') {
        const msg =
          err instanceof Error
            ? err.message
            : 'Unable to reach server AI to detect concepts right now.';
        setErrorMessage(msg);
        setProgress(null);
        setIsProcessing(false);
        return;
      }
      const fallback = extractChapterHeuristics(cleanText, params.fileName);
      setDraft({ ...fallback, mode: 'demo', model: 'local-heuristic' });
      setExtractionMeta({
        sourceLabel: params.sourceLabel,
        wordCount,
        pageCount: params.pageCount,
        detectionMode: 'demo',
      });
      setProgress({ percent: 100, stageLabel: 'Extraction complete!' });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Reset input so choosing the same file again triggers onChange
    event.target.value = '';
    if (!file) return;

    setErrorMessage(null);
    setDraft(null);
    setSavedChapter(null);
    setExtractedText('');
    setIsProcessing(true);
    setProgress({ percent: 8, stageLabel: `Checking ${file.name}...` });

    try {
      const extracted = await extractTextFromUploadedFile(file, (step) => {
        setProgress(step);
      });
      await analyzeAndPreview({
        text: extracted.text,
        sourceLabel: extracted.fileName,
        fileName: extracted.fileName,
        pageCount: extracted.pageCount,
      });
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Could not read this file. Please try another PDF/TXT or paste text.',
      );
      setIsProcessing(false);
      setProgress(null);
    }
  };

  const handlePasteSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setDraft(null);
    setSavedChapter(null);
    setIsProcessing(true);
    setProgress({ percent: 45, stageLabel: 'Reading pasted notes...' });

    await analyzeAndPreview({
      text: pastedText,
      sourceLabel: 'Pasted notes',
    });
  };

  const handleUseLocalDetection = () => {
    if (!extractedText) return;
    const wordCount = extractedText.split(/\s+/).filter(Boolean).length;
    const fallback = extractChapterHeuristics(extractedText, pendingSource?.fileName);
    setErrorMessage(null);
    setDraft({
      ...fallback,
      mode: 'demo',
      model: 'local-heuristic',
      fallbackNotice: 'Used quick local concept detection. You can edit the title and concepts below.',
    });
    setExtractionMeta({
      sourceLabel: pendingSource?.sourceLabel ?? 'Uploaded notes',
      wordCount,
      pageCount: pendingSource?.pageCount,
      detectionMode: 'demo',
      fallbackNotice: 'Used quick local concept detection. You can edit the title and concepts below.',
    });
    setProgress({ percent: 100, stageLabel: 'Extraction complete!' });
  };

  const handleConfirmSave = (edited: {
    title: string;
    subject: string;
    summary: string;
    concepts: string[];
  }) => {
    const chapter = buildCustomChapterFromDraft({
      title: edited.title,
      subject: edited.subject,
      summary: edited.summary,
      concepts: edited.concepts,
      sourceText: extractedText,
    });
    onSaveChapter(chapter);
    setSavedChapter(chapter);
  };

  const pastedWordCount = pastedText.trim()
    ? pastedText.trim().split(/\s+/).length
    : 0;

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      <div className="mb-5">
        <button
          type="button"
          onClick={onBackHome}
          className="min-h-[44px] px-4 py-2 rounded-2xl bg-[#FFFDF9] border border-[#E6DFD0] hover:bg-[#EFEAFE] text-[#241E38] font-bold text-sm inline-flex items-center gap-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E4CF2] cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Home
        </button>
      </div>

      {stage === 'confirm' && draft && extractionMeta ? (
        <ChapterConfirmationCard
          initialTitle={draft.title}
          initialSubject={draft.subject}
          initialSummary={draft.summary}
          initialConcepts={draft.concepts}
          extractedText={extractedText}
          extractionMeta={extractionMeta}
          savedChapter={savedChapter}
          onBackToUpload={() => {
            setSavedChapter(null);
            setStage('upload');
          }}
          onConfirmSave={handleConfirmSave}
          onUnderstandChapter={onUnderstandChapter}
          onStartVoiceQuiz={onStartVoiceQuiz}
          onPlayGames={onPlayGames}
        />
      ) : (
        <div className="bg-[#FFFDF9] border border-[#ECE6D8] rounded-[32px] p-5 sm:p-8 shadow-[0_14px_38px_rgba(36,30,56,0.06)] space-y-6">
          {/* Header with Buddy */}
          <div className="flex flex-col sm:flex-row items-center gap-5 pb-6 border-b border-[#EFEAE0]">
            <BuddyMascot
              expression={isProcessing ? 'thinking' : draft ? 'celebrating' : 'welcome'}
              size="sm"
            />
            <div className="flex-1 text-center sm:text-left">
              <p className="text-xs font-bold text-[#5835D8] mb-1">
                Step 1 of 2
                <span aria-hidden="true" className="mx-2 text-[#C8C0B0]">
                  ·
                </span>
                PDF (max 10 MB, 50 pages) · TXT · Paste Text
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#241E38]">
                Upload Notes
              </h1>
              <p className="text-sm sm:text-base text-[#5C5574] mt-1">
                Bring a text-based PDF, a TXT file, or paste your chapter notes so Buddy can find the key concepts.
              </p>
            </div>
          </div>

          {/* Input Mode Tabs */}
          <div
            role="tablist"
            aria-label="Choose how to add notes"
            className="grid grid-cols-3 gap-2 p-1.5 rounded-2xl bg-[#FAF7F0] border border-[#EAE4D7]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'pdf'}
              onClick={() => {
                setActiveTab('pdf');
                setErrorMessage(null);
              }}
              className={`min-h-[44px] px-3 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                activeTab === 'pdf'
                  ? 'bg-[#6E4CF2] text-white shadow-xs'
                  : 'text-[#5C5574] hover:text-[#241E38]'
              }`}
            >
              <FileUp className="w-4 h-4 shrink-0" aria-hidden="true" />
              Upload PDF
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'txt'}
              onClick={() => {
                setActiveTab('txt');
                setErrorMessage(null);
              }}
              className={`min-h-[44px] px-3 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                activeTab === 'txt'
                  ? 'bg-[#6E4CF2] text-white shadow-xs'
                  : 'text-[#5C5574] hover:text-[#241E38]'
              }`}
            >
              <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
              Upload TXT
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'paste'}
              onClick={() => {
                setActiveTab('paste');
                setErrorMessage(null);
              }}
              className={`min-h-[44px] px-3 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                activeTab === 'paste'
                  ? 'bg-[#6E4CF2] text-white shadow-xs'
                  : 'text-[#5C5574] hover:text-[#241E38]'
              }`}
            >
              <TypeIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
              Paste Text
            </button>
          </div>

          {/* Tab Panel: Upload PDF */}
          {activeTab === 'pdf' && (
            <div className="rounded-3xl border-2 border-dashed border-[#D8CEFA] bg-[#FAF7F0] p-6 sm:p-8 text-center">
              <input
                ref={pdfInputRef}
                id="pdf-file-input"
                type="file"
                accept=".pdf,application/pdf"
                onChange={(e) => void handleFileChange(e)}
                className="sr-only"
              />
              <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-[#EFEAFE] text-[#5835D8] inline-flex items-center justify-center">
                <FileUp className="w-7 h-7" aria-hidden="true" />
              </div>
              <h2 className="font-display text-xl font-bold text-[#241E38] mb-1">
                Choose a text-based PDF
              </h2>
              <p className="text-sm text-[#5C5574] max-w-md mx-auto mb-5">
                Up to 10 MB and 50 pages. Scanned image-only PDFs are not supported—please paste the text if your PDF is a scan.
              </p>
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => pdfInputRef.current?.click()}
                className="min-h-[50px] px-7 py-3 rounded-2xl bg-[#6E4CF2] hover:bg-[#5835D8] disabled:opacity-50 text-white font-bold text-base inline-flex items-center justify-center gap-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E4CF2] cursor-pointer whitespace-nowrap"
              >
                <FileUp className="w-5 h-5" aria-hidden="true" />
                Select PDF File
              </button>
            </div>
          )}

          {/* Tab Panel: Upload TXT */}
          {activeTab === 'txt' && (
            <div className="rounded-3xl border-2 border-dashed border-[#BAE3FA] bg-[#FAF7F0] p-6 sm:p-8 text-center">
              <input
                ref={txtInputRef}
                id="txt-file-input"
                type="file"
                accept=".txt,text/plain"
                onChange={(e) => void handleFileChange(e)}
                className="sr-only"
              />
              <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-[#E6F6FE] text-[#0369A1] inline-flex items-center justify-center">
                <FileText className="w-7 h-7" aria-hidden="true" />
              </div>
              <h2 className="font-display text-xl font-bold text-[#241E38] mb-1">
                Choose a plain text (.txt) file
              </h2>
              <p className="text-sm text-[#5C5574] max-w-md mx-auto mb-5">
                Up to 10 MB. Great for typed study summaries, revision sheets, and class notes.
              </p>
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => txtInputRef.current?.click()}
                className="min-h-[50px] px-7 py-3 rounded-2xl bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-50 text-white font-bold text-base inline-flex items-center justify-center gap-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0EA5E9] cursor-pointer whitespace-nowrap"
              >
                <FileText className="w-5 h-5" aria-hidden="true" />
                Select TXT File
              </button>
            </div>
          )}

          {/* Tab Panel: Paste Text */}
          {activeTab === 'paste' && (
            <form onSubmit={(e) => void handlePasteSubmit(e)} className="space-y-4">
              <div>
                <div className="flex items-baseline justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="paste-notes-textarea"
                    className="text-sm font-bold text-[#241E38]"
                  >
                    Paste your chapter notes
                  </label>
                  <span className="text-xs font-bold text-[#5C5574] tabular-nums">
                    {pastedWordCount} words
                  </span>
                </div>
                <textarea
                  id="paste-notes-textarea"
                  rows={7}
                  value={pastedText}
                  onChange={(e) => {
                    setPastedText(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder={
                    'Example:\nChapter 5: Magnets Around Us\nMagnetic Poles: Every magnet has a north pole and a south pole.\nOpposite poles attract each other, while like poles push apart...'
                  }
                  className="w-full p-4 rounded-2xl bg-[#FAF7F0] border border-[#DED7C8] text-[#241E38] placeholder:text-[#7A7290] text-sm sm:text-base leading-relaxed focus:outline-none focus:border-[#6E4CF2] focus:ring-2 focus:ring-[#6E4CF2]/20"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="min-h-[50px] px-7 py-3 rounded-2xl bg-[#6E4CF2] hover:bg-[#5835D8] disabled:opacity-50 text-white font-bold text-base inline-flex items-center justify-center gap-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E4CF2] cursor-pointer whitespace-nowrap"
                >
                  Extract Chapter &amp; Concepts
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </form>
          )}

          {/* Extraction Progress Indicator */}
          {progress && (
            <div
              data-testid="extraction-progress"
              className="rounded-2xl bg-[#FAF7F0] border border-[#EAE4D7] p-4 space-y-2"
            >
              <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-bold">
                <span className="text-[#241E38]">{progress.stageLabel}</span>
                <span className="text-[#5835D8] tabular-nums">{progress.percent}%</span>
              </div>
              <div
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progress.percent}
                aria-label="Extraction progress"
                className="w-full h-2.5 rounded-full bg-[#E9E3D5] overflow-hidden"
              >
                <div
                  className="h-full rounded-full bg-[#6E4CF2] transition-all duration-200"
                  style={{ width: `${progress.percent}%` }}
                />
              </div>
            </div>
          )}

          {/* Friendly Validation / Scanned PDF Error */}
          {errorMessage && (
            <div
              role="alert"
              data-testid="upload-error"
              className="rounded-2xl bg-[#FEF4D6] border border-[#F2D170] p-4 text-sm font-bold text-[#7A3E00] space-y-3"
            >
              <p>{errorMessage}</p>
              {extractedText && !draft && !isProcessing && (
                <button
                  type="button"
                  onClick={handleUseLocalDetection}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-[#6E4CF2] hover:bg-[#5835D8] text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  Use Quick Local Detection
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>
          )}

          {/* Extracted Text Preview & Continue to Confirmation */}
          {draft && extractionMeta && !isProcessing && (
            <div
              data-testid="extracted-text-preview"
              className="rounded-3xl bg-[#FAF7F0] border border-[#DFD7F8] p-5 sm:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-[#5835D8]">
                    Text preview ready
                  </p>
                  <h2 className="font-display text-xl font-bold text-[#241E38]">
                    {draft.title}
                  </h2>
                </div>
                <p className="text-xs font-bold text-[#5C5574] tabular-nums">
                  {extractionMeta.sourceLabel}
                  {extractionMeta.pageCount
                    ? ` · ${extractionMeta.pageCount} ${extractionMeta.pageCount === 1 ? 'page' : 'pages'}`
                    : ''}
                  {` · ${extractionMeta.wordCount} words`}
                </p>
              </div>

              <div className="max-h-40 overflow-y-auto rounded-2xl bg-[#FFFDF9] border border-[#EAE4D7] p-4 text-xs sm:text-sm text-[#4A4460] leading-relaxed whitespace-pre-wrap">
                {extractedText.slice(0, 1400)}
                {extractedText.length > 1400 ? '...' : ''}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <p className="text-xs sm:text-sm font-semibold text-[#5C5574]">
                  Found {draft.concepts.length} key concepts to review next.
                </p>
                <button
                  type="button"
                  onClick={() => setStage('confirm')}
                  className="min-h-[48px] px-6 py-2.5 rounded-2xl bg-[#6E4CF2] hover:bg-[#5835D8] text-white font-bold text-sm sm:text-base inline-flex items-center gap-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E4CF2] cursor-pointer whitespace-nowrap"
                >
                  Review &amp; Confirm Chapter
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Existing Sample & Saved Chapter Library Grouped by Subject */}
      {stage === 'upload' && chapters.length > 0 && (
        <div
          data-testid="upload-chapter-library"
          className="mt-6 bg-[#FFFDF9] border border-[#ECE6D8] rounded-[32px] p-5 sm:p-8 shadow-[0_14px_38px_rgba(36,30,56,0.06)] space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-[#241E38]">
                Sample &amp; Saved Chapters
              </h2>
              <p className="text-xs sm:text-sm text-[#5C5574] mt-0.5">
                Pick a ready-made chapter by subject or upload your own notes above.
              </p>
            </div>
            <SubjectSelector
              selected={activeSubject}
              onChange={handleSubjectChange}
              counts={subjectCounts}
              compact
              ariaLabel="Upload screen subject filter"
              testId="upload-subject-selector"
            />
          </div>

          <div className="space-y-5">
            {groupedChapters.map((group) => (
              <div
                key={group.subject}
                data-testid={`upload-subject-group-${group.subject.toLowerCase().replace(/\s+/g, '-')}`}
                className="space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2 px-1">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#5835D8]">
                    {group.subject}
                  </h3>
                  <span className="text-xs font-bold text-[#5C5574]">
                    {group.chapters.length}{' '}
                    {group.chapters.length === 1 ? 'chapter' : 'chapters'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {group.chapters.map((chapter) => {
                    const category = normalizeSubjectCategory(chapter.subject);
                    const iconSurface =
                      category === 'Maths'
                        ? 'bg-[#EFEAFE] text-[#5835D8]'
                        : category === 'Social Science'
                          ? 'bg-[#E6F6FE] text-[#0369A1]'
                          : 'bg-[#E8F7EC] text-[#1E6B3A]';

                    return (
                      <button
                        key={chapter.id}
                        type="button"
                        onClick={() =>
                          onOpenChapter
                            ? onOpenChapter(chapter.id)
                            : onUnderstandChapter(chapter.id)
                        }
                        className="w-full p-3.5 rounded-2xl bg-[#FAF7F0] hover:bg-[#F4EEFE] border border-[#EAE3D5] hover:border-[#D4C7FB] text-left flex items-center gap-3 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E4CF2] cursor-pointer group"
                      >
                        <span
                          className={`w-10 h-10 rounded-xl shrink-0 inline-flex items-center justify-center ${iconSurface}`}
                        >
                          {category === 'Maths' ? (
                            <Calculator className="w-5 h-5" aria-hidden="true" />
                          ) : category === 'Social Science' ? (
                            <Globe2 className="w-5 h-5" aria-hidden="true" />
                          ) : (
                            <Leaf className="w-5 h-5" aria-hidden="true" />
                          )}
                        </span>
                        <span className="flex-1 min-w-0 block">
                          <span className="block text-xs font-bold text-[#5C5574] truncate">
                            {chapter.classLevel ?? chapter.subject} · {chapter.durationMinutes} min
                          </span>
                          <span className="block font-display text-base font-bold text-[#241E38] truncate">
                            {chapter.title}
                          </span>
                        </span>
                        <ArrowRight
                          className="w-4 h-4 text-[#5C5574] group-hover:text-[#6E4CF2] shrink-0"
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
