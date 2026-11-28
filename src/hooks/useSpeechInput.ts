import { useCallback, useEffect, useRef, useState } from 'react';
import {
  evaluateTranscript,
  formatVoiceError,
  type VoiceLanguage,
} from '../services/voiceService';
import {
  detectVoiceSupport,
  ensureMicrophoneAccess,
  isMicrophoneAllowedByPolicy,
  observeMicrophonePermission,
  queryMicrophonePermission,
  WebVoiceEngine,
  type MicrophonePermissionState,
} from '../services/webVoiceEngine';

export interface PendingTranscriptConfirmation {
  transcript: string;
  confidence: number | null;
  reason?: string;
}

interface UseSpeechInputOptions {
  language: VoiceLanguage;
  onAcceptedTranscript: (transcript: string) => void;
}

const PERMISSION_ERROR_CODES = new Set([
  'permission-denied',
  'not-allowed',
  'service-not-allowed',
  'frame-blocked',
]);

export function useSpeechInput({
  language,
  onAcceptedTranscript,
}: UseSpeechInputOptions) {
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [micPermission, setMicPermission] =
    useState<MicrophonePermissionState>('unknown');
  const [pendingConfirmation, setPendingConfirmation] =
    useState<PendingTranscriptConfirmation | null>(null);

  const engineRef = useRef<WebVoiceEngine | null>(null);
  const onAcceptedRef = useRef(onAcceptedTranscript);
  const languageRef = useRef<VoiceLanguage>(language);
  const micPermissionRef = useRef<MicrophonePermissionState>('unknown');
  const startRequestIdRef = useRef(0);

  if (!engineRef.current && typeof window !== 'undefined') {
    engineRef.current = new WebVoiceEngine();
  }

  const { recognitionSupported: isSupported } = detectVoiceSupport();

  useEffect(() => {
    onAcceptedRef.current = onAcceptedTranscript;
  }, [onAcceptedTranscript]);

  useEffect(() => {
    languageRef.current = language;
  }, [language]);

  useEffect(() => {
    micPermissionRef.current = micPermission;
  }, [micPermission]);

  useEffect(() => {
    const unsubscribe = observeMicrophonePermission((state) => {
      micPermissionRef.current = state;
      setMicPermission(state);
      if (state === 'granted') {
        setErrorCode((prev) => {
          if (prev && PERMISSION_ERROR_CODES.has(prev)) {
            setErrorMessage(null);
            return null;
          }
          return prev;
        });
      }
    });

    return () => {
      startRequestIdRef.current += 1;
      unsubscribe();
      engineRef.current?.abortListening();
    };
  }, []);

  const stopListening = useCallback(() => {
    startRequestIdRef.current += 1;
    engineRef.current?.stopListening();
    setIsListening(false);
  }, []);

  const launchRecognition = useCallback(() => {
    if (!engineRef.current) {
      engineRef.current = new WebVoiceEngine();
    }

    engineRef.current.startListening(languageRef.current, {
      onStart: () => {
        setIsListening(true);
      },
      onInterim: (transcript) => {
        setInterimTranscript(transcript);
      },
      onFinal: (rawTranscript, confidence) => {
        const evaluation = evaluateTranscript(rawTranscript, confidence);
        if (evaluation.action === 'ignore') {
          setErrorCode('no-speech');
          setErrorMessage(
            evaluation.reason ?? formatVoiceError('no-speech'),
          );
          return;
        }

        if (evaluation.action === 'confirm') {
          setPendingConfirmation({
            transcript: evaluation.transcript,
            confidence: evaluation.confidence,
            reason: evaluation.reason,
          });
          return;
        }

        onAcceptedRef.current(evaluation.transcript);
      },
      onError: (code, friendly) => {
        setIsListening(false);
        setErrorCode(code);
        setErrorMessage(friendly);
        if (
          code === 'not-allowed' ||
          code === 'service-not-allowed' ||
          code === 'frame-blocked'
        ) {
          micPermissionRef.current = 'denied';
          setMicPermission('denied');
        }
      },
      onEnd: () => {
        setIsListening(false);
      },
    });
  }, []);

  const startListening = useCallback(() => {
    const { recognitionSupported } = detectVoiceSupport();
    if (!recognitionSupported) {
      setErrorCode('unsupported');
      setErrorMessage(formatVoiceError('unsupported'));
      return;
    }

    if (!isMicrophoneAllowedByPolicy()) {
      micPermissionRef.current = 'denied';
      setMicPermission('denied');
      setErrorCode('frame-blocked');
      setErrorMessage(formatVoiceError('frame-blocked'));
      return;
    }

    setErrorCode(null);
    setErrorMessage(null);
    setPendingConfirmation(null);
    setInterimTranscript('');

    const requestId = ++startRequestIdRef.current;

    // When permission is already granted, start recognition synchronously inside the tap gesture.
    if (micPermissionRef.current === 'granted') {
      launchRecognition();
      return;
    }

    // Otherwise, request/verify microphone access via getUserMedia first (essential for iframe prompts),
    // then immediately release the MediaStream and start SpeechRecognition.
    void (async () => {
      const latestPerm = await queryMicrophonePermission();
      if (startRequestIdRef.current !== requestId) return;
      micPermissionRef.current = latestPerm;
      setMicPermission(latestPerm);

      if (latestPerm === 'granted') {
        launchRecognition();
        return;
      }

      const access = await ensureMicrophoneAccess();
      if (startRequestIdRef.current !== requestId) return;

      if (!access.ok) {
        if (access.permissionState) {
          micPermissionRef.current = access.permissionState;
          setMicPermission(access.permissionState);
        }
        setErrorCode(access.errorCode);
        setErrorMessage(formatVoiceError(access.errorCode));
        return;
      }

      if (access.grantedViaMediaStream) {
        micPermissionRef.current = 'granted';
        setMicPermission('granted');
      }

      launchRecognition();
    })();
  }, [launchRecognition]);

  const confirmPendingTranscript = useCallback((editedText?: string) => {
    setPendingConfirmation((current) => {
      const candidate = (editedText ?? current?.transcript ?? '').replace(/\s+/g, ' ').trim();
      if (candidate.length >= 2) {
        onAcceptedRef.current(candidate);
      }
      return null;
    });
  }, []);

  const dismissPendingTranscript = useCallback(() => {
    setPendingConfirmation(null);
  }, []);

  const clearError = useCallback(() => {
    setErrorCode(null);
    setErrorMessage(null);
  }, []);

  return {
    isSupported,
    micPermission,
    isListening,
    interimTranscript,
    pendingConfirmation,
    errorCode,
    errorMessage,
    startListening,
    stopListening,
    confirmPendingTranscript,
    dismissPendingTranscript,
    clearError,
  };
}
