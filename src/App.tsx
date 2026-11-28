import { useCallback, useEffect, useMemo, useState } from 'react';
import { AppHeader } from './components/AppHeader';
import { BottomNav } from './components/BottomNav';
import { CHAPTER_LIST, PHOTOSYNTHESIS_CHAPTER } from './data/chapters';
import { useBuddyVoice } from './hooks/useBuddyVoice';
import { isAutostartRequested, useRouter } from './hooks/useRouter';
import { BuddyResponderDevScreen } from './screens/BuddyResponderDevScreen';
import { ChapterScreen } from './screens/ChapterScreen';
import { EnterTopicScreen } from './screens/EnterTopicScreen';
import { HomeScreen } from './screens/HomeScreen';
import { ParentScreen } from './screens/ParentScreen';
import { PlayScreen } from './screens/PlayScreen';
import { ProgressScreen } from './screens/ProgressScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { SpokenEvaluatorDevScreen } from './screens/SpokenEvaluatorDevScreen';
import { UploadNotesScreen } from './screens/UploadNotesScreen';
import {
  activateSessionDemoMode,
  DEMO_MODE_FRIENDLY_NOTE,
  isSessionDemoModeActive,
  subscribeSessionDemoMode,
} from './services/aiSessionState';
import { fetchAppStatus } from './services/api';
import {
  loadCustomChapters,
  mergeChaptersCatalog,
  saveCustomChapter,
} from './services/chapterStorage';
import {
  appendLearningSession,
  clearLocalLearningHistory,
  loadAccessibilityPrefs,
  loadLearningHistory,
  saveAccessibilityPrefs,
  saveLearningHistory,
  updateSessionReportDetails,
  upsertCompletedLesson,
  type AccessibilityPreferences,
  type LearningHistoryData,
  type SavedLearningSession,
} from './services/learningHistoryService';
import {
  loadRecentChapters,
  saveRecentChapterStudy,
  type RecentChapterRecord,
} from './services/recentChapters';
import {
  loadScoringProfile,
  saveScoringProfile,
  type ScoringProfile,
} from './services/scoringService';
import type { SubjectFilter } from './services/subjects';
import type { AppRoute, AppStatus, Chapter } from './types/app';

export default function App() {
  const { route, navigate } = useRouter();
  const [accessibility, setAccessibility] = useState<AccessibilityPreferences>(() =>
    loadAccessibilityPrefs(),
  );
  const voice = useBuddyVoice({
    speechRate: accessibility.slowSpeech ? 0.82 : 0.96,
  });
  const [hasMetBuddy, setHasMetBuddy] = useState(() => isAutostartRequested());
  const [customChapters, setCustomChapters] = useState<Chapter[]>(() =>
    loadCustomChapters(),
  );
  const [recentChapters, setRecentChapters] = useState<RecentChapterRecord[]>(() =>
    loadRecentChapters(),
  );
  const [scoringProfile, setScoringProfile] = useState<ScoringProfile>(() =>
    loadScoringProfile(),
  );
  const [learningHistory, setLearningHistory] = useState<LearningHistoryData>(() =>
    loadLearningHistory(),
  );
  const [activePlayChapterId, setActivePlayChapterId] = useState<string>(
    () => loadRecentChapters()[0]?.chapterId ?? PHOTOSYNTHESIS_CHAPTER.id,
  );
  const [selectedSubject, setSelectedSubject] = useState<SubjectFilter>('All');
  const [chapterInitialTab, setChapterInitialTab] = useState<'story' | 'quiz'>('story');
  const [chapterFocusConcepts, setChapterFocusConcepts] = useState<string[]>([]);
  const [chapterSessionKey, setChapterSessionKey] = useState(0);
  const [status, setStatus] = useState<AppStatus>({
    mode: 'demo',
    model: 'gemini-4-hydrogen',
    appName: 'LearnPlay AI',
  });
  const [quotaDemoActive, setQuotaDemoActive] = useState<boolean>(() =>
    isSessionDemoModeActive(),
  );

  const effectiveRuntimeMode = quotaDemoActive ? 'demo' : status.mode;
  const quotaDemoNotice = quotaDemoActive ? DEMO_MODE_FRIENDLY_NOTE : null;

  const allChapters = useMemo(
    () => mergeChaptersCatalog(CHAPTER_LIST, customChapters),
    [customChapters],
  );

  useEffect(() => {
    return subscribeSessionDemoMode((active) => {
      if (active) {
        setQuotaDemoActive(true);
      }
    });
  }, []);

  // Sync accessibility preferences to root document classes
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('a11y-large-text', accessibility.largeText);
    root.classList.toggle('a11y-reduced-motion', accessibility.reducedMotion);
    root.classList.toggle('a11y-high-contrast', accessibility.highContrast);
  }, [accessibility]);

  // Always land cleanly at the top when switching routes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [route]);

  useEffect(() => {
    let active = true;
    fetchAppStatus()
      .then((serverStatus) => {
        if (active) {
          setStatus(serverStatus);
          if (serverStatus.quotaFallback) {
            activateSessionDemoMode();
            setQuotaDemoActive(true);
          }
        }
      })
      .catch(() => {
        // Keep safe local demo indicator if status check is temporarily unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  const handleNavigate = useCallback(
    (nextRoute: AppRoute) => {
      voice.stopSpeaking();
      navigate(nextRoute);
    },
    [navigate, voice],
  );

  const handleSelectActiveChapter = useCallback((chapterId: string) => {
    const updated = saveRecentChapterStudy(chapterId);
    setRecentChapters(updated);
    setActivePlayChapterId(chapterId);
  }, []);

  const handleOpenChapter = (
    chapterId: string,
    initialTab: 'story' | 'quiz' = 'story',
  ) => {
    const updated = saveRecentChapterStudy(chapterId);
    setRecentChapters(updated);
    setActivePlayChapterId(chapterId);
    setChapterInitialTab(initialTab);
    setChapterFocusConcepts([]);
    setChapterSessionKey((k) => k + 1);
    handleNavigate(`/chapter/${chapterId}`);
  };

  const handlePracticeWeakTopics = (chapterId: string, weakConcepts: string[]) => {
    const updated = saveRecentChapterStudy(chapterId);
    setRecentChapters(updated);
    setActivePlayChapterId(chapterId);
    setChapterInitialTab('quiz');
    setChapterFocusConcepts(weakConcepts);
    setChapterSessionKey((k) => k + 1);
    handleNavigate(`/chapter/${chapterId}`);
  };

  const handleSaveCustomChapter = (chapter: Chapter) => {
    const updatedCustom = saveCustomChapter(chapter);
    setCustomChapters(updatedCustom);
    const updatedRecent = saveRecentChapterStudy(chapter.id);
    setRecentChapters(updatedRecent);
    setActivePlayChapterId(chapter.id);
  };

  const handleSaveScoringProfile = useCallback((nextProfile: ScoringProfile) => {
    setScoringProfile(nextProfile);
    saveScoringProfile(nextProfile);
  }, []);

  const handleRecordLearningSession = useCallback(
    (session: SavedLearningSession, subject: string) => {
      setLearningHistory((prev) => {
        const next = appendLearningSession(prev, session, subject);
        saveLearningHistory(next);
        return next;
      });
    },
    [],
  );

  const handleRecordChapterQuizSession = useCallback(
    (
      session: SavedLearningSession,
      subject: string,
      starsEarned: number,
      pointsEarned: number,
    ) => {
      handleRecordLearningSession(session, subject);
      setScoringProfile((prev) => {
        const next: ScoringProfile = {
          ...prev,
          totalStars: prev.totalStars + starsEarned,
          totalPoints: prev.totalPoints + pointsEarned,
        };
        saveScoringProfile(next);
        return next;
      });
    },
    [handleRecordLearningSession],
  );

  const handleSessionReportReady = useCallback(
    (
      sessionId: string,
      details: {
        buddyHeadline: string;
        buddySummary: string;
        nextStepSuggestion: string;
      },
    ) => {
      setLearningHistory((prev) => {
        const next = updateSessionReportDetails(prev, sessionId, details);
        saveLearningHistory(next);
        return next;
      });
    },
    [],
  );

  const handleLessonCompleted = useCallback(
    (params: {
      chapterId: string;
      chapterTitle: string;
      subject: string;
      accuracyPercent?: number | null;
    }) => {
      setLearningHistory((prev) => {
        const next = upsertCompletedLesson(prev, params);
        saveLearningHistory(next);
        return next;
      });
    },
    [],
  );

  const handleChangeAccessibility = useCallback((next: AccessibilityPreferences) => {
    setAccessibility(next);
    saveAccessibilityPrefs(next);
  }, []);

  const handleClearLearningHistory = useCallback(() => {
    const cleared = clearLocalLearningHistory();
    setLearningHistory(cleared.history);
    setScoringProfile(cleared.scoringProfile);
    setRecentChapters([]);
  }, []);

  const activeChapter = useMemo(() => {
    if (!route.startsWith('/chapter/')) return null;
    const chapterId = route.slice('/chapter/'.length);
    return (
      allChapters.find((chapter) => chapter.id === chapterId) ?? PHOTOSYNTHESIS_CHAPTER
    );
  }, [allChapters, route]);

  return (
    <div className="min-h-screen bg-[#FAF7F0] text-[#241E38] flex flex-col">
      <AppHeader
        currentRoute={route}
        onNavigate={handleNavigate}
        runtimeMode={effectiveRuntimeMode}
        demoNotice={quotaDemoNotice}
      />

      <main className="flex-1 pb-24 md:pb-12">
        {route === '/' && (
          <HomeScreen
            chapters={allChapters}
            activeChapterId={activePlayChapterId}
            recentChapters={recentChapters}
            selectedSubject={selectedSubject}
            onChangeSubject={setSelectedSubject}
            runtimeMode={effectiveRuntimeMode}
            hasMetBuddy={hasMetBuddy}
            onMetBuddy={() => setHasMetBuddy(true)}
            onSelectActiveChapter={handleSelectActiveChapter}
            onOpenChapter={(chapterId) => handleOpenChapter(chapterId, 'story')}
            onOpenUploadNotes={() => handleNavigate('/upload-notes')}
            onOpenEnterTopic={() => handleNavigate('/enter-topic')}
            language={voice.language}
            onChangeLanguage={voice.setLanguage}
            audioUnlocked={voice.audioUnlocked}
            isMuted={voice.isMuted}
            isSpeaking={voice.isSpeaking}
            voiceNotice={voice.voiceNotice}
            onUnlockAudio={voice.unlockAudio}
            onUnlockAndSpeak={voice.unlockAndSpeak}
            onSpeak={voice.speak}
            onStopSpeaking={voice.stopSpeaking}
            onToggleMute={voice.toggleMute}
          />
        )}

        {activeChapter && (
          <ChapterScreen
            key={`${activeChapter.id}-${chapterInitialTab}-${chapterSessionKey}`}
            chapter={activeChapter}
            chapters={allChapters}
            initialTab={chapterInitialTab}
            initialFocusConcepts={chapterFocusConcepts}
            audioUnlocked={voice.audioUnlocked}
            isMuted={voice.isMuted}
            isSpeaking={voice.isSpeaking}
            language={voice.language}
            voiceNotice={voice.voiceNotice}
            onUnlockAndSpeak={voice.unlockAndSpeak}
            onSpeak={voice.speak}
            onStopSpeaking={voice.stopSpeaking}
            onChangeChapter={(nextChapterId, tab) => handleOpenChapter(nextChapterId, tab)}
            onLessonCompleted={handleLessonCompleted}
            onRecordQuizSession={handleRecordChapterQuizSession}
            onBackHome={() => handleNavigate('/')}
          />
        )}

        {route === '/upload-notes' && (
          <UploadNotesScreen
            runtimeMode={effectiveRuntimeMode}
            chapters={allChapters}
            selectedSubject={selectedSubject}
            onChangeSubject={setSelectedSubject}
            onOpenChapter={(chapterId) => handleOpenChapter(chapterId, 'story')}
            onSaveChapter={handleSaveCustomChapter}
            onUnderstandChapter={(chapterId) => handleOpenChapter(chapterId, 'story')}
            onStartVoiceQuiz={(chapterId) => handleOpenChapter(chapterId, 'quiz')}
            onPlayGames={() => handleNavigate('/play')}
            onBackHome={() => handleNavigate('/')}
          />
        )}

        {route === '/enter-topic' && (
          <EnterTopicScreen
            chapters={allChapters}
            activeChapter={
              allChapters.find((chapter) => chapter.id === activePlayChapterId) ??
              PHOTOSYNTHESIS_CHAPTER
            }
            onSelectActiveChapter={handleSelectActiveChapter}
            language={voice.language}
            audioUnlocked={voice.audioUnlocked}
            isMuted={voice.isMuted}
            isSpeaking={voice.isSpeaking}
            voiceNotice={voice.voiceNotice}
            onUnlockAndSpeak={voice.unlockAndSpeak}
            onSpeak={voice.speak}
            onStopSpeaking={voice.stopSpeaking}
            onBackHome={() => handleNavigate('/')}
          />
        )}

        {route === '/play' && (
          <PlayScreen
            chapters={allChapters}
            activeChapterId={activePlayChapterId}
            selectedSubject={selectedSubject}
            onChangeSubject={setSelectedSubject}
            scoringProfile={scoringProfile}
            language={voice.language}
            audioUnlocked={voice.audioUnlocked}
            isMuted={voice.isMuted}
            isSpeaking={voice.isSpeaking}
            onSelectChapter={(chapterId) => {
              setActivePlayChapterId(chapterId);
              const updated = saveRecentChapterStudy(chapterId);
              setRecentChapters(updated);
            }}
            onChangeLanguage={voice.setLanguage}
            onSpeak={voice.speak}
            onUnlockAndSpeak={voice.unlockAndSpeak}
            onStopSpeaking={voice.stopSpeaking}
            onSaveScoringProfile={handleSaveScoringProfile}
            onRecordLearningSession={handleRecordLearningSession}
            onSessionReportReady={handleSessionReportReady}
            onPracticeWeakTopics={handlePracticeWeakTopics}
          />
        )}

        {route === '/progress' && (
          <ProgressScreen
            chapters={allChapters}
            selectedSubject={selectedSubject}
            onChangeSubject={setSelectedSubject}
            history={learningHistory}
            scoringProfile={scoringProfile}
            onOpenChapter={handleOpenChapter}
            onPracticeWeakTopics={handlePracticeWeakTopics}
            onOpenPlay={(chapterId) => {
              if (chapterId) setActivePlayChapterId(chapterId);
              handleNavigate('/play');
            }}
          />
        )}

        {route === '/parent' && (
          <ParentScreen
            chapters={allChapters}
            history={learningHistory}
            scoringProfile={scoringProfile}
            language={voice.language}
            isMuted={voice.isMuted}
            accessibility={accessibility}
            onChangeLanguage={voice.setLanguage}
            onToggleMute={voice.toggleMute}
            onChangeAccessibility={handleChangeAccessibility}
            onPracticeWeakTopics={handlePracticeWeakTopics}
            onClearLearningHistory={handleClearLearningHistory}
          />
        )}

        {route === '/settings' && (
          <SettingsScreen
            isMuted={voice.isMuted}
            language={voice.language}
            runtimeMode={effectiveRuntimeMode}
            onToggleMute={voice.toggleMute}
            onChangeLanguage={voice.setLanguage}
            onOpenParentCorner={() => handleNavigate('/parent')}
            onOpenDevEvaluator={
              import.meta.env.DEV
                ? () => handleNavigate('/dev/spoken-evaluator')
                : undefined
            }
            onOpenDevBuddyTests={
              import.meta.env.DEV
                ? () => handleNavigate('/dev/buddy-tests')
                : undefined
            }
            onBackHome={() => handleNavigate('/')}
          />
        )}

        {import.meta.env.DEV && route === '/dev/spoken-evaluator' && (
          <SpokenEvaluatorDevScreen
            runtimeMode={effectiveRuntimeMode}
            onBackSettings={() => handleNavigate('/settings')}
          />
        )}

        {import.meta.env.DEV && route === '/dev/buddy-tests' && (
          <BuddyResponderDevScreen
            runtimeMode={effectiveRuntimeMode}
            activeChapterId={activePlayChapterId}
            chapters={allChapters}
            onSwitchActiveChapter={handleSelectActiveChapter}
            onBackSettings={() => handleNavigate('/settings')}
          />
        )}
      </main>

      <BottomNav currentRoute={route} onNavigate={handleNavigate} />
    </div>
  );
}
