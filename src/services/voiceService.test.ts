import test from 'node:test';
import assert from 'node:assert/strict';
import {
  deriveMicState,
  evaluateTranscript,
  findMatchingSynthesisVoice,
  formatVoiceError,
  VOICE_LANGUAGES,
  VOICE_PRIVACY_NOTE,
} from './voiceService';

test('VOICE_LANGUAGES maps en-IN, hi-IN, and Hinglish (hi-IN with explicit note)', () => {
  assert.equal(VOICE_LANGUAGES['en-IN'].recognitionLang, 'en-IN');
  assert.equal(VOICE_LANGUAGES['hi-IN'].recognitionLang, 'hi-IN');
  assert.equal(VOICE_LANGUAGES.hinglish.recognitionLang, 'hi-IN');
  assert.ok(VOICE_LANGUAGES.hinglish.note?.includes('hi-IN'));
  assert.ok(VOICE_LANGUAGES.hinglish.note?.toLowerCase().includes('mid-sentence'));
  assert.equal(
    VOICE_PRIVACY_NOTE,
    'Voice recognition may use a browser/online speech service. We do not save recordings.',
  );
});

test('evaluateTranscript never submits empty or low-confidence transcripts', () => {
  const empty = evaluateTranscript('   ', 0.95);
  assert.equal(empty.action, 'ignore');

  const punctuationOnly = evaluateTranscript('?!', 0.9);
  assert.equal(punctuationOnly.action, 'ignore');

  const lowConfidence = evaluateTranscript('photo sin thesis', 0.42);
  assert.equal(lowConfidence.action, 'confirm');
  assert.equal(lowConfidence.transcript, 'photo sin thesis');

  const shortUnclear = evaluateTranscript('plants', 0);
  assert.equal(shortUnclear.action, 'confirm');

  const clearHighConfidence = evaluateTranscript('Why are leaves green?', 0.92);
  assert.equal(clearHighConfidence.action, 'submit');
  assert.equal(clearHighConfidence.transcript, 'Why are leaves green?');
});

test('findMatchingSynthesisVoice matches installed voices or returns a gentle notice instead of failing silently', () => {
  const noVoices = findMatchingSynthesisVoice([], 'en-IN');
  assert.equal(noVoices.matched, false);
  assert.equal(noVoices.voice, null);
  assert.ok(noVoices.notice && noVoices.notice.toLowerCase().includes('text'));

  const englishOnly = [
    { name: 'Google UK English', lang: 'en-GB', localService: true },
  ];
  const hindiMissing = findMatchingSynthesisVoice(englishOnly, 'hi-IN');
  assert.equal(hindiMissing.matched, false);
  assert.equal(hindiMissing.voice, null);
  assert.ok(hindiMissing.notice?.includes('Hindi'));

  const indianSet = [
    { name: 'Google US English', lang: 'en-US', localService: false },
    { name: 'Rishi', lang: 'en-IN', localService: true },
    { name: 'Lekha', lang: 'hi-IN', localService: true },
  ];
  const enMatch = findMatchingSynthesisVoice(indianSet, 'en-IN');
  assert.equal(enMatch.matched, true);
  assert.equal(enMatch.voice?.name, 'Rishi');
  assert.equal(enMatch.notice, null);

  const hiMatch = findMatchingSynthesisVoice(indianSet, 'hi-IN');
  assert.equal(hiMatch.matched, true);
  assert.equal(hiMatch.voice?.name, 'Lekha');
  assert.equal(hiMatch.notice, null);
});

test('formatVoiceError returns friendly messages for unsupported browsers and denied mic permissions', () => {
  const unsupported = formatVoiceError('unsupported');
  assert.ok(unsupported.toLowerCase().includes('not supported'));
  assert.ok(unsupported.toLowerCase().includes('text'));

  const denied = formatVoiceError('not-allowed');
  assert.ok(denied.toLowerCase().includes('denied'));
  assert.ok(denied.toLowerCase().includes('text'));

  const frameBlocked = formatVoiceError('frame-blocked');
  assert.ok(frameBlocked.toLowerCase().includes('frame'));
  assert.ok(frameBlocked.toLowerCase().includes('microphone'));

  const micBusy = formatVoiceError('mic-busy');
  assert.ok(micBusy.toLowerCase().includes('busy'));

  const insecure = formatVoiceError('insecure-context');
  assert.ok(insecure.toLowerCase().includes('https'));
});

test('deriveMicState resolves idle, listening, processing, speaking, and error in priority order', () => {
  assert.equal(
    deriveMicState({ isListening: false, isProcessing: false, isSpeaking: false, hasError: false }),
    'idle',
  );
  assert.equal(
    deriveMicState({ isListening: false, isProcessing: false, isSpeaking: false, hasError: true }),
    'error',
  );
  assert.equal(
    deriveMicState({ isListening: false, isProcessing: false, isSpeaking: true, hasError: false }),
    'speaking',
  );
  assert.equal(
    deriveMicState({ isListening: false, isProcessing: true, isSpeaking: true, hasError: false }),
    'processing',
  );
  assert.equal(
    deriveMicState({ isListening: true, isProcessing: true, isSpeaking: true, hasError: true }),
    'listening',
  );
});
