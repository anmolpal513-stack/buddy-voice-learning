import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Check,
  Loader2,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Square,
  Volume2,
} from 'lucide-react';
import {
  VOICE_LANGUAGE_ORDER,
  VOICE_LANGUAGES,
  type MicState,
  type VoiceLanguage,
} from '../services/voiceService';
import type { PendingTranscriptConfirmation } from '../hooks/useSpeechInput';

interface VoiceControlPanelProps {
  language: VoiceLanguage;
  onChangeLanguage: (lang: VoiceLanguage) => void;
  micState: MicState;
  isRecognitionSupported: boolean;
  interimTranscript: string;
  pendingConfirmation: PendingTranscriptConfirmation | null;
  errorMessage: string | null;
  voiceNotice: string | null;
  isMuted: boolean;
  isSpeaking: boolean;
  canRepeat: boolean;
  onMicPress: () => void;
  onConfirmTranscript: (editedText: string) => void;
  onRetryTranscript: () => void;
  onSubmitText: (text: string) => void;
  onRepeatQuestion: () => void;
  onStopSpeaking: () => void;
}

const MIC_STATE_META: Record<
  MicState,
  {
    statusText: string;
    buttonAriaIdle: string;
  }
> = {
  idle: {
    statusText: 'Tap the mic and ask Buddy anything',
    buttonAriaIdle: 'Tap microphone to talk to Buddy',
  },
  listening: {
    statusText: 'Listening... tap to stop',
    buttonAriaIdle: 'Stop listening',
  },
  processing: {
    statusText: 'Buddy is thinking up your answer...',
    buttonAriaIdle: 'Buddy is processing your question',
  },
  speaking: {
    statusText: 'Buddy is speaking...',
    buttonAriaIdle: 'Tap microphone to interrupt and ask Buddy',
  },
  error: {
    statusText: 'Tap the mic to try again, or type below',
    buttonAriaIdle: 'Try microphone again',
  },
};

export function VoiceControlPanel({
  language,
  onChangeLanguage,
  micState,
  isRecognitionSupported,
  interimTranscript,
  pendingConfirmation,
  errorMessage,
  voiceNotice,
  isMuted,
  isSpeaking,
  canRepeat,
  onMicPress,
  onConfirmTranscript,
  onRetryTranscript,
  onSubmitText,
  onRepeatQuestion,
  onStopSpeaking,
}: VoiceControlPanelProps) {
  const [typedInput, setTypedInput] = useState('');
  const [editableTranscript, setEditableTranscript] = useState('');

  useEffect(() => {
    setEditableTranscript(pendingConfirmation?.transcript ?? '');
  }, [pendingConfirmation]);

  const activeLangMeta = VOICE_LANGUAGES[language];
  const isListening = micState === 'listening';
  const isProcessing = micState === 'processing';
  const isError = micState === 'error';

  const handleTextFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = typedInput.trim();
    if (!trimmed || isProcessing) return;
    onSubmitText(trimmed);
    setTypedInput('');
  };

  const handleConfirmForm = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleaned = editableTranscript.trim();
    if (!cleaned) return;
    onConfirmTranscript(cleaned);
  };

  const micButtonClasses = !isRecognitionSupported
    ? 'bg-[#E9E4F5] text-[#7D7496] cursor-not-allowed shadow-none'
    : isListening
      ? 'bg-gradient-to-br from-[#0EA5E9] to-[#6E4CF2] text-white scale-[1.04] shadow-[0_18px_40px_rgba(14,165,233,0.38)] cursor-pointer'
      : isProcessing
        ? 'bg-gradient-to-br from-[#6E4CF2] to-[#4C2EC2] text-white opacity-95 cursor-wait shadow-[0_14px_32px_rgba(110,76,242,0.28)]'
        : isSpeaking
          ? 'bg-gradient-to-br from-[#6E4CF2] to-[#F5B82E] text-white shadow-[0_16px_36px_rgba(110,76,242,0.3)] cursor-pointer'
          : isError
            ? 'bg-[#FEF4D6] text-[#9A3412] border-2 border-[#F2B749] hover:bg-[#FDE9B0] cursor-pointer shadow-[0_10px_24px_rgba(245,184,46,0.2)]'
            : 'bg-gradient-to-br from-[#7B5BF5] to-[#5B38DF] hover:from-[#6E4CF2] hover:to-[#4E2CD0] active:scale-[0.97] text-white shadow-[0_18px_38px_rgba(110,76,242,0.34)] cursor-pointer';

  return (
    <div
      data-testid="voice-control-panel"
      data-mic-state={micState}
      className="w-full flex flex-col items-center"
    >
      {/* Language Selector (chosen before listening) */}
      <div className="w-full max-w-md mb-5">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="text-xs font-bold text-[#5C5574]">
            Choose voice language before listening
          </span>
          <span className="text-xs font-bold text-[#5835D8]">
            {activeLangMeta.recognitionLang}
          </span>
        </div>

        <div
          role="group"
          aria-label="Voice language selector"
          className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-[#FAF7F0] border border-[#E6DFD0]"
        >
          {VOICE_LANGUAGE_ORDER.map((langId) => {
            const opt = VOICE_LANGUAGES[langId];
            const selected = language === langId;
            return (
              <button
                key={langId}
                type="button"
                disabled={isListening || isProcessing}
                aria-pressed={selected}
                onClick={() => onChangeLanguage(langId)}
                className={`min-h-[42px] px-2.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E4CF2] disabled:opacity-60 cursor-pointer whitespace-nowrap ${
                  selected
                    ? 'bg-[#6E4CF2] text-white shadow-xs'
                    : 'text-[#5C5574] hover:text-[#241E38] hover:bg-[#EFEAFE]/60'
                }`}
              >
                {opt.shortLabel}
              </button>
            );
          })}
        </div>

        {activeLangMeta.note && (
          <p
            data-testid="language-note"
            className="mt-2 text-xs font-semibold text-[#5C5574] text-left bg-[#FAF7F0] border border-[#EAE4D7] rounded-xl px-3 py-2 leading-relaxed"
          >
            {activeLangMeta.note}
          </p>
        )}
      </div>

      {/* Large Animated Central Microphone Button (5 states: idle, listening, processing, speaking, error) */}
      <div className="relative flex items-center justify-center">
        {isListening && (
          <>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full bg-[#6E4CF2]/30 animate-mic-ripple"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full bg-[#0EA5E9]/25 animate-mic-ripple"
              style={{ animationDelay: '0.6s' }}
            />
          </>
        )}

        {isSpeaking && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full bg-[#F5B82E]/30 animate-mic-ripple"
          />
        )}

        <button
          type="button"
          data-testid="central-mic-button"
          onClick={onMicPress}
          disabled={!isRecognitionSupported || isProcessing}
          aria-pressed={isListening}
          aria-label={
            !isRecognitionSupported
              ? 'Microphone unavailable in this browser'
              : MIC_STATE_META[micState].buttonAriaIdle
          }
          className={`relative z-10 w-24 h-24 sm:w-28 sm:h-28 rounded-full flex items-center justify-center transition-all duration-200 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#6E4CF2] ${micButtonClasses}`}
        >
          {!isRecognitionSupported ? (
            <MicOff className="w-10 h-10 sm:w-11 sm:h-11" aria-hidden="true" />
          ) : isProcessing ? (
            <Loader2 className="w-10 h-10 sm:w-11 sm:h-11 animate-spin" aria-hidden="true" />
          ) : isSpeaking ? (
            <Volume2 className="w-10 h-10 sm:w-11 sm:h-11" aria-hidden="true" />
          ) : isError ? (
            <AlertCircle className="w-10 h-10 sm:w-11 sm:h-11" aria-hidden="true" />
          ) : (
            <Mic className="w-10 h-10 sm:w-11 sm:h-11" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* State Caption & Animated Indicator */}
      <div className="mt-3.5 min-h-[28px] flex flex-col items-center justify-center w-full max-w-md">
        {isListening ? (
          <div
            data-testid="listening-indicator"
            className="inline-flex items-center gap-2.5 text-sm font-bold text-[#0369A1]"
          >
            <span aria-hidden="true" className="inline-flex items-end gap-1 h-4">
              <span className="w-1 h-2.5 rounded-full bg-[#0EA5E9] animate-voice-bar" />
              <span
                className="w-1 h-4 rounded-full bg-[#6E4CF2] animate-voice-bar"
                style={{ animationDelay: '0.12s' }}
              />
              <span
                className="w-1 h-3 rounded-full bg-[#F5B82E] animate-voice-bar"
                style={{ animationDelay: '0.24s' }}
              />
              <span
                className="w-1 h-4 rounded-full bg-[#6E4CF2] animate-voice-bar"
                style={{ animationDelay: '0.36s' }}
              />
              <span
                className="w-1 h-2.5 rounded-full bg-[#0EA5E9] animate-voice-bar"
                style={{ animationDelay: '0.48s' }}
              />
            </span>
            <span>
              {interimTranscript ? `"${interimTranscript}"` : MIC_STATE_META.listening.statusText}
            </span>
          </div>
        ) : !isRecognitionSupported ? (
          <p
            role="status"
            data-testid="unsupported-browser-notice"
            className="text-xs sm:text-sm font-bold text-[#7A3E00] bg-[#FEF4D6] border border-[#F2D170] rounded-2xl px-4 py-2.5 text-center"
          >
            Voice recognition is not supported in this browser. Try Chrome or Edge, or type your question below.
          </p>
        ) : (
          <p className="text-sm font-bold text-[#5C5574]">
            {MIC_STATE_META[micState].statusText}
          </p>
        )}

        {/* Friendly Error Notice (denied permission, no-speech, etc.) */}
        {errorMessage && isRecognitionSupported && (
          <p
            role="alert"
            data-testid="mic-status-notice"
            className="mt-2.5 text-xs sm:text-sm font-bold text-[#9A3412] bg-[#FEF4D6] border border-[#F2D170] rounded-2xl px-4 py-2.5 text-center w-full"
          >
            {errorMessage}
          </p>
        )}

        {/* Gentle Missing TTS Voice Notice (never fails silently) */}
        {voiceNotice && (
          <p
            role="status"
            data-testid="tts-voice-notice"
            className="mt-2.5 text-xs sm:text-sm font-semibold text-[#075985] bg-[#E6F6FE] border border-[#BAE3FA] rounded-2xl px-4 py-2 text-center w-full"
          >
            {voiceNotice}
          </p>
        )}
      </div>

      {/* Repeat Question & Stop Speaking Action Row */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={onRepeatQuestion}
          disabled={!canRepeat || isMuted || isListening || isProcessing}
          className="min-h-[44px] px-4 py-2 rounded-2xl bg-[#EFEAFE] hover:bg-[#E4DCFD] disabled:opacity-50 text-[#5835D8] text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E4CF2] cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          Repeat question
        </button>

        <button
          type="button"
          onClick={onStopSpeaking}
          disabled={!isSpeaking}
          className="min-h-[44px] px-4 py-2 rounded-2xl bg-[#FAF7F0] hover:bg-[#FEE2E2] disabled:opacity-45 border border-[#E6DFD0] text-[#241E38] hover:text-[#991B1B] text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E4CF2] cursor-pointer whitespace-nowrap"
        >
          <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
          Stop speaking
        </button>
      </div>

      {/* Low-Confidence Confirmation Card: "Did you mean this?" */}
      {pendingConfirmation && (
        <form
          onSubmit={handleConfirmForm}
          data-testid="low-confidence-confirm"
          className="mt-4 w-full max-w-md rounded-2xl bg-[#FEF7DF] border border-[#F2D170] p-4 text-left space-y-3"
        >
          <div>
            <p className="font-display text-base font-bold text-[#241E38]">
              Did you mean this?
            </p>
            <p className="text-xs font-semibold text-[#7A5200]">
              {pendingConfirmation.reason ?? 'Please check or edit what Buddy heard before asking.'}
            </p>
          </div>

          <label htmlFor="confirm-transcript-input" className="sr-only">
            Edit recognized question
          </label>
          <input
            id="confirm-transcript-input"
            type="text"
            value={editableTranscript}
            onChange={(e) => setEditableTranscript(e.target.value)}
            maxLength={300}
            className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FFFDF9] border border-[#E5C97B] text-[#241E38] text-sm font-bold focus:outline-none focus:border-[#6E4CF2] focus:ring-2 focus:ring-[#6E4CF2]/20"
          />

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="submit"
              disabled={editableTranscript.trim().length < 2}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#6E4CF2] hover:bg-[#5835D8] disabled:opacity-50 text-white text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Check className="w-4 h-4" aria-hidden="true" />
              Yes, ask Buddy
            </button>

            <button
              type="button"
              onClick={onRetryTranscript}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#FFFDF9] hover:bg-[#EFEAFE] border border-[#E5C97B] text-[#241E38] text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Mic className="w-4 h-4" aria-hidden="true" />
              Try again
            </button>
          </div>
        </form>
      )}

      {/* Always-Available Text Input Fallback */}
      <form
        onSubmit={handleTextFormSubmit}
        data-testid="voice-text-fallback"
        className="mt-5 w-full max-w-md"
      >
        <label htmlFor="buddy-text-fallback-input" className="sr-only">
          Type your question for Buddy instead of speaking
        </label>
        <div className="flex items-center gap-2">
          <input
            id="buddy-text-fallback-input"
            type="text"
            value={typedInput}
            onChange={(e) => setTypedInput(e.target.value)}
            placeholder={
              language === 'hi-IN'
                ? 'Yahan apna sawaal type karein...'
                : 'Or type your question for Buddy...'
            }
            maxLength={300}
            disabled={isProcessing}
            className="flex-1 min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#FAF7F0] border border-[#DED7C8] text-[#241E38] placeholder:text-[#7A7290] text-sm font-semibold focus:outline-none focus:border-[#6E4CF2] focus:ring-2 focus:ring-[#6E4CF2]/20"
          />
          <button
            type="submit"
            disabled={isProcessing || typedInput.trim().length < 2}
            className="min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#6E4CF2] hover:bg-[#5835D8] disabled:opacity-45 text-white text-sm font-bold inline-flex items-center gap-1.5 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E4CF2] cursor-pointer whitespace-nowrap"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            Ask
          </button>
        </div>
      </form>
    </div>
  );
}
