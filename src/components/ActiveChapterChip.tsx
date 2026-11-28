import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  Check,
  CloudRain,
  FileText,
  Globe2,
  Leaf,
  RefreshCw,
  Sun,
  X,
} from 'lucide-react';
import {
  countChaptersBySubject,
  groupChaptersBySubject,
  normalizeSubjectCategory,
  type SubjectFilter,
} from '../services/subjects';
import type { Chapter } from '../types/app';
import { SubjectSelector } from './SubjectSelector';

interface ActiveChapterChipProps {
  activeChapter: Chapter;
  chapters: Chapter[];
  onSelectChapter: (chapterId: string) => void;
  contextLabel?: string;
  compact?: boolean;
}

export function ActiveChapterChip({
  activeChapter,
  chapters,
  onSelectChapter,
  contextLabel,
  compact = false,
}: ActiveChapterChipProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [modalSubject, setModalSubject] = useState<SubjectFilter>('All');

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const subjectCounts = useMemo(() => countChaptersBySubject(chapters), [chapters]);
  const groupedChapters = useMemo(
    () => groupChaptersBySubject(chapters, modalSubject),
    [chapters, modalSubject],
  );

  const activeCategory = normalizeSubjectCategory(activeChapter.subject);
  const subjectBadgeClass =
    activeCategory === 'Maths'
      ? 'bg-[#EFEAFE] text-[#5835D8] border-[#DDD3FB]'
      : activeCategory === 'Social Science'
        ? 'bg-[#E6F6FE] text-[#0369A1] border-[#BAE3FA]'
        : 'bg-[#E8F7EC] text-[#1E6B3A] border-[#B6E7CE]';

  return (
    <>
      <div
        data-testid="active-chapter-chip"
        className={`flex flex-wrap items-center justify-between gap-2.5 rounded-2xl bg-[#FAF7F0] border border-[#E6DFD0] ${
          compact ? 'px-3.5 py-2' : 'px-4 py-2.5'
        }`}
      >
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#5C5574]">
            <BookOpen className="w-3.5 h-3.5 text-[#6E4CF2] shrink-0" aria-hidden="true" />
            {contextLabel ? `${contextLabel}:` : 'Active chapter:'}
          </span>
          <span
            data-testid="active-chapter-subject"
            className={`px-2.5 py-0.5 rounded-lg border text-xs font-extrabold whitespace-nowrap ${subjectBadgeClass}`}
          >
            {activeChapter.subject}
          </span>
          <span
            data-testid="active-chapter-title"
            className="font-display text-sm sm:text-base font-bold text-[#241E38] truncate"
          >
            {activeChapter.title}
          </span>
        </div>

        <button
          type="button"
          data-testid="change-chapter-btn"
          onClick={() => {
            setModalSubject('All');
            setIsOpen(true);
          }}
          className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#FFFDF9] hover:bg-[#EFEAFE] border border-[#DED7C8] hover:border-[#C7B7FA] text-xs font-bold text-[#5835D8] inline-flex items-center gap-1.5 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E4CF2] cursor-pointer whitespace-nowrap shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
          Change chapter
        </button>
      </div>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#241E38]/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setIsOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="chapter-picker-title"
            data-testid="chapter-picker-modal"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[85vh] bg-[#FFFDF9] border border-[#EAE4D7] rounded-3xl shadow-[0_24px_64px_rgba(36,30,56,0.22)] flex flex-col overflow-hidden"
          >
            <div className="px-5 py-4 sm:px-6 border-b border-[#EFEAE0] flex items-center justify-between gap-3">
              <div>
                <h2
                  id="chapter-picker-title"
                  className="font-display text-lg sm:text-xl font-bold text-[#241E38]"
                >
                  Choose a chapter
                </h2>
                <p className="text-xs sm:text-sm text-[#5C5574]">
                  Updates Buddy chat, quiz, games, and session report together.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close chapter list"
                onClick={() => setIsOpen(false)}
                className="min-h-[40px] min-w-[40px] rounded-xl bg-[#FAF7F0] hover:bg-[#EFEAFE] border border-[#E6DFD0] text-[#241E38] inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="px-5 py-3 sm:px-6 border-b border-[#EFEAE0] bg-[#FAF7F0]/60">
              <SubjectSelector
                selected={modalSubject}
                onChange={setModalSubject}
                counts={subjectCounts}
                compact
                ariaLabel="Filter chapter picker by subject"
                testId="chapter-picker-subject-selector"
              />
            </div>

            <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
              {groupedChapters.map((group) => (
                <div key={group.subject} className="space-y-2">
                  <div className="flex items-center justify-between px-1">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#5835D8]">
                      {group.subject}
                    </h3>
                    <span className="text-xs font-bold text-[#5C5574]">
                      {group.chapters.length}{' '}
                      {group.chapters.length === 1 ? 'chapter' : 'chapters'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {group.chapters.map((chapter) => {
                      const isCurrent = chapter.id === activeChapter.id;
                      const cat = normalizeSubjectCategory(chapter.subject);
                      const iconSurface =
                        cat === 'Maths'
                          ? 'bg-[#EFEAFE] text-[#5835D8]'
                          : cat === 'Social Science'
                            ? 'bg-[#E6F6FE] text-[#0369A1]'
                            : chapter.id === 'water-cycle'
                              ? 'bg-[#E6F6FE] text-[#0369A1]'
                              : chapter.id === 'solar-system'
                                ? 'bg-[#FEF4D6] text-[#8A5A00]'
                                : chapter.isCustom
                                  ? 'bg-[#EFEAFE] text-[#5835D8]'
                                  : 'bg-[#E8F7EC] text-[#1E6B3A]';

                      return (
                        <button
                          key={chapter.id}
                          type="button"
                          data-testid={`picker-chapter-${chapter.id}`}
                          onClick={() => {
                            onSelectChapter(chapter.id);
                            setIsOpen(false);
                          }}
                          className={`p-3 rounded-2xl border text-left flex items-center gap-3 transition-colors duration-150 cursor-pointer ${
                            isCurrent
                              ? 'bg-[#EFEAFE] border-[#6E4CF2] shadow-[0_4px_14px_rgba(110,76,242,0.14)]'
                              : 'bg-[#FAF7F0] hover:bg-[#F4EEFE] border-[#EAE3D5] hover:border-[#D4C7FB]'
                          }`}
                        >
                          <span
                            className={`w-9 h-9 rounded-xl shrink-0 inline-flex items-center justify-center ${iconSurface}`}
                          >
                            {cat === 'Maths' ? (
                              <Calculator className="w-4 h-4" aria-hidden="true" />
                            ) : cat === 'Social Science' ? (
                              <Globe2 className="w-4 h-4" aria-hidden="true" />
                            ) : chapter.id === 'water-cycle' ? (
                              <CloudRain className="w-4 h-4" aria-hidden="true" />
                            ) : chapter.id === 'solar-system' ? (
                              <Sun className="w-4 h-4" aria-hidden="true" />
                            ) : chapter.isCustom ? (
                              <FileText className="w-4 h-4" aria-hidden="true" />
                            ) : (
                              <Leaf className="w-4 h-4" aria-hidden="true" />
                            )}
                          </span>
                          <span className="flex-1 min-w-0 block">
                            <span className="block text-[11px] font-bold text-[#5C5574]">
                              {chapter.classLevel ?? chapter.subject}
                              {chapter.isCustom ? ' · Your notes' : ''}
                            </span>
                            <span className="block font-display text-sm font-bold text-[#241E38] truncate">
                              {chapter.title}
                            </span>
                          </span>
                          {isCurrent ? (
                            <span className="w-7 h-7 rounded-lg bg-[#6E4CF2] text-white inline-flex items-center justify-center shrink-0">
                              <Check className="w-4 h-4" aria-hidden="true" />
                            </span>
                          ) : (
                            <ArrowRight
                              className="w-4 h-4 text-[#7D7496] shrink-0"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
