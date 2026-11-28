import { ArrowLeft, ArrowRight, FlaskConical, ShieldCheck, Volume2, VolumeX } from 'lucide-react';
import { BuddyMascot } from '../components/BuddyMascot';
import {
  VOICE_LANGUAGE_ORDER,
  VOICE_LANGUAGES,
  VOICE_PRIVACY_NOTE,
  type VoiceLanguage,
} from '../services/voiceService';
import type { RuntimeMode } from '../types/app';

interface SettingsScreenProps {
  isMuted: boolean;
  language: VoiceLanguage;
  runtimeMode: RuntimeMode;
  onToggleMute: () => void;
  onChangeLanguage: (lang: VoiceLanguage) => void;
  onOpenParentCorner?: () => void;
  onOpenDevEvaluator?: () => void;
  onOpenDevBuddyTests?: () => void;
  onBackHome: () => void;
}

export function SettingsScreen({
  isMuted,
  language,
  runtimeMode,
  onToggleMute,
  onChangeLanguage,
  onOpenParentCorner,
  onOpenDevEvaluator,
  onOpenDevBuddyTests,
  onBackHome,
}: SettingsScreenProps) {
  const activeLanguage = VOICE_LANGUAGES[language];

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      <div className="mb-5">
        <button
          type="button"
          onClick={onBackHome}
          className="min-h-[44px] px-4 py-2 rounded-2xl bg-[#FFFDF9] border border-[#E6DFD0] hover:bg-[#EFEAFE] text-[#241E38] font-bold text-sm inline-flex items-center gap-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E4CF2] cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Home
        </button>
      </div>

      <div className="bg-[#FFFDF9] border border-[#EAE4D7] rounded-3xl p-6 sm:p-8 space-y-7">
        <div className="flex flex-col sm:flex-row items-center gap-5 pb-6 border-b border-[#EFEAE0]">
          <BuddyMascot expression="listening" size="sm" />
          <div className="text-center sm:text-left">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#241E38]">
              Settings
            </h1>
            <p className="text-sm sm:text-base text-[#5C5574]">
              Manage Buddy&apos;s voice, language, and sound preferences.
            </p>
          </div>
        </div>

        {/* Working Audio Setting */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#241E38]">
              Buddy voice &amp; chimes
            </h2>
            <p className="text-sm text-[#5C5574]">
              Audio always waits for your tap before playing.
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleMute}
            aria-pressed={!isMuted}
            className={`min-h-[48px] px-5 py-2.5 rounded-2xl font-bold text-sm inline-flex items-center gap-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E4CF2] cursor-pointer whitespace-nowrap ${
              isMuted
                ? 'bg-[#FAF7F0] text-[#5C5574] border border-[#DED7C8] hover:bg-[#EFEAFE]'
                : 'bg-[#6E4CF2] text-white hover:bg-[#5835D8]'
            }`}
          >
            {isMuted ? (
              <>
                <VolumeX className="w-4 h-4" aria-hidden="true" />
                Muted
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4" aria-hidden="true" />
                Sound On
              </>
            )}
          </button>
        </div>

        {/* Voice Language Selector */}
        <div className="pt-6 border-t border-[#EFEAE0] space-y-3">
          <div>
            <h2 className="font-display text-lg font-bold text-[#241E38]">
              Voice recognition language
            </h2>
            <p className="text-sm text-[#5C5574]">
              Choose your language before listening. Mid-sentence language switching is not supported.
            </p>
          </div>

          <div
            role="group"
            aria-label="Default voice language"
            className="grid grid-cols-1 sm:grid-cols-3 gap-2"
          >
            {VOICE_LANGUAGE_ORDER.map((langId) => {
              const opt = VOICE_LANGUAGES[langId];
              const selected = language === langId;
              return (
                <button
                  key={langId}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onChangeLanguage(langId)}
                  className={`min-h-[46px] px-4 py-2.5 rounded-2xl text-sm font-bold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E4CF2] cursor-pointer ${
                    selected
                      ? 'bg-[#6E4CF2] text-white'
                      : 'bg-[#FAF7F0] text-[#241E38] border border-[#E4DDD0] hover:bg-[#EFEAFE]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {activeLanguage.note && (
            <p className="text-xs font-semibold text-[#5C5574] bg-[#FAF7F0] border border-[#EAE4D7] rounded-xl px-3.5 py-2.5">
              {activeLanguage.note}
            </p>
          )}

          {/* Voice Privacy Note */}
          <div
            data-testid="settings-voice-privacy-note"
            className="rounded-2xl bg-[#E6F6FE] border border-[#BAE3FA] px-4 py-3 flex items-start gap-2.5"
          >
            <ShieldCheck className="w-4 h-4 text-[#0369A1] mt-0.5 shrink-0" aria-hidden="true" />
            <p className="text-xs sm:text-sm font-semibold text-[#075985] leading-relaxed">
              {VOICE_PRIVACY_NOTE}
            </p>
          </div>
        </div>

        {/* Mode Info */}
        <div className="pt-6 border-t border-[#EFEAE0] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-[#241E38]">
              Companion mode
            </h2>
            <p className="text-sm text-[#5C5574]">
              {runtimeMode === 'demo'
                ? 'Running in local Demo mode so every screen works without an API key.'
                : 'Connected to the server-side AI companion service.'}
            </p>
          </div>
          <span className="text-sm font-bold text-[#5835D8]">
            {runtimeMode === 'demo' ? 'Demo mode' : 'Live AI'}
          </span>
        </div>

        {/* Accessibility & Parental Controls link */}
        {onOpenParentCorner && (
          <div className="pt-6 border-t border-[#EFEAE0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-bold text-[#241E38]">
                Accessibility &amp; Parent Controls
              </h2>
              <p className="text-sm text-[#5C5574]">
                Adjust slower Buddy speech, larger text, reduced motion, high contrast, or clear local history in Parent Corner.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenParentCorner}
              className="min-h-[46px] px-5 py-2.5 rounded-2xl bg-[#EFEAFE] hover:bg-[#E2D8FD] text-[#5835D8] font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E4CF2] cursor-pointer shrink-0 whitespace-nowrap"
            >
              Open Parent Corner
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Dev-Only Test Panels (hidden from normal/production users) */}
        {import.meta.env.DEV && (onOpenDevEvaluator || onOpenDevBuddyTests) && (
          <div className="pt-6 border-t border-[#EFEAE0] space-y-3">
            {onOpenDevBuddyTests && (
              <div className="rounded-2xl bg-[#FEF9E7] border border-[#F3D27A] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-extrabold uppercase tracking-wide text-[#8A5100] inline-flex items-center gap-1.5">
                    <FlaskConical className="w-3.5 h-3.5" aria-hidden="true" />
                    Developer Tools (Dev Only)
                  </p>
                  <h2 className="font-display text-lg font-bold text-[#241E38]">
                    Buddy Grounded Responder Test Panel
                  </h2>
                  <p className="text-xs sm:text-sm text-[#5C5574]">
                    Run 5 automated checks (grounding, extra-info label, Hindi/English switching, prompt-injection guard, and kind correction) with pass/fail output.
                  </p>
                </div>
                <button
                  type="button"
                  data-testid="open-buddy-dev-tests"
                  onClick={onOpenDevBuddyTests}
                  className="min-h-[46px] px-5 py-2.5 rounded-2xl bg-[#6E4CF2] hover:bg-[#5835D8] text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                >
                  <FlaskConical className="w-4 h-4" aria-hidden="true" />
                  Open Buddy Tests
                </button>
              </div>
            )}

            {onOpenDevEvaluator && (
              <div className="rounded-2xl bg-[#FEF9E7] border border-[#F3D27A] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-extrabold uppercase tracking-wide text-[#8A5100] inline-flex items-center gap-1.5">
                    <FlaskConical className="w-3.5 h-3.5" aria-hidden="true" />
                    Developer Tools (Dev Only)
                  </p>
                  <h2 className="font-display text-lg font-bold text-[#241E38]">
                    Spoken-Answer Evaluator Test Panel
                  </h2>
                  <p className="text-xs sm:text-sm text-[#5C5574]">
                    Run 12 sample answers (Hindi, English, Hinglish, partial, wrong, off-topic, unclear) and inspect the evaluator JSON.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenDevEvaluator}
                  className="min-h-[46px] px-5 py-2.5 rounded-2xl bg-[#6E4CF2] hover:bg-[#5835D8] text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                >
                  <FlaskConical className="w-4 h-4" aria-hidden="true" />
                  Open Evaluator Lab
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
