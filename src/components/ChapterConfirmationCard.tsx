import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Gamepad2,
  Mic,
  Plus,
  Trash2,
} from 'lucide-react';
import { BuddyMascot } from './BuddyMascot';
import type { Chapter, RuntimeMode } from '../types/app';

interface ChapterConfirmationCardProps {
  initialTitle: string;
  initialSubject: string;
  initialSummary: string;
  initialConcepts: string[];
  extractedText: string;
  extractionMeta: {
    sourceLabel: string;
    wordCount: number;
    pageCount?: number;
    detectionMode: RuntimeMode;
    fallbackNotice?: string;
  };
  savedChapter: Chapter | null;
  onBackToUpload: () => void;
  onConfirmSave: (edited: {
    title: string;
    subject: string;
    summary: string;
    concepts: string[];
  }) => void;
  onUnderstandChapter: (chapterId: string) => void;
  onStartVoiceQuiz: (chapterId: string) => void;
  onPlayGames: () => void;
}

const SUBJECT_OPTIONS = [
  'Science',
  'Maths',
  'Social Studies',
  'English',
  'School Notes',
];

export function ChapterConfirmationCard({
  initialTitle,
  initialSubject,
  initialSummary,
  initialConcepts,
  extractedText,
  extractionMeta,
  savedChapter,
  onBackToUpload,
  onConfirmSave,
  onUnderstandChapter,
  onStartVoiceQuiz,
  onPlayGames,
}: ChapterConfirmationCardProps) {
  const [title, setTitle] = useState(initialTitle);
  const [subject, setSubject] = useState(
    SUBJECT_OPTIONS.includes(initialSubject) ? initialSubject : 'School Notes',
  );
  const [concepts, setConcepts] = useState<string[]>(initialConcepts);
  const [newConcept, setNewConcept] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleAddConcept = (event: FormEvent) => {
    event.preventDefault();
    const cleaned = newConcept.replace(/\s+/g, ' ').trim();
    if (cleaned.length < 2) {
      setValidationError('Type at least 2 characters to add a key concept.');
      return;
    }
    if (concepts.some((c) => c.toLowerCase() === cleaned.toLowerCase())) {
      setValidationError('That concept is already in your list.');
      return;
    }
    if (concepts.length >= 10) {
      setValidationError('You can keep up to 10 key concepts per chapter.');
      return;
    }
    setValidationError(null);
    setConcepts((prev) => [...prev, cleaned.slice(0, 60)]);
    setNewConcept('');
  };

  const handleUpdateConcept = (index: number, value: string) => {
    setConcepts((prev) => prev.map((item, i) => (i === index ? value : item)));
    if (validationError) setValidationError(null);
  };

  const handleRemoveConcept = (index: number) => {
    setConcepts((prev) => prev.filter((_, i) => i !== index));
    if (validationError) setValidationError(null);
  };

  const handleConfirm = () => {
    const cleanTitle = title.replace(/\s+/g, ' ').trim();
    const cleanConcepts = concepts
      .map((c) => c.replace(/\s+/g, ' ').trim())
      .filter((c) => c.length >= 2);

    if (cleanTitle.length < 2) {
      setValidationError('Please enter a chapter title before saving.');
      return;
    }
    if (cleanConcepts.length === 0) {
      setValidationError('Please keep at least one key concept for Buddy to teach.');
      return;
    }

    setValidationError(null);
    onConfirmSave({
      title: cleanTitle.slice(0, 80),
      subject,
      summary: initialSummary,
      concepts: cleanConcepts,
    });
  };

  if (savedChapter) {
    return (
      <div
        data-testid="chapter-saved-hub"
        className="bg-[#FFFDF9] border border-[#ECE6D8] rounded-[32px] p-6 sm:p-9 shadow-[0_14px_38px_rgba(36,30,56,0.06)] text-center"
      >
        <div className="flex justify-center mb-4">
          <BuddyMascot expression="celebrating" size="md" />
        </div>

        <p className="inline-flex items-center gap-1.5 text-sm font-bold text-[#166534] mb-2">
          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
          Chapter confirmed &amp; saved on this device
        </p>

        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#241E38] mb-2">
          {savedChapter.title}
        </h1>
        <p className="text-sm sm:text-base text-[#5C5574] max-w-xl mx-auto mb-7">
          {savedChapter.subject}
          <span aria-hidden="true" className="mx-2 text-[#C8C0B0]">
            ·
          </span>
          {savedChapter.concepts.length} key concepts
          <span aria-hidden="true" className="mx-2 text-[#C8C0B0]">
            ·
          </span>
          Ready in Recently studied
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-left max-w-3xl mx-auto">
          <button
            type="button"
            onClick={() => onUnderstandChapter(savedChapter.id)}
            className="min-h-[126px] p-5 rounded-3xl bg-[#6E4CF2] hover:bg-[#5835D8] text-white flex flex-col justify-between transition-all duration-150 hover:-translate-y-0.5 shadow-[0_12px_28px_rgba(110,76,242,0.28)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E4CF2] cursor-pointer"
          >
            <span className="w-11 h-11 rounded-2xl bg-white/20 inline-flex items-center justify-center">
              <BookOpen className="w-5 h-5" aria-hidden="true" />
            </span>
            <div className="mt-4">
              <span className="block font-display text-lg font-bold">
                Understand Chapter
              </span>
              <span className="block text-xs text-white/85 mt-0.5">
                Walk through key ideas step by step
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onStartVoiceQuiz(savedChapter.id)}
            className="min-h-[126px] p-5 rounded-3xl bg-[#EBF7FE] hover:bg-[#D9F0FD] border border-[#BAE3FA] text-[#241E38] flex flex-col justify-between transition-all duration-150 hover:-translate-y-0.5 shadow-[0_8px_20px_rgba(14,165,233,0.12)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0EA5E9] cursor-pointer"
          >
            <span className="w-11 h-11 rounded-2xl bg-white text-[#0369A1] inline-flex items-center justify-center shadow-xs">
              <Mic className="w-5 h-5" aria-hidden="true" />
            </span>
            <div className="mt-4">
              <span className="block font-display text-lg font-bold">
                Voice Quiz
              </span>
              <span className="block text-xs font-semibold text-[#0369A1] mt-0.5">
                Listen &amp; answer quick questions
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={onPlayGames}
            className="min-h-[126px] p-5 rounded-3xl bg-[#FEF7DF] hover:bg-[#FDEEC2] border border-[#F3D984] text-[#241E38] flex flex-col justify-between transition-all duration-150 hover:-translate-y-0.5 shadow-[0_8px_20px_rgba(245,184,46,0.14)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B82E] cursor-pointer"
          >
            <span className="w-11 h-11 rounded-2xl bg-white text-[#8A5A00] inline-flex items-center justify-center shadow-xs">
              <Gamepad2 className="w-5 h-5" aria-hidden="true" />
            </span>
            <div className="mt-4">
              <span className="block font-display text-lg font-bold">
                Play Games
              </span>
              <span className="block text-xs font-semibold text-[#7A5200] mt-0.5">
                Fun quests &amp; mini-games
              </span>
            </div>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      data-testid="chapter-confirmation-view"
      className="bg-[#FFFDF9] border border-[#ECE6D8] rounded-[32px] p-5 sm:p-8 shadow-[0_14px_38px_rgba(36,30,56,0.06)] space-y-6"
    >
      <div className="flex flex-col sm:flex-row items-center gap-5 pb-6 border-b border-[#EFEAE0]">
        <BuddyMascot expression="thinking" size="sm" />
        <div className="flex-1 text-center sm:text-left">
          <p className="text-xs font-bold text-[#5835D8] mb-1">
            Step 2 of 2
            <span aria-hidden="true" className="mx-2 text-[#C8C0B0]">
              ·
            </span>
            {extractionMeta.detectionMode === 'demo'
              ? 'Detected via local heuristics (Demo mode)'
              : 'Detected with server AI'}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#241E38]">
            Confirm Your Chapter
          </h1>
          <p className="text-sm sm:text-base text-[#5C5574] mt-1">
            Check the detected chapter title and key concepts. You can edit, remove, or add anything before saving.
          </p>
          {extractionMeta.fallbackNotice && (
            <p className="mt-2 text-xs font-semibold text-[#7A5200]">
              {extractionMeta.fallbackNotice}
            </p>
          )}
        </div>
      </div>

      {/* Title & Subject Fields */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="sm:col-span-2">
          <label
            htmlFor="confirm-chapter-title"
            className="block text-sm font-bold text-[#241E38] mb-1.5"
          >
            Chapter title
          </label>
          <input
            id="confirm-chapter-title"
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (validationError) setValidationError(null);
            }}
            maxLength={80}
            className="w-full min-h-[48px] px-4 py-2.5 rounded-2xl bg-[#FAF7F0] border border-[#DED7C8] text-[#241E38] text-base font-bold focus:outline-none focus:border-[#6E4CF2] focus:ring-2 focus:ring-[#6E4CF2]/20"
          />
        </div>

        <div>
          <label
            htmlFor="confirm-chapter-subject"
            className="block text-sm font-bold text-[#241E38] mb-1.5"
          >
            Subject
          </label>
          <select
            id="confirm-chapter-subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full min-h-[48px] px-4 py-2.5 rounded-2xl bg-[#FAF7F0] border border-[#DED7C8] text-[#241E38] text-base font-bold focus:outline-none focus:border-[#6E4CF2] focus:ring-2 focus:ring-[#6E4CF2]/20"
          >
            {SUBJECT_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Editable Key Concepts */}
      <div>
        <div className="flex items-baseline justify-between gap-2 mb-2.5">
          <h2 className="font-display text-lg font-bold text-[#241E38]">
            Key concepts ({concepts.length})
          </h2>
          <span className="text-xs font-semibold text-[#5C5574]">
            Edit directly or add your own
          </span>
        </div>

        <div className="space-y-2.5 mb-3.5" data-testid="concept-list">
          {concepts.map((concept, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <label htmlFor={`concept-item-${idx}`} className="sr-only">
                Key concept {idx + 1}
              </label>
              <input
                id={`concept-item-${idx}`}
                type="text"
                value={concept}
                onChange={(e) => handleUpdateConcept(idx, e.target.value)}
                maxLength={60}
                className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-[#FAF7F0] border border-[#E4DDD0] text-[#241E38] text-sm sm:text-base font-semibold focus:outline-none focus:border-[#6E4CF2] focus:ring-2 focus:ring-[#6E4CF2]/20"
              />
              <button
                type="button"
                onClick={() => handleRemoveConcept(idx)}
                aria-label={`Remove concept "${concept || idx + 1}"`}
                className="min-h-[44px] min-w-[44px] rounded-xl bg-[#FAF7F0] hover:bg-[#FEE2E2] border border-[#E4DDD0] text-[#5C5574] hover:text-[#B91C1C] inline-flex items-center justify-center transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E4CF2] cursor-pointer"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>

        <form onSubmit={handleAddConcept} className="flex flex-col sm:flex-row gap-2.5">
          <label htmlFor="add-concept-input" className="sr-only">
            Add a new key concept
          </label>
          <input
            id="add-concept-input"
            type="text"
            value={newConcept}
            onChange={(e) => {
              setNewConcept(e.target.value);
              if (validationError) setValidationError(null);
            }}
            placeholder="Add another concept (e.g., Magnetic field)"
            maxLength={60}
            className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-[#FFFDF9] border border-[#DED7C8] text-[#241E38] placeholder:text-[#7A7290] text-sm font-semibold focus:outline-none focus:border-[#6E4CF2] focus:ring-2 focus:ring-[#6E4CF2]/20"
          />
          <button
            type="submit"
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#EFEAFE] hover:bg-[#E4DCFD] text-[#5835D8] font-bold text-sm inline-flex items-center justify-center gap-1.5 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E4CF2] cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Add concept
          </button>
        </form>
      </div>

      {/* Extracted Text Preview */}
      <div className="pt-4 border-t border-[#EFEAE0]">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
          <h2 className="font-display text-base font-bold text-[#241E38]">
            Extracted text preview
          </h2>
          <p className="text-xs font-bold text-[#5C5574] tabular-nums">
            {extractionMeta.sourceLabel}
            {extractionMeta.pageCount
              ? ` · ${extractionMeta.pageCount} ${extractionMeta.pageCount === 1 ? 'page' : 'pages'}`
              : ''}
            {` · ${extractionMeta.wordCount} words`}
          </p>
        </div>
        <div
          data-testid="confirm-text-preview"
          className="max-h-40 overflow-y-auto rounded-2xl bg-[#FAF7F0] border border-[#EAE4D7] p-4 text-xs sm:text-sm text-[#4A4460] leading-relaxed whitespace-pre-wrap"
        >
          {extractedText.slice(0, 2000)}
          {extractedText.length > 2000 ? '\n\n... (preview trimmed for readability)' : ''}
        </div>
      </div>

      {validationError && (
        <p role="alert" className="text-sm font-bold text-[#B91C1C]">
          {validationError}
        </p>
      )}

      {/* Footer Actions */}
      <div className="pt-4 border-t border-[#EFEAE0] flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToUpload}
          className="min-h-[48px] px-5 py-2.5 rounded-2xl bg-[#FAF7F0] border border-[#E6DFD0] hover:bg-[#EFEAFE] text-[#241E38] font-bold text-sm sm:text-base inline-flex items-center gap-2 transition-colors duration-150 cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Upload
        </button>

        <button
          type="button"
          onClick={handleConfirm}
          className="min-h-[52px] px-7 py-3 rounded-2xl bg-[#6E4CF2] hover:bg-[#5835D8] text-white font-display text-base sm:text-lg font-semibold inline-flex items-center justify-center gap-2 transition-colors duration-150 shadow-[0_10px_24px_rgba(110,76,242,0.28)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E4CF2] cursor-pointer whitespace-nowrap"
        >
          <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
          Confirm &amp; Save Chapter
        </button>
      </div>
    </div>
  );
}
