import { useMemo, useRef, useState, type FormEvent } from 'react';
import { ArrowLeft, Loader2, Send, Volume2, VolumeX } from 'lucide-react';
import type { ConversationTurnInput } from '../../server/learningSchemas';
import { ActiveChapterChip } from '../components/ActiveChapterChip';
import { BuddyChapterActions } from '../components/BuddyChapterActions';
import { BuddyMascot } from '../components/BuddyMascot';
import { sendBuddyQuestion } from '../services/api';
import { serializeCustomChaptersForMatch } from '../services/chapterMatcher';
import {
  buildChapterTextForContext,
  deriveClassFromChapter,
  validateBuddyQuestion,
} from '../services/demoResponder';
import type { VoiceLanguage } from '../services/voiceService';
import type { BuddyExpression, Chapter, SuggestedChapterSwitch } from '../types/app';

interface EnterTopicScreenProps {
  chapters?: Chapter[];
  activeChapter?: Chapter;
  onSelectActiveChapter?: (chapterId: string) => void;
  language?: VoiceLanguage;
  audioUnlocked: boolean;
  isMuted: boolean;
  isSpeaking: boolean;
  voiceNotice?: string | null;
  onUnlockAndSpeak: (text: string, options?: { playChime?: boolean }) => void;
  onSpeak: (text: string) => void;
  onStopSpeaking: () => void;
  onBackHome: () => void;
}

const FALLBACK_SUGGESTED_TOPICS = [
  'Why are leaves green?',
  'What do plants cook for lunch?',
  'How do plants help us breathe?',
  'How do clouds form in the sky?',
];

export function EnterTopicScreen({
  chapters = [],
  activeChapter,
  onSelectActiveChapter,
  language = 'en-IN',
  audioUnlocked,
  isMuted,
  isSpeaking,
  voiceNotice = null,
  onUnlockAndSpeak,
  onSpeak,
  onStopSpeaking,
  onBackHome,
}: EnterTopicScreenProps) {
  const [topicInput, setTopicInput] = useState('');
  const [expression, setExpression] = useState<BuddyExpression>('welcome');
  const [buddyReply, setBuddyReply] = useState<string>(
    'Type any school topic or question below, and I will explain it in a simple story!',
  );
  const [isExtraInfoReply, setIsExtraInfoReply] = useState(false);
  const [pendingSwitch, setPendingSwitch] = useState<{
    target: SuggestedChapterSwitch;
    originalQuestion: string;
  } | null>(null);
  const [showReturnPrompt, setShowReturnPrompt] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const conversationTurnsRef = useRef<ConversationTurnInput[]>([]);
  const returnPromptSuppressedRef = useRef<boolean>(false);

  const customChapterSummaries = useMemo(
    () => serializeCustomChaptersForMatch(chapters),
    [chapters],
  );

  const starterTopics = useMemo(() => {
    if (activeChapter?.quickPrompts && activeChapter.quickPrompts.length > 0) {
      return activeChapter.quickPrompts;
    }
    return FALLBACK_SUGGESTED_TOPICS;
  }, [activeChapter]);

  const askTopic = async (rawTopic: string, chapterOverride?: Chapter) => {
    const validation = validateBuddyQuestion(rawTopic);
    if (!validation.ok || !validation.sanitized) {
      setErrorMsg(validation.error ?? 'Please enter a short topic for Buddy.');
      return;
    }

    const targetChapter = chapterOverride ?? activeChapter;

    setErrorMsg(null);
    setIsExtraInfoReply(false);
    setPendingSwitch(null);
    setShowReturnPrompt(false);
    setTopicInput('');
    setIsLoading(true);
    setExpression('thinking');
    onStopSpeaking();

    const priorTurns = chapterOverride ? [] : conversationTurnsRef.current.slice(-6);

    try {
      const response = await sendBuddyQuestion(validation.sanitized, {
        chapterId: targetChapter?.id ?? 'photosynthesis',
        chapterTitle: targetChapter?.title,
        chapterText: targetChapter ? buildChapterTextForContext(targetChapter) : undefined,
        language,
        selectedClass: deriveClassFromChapter(targetChapter),
        conversationTurns: priorTurns,
        customChapters: customChapterSummaries,
      });

      const hasSwitchOffer = Boolean(response.suggestedChapterSwitch);
      const trimmedFollowUp =
        response.groundedInChapter && !hasSwitchOffer
          ? response.followUpQuestion?.trim() || null
          : null;
      const displayReply =
        trimmedFollowUp &&
        !response.reply.toLowerCase().includes(trimmedFollowUp.toLowerCase())
          ? `${response.reply} ${trimmedFollowUp}`
          : response.reply;

      conversationTurnsRef.current = [
        ...priorTurns,
        { role: 'child' as const, text: validation.sanitized },
        { role: 'buddy' as const, text: displayReply },
      ].slice(-6);

      setBuddyReply(displayReply);
      setExpression(response.mood ?? response.expression);

      if (response.suggestedChapterSwitch) {
        setPendingSwitch({
          target: response.suggestedChapterSwitch,
          originalQuestion: validation.sanitized,
        });
        setIsExtraInfoReply(false);
        setShowReturnPrompt(false);
      } else if (response.groundedInChapter === false) {
        setPendingSwitch(null);
        setIsExtraInfoReply(true);
        if (response.offerReturnToChapter !== false && !returnPromptSuppressedRef.current) {
          setShowReturnPrompt(true);
          returnPromptSuppressedRef.current = true;
        } else {
          setShowReturnPrompt(false);
        }
      } else {
        returnPromptSuppressedRef.current = false;
        setPendingSwitch(null);
        setIsExtraInfoReply(false);
        setShowReturnPrompt(false);
      }

      if (!isMuted) {
        if (audioUnlocked) {
          onSpeak(displayReply);
        } else {
          onUnlockAndSpeak(displayReply, { playChime: false });
        }
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Buddy could not answer right now. Please try again.',
      );
      setIsExtraInfoReply(false);
      setPendingSwitch(null);
      setShowReturnPrompt(false);
      setExpression('listening');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectChapter = (nextChapterId: string) => {
    onSelectActiveChapter?.(nextChapterId);
    conversationTurnsRef.current = [];
    returnPromptSuppressedRef.current = false;
    setPendingSwitch(null);
    setShowReturnPrompt(false);
    setIsExtraInfoReply(false);
    const chosen = chapters.find((ch) => ch.id === nextChapterId);
    if (chosen) {
      setBuddyReply(
        `Switched to ${chosen.title}! Ask me any question from this chapter.`,
      );
      setExpression('welcome');
    }
  };

  const handleConfirmChapterSwitch = (target: SuggestedChapterSwitch) => {
    const questionToAnswer = pendingSwitch?.originalQuestion;
    onSelectActiveChapter?.(target.chapterId);
    conversationTurnsRef.current = [];
    returnPromptSuppressedRef.current = false;
    setPendingSwitch(null);
    setShowReturnPrompt(false);
    setIsExtraInfoReply(false);

    const switchedChapter = chapters.find((ch) => ch.id === target.chapterId);
    if (questionToAnswer && switchedChapter) {
      void askTopic(questionToAnswer, switchedChapter);
    } else if (switchedChapter) {
      setBuddyReply(
        `Switched to ${switchedChapter.title}! Ask me anything from this chapter.`,
      );
      setExpression('welcome');
    }
  };

  const handleStayOnActiveChapter = () => {
    setPendingSwitch(null);
    setShowReturnPrompt(false);
    setIsExtraInfoReply(false);
    setBuddyReply(
      `Okay, staying on ${activeChapter?.title ?? 'this chapter'}! Ask me anything from it whenever you are ready.`,
    );
    setExpression('welcome');
  };

  const handleReturnToChapterYes = () => {
    returnPromptSuppressedRef.current = false;
    setShowReturnPrompt(false);
    setIsExtraInfoReply(false);
    setBuddyReply(
      `Great! Let’s continue with ${activeChapter?.title ?? 'your chapter'}. What would you like to explore next?`,
    );
    setExpression('welcome');
  };

  const handleReturnToChapterNo = () => {
    returnPromptSuppressedRef.current = true;
    setShowReturnPrompt(false);
    setBuddyReply(
      `No problem! Ask me whatever you are curious about—just tell me whenever you want to return to ${activeChapter?.title ?? 'your chapter'}.`,
    );
    setExpression('welcome');
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void askTopic(topicInput);
  };

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      <div className="mb-5">
        <button
          type="button"
          onClick={() => {
            onStopSpeaking();
            onBackHome();
          }}
          className="min-h-[44px] px-4 py-2 rounded-2xl bg-[#FFFDF9] border border-[#E6DFD0] hover:bg-[#EFEAFE] text-[#241E38] font-bold text-sm inline-flex items-center gap-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E4CF2] cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Home
        </button>
      </div>

      {/* Visible Active Chapter Chip at top of Buddy chat */}
      {activeChapter && (
        <div className="mb-5">
          <ActiveChapterChip
            activeChapter={activeChapter}
            chapters={chapters.length > 0 ? chapters : [activeChapter]}
            contextLabel="Buddy chat"
            onSelectChapter={handleSelectChapter}
          />
        </div>
      )}

      <div className="bg-[#FFFDF9] border border-[#EAE4D7] rounded-3xl p-6 sm:p-8 shadow-[0_12px_32px_rgba(36,30,56,0.06)]">
        <div className="flex flex-col sm:flex-row items-center gap-5 pb-6 border-b border-[#EFEAE0]">
          <BuddyMascot expression={expression} size="md" isSpeaking={isSpeaking} />
          <div className="flex-1 text-center sm:text-left">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#241E38] mb-2">
              Enter a Topic
            </h1>
            <div
              aria-live="polite"
              data-testid="enter-topic-reply"
              className="rounded-2xl bg-[#FAF7F0] border border-[#EAE4D7] p-4 text-left"
            >
              <p className="text-sm sm:text-base text-[#241E38] leading-relaxed">
                {isLoading ? (
                  <span className="inline-flex items-center gap-2 font-semibold text-[#5835D8]">
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                    Buddy is thinking up a fun explanation...
                  </span>
                ) : (
                  buddyReply
                )}
              </p>
              {isExtraInfoReply && !isLoading && (
                <p
                  data-testid="extra-info-label"
                  className="mt-2 inline-block text-xs font-bold text-[#8A5A00] bg-[#FEF4D6] border border-[#F2D170] rounded-lg px-2.5 py-1"
                >
                  Extra info, not from your chapter
                </p>
              )}
              {!isLoading && (
                <BuddyChapterActions
                  activeChapterTitle={activeChapter?.title ?? 'this chapter'}
                  suggestedSwitch={pendingSwitch?.target ?? null}
                  showReturnPrompt={showReturnPrompt}
                  onConfirmSwitch={handleConfirmChapterSwitch}
                  onStayOnChapter={handleStayOnActiveChapter}
                  onReturnYes={handleReturnToChapterYes}
                  onReturnNo={handleReturnToChapterNo}
                />
              )}
              {voiceNotice && (
                <p
                  role="status"
                  className="mt-2.5 text-xs font-semibold text-[#075985] bg-[#E6F6FE] border border-[#BAE3FA] rounded-xl px-3 py-2"
                >
                  {voiceNotice}
                </p>
              )}
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col sm:flex-row gap-3">
          <label htmlFor="topic-input" className="sr-only">
            Enter a school topic or question
          </label>
          <input
            id="topic-input"
            type="text"
            value={topicInput}
            onChange={(e) => {
              setTopicInput(e.target.value);
              if (errorMsg) setErrorMsg(null);
            }}
            placeholder="e.g., Why do stars twinkle? or Photosynthesis"
            maxLength={300}
            className="flex-1 min-h-[50px] px-4 py-3 rounded-2xl bg-[#FAF7F0] border border-[#DED7C8] text-[#241E38] placeholder:text-[#7A7290] text-base focus:outline-none focus:border-[#6E4CF2] focus:ring-2 focus:ring-[#6E4CF2]/20"
          />
          <button
            type="submit"
            disabled={isLoading}
            className="min-h-[50px] px-6 py-3 rounded-2xl bg-[#6E4CF2] hover:bg-[#5835D8] disabled:opacity-50 text-white font-bold text-base inline-flex items-center justify-center gap-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E4CF2] cursor-pointer whitespace-nowrap"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                Thinking...
              </>
            ) : (
              <>
                <Send className="w-4 h-4" aria-hidden="true" />
                Ask Buddy
              </>
            )}
          </button>
        </form>

        {errorMsg && (
          <p role="alert" className="mt-2.5 text-sm font-bold text-[#B91C1C]">
            {errorMsg}
          </p>
        )}

        <div className="mt-6 pt-5 border-t border-[#EFEAE0]">
          <div className="flex items-center justify-between gap-2 mb-3">
            <p className="text-xs font-bold text-[#5C5574]">
              Or tap a starter topic
            </p>
            <button
              type="button"
              disabled={isMuted || isLoading}
              onClick={() => {
                if (isSpeaking) {
                  onStopSpeaking();
                } else if (audioUnlocked) {
                  onSpeak(buddyReply);
                } else {
                  onUnlockAndSpeak(buddyReply, { playChime: false });
                }
              }}
              className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#EFEAFE] text-[#5835D8] disabled:opacity-50 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              {isMuted ? (
                <>
                  <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                  Muted
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                  {isSpeaking ? 'Stop voice' : 'Hear reply'}
                </>
              )}
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {starterTopics.map((topic) => (
              <button
                key={topic}
                type="button"
                disabled={isLoading}
                onClick={() => void askTopic(topic)}
                className="min-h-[44px] px-4 py-2 rounded-xl text-sm font-bold bg-[#E6F6FE] text-[#0369A1] hover:bg-[#D4EFFD] disabled:opacity-50 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0EA5E9] cursor-pointer"
              >
                {topic}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
