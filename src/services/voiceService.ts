export type VoiceLanguage = 'en-IN' | 'hi-IN' | 'hinglish';

export type MicState = 'idle' | 'listening' | 'processing' | 'speaking' | 'error';

export interface VoiceLanguageOption {
  id: VoiceLanguage;
  label: string;
  shortLabel: string;
  recognitionLang: string;
  synthesisLang: string;
  note: string | null;
}

export const VOICE_LANGUAGE_ORDER: VoiceLanguage[] = ['en-IN', 'hi-IN', 'hinglish'];

export const VOICE_LANGUAGES: Record<VoiceLanguage, VoiceLanguageOption> = {
  'en-IN': {
    id: 'en-IN',
    label: 'English (India)',
    shortLabel: 'English',
    recognitionLang: 'en-IN',
    synthesisLang: 'en-IN',
    note: null,
  },
  'hi-IN': {
    id: 'hi-IN',
    label: 'Hindi (हिन्दी)',
    shortLabel: 'Hindi',
    recognitionLang: 'hi-IN',
    synthesisLang: 'hi-IN',
    note: null,
  },
  hinglish: {
    id: 'hinglish',
    label: 'Hinglish',
    shortLabel: 'Hinglish',
    recognitionLang: 'hi-IN',
    synthesisLang: 'en-IN',
    note: 'Hinglish uses Hindi (hi-IN) recognition. Choose your language before tapping the mic—mid-sentence switching is not supported.',
  },
};

export const VOICE_PRIVACY_NOTE =
  'Voice recognition may use a browser/online speech service. We do not save recordings.';

export const LOW_CONFIDENCE_THRESHOLD = 0.68;

const VOICE_LANGUAGE_STORAGE_KEY = 'learnplay_voice_language_v1';

export interface VoiceDescriptor {
  name: string;
  lang: string;
  localService?: boolean;
}

export interface VoiceMatchResult<T extends VoiceDescriptor = VoiceDescriptor> {
  voice: T | null;
  matched: boolean;
  notice: string | null;
}

export interface TranscriptEvaluation {
  action: 'ignore' | 'confirm' | 'submit';
  transcript: string;
  confidence: number | null;
  reason?: string;
}

export function normalizeVoiceLanguage(raw: unknown): VoiceLanguage {
  if (raw === 'hi-IN' || raw === 'en-IN' || raw === 'hinglish') {
    return raw;
  }
  return 'en-IN';
}

export function loadVoiceLanguage(): VoiceLanguage {
  if (typeof window === 'undefined' || !window.localStorage) {
    return 'en-IN';
  }
  try {
    return normalizeVoiceLanguage(window.localStorage.getItem(VOICE_LANGUAGE_STORAGE_KEY));
  } catch {
    return 'en-IN';
  }
}

export function saveVoiceLanguage(language: VoiceLanguage): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }
  try {
    window.localStorage.setItem(VOICE_LANGUAGE_STORAGE_KEY, language);
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

/**
 * Evaluates a speech recognition transcript + confidence score.
 * Never submits empty or low-confidence transcripts directly; prompts "Did you mean this?" when unclear.
 */
export function evaluateTranscript(
  rawTranscript: string,
  confidence?: number | null,
): TranscriptEvaluation {
  const cleaned = rawTranscript.replace(/\s+/g, ' ').trim();
  const normalizedConfidence =
    typeof confidence === 'number' && Number.isFinite(confidence)
      ? Math.max(0, Math.min(1, confidence))
      : null;

  // Reject empty, punctuation-only, or single-character noise
  const meaningfulChars = cleaned.replace(/[^\p{L}\p{N}]/gu, '');
  if (!cleaned || meaningfulChars.length < 2) {
    return {
      action: 'ignore',
      transcript: '',
      confidence: normalizedConfidence,
      reason: 'Buddy did not catch clear words. Tap the mic again or type your question below.',
    };
  }

  const wordCount = cleaned.split(/\s+/).filter(Boolean).length;

  // Low explicit confidence -> always ask "Did you mean this?"
  if (
    normalizedConfidence !== null &&
    normalizedConfidence > 0 &&
    normalizedConfidence < LOW_CONFIDENCE_THRESHOLD
  ) {
    return {
      action: 'confirm',
      transcript: cleaned,
      confidence: normalizedConfidence,
      reason: 'Buddy was not 100% sure about every word.',
    };
  }

  // Some browsers emit confidence 0 when uncertain on very short fragments
  if (normalizedConfidence === 0 && wordCount <= 2) {
    return {
      action: 'confirm',
      transcript: cleaned,
      confidence: normalizedConfidence,
      reason: 'That sounded a bit short or unclear.',
    };
  }

  return {
    action: 'submit',
    transcript: cleaned,
    confidence: normalizedConfidence,
  };
}

/**
 * Finds the best installed SpeechSynthesis voice for the selected language.
 * If no matching voice is installed, returns matched=false with a gentle notice
 * so the UI displays the text clearly instead of failing silently.
 */
export function findMatchingSynthesisVoice<T extends VoiceDescriptor>(
  voices: T[],
  language: VoiceLanguage,
): VoiceMatchResult<T> {
  if (!voices.length) {
    return {
      voice: null,
      matched: false,
      notice:
        'No speech voice is installed on this browser, so Buddy is showing the text for you to read.',
    };
  }

  const lower = (v: T) => v.lang.toLowerCase().replace('_', '-');

  if (language === 'hi-IN') {
    const exactHindi = voices.find((v) => lower(v).startsWith('hi-in'));
    if (exactHindi) return { voice: exactHindi, matched: true, notice: null };
    const anyHindi = voices.find((v) => lower(v).startsWith('hi'));
    if (anyHindi) return { voice: anyHindi, matched: true, notice: null };
    return {
      voice: null,
      matched: false,
      notice:
        'No Hindi voice is installed on this device, so Buddy is showing the text for you to read.',
    };
  }

  if (language === 'hinglish') {
    const indianEnglish = voices.find((v) => lower(v).startsWith('en-in'));
    if (indianEnglish) return { voice: indianEnglish, matched: true, notice: null };
    const indianHindi = voices.find((v) => lower(v).startsWith('hi'));
    if (indianHindi) return { voice: indianHindi, matched: true, notice: null };
    const anyEnglish = voices.find((v) => lower(v).startsWith('en'));
    if (anyEnglish) return { voice: anyEnglish, matched: true, notice: null };
    return {
      voice: null,
      matched: false,
      notice:
        'No Hindi or English voice is installed on this device, so Buddy is showing the text for you to read.',
    };
  }

  // English (en-IN)
  const indianEnglish = voices.find((v) => lower(v).startsWith('en-in'));
  if (indianEnglish) return { voice: indianEnglish, matched: true, notice: null };
  const localEnglish = voices.find((v) => lower(v).startsWith('en') && v.localService);
  if (localEnglish) return { voice: localEnglish, matched: true, notice: null };
  const anyEnglish = voices.find((v) => lower(v).startsWith('en'));
  if (anyEnglish) return { voice: anyEnglish, matched: true, notice: null };

  return {
    voice: null,
    matched: false,
    notice:
      'No matching English voice is installed on this device, so Buddy is showing the text for you to read.',
  };
}

export function formatVoiceError(errorCode: string): string {
  switch (errorCode) {
    case 'unsupported':
      return 'Voice recognition is not supported in this browser. Try Chrome or Edge, or type your question in the text box below.';
    case 'not-allowed':
    case 'service-not-allowed':
    case 'permission-denied':
      return 'Microphone permission was denied. Allow microphone access in your browser settings, or type your question in the text box below.';
    case 'frame-blocked':
      return 'Microphone access is blocked in this embedded frame. Allow microphone permission for this page or open the app in a new tab, or type your question below.';
    case 'mic-busy':
      return 'Your microphone is busy or unavailable right now. Close any other app using it and try again, or type your question below.';
    case 'insecure-context':
      return 'Microphone access requires a secure (HTTPS) connection. Open the app over HTTPS, or type your question below.';
    case 'audio-capture':
      return 'No microphone was found on this device. Check your microphone, or type your question below.';
    case 'no-speech':
      return 'Buddy did not hear any words. Tap the mic again and speak clearly, or type below.';
    case 'network':
      return 'Voice recognition needs an active internet connection right now. You can still type your question below.';
    case 'language-not-supported':
      return 'This browser does not support that speech language yet. Try switching languages or typing your question below.';
    default:
      return 'Voice listening hit a small snag. Tap the mic to try again, or type your question below.';
  }
}

export function deriveMicState(flags: {
  isListening: boolean;
  isProcessing: boolean;
  isSpeaking: boolean;
  hasError: boolean;
}): MicState {
  if (flags.isListening) return 'listening';
  if (flags.isProcessing) return 'processing';
  if (flags.isSpeaking) return 'speaking';
  if (flags.hasError) return 'error';
  return 'idle';
}
