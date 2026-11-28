import { ArrowRightLeft, Check, X } from 'lucide-react';
import type { SuggestedChapterSwitch } from '../types/app';

interface BuddyChapterActionsProps {
  activeChapterTitle: string;
  suggestedSwitch: SuggestedChapterSwitch | null;
  showReturnPrompt: boolean;
  onConfirmSwitch: (target: SuggestedChapterSwitch) => void;
  onStayOnChapter: () => void;
  onReturnYes: () => void;
  onReturnNo: () => void;
}

export function BuddyChapterActions({
  activeChapterTitle,
  suggestedSwitch,
  showReturnPrompt,
  onConfirmSwitch,
  onStayOnChapter,
  onReturnYes,
  onReturnNo,
}: BuddyChapterActionsProps) {
  if (!suggestedSwitch && !showReturnPrompt) {
    return null;
  }

  return (
    <div className="mt-3 pt-3 border-t border-[#EAE4D7] space-y-2.5 text-left">
      {suggestedSwitch && (
        <div
          data-testid="chapter-switch-actions"
          className="flex flex-wrap items-center justify-center sm:justify-start gap-2"
        >
          <button
            type="button"
            data-testid="switch-chapter-btn"
            onClick={() => onConfirmSwitch(suggestedSwitch)}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[#6E4CF2] hover:bg-[#5835D8] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 shadow-[0_6px_16px_rgba(110,76,242,0.22)] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E4CF2] cursor-pointer"
          >
            <ArrowRightLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Switch to {suggestedSwitch.chapterTitle}
          </button>

          <button
            type="button"
            data-testid="stay-chapter-btn"
            onClick={onStayOnChapter}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[#FFFDF9] hover:bg-[#EFEAFE] border border-[#DED7C8] text-[#241E38] text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E4CF2] cursor-pointer"
          >
            Stay on {activeChapterTitle}
          </button>
        </div>
      )}

      {!suggestedSwitch && showReturnPrompt && (
        <div
          data-testid="return-chapter-prompt"
          className="rounded-xl bg-[#FFFDF9] border border-[#E6DFD0] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5"
        >
          <p className="text-xs sm:text-sm font-bold text-[#241E38]">
            Kya hum apne chapter par wapas chalein?
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              data-testid="return-chapter-yes"
              onClick={onReturnYes}
              className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-[#6E4CF2] hover:bg-[#5835D8] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              Yes
            </button>
            <button
              type="button"
              data-testid="return-chapter-no"
              onClick={onReturnNo}
              className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-[#FAF7F0] hover:bg-[#EFEAFE] border border-[#DED7C8] text-[#241E38] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              No
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
