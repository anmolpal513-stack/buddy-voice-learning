import { useCallback, useEffect, useRef, useState } from 'react';
import {
  loadVoiceLanguage,
  saveVoiceLanguage,
  type VoiceLanguage,
} from '../services/voiceService';
import { detectVoiceSupport, WebVoiceEngine } from '../services/webVoiceEngine';

export interface BuddyVoiceState {
  language: VoiceLanguage;
  setLanguage: (lang: VoiceLanguage) => void;
  audioUnlocked: boolean;
  isMuted: boolean;
  isSpeaking: boolean;
  speechSupported: boolean;
  voiceNotice: string | null;
  lastSpokenText: string | null;
  unlockAudio: (options?: { playChime?: boolean }) => void;
  unlockAndSpeak: (text: string, options?: { playChime?: boolean }) => void;
  speak: (text: string) => void;
  repeatLastSpoken: (fallbackText?: string) => void;
  stopSpeaking: () => void;
  toggleMute: () => void;
  setMuted: (muted: boolean) => void;
  clearVoiceNotice: () => void;
}

/**
 * Modular speech-synthesis & language hook backed by WebVoiceEngine.
 * Strictly respects browser autoplay rules: zero audio plays until a user tap unlocks it.
 */
export function useBuddyVoice(options?: { speechRate?: number }): BuddyVoiceState {
  const [language, setLanguageState] = useState<VoiceLanguage>(() => loadVoiceLanguage());
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const [lastSpokenText, setLastSpokenText] = useState<string | null>(null);

  const engineRef = useRef<WebVoiceEngine | null>(null);
  const unlockedRef = useRef(false);
  const mutedRef = useRef(false);
  const languageRef = useRef<VoiceLanguage>(language);
  const speechRateRef = useRef<number>(options?.speechRate ?? 0.96);
  const lastSpokenRef = useRef<string | null>(null);

  if (!engineRef.current && typeof window !== 'undefined') {
    engineRef.current = new WebVoiceEngine();
  }

  const { synthesisSupported: speechSupported } = detectVoiceSupport();

  useEffect(() => {
    mutedRef.current = isMuted;
  }, [isMuted]);

  useEffect(() => {
    languageRef.current = language;
  }, [language]);

  useEffect(() => {
    speechRateRef.current = options?.speechRate ?? 0.96;
  }, [options?.speechRate]);

  useEffect(() => {
    return () => {
      engineRef.current?.dispose();
    };
  }, []);

  const stopSpeaking = useCallback(() => {
    engineRef.current?.stopSpeaking();
    setIsSpeaking(false);
  }, []);

  const setLanguage = useCallback(
    (nextLang: VoiceLanguage) => {
      languageRef.current = nextLang;
      setLanguageState(nextLang);
      saveVoiceLanguage(nextLang);
      setVoiceNotice(null);
      stopSpeaking();
    },
    [stopSpeaking],
  );

  const performSpeech = useCallback((text: string) => {
    const cleaned = text.trim();
    if (!cleaned) return;
    lastSpokenRef.current = cleaned;
    setLastSpokenText(cleaned);

    if (!unlockedRef.current || mutedRef.current) {
      setIsSpeaking(false);
      return;
    }

    if (!engineRef.current) {
      engineRef.current = new WebVoiceEngine();
    }

    engineRef.current.speak(cleaned, languageRef.current, {
      rate: speechRateRef.current,
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onVoiceNotice: (notice) => setVoiceNotice(notice),
    });
  }, []);

  const unlockAudio = useCallback((options?: { playChime?: boolean }) => {
    unlockedRef.current = true;
    setAudioUnlocked(true);
    if (!mutedRef.current) {
      if (!engineRef.current) {
        engineRef.current = new WebVoiceEngine();
      }
      engineRef.current.unlockAudioContext(Boolean(options?.playChime));
    }
  }, []);

  const unlockAndSpeak = useCallback(
    (text: string, options?: { playChime?: boolean }) => {
      unlockAudio({ playChime: options?.playChime !== false });
      performSpeech(text);
    },
    [performSpeech, unlockAudio],
  );

  const speak = useCallback(
    (text: string) => {
      if (!unlockedRef.current) {
        // Record text for repeat button, but never auto-play before user tap
        const cleaned = text.trim();
        if (cleaned) {
          lastSpokenRef.current = cleaned;
          setLastSpokenText(cleaned);
        }
        return;
      }
      performSpeech(text);
    },
    [performSpeech],
  );

  const repeatLastSpoken = useCallback(
    (fallbackText?: string) => {
      const target = lastSpokenRef.current || fallbackText;
      if (!target) return;
      unlockAudio({ playChime: false });
      performSpeech(target);
    },
    [performSpeech, unlockAudio],
  );

  const setMuted = useCallback(
    (muted: boolean) => {
      mutedRef.current = muted;
      setIsMuted(muted);
      if (muted) {
        stopSpeaking();
      }
    },
    [stopSpeaking],
  );

  const toggleMute = useCallback(() => {
    setMuted(!mutedRef.current);
  }, [setMuted]);

  const clearVoiceNotice = useCallback(() => setVoiceNotice(null), []);

  return {
    language,
    setLanguage,
    audioUnlocked,
    isMuted,
    isSpeaking,
    speechSupported,
    voiceNotice,
    lastSpokenText,
    unlockAudio,
    unlockAndSpeak,
    speak,
    repeatLastSpoken,
    stopSpeaking,
    toggleMute,
    setMuted,
    clearVoiceNotice,
  };
}
