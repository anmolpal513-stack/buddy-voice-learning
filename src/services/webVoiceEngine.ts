import {
  findMatchingSynthesisVoice,
  formatVoiceError,
  VOICE_LANGUAGES,
  type VoiceLanguage,
} from './voiceService';

export interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence?: number;
}

export interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

export interface SpeechRecognitionEventLike {
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

export interface SpeechRecognitionErrorEventLike {
  error: string;
}

export interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

export interface VoiceBrowserSupport {
  recognitionSupported: boolean;
  synthesisSupported: boolean;
}

export interface RecognitionCallbacks {
  onStart: () => void;
  onInterim: (transcript: string) => void;
  onFinal: (transcript: string, confidence: number | null) => void;
  onError: (errorCode: string, friendlyMessage: string) => void;
  onEnd: () => void;
}

export interface SpeakCallbacks {
  rate?: number;
  onStart?: () => void;
  onEnd?: () => void;
  onVoiceNotice?: (notice: string | null) => void;
}

export function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export function detectVoiceSupport(): VoiceBrowserSupport {
  const recognitionSupported = getSpeechRecognitionCtor() !== null;
  const synthesisSupported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined';

  return {
    recognitionSupported,
    synthesisSupported,
  };
}

export type MicrophonePermissionState = 'granted' | 'denied' | 'prompt' | 'unknown';

export function isMicrophoneAllowedByPolicy(): boolean {
  if (typeof document === 'undefined') return true;
  const doc = document as Document & {
    permissionsPolicy?: { allowsFeature?: (feature: string) => boolean };
    featurePolicy?: { allowsFeature?: (feature: string) => boolean };
  };
  try {
    if (typeof doc.permissionsPolicy?.allowsFeature === 'function') {
      return doc.permissionsPolicy.allowsFeature('microphone');
    }
    if (typeof doc.featurePolicy?.allowsFeature === 'function') {
      return doc.featurePolicy.allowsFeature('microphone');
    }
  } catch {
    // Ignore unsupported policy API errors
  }
  return true;
}

function normalizePermissionState(state: string | undefined): MicrophonePermissionState {
  if (state === 'granted' || state === 'denied' || state === 'prompt') {
    return state;
  }
  return 'unknown';
}

export async function queryMicrophonePermission(): Promise<MicrophonePermissionState> {
  if (!isMicrophoneAllowedByPolicy()) {
    return 'denied';
  }
  if (typeof navigator === 'undefined' || !navigator.permissions?.query) {
    return 'unknown';
  }
  try {
    const status = await navigator.permissions.query({
      name: 'microphone' as PermissionName,
    });
    return normalizePermissionState(status.state);
  } catch {
    return 'unknown';
  }
}

export function observeMicrophonePermission(
  onChange: (state: MicrophonePermissionState) => void,
): () => void {
  if (!isMicrophoneAllowedByPolicy()) {
    onChange('denied');
    return () => {};
  }
  if (typeof navigator === 'undefined' || !navigator.permissions?.query) {
    onChange('unknown');
    return () => {};
  }

  let cancelled = false;
  let statusObj: PermissionStatus | null = null;

  const handleChange = () => {
    if (!cancelled && statusObj) {
      onChange(normalizePermissionState(statusObj.state));
    }
  };

  navigator.permissions
    .query({ name: 'microphone' as PermissionName })
    .then((status) => {
      if (cancelled) return;
      statusObj = status;
      onChange(normalizePermissionState(status.state));
      if (typeof status.addEventListener === 'function') {
        status.addEventListener('change', handleChange);
      } else {
        status.onchange = handleChange;
      }
    })
    .catch(() => {
      if (!cancelled) {
        onChange('unknown');
      }
    });

  return () => {
    cancelled = true;
    if (statusObj) {
      if (typeof statusObj.removeEventListener === 'function') {
        statusObj.removeEventListener('change', handleChange);
      } else if (statusObj.onchange === handleChange) {
        statusObj.onchange = null;
      }
    }
  };
}

export type EnsureMicrophoneResult =
  | { ok: true; grantedViaMediaStream: boolean }
  | { ok: false; errorCode: string; permissionState?: MicrophonePermissionState };

/**
 * Ensures microphone access is permitted and available before starting SpeechRecognition.
 * Inside cross-origin iframes (and many Chromium builds), webkitSpeechRecognition can fail
 * with `not-allowed` unless `getUserMedia` has triggered/verified the permission first.
 */
export async function ensureMicrophoneAccess(): Promise<EnsureMicrophoneResult> {
  if (typeof window !== 'undefined' && window.isSecureContext === false) {
    return { ok: false, errorCode: 'insecure-context' };
  }

  if (!isMicrophoneAllowedByPolicy()) {
    return { ok: false, errorCode: 'frame-blocked', permissionState: 'denied' };
  }

  if (
    typeof navigator === 'undefined' ||
    !navigator.mediaDevices ||
    typeof navigator.mediaDevices.getUserMedia !== 'function'
  ) {
    return { ok: true, grantedViaMediaStream: false };
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach((track) => {
      try {
        track.stop();
      } catch {
        // Ignore track stop errors
      }
    });
    return { ok: true, grantedViaMediaStream: true };
  } catch (err) {
    const errName =
      err && typeof err === 'object' && 'name' in err
        ? String((err as { name?: unknown }).name ?? '')
        : '';

    if (
      errName === 'NotAllowedError' ||
      errName === 'PermissionDeniedError' ||
      errName === 'SecurityError'
    ) {
      return {
        ok: false,
        errorCode: isMicrophoneAllowedByPolicy() ? 'not-allowed' : 'frame-blocked',
        permissionState: 'denied',
      };
    }

    if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
      return { ok: false, errorCode: 'audio-capture' };
    }

    if (
      errName === 'NotReadableError' ||
      errName === 'TrackStartError' ||
      errName === 'AbortError'
    ) {
      return { ok: false, errorCode: 'mic-busy' };
    }

    return { ok: true, grantedViaMediaStream: false };
  }
}

export function playGentleGreetingChime(ctx: AudioContext): void {
  try {
    const now = ctx.currentTime;
    const notes = [523.25, 659.25];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.11);

      gain.gain.setValueAtTime(0.0001, now + idx * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.08, now + idx * 0.11 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.11 + 0.28);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.11);
      osc.stop(now + idx * 0.11 + 0.3);
    });
  } catch {
    // Ignore AudioContext edge cases in headless environments
  }
}

/**
 * Browser adapter for SpeechRecognition (with webkit prefix fallback) and SpeechSynthesis.
 * Keeps all Web Speech API browser quirks cleanly isolated from React components.
 */
export class WebVoiceEngine {
  private recognition: SpeechRecognitionInstance | null = null;
  private audioCtx: AudioContext | null = null;
  private voices: SpeechSynthesisVoice[] = [];
  private voicesListenerAttached = false;

  constructor() {
    this.refreshVoices();
  }

  public refreshVoices(): SpeechSynthesisVoice[] {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return [];
    }
    try {
      this.voices = window.speechSynthesis.getVoices();
      if (!this.voicesListenerAttached && typeof window.speechSynthesis.addEventListener === 'function') {
        this.voicesListenerAttached = true;
        window.speechSynthesis.addEventListener('voiceschanged', () => {
          try {
            this.voices = window.speechSynthesis.getVoices();
          } catch {
            // Ignore voiceschanged quirks
          }
        });
      }
      return this.voices;
    } catch {
      return [];
    }
  }

  public unlockAudioContext(playChime: boolean): void {
    if (typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    try {
      if (!this.audioCtx) {
        this.audioCtx = new AudioCtx();
      }
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume().catch(() => undefined);
      }
      if (playChime) {
        playGentleGreetingChime(this.audioCtx);
      }
    } catch {
      // Ignore AudioContext limitations
    }
  }

  public speak(text: string, language: VoiceLanguage, callbacks: SpeakCallbacks = {}): void {
    const { synthesisSupported } = detectVoiceSupport();
    if (!synthesisSupported) {
      callbacks.onVoiceNotice?.(
        'Voice playback is not supported in this browser, so Buddy is showing the text for you to read.',
      );
      callbacks.onEnd?.();
      return;
    }

    const voices = this.refreshVoices();
    const match = findMatchingSynthesisVoice(voices, language);

    if (!match.matched || !match.voice) {
      // Never fail silently when no matching voice is installed
      callbacks.onVoiceNotice?.(match.notice);
      callbacks.onEnd?.();
      return;
    }

    callbacks.onVoiceNotice?.(null);

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.voice = match.voice;
      utterance.lang = match.voice.lang || VOICE_LANGUAGES[language].synthesisLang;
      utterance.rate = callbacks.rate ?? 0.96;
      utterance.pitch = 1.06;

      utterance.onstart = () => callbacks.onStart?.();
      utterance.onend = () => callbacks.onEnd?.();
      utterance.onerror = () => {
        callbacks.onVoiceNotice?.(
          'Audio could not play right now, so Buddy is showing the text for you to read.',
        );
        callbacks.onEnd?.();
      };

      window.speechSynthesis.speak(utterance);
    } catch {
      callbacks.onVoiceNotice?.(
        'Audio could not play right now, so Buddy is showing the text for you to read.',
      );
      callbacks.onEnd?.();
    }
  }

  public stopSpeaking(): void {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore cancel quirks
      }
    }
  }

  public startListening(language: VoiceLanguage, callbacks: RecognitionCallbacks): boolean {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      callbacks.onError('unsupported', formatVoiceError('unsupported'));
      return false;
    }

    this.abortListening();

    let latestTranscript = '';
    let latestConfidence: number | null = null;
    let deliveredFinal = false;

    try {
      const recognition = new Ctor();
      recognition.lang = VOICE_LANGUAGES[language].recognitionLang;
      recognition.interimResults = true;
      recognition.continuous = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        callbacks.onStart();
      };

      recognition.onresult = (event) => {
        let combined = '';
        let hasFinal = false;
        let confidenceSum = 0;
        let confidenceCount = 0;

        for (let i = 0; i < event.results.length; i += 1) {
          const result = event.results[i];
          const alt = result?.[0];
          if (alt?.transcript) {
            combined += alt.transcript;
            if (result.isFinal) {
              hasFinal = true;
              if (typeof alt.confidence === 'number' && Number.isFinite(alt.confidence)) {
                confidenceSum += alt.confidence;
                confidenceCount += 1;
              }
            }
          }
        }

        const cleaned = combined.trim();
        latestTranscript = cleaned;
        if (confidenceCount > 0) {
          latestConfidence = confidenceSum / confidenceCount;
        }

        callbacks.onInterim(cleaned);

        if (hasFinal && !deliveredFinal) {
          deliveredFinal = true;
          callbacks.onFinal(cleaned, latestConfidence);
        }
      };

      recognition.onerror = (event) => {
        const rawCode = event.error || 'unknown';
        if (rawCode !== 'aborted') {
          const mappedCode =
            (rawCode === 'not-allowed' || rawCode === 'service-not-allowed') &&
            !isMicrophoneAllowedByPolicy()
              ? 'frame-blocked'
              : rawCode;
          callbacks.onError(mappedCode, formatVoiceError(mappedCode));
        }
      };

      recognition.onend = () => {
        if (this.recognition === recognition) {
          this.recognition = null;
        }
        if (!deliveredFinal && latestTranscript) {
          deliveredFinal = true;
          callbacks.onFinal(latestTranscript, latestConfidence);
        }
        callbacks.onEnd();
      };

      this.recognition = recognition;
      recognition.start();
      return true;
    } catch {
      callbacks.onError('start-failed', formatVoiceError('start-failed'));
      return false;
    }
  }

  public stopListening(): void {
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch {
        // Ignore stop quirks
      }
    }
  }

  public abortListening(): void {
    if (this.recognition) {
      const active = this.recognition;
      this.recognition = null;
      active.onstart = null;
      active.onresult = null;
      active.onerror = null;
      active.onend = null;
      try {
        active.abort();
      } catch {
        // Ignore abort quirks
      }
    }
  }

  public dispose(): void {
    this.abortListening();
    this.stopSpeaking();
    if (this.audioCtx && this.audioCtx.state !== 'closed') {
      this.audioCtx.close().catch(() => undefined);
    }
  }
}
