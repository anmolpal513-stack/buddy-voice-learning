import { useCallback, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Calculator,
  CloudRain,
  FileText,
  Globe2,
  Leaf,
  PenLine,
  Sun,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { ConversationTurnInput } from '../../server/learningSchemas';
import { ActiveChapterChip } from '../components/ActiveChapterChip';
import { BuddyChapterActions } from '../components/BuddyChapterActions';
import { BuddyMascot } from '../components/BuddyMascot';
import { SubjectSelector } from '../components/SubjectSelector';
import { VoiceControlPanel } from '../components/VoiceControlPanel';
import { BUDDY_ASSETS, BUDDY_EXPRESSION_ORDER } from '../config/buddyAssets';
import { useSpeechInput } from '../hooks/useSpeechInput';
import { sendBuddyQuestion } from '../services/api';
import { serializeCustomChaptersForMatch } from '../services/chapterMatcher';
import {
  buildChapterTextForContext,
  deriveClassFromChapter,
  validateBuddyQuestion,
} from '../services/demoResponder';
import {
  resolveRecentlyStudiedCards,
  type RecentChapterRecord,
} from '../services/recentChapters';
import {
  countChaptersBySubject,
  filterChaptersBySubject,
  groupChaptersBySubject,
  normalizeSubjectCategory,
  type SubjectFilter,
} from '../services/subjects';
import {
  deriveMicState,
  type VoiceLanguage,
} from '../services/voiceService';
import type {
  BuddyExpression,
  Chapter,
  RuntimeMode,
  SuggestedChapterSwitch,
} from '../types/app';

const DEFAULT_SPEECH_BUBBLE = 'Namaste! Aaj kya seekhna hai?';
const DEFAULT_SPOKEN_WELCOME =
  'Namaste! Aaj kya seekhna hai? Tap the microphone to ask me a question, or pick a chapter to explore together!';

interface HomeScreenProps {
  chapters: Chapter[];
  activeChapterId?: string;
  recentChapters: RecentChapterRecord[];
  selectedSubject: SubjectFilter;
  onChangeSubject: (subject: SubjectFilter) => void;
  runtimeMode: RuntimeMode;
  hasMetBuddy: boolean;
  onMetBuddy: () => void;
  onSelectActiveChapter?: (chapterId: string) => void;
  onOpenChapter: (chapterId: string) => void;
  onOpenUploadNotes: () => void;
  onOpenEnterTopic: () => void;
  language: VoiceLanguage;
  onChangeLanguage: (lang: VoiceLanguage) => void;
  audioUnlocked: boolean;
  isMuted: boolean;
  isSpeaking: boolean;
  voiceNotice: string | null;
  onUnlockAudio: (options?: { playChime?: boolean }) => void;
  onUnlockAndSpeak: (text: string, options?: { playChime?: boolean }) => void;
  onSpeak: (text: string) => void;
  onStopSpeaking: () => void;
  onToggleMute: () => void;
}

export function HomeScreen({
  chapters,
  activeChapterId,
  recentChapters,
  selectedSubject,
  onChangeSubject,
  runtimeMode,
  hasMetBuddy,
  onMetBuddy,
  onSelectActiveChapter,
  onOpenChapter,
  onOpenUploadNotes,
  onOpenEnterTopic,
  language,
  onChangeLanguage,
  audioUnlocked,
  isMuted,
  isSpeaking,
  voiceNotice,
  onUnlockAudio,
  onUnlockAndSpeak,
  onSpeak,
  onStopSpeaking,
  onToggleMute,
}: HomeScreenProps) {
  const [expression, setExpression] = useState<BuddyExpression>('welcome');
  const [speechBubbleText, setSpeechBubbleText] = useState<string>(DEFAULT_SPEECH_BUBBLE);
  const [isExtraInfoReply, setIsExtraInfoReply] = useState(false);
  const [pendingSwitch, setPendingSwitch] = useState<{
    target: SuggestedChapterSwitch;
    originalQuestion: string;
  } | null>(null);
  const [showReturnPrompt, setShowReturnPrompt] = useState(false);
  const [lastSpokenPrompt, setLastSpokenPrompt] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [answerError, setAnswerError] = useState<string | null>(null);
  const conversationTurnsRef = useRef<ConversationTurnInput[]>([]);
  const returnPromptSuppressedRef = useRef<boolean>(false);

  const activeChapter = useMemo(() => {
    const preferredId = activeChapterId ?? recentChapters[0]?.chapterId;
    return (
      (preferredId ? chapters.find((ch) => ch.id === preferredId) : undefined) ??
      chapters[0]
    );
  }, [activeChapterId, chapters, recentChapters]);

  const customChapterSummaries = useMemo(
    () => serializeCustomChaptersForMatch(chapters),
    [chapters],
  );

  const askBuddy = useCallback(
    async (questionText: string, chapterOverride?: Chapter) => {
      const validation = validateBuddyQuestion(questionText);
      if (!validation.ok || !validation.sanitized) {
        setAnswerError(
          validation.error ?? 'Buddy could not hear a full question. Please try again.',
        );
        setExpression('welcome');
        return;
      }

      const targetChapter = chapterOverride ?? activeChapter;

      onMetBuddy();
      onUnlockAudio({ playChime: false });
      setAnswerError(null);
      setIsExtraInfoReply(false);
      setPendingSwitch(null);
      setShowReturnPrompt(false);
      setLastSpokenPrompt(validation.sanitized);
      setIsProcessing(true);
      setExpression('thinking');
      onStopSpeaking();

      const priorTurns = chapterOverride ? [] : conversationTurnsRef.current.slice(-6);

      try {
        const result = await sendBuddyQuestion(validation.sanitized, {
          chapterId: targetChapter?.id,
          chapterTitle: targetChapter?.title,
          chapterText: targetChapter ? buildChapterTextForContext(targetChapter) : undefined,
          language,
          selectedClass: deriveClassFromChapter(targetChapter),
          conversationTurns: priorTurns,
          customChapters: customChapterSummaries,
        });

        const hasSwitchOffer = Boolean(result.suggestedChapterSwitch);
        const trimmedFollowUp =
          result.groundedInChapter && !hasSwitchOffer
            ? result.followUpQuestion?.trim() || null
            : null;
        const displayReply =
          trimmedFollowUp &&
          !result.reply.toLowerCase().includes(trimmedFollowUp.toLowerCase())
            ? `${result.reply} ${trimmedFollowUp}`
            : result.reply;

        conversationTurnsRef.current = [
          ...priorTurns,
          { role: 'child' as const, text: validation.sanitized },
          { role: 'buddy' as const, text: displayReply },
        ].slice(-6);

        setSpeechBubbleText(displayReply);
        setExpression(result.mood ?? result.expression);

        if (result.suggestedChapterSwitch) {
          setPendingSwitch({
            target: result.suggestedChapterSwitch,
            originalQuestion: validation.sanitized,
          });
          setIsExtraInfoReply(false);
          setShowReturnPrompt(false);
        } else if (result.groundedInChapter === false) {
          setPendingSwitch(null);
          setIsExtraInfoReply(true);
          if (result.offerReturnToChapter !== false && !returnPromptSuppressedRef.current) {
            setShowReturnPrompt(true);
            returnPromptSuppressedRef.current = true;
          } else {
            setShowReturnPrompt(false);
          }
        } else {
          // Child is back on their chapter; re-enable the one-time return prompt for future drifts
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
        const msg =
          err instanceof Error
            ? err.message
            : 'Buddy could not answer right now. Please try again.';
        setAnswerError(msg);
        setIsExtraInfoReply(false);
        setPendingSwitch(null);
        setShowReturnPrompt(false);
        setExpression('welcome');
      } finally {
        setIsProcessing(false);
      }
    },
    [
      activeChapter,
      audioUnlocked,
      customChapterSummaries,
      isMuted,
      language,
      onMetBuddy,
      onSpeak,
      onStopSpeaking,
      onUnlockAndSpeak,
      onUnlockAudio,
    ],
  );

  const speechInput = useSpeechInput({
    language,
    onAcceptedTranscript: (transcript) => {
      void askBuddy(transcript);
    },
  });

  const combinedError = speechInput.errorMessage ?? answerError;

  const micState = deriveMicState({
    isListening: speechInput.isListening,
    isProcessing,
    isSpeaking,
    hasError: Boolean(combinedError) || !speechInput.isSupported,
  });

  const activeExpression: BuddyExpression = speechInput.isListening
    ? 'listening'
    : isProcessing
      ? 'thinking'
      : expression;

  const subjectCounts = countChaptersBySubject(chapters);
  const filteredChapters = filterChaptersBySubject(chapters, selectedSubject);
  const groupedChapters = groupChaptersBySubject(chapters, selectedSubject);
  const recentResolved = resolveRecentlyStudiedCards(recentChapters, filteredChapters);
  const recentStatusByChapterId = useMemo(() => {
    const map = new Map<string, { isRealHistory: boolean; statusLabel: string }>();
    for (const item of recentResolved.items) {
      map.set(item.chapter.id, {
        isRealHistory: item.isRealHistory,
        statusLabel: item.statusLabel,
      });
    }
    return map;
  }, [recentResolved.items]);

  const handleMeetBuddy = () => {
    speechInput.clearError();
    speechInput.dismissPendingTranscript();
    setAnswerError(null);
    setIsExtraInfoReply(false);
    setExpression('welcome');
    setSpeechBubbleText(DEFAULT_SPEECH_BUBBLE);
    setLastSpokenPrompt(null);
    onMetBuddy();
    onUnlockAndSpeak(DEFAULT_SPOKEN_WELCOME, { playChime: true });
  };

  const handleMicPress = () => {
    if (!speechInput.isSupported || isProcessing) return;
    setAnswerError(null);
    onMetBuddy();
    onUnlockAudio({ playChime: false });

    if (speechInput.isListening) {
      speechInput.stopListening();
      setExpression('welcome');
      return;
    }

    onStopSpeaking();
    setExpression('listening');
    speechInput.startListening();
  };

  const handleRepeatQuestion = () => {
    const textToSpeak =
      speechBubbleText === DEFAULT_SPEECH_BUBBLE
        ? DEFAULT_SPOKEN_WELCOME
        : speechBubbleText;
    onMetBuddy();
    if (audioUnlocked) {
      onSpeak(textToSpeak);
    } else {
      onUnlockAndSpeak(textToSpeak, { playChime: false });
    }
  };

  const handleResetGreeting = () => {
    onStopSpeaking();
    speechInput.clearError();
    speechInput.dismissPendingTranscript();
    conversationTurnsRef.current = [];
    returnPromptSuppressedRef.current = false;
    setAnswerError(null);
    setIsExtraInfoReply(false);
    setPendingSwitch(null);
    setShowReturnPrompt(false);
    setLastSpokenPrompt(null);
    setSpeechBubbleText(DEFAULT_SPEECH_BUBBLE);
    setExpression('welcome');
  };

  const handleSelectChapterFromChat = (nextChapterId: string) => {
    onSelectActiveChapter?.(nextChapterId);
    conversationTurnsRef.current = [];
    returnPromptSuppressedRef.current = false;
    setPendingSwitch(null);
    setShowReturnPrompt(false);
    setIsExtraInfoReply(false);
    const chosen = chapters.find((ch) => ch.id === nextChapterId);
    if (chosen) {
      setSpeechBubbleText(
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
      void askBuddy(questionToAnswer, switchedChapter);
    } else if (switchedChapter) {
      setSpeechBubbleText(
        `Switched to ${switchedChapter.title}! Ask me anything from this chapter.`,
      );
      setExpression('welcome');
    }
  };

  const handleStayOnActiveChapter = () => {
    setPendingSwitch(null);
    setShowReturnPrompt(false);
    setIsExtraInfoReply(false);
    setSpeechBubbleText(
      `Okay, staying on ${activeChapter?.title ?? 'this chapter'}! Ask me anything from it whenever you are ready.`,
    );
    setExpression('welcome');
  };

  const handleReturnToChapterYes = () => {
    returnPromptSuppressedRef.current = false;
    setShowReturnPrompt(false);
    setIsExtraInfoReply(false);
    setSpeechBubbleText(
      `Great! Let’s continue with ${activeChapter?.title ?? 'your chapter'}. What would you like to explore next?`,
    );
    setExpression('welcome');
  };

  const handleReturnToChapterNo = () => {
    returnPromptSuppressedRef.current = true;
    setShowReturnPrompt(false);
    setSpeechBubbleText(
      `No problem! Ask me whatever you are curious about—just tell me whenever you want to return to ${activeChapter?.title ?? 'your chapter'}.`,
    );
    setExpression('welcome');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-9 space-y-6">
      {/* Home Subject Selector Bar (Science, Maths, Social Science) */}
      <section
        aria-label="Choose subject"
        className="bg-[#FFFDF9] border border-[#ECE6D8] rounded-[24px] px-4 py-3.5 sm:px-6 sm:py-4 shadow-[0_8px_22px_rgba(36,30,56,0.04)] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      >
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wide text-[#5835D8]">
            Choose your subject
          </p>
          <p className="text-xs sm:text-sm text-[#5C5574]">
            Switch between Science, Maths, and Social Science chapters anytime.
          </p>
        </div>
        <SubjectSelector
          selected={selectedSubject}
          onChange={onChangeSubject}
          counts={subjectCounts}
          ariaLabel="Home subject selector"
          testId="home-subject-selector"
        />
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
        {/* Primary Hero Stage: Buddy + Speech Bubble + Very Large Central Microphone */}
        <section
          aria-labelledby="buddy-home-heading"
          className="lg:col-span-7 bg-[#FFFDF9] border border-[#ECE6D8] rounded-[32px] p-5 sm:p-8 shadow-[0_14px_38px_rgba(36,30,56,0.06)]"
        >
          {/* Quiet top utility bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <p className="text-xs sm:text-sm font-bold text-[#5C5574]">
              Buddy the Red Panda
              <span aria-hidden="true" className="mx-2 text-[#C8C0B0]">
                ·
              </span>
              {runtimeMode === 'demo' ? 'Local Demo Companion' : 'Voice Companion'}
            </p>

            <div className="flex items-center gap-2">
              {speechBubbleText !== DEFAULT_SPEECH_BUBBLE && (
                <button
                  type="button"
                  onClick={handleResetGreeting}
                  className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold bg-[#FAF7F0] border border-[#E6DFD0] text-[#5C5574] hover:text-[#241E38] hover:bg-[#EFEAFE] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E4CF2] cursor-pointer whitespace-nowrap"
                >
                  Reset
                </button>
              )}

              <button
                type="button"
                onClick={onToggleMute}
                aria-label={isMuted ? 'Unmute Buddy voice' : 'Mute Buddy voice'}
                className="min-h-[40px] min-w-[40px] px-3 rounded-xl border border-[#E6DFD0] bg-[#FAF7F0] text-[#241E38] hover:bg-[#EFEAFE] inline-flex items-center justify-center gap-1.5 text-xs font-bold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E4CF2] cursor-pointer"
              >
                {isMuted ? (
                  <>
                    <VolumeX className="w-4 h-4" aria-hidden="true" />
                    <span>Muted</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4" aria-hidden="true" />
                    <span>Sound on</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Visible Active Chapter Chip inside Buddy Chat */}
          {activeChapter && (
            <div className="mb-5">
              <ActiveChapterChip
                activeChapter={activeChapter}
                chapters={chapters}
                onSelectChapter={handleSelectChapterFromChat}
                compact
              />
            </div>
          )}

          {/* Buddy + Speech Bubble */}
          <div className="flex flex-col items-center text-center">
            <div
              aria-live="polite"
              data-testid="buddy-speech-bubble"
              className="relative max-w-lg w-full rounded-[26px] bg-[#FAF7F0] border border-[#E8E1D2] px-5 py-4 sm:px-6 sm:py-5 shadow-[0_8px_22px_rgba(36,30,56,0.05)] mb-5"
            >
              {lastSpokenPrompt && !speechInput.isListening && (
                <p className="text-xs font-bold text-[#0369A1] mb-1.5">
                  You asked: &ldquo;{lastSpokenPrompt}&rdquo;
                </p>
              )}

              <h1
                id="buddy-home-heading"
                className={`font-display font-bold text-[#241E38] leading-snug ${
                  speechBubbleText === DEFAULT_SPEECH_BUBBLE && !speechInput.isListening && !isProcessing
                    ? 'text-2xl sm:text-3xl'
                    : 'text-lg sm:text-xl font-semibold'
                }`}
              >
                {speechInput.isListening
                  ? speechInput.interimTranscript || 'Listening closely... speak now!'
                  : isProcessing
                    ? 'Hmm, let me think for a second...'
                    : speechBubbleText}
              </h1>

              {isExtraInfoReply && !speechInput.isListening && !isProcessing && (
                <p
                  data-testid="extra-info-label"
                  className="mt-2 inline-block text-xs font-bold text-[#8A5A00] bg-[#FEF4D6] border border-[#F2D170] rounded-lg px-2.5 py-1"
                >
                  Extra info, not from your chapter
                </p>
              )}

              {!speechInput.isListening && !isProcessing && (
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

              {/* Soft speech bubble pointer */}
              <span
                aria-hidden="true"
                className="absolute left-1/2 -bottom-2.5 -translate-x-1/2 w-5 h-5 rotate-45 bg-[#FAF7F0] border-r border-b border-[#E8E1D2]"
              />
            </div>

            <BuddyMascot
              expression={activeExpression}
              size="lg"
              isSpeaking={isSpeaking || speechInput.isListening}
            />

            {!hasMetBuddy && (
              <div className="mt-4">
                <button
                  type="button"
                  onClick={handleMeetBuddy}
                  className="min-h-[44px] px-5 py-2 rounded-2xl bg-[#FEF4D6] hover:bg-[#FDE9B0] text-[#6B4800] border border-[#F2D170] text-sm font-bold inline-flex items-center gap-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B82E] cursor-pointer whitespace-nowrap shadow-[0_4px_12px_rgba(245,184,46,0.16)]"
                >
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                  Tap to meet Buddy
                </button>
              </div>
            )}

            {/* Modular Voice Service Panel (Language + 5-State Mic + Repeat/Stop + Low-Confidence Confirm + Text Fallback) */}
            <div className="mt-6 w-full">
              <VoiceControlPanel
                language={language}
                onChangeLanguage={(nextLang) => {
                  speechInput.clearError();
                  speechInput.dismissPendingTranscript();
                  onChangeLanguage(nextLang);
                }}
                micState={micState}
                isRecognitionSupported={speechInput.isSupported}
                interimTranscript={speechInput.interimTranscript}
                pendingConfirmation={speechInput.pendingConfirmation}
                errorMessage={combinedError}
                voiceNotice={voiceNotice}
                isMuted={isMuted}
                isSpeaking={isSpeaking}
                canRepeat={true}
                onMicPress={handleMicPress}
                onConfirmTranscript={(editedText) => {
                  speechInput.confirmPendingTranscript(editedText);
                }}
                onRetryTranscript={() => {
                  speechInput.dismissPendingTranscript();
                  handleMicPress();
                }}
                onSubmitText={(text) => {
                  speechInput.clearError();
                  speechInput.dismissPendingTranscript();
                  void askBuddy(text);
                }}
                onRepeatQuestion={handleRepeatQuestion}
                onStopSpeaking={onStopSpeaking}
              />
            </div>
          </div>

          {/* Buddy 4-Expression Switcher */}
          <div className="mt-6 pt-5 border-t border-[#EFEAE0]">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <p className="text-xs font-bold text-[#5C5574]">
                Buddy&apos;s expressions
              </p>
              <span className="text-xs font-bold text-[#5835D8]">
                {BUDDY_ASSETS[activeExpression].label}
              </span>
            </div>
            <div
              role="group"
              aria-label="Choose Buddy expression"
              className="grid grid-cols-2 sm:grid-cols-4 gap-2"
            >
              {BUDDY_EXPRESSION_ORDER.map((expr) => {
                const active = activeExpression === expr;
                return (
                  <button
                    key={expr}
                    type="button"
                    onClick={() => {
                      if (speechInput.isListening) {
                        speechInput.stopListening();
                      }
                      setExpression(expr);
                    }}
                    aria-pressed={active}
                    className={`min-h-[44px] px-3 py-2 rounded-2xl text-sm font-bold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E4CF2] cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#6E4CF2] text-white shadow-[0_6px_16px_rgba(110,76,242,0.22)]'
                        : 'bg-[#FAF7F0] text-[#241E38] border border-[#E6DFD0] hover:bg-[#EFEAFE]'
                    }`}
                  >
                    {BUDDY_ASSETS[expr].label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Secondary Column: Quick Actions (Upload Notes / Enter a Topic) + Recently Studied */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* Quick Actions */}
          <section
            aria-labelledby="quick-actions-heading"
            className="bg-[#FFFDF9] border border-[#ECE6D8] rounded-[28px] p-5 sm:p-6 shadow-[0_12px_32px_rgba(36,30,56,0.05)]"
          >
            <h2
              id="quick-actions-heading"
              className="font-display text-xl font-bold text-[#241E38] mb-1"
            >
              Other ways to start
            </h2>
            <p className="text-sm text-[#5C5574] mb-4">
              Bring your school notes or type any chapter topic.
            </p>

            <div className="grid grid-cols-2 gap-3.5">
              <button
                type="button"
                onClick={onOpenUploadNotes}
                className="min-h-[112px] p-4 rounded-2xl bg-[#FEF7DF] hover:bg-[#FDEEC2] border border-[#F3D984] text-left flex flex-col justify-between transition-all duration-150 hover:-translate-y-0.5 shadow-[0_6px_18px_rgba(245,184,46,0.14)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B82E] cursor-pointer"
              >
                <span className="w-10 h-10 rounded-xl bg-white/85 text-[#8A5A00] inline-flex items-center justify-center shadow-xs">
                  <Upload className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="mt-3">
                  <span className="block font-display text-base font-bold text-[#241E38]">
                    Upload Notes
                  </span>
                  <span className="block text-xs font-semibold text-[#7A5200] mt-0.5">
                    PDF, TXT, or paste
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={onOpenEnterTopic}
                className="min-h-[112px] p-4 rounded-2xl bg-[#EBF7FE] hover:bg-[#D9F0FD] border border-[#BAE3FA] text-left flex flex-col justify-between transition-all duration-150 hover:-translate-y-0.5 shadow-[0_6px_18px_rgba(14,165,233,0.14)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0EA5E9] cursor-pointer"
              >
                <span className="w-10 h-10 rounded-xl bg-white/85 text-[#0369A1] inline-flex items-center justify-center shadow-xs">
                  <PenLine className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="mt-3">
                  <span className="block font-display text-base font-bold text-[#241E38]">
                    Enter a Topic
                  </span>
                  <span className="block text-xs font-semibold text-[#0369A1] mt-0.5">
                    Type any question
                  </span>
                </div>
              </button>
            </div>
          </section>

          {/* Recently Studied / Chapter List */}
          <section
            aria-labelledby="recently-studied-heading"
            data-testid="recently-studied-section"
            className="bg-[#FFFDF9] border border-[#ECE6D8] rounded-[28px] p-5 sm:p-6 shadow-[0_12px_32px_rgba(36,30,56,0.05)]"
          >
            <div className="space-y-3 mb-4">
              <div>
                <h2
                  id="recently-studied-heading"
                  className="font-display text-xl font-bold text-[#241E38]"
                >
                  {selectedSubject === 'All'
                    ? 'Recently studied'
                    : `${selectedSubject} chapters`}
                </h2>
                <p className="text-xs sm:text-sm text-[#5C5574] mt-0.5">
                  {recentResolved.hasRealHistory
                    ? 'Continue your recent chapters with Buddy'
                    : 'Start with our hand-crafted sample chapters'}
                </p>
              </div>

              <SubjectSelector
                selected={selectedSubject}
                onChange={onChangeSubject}
                counts={subjectCounts}
                compact
                ariaLabel="Filter chapter list by subject"
                testId="chapter-list-subject-selector"
              />
            </div>

            {groupedChapters.length === 0 ? (
              <div
                data-testid="empty-subject-chapters"
                className="rounded-2xl bg-[#FAF7F0] border border-[#EAE3D5] p-5 text-center space-y-3"
              >
                <p className="text-sm font-bold text-[#241E38]">
                  No {selectedSubject} chapters saved yet.
                </p>
                <p className="text-xs sm:text-sm text-[#5C5574]">
                  Upload a text-based PDF, TXT file, or paste your {selectedSubject} notes and Buddy will build a chapter right away!
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={onOpenUploadNotes}
                    className="min-h-[42px] px-4 py-2 rounded-xl bg-[#6E4CF2] hover:bg-[#5835D8] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Upload className="w-4 h-4" aria-hidden="true" />
                    Upload {selectedSubject} Notes
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeSubject('All')}
                    className="min-h-[42px] px-4 py-2 rounded-xl bg-[#FFFDF9] border border-[#DED7C8] hover:bg-[#EFEAFE] text-[#241E38] text-xs sm:text-sm font-bold cursor-pointer"
                  >
                    Show All Subjects
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                {groupedChapters.map((group) => (
                  <div
                    key={group.subject}
                    data-testid={`home-subject-group-${group.subject.toLowerCase().replace(/\s+/g, '-')}`}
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

                    <div className="space-y-2.5">
                      {group.chapters.map((chapter) => {
                        const statusMeta = recentStatusByChapterId.get(chapter.id);
                        const isRealHistory = Boolean(statusMeta?.isRealHistory);
                        const statusLabel =
                          statusMeta?.statusLabel ??
                          (chapter.isCustom ? 'Your notes' : 'Sample chapter');
                        const isWater = chapter.id === 'water-cycle';
                        const isSolar = chapter.id === 'solar-system';
                        const isCustom = Boolean(chapter.isCustom);
                        const category = normalizeSubjectCategory(chapter.subject);
                        const isMaths = category === 'Maths';
                        const isSocial = category === 'Social Science';

                        const iconSurface = isMaths
                          ? 'bg-[#EFEAFE] text-[#5835D8]'
                          : isSocial
                            ? 'bg-[#E6F6FE] text-[#0369A1]'
                            : isWater
                              ? 'bg-[#E6F6FE] text-[#0369A1]'
                              : isSolar
                                ? 'bg-[#FEF4D6] text-[#8A5A00]'
                                : isCustom
                                  ? 'bg-[#EFEAFE] text-[#5835D8]'
                                  : 'bg-[#E8F7EC] text-[#1E6B3A]';

                        return (
                          <button
                            key={chapter.id}
                            type="button"
                            aria-label={`Open ${chapter.title} chapter`}
                            onClick={() => onOpenChapter(chapter.id)}
                            className="w-full p-3.5 rounded-2xl bg-[#FAF7F0] hover:bg-[#F4EEFE] border border-[#EAE3D5] hover:border-[#D4C7FB] text-left flex items-center gap-3.5 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E4CF2] cursor-pointer group"
                          >
                            <span
                              className={`w-11 h-11 rounded-2xl shrink-0 inline-flex items-center justify-center ${iconSurface}`}
                            >
                              {isMaths ? (
                                <Calculator className="w-5 h-5" aria-hidden="true" />
                              ) : isSocial ? (
                                <Globe2 className="w-5 h-5" aria-hidden="true" />
                              ) : isWater ? (
                                <CloudRain className="w-5 h-5" aria-hidden="true" />
                              ) : isSolar ? (
                                <Sun className="w-5 h-5" aria-hidden="true" />
                              ) : isCustom ? (
                                <FileText className="w-5 h-5" aria-hidden="true" />
                              ) : (
                                <Leaf className="w-5 h-5" aria-hidden="true" />
                              )}
                            </span>

                            <span className="flex-1 min-w-0 block">
                              <span className="block text-xs font-bold text-[#5C5574] truncate">
                                {chapter.classLevel ?? chapter.subject}
                                <span aria-hidden="true" className="mx-1.5 text-[#C8C0B0]">
                                  ·
                                </span>
                                {chapter.durationMinutes} min
                                <span aria-hidden="true" className="mx-1.5 text-[#C8C0B0]">
                                  ·
                                </span>
                                <span className={isRealHistory ? 'text-[#5835D8]' : 'text-[#0369A1]'}>
                                  {statusLabel}
                                </span>
                              </span>
                              <span className="block font-display text-base sm:text-lg font-bold text-[#241E38] truncate mt-0.5">
                                {chapter.title}
                              </span>
                              <span className="block text-xs text-[#5C5574] truncate">
                                {chapter.subtitle}
                              </span>
                            </span>

                            <span className="w-9 h-9 rounded-xl bg-[#FFFDF9] border border-[#E8E1D2] group-hover:bg-[#6E4CF2] group-hover:text-white group-hover:border-[#6E4CF2] text-[#5C5574] inline-flex items-center justify-center shrink-0 transition-colors duration-150">
                              <ArrowRight className="w-4 h-4" aria-hidden="true" />
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
