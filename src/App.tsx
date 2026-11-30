import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckSquare,
  MoonStar,
  Settings,
  Target,
  Timer,
} from 'lucide-react';
import { AuditPlanView } from './components/AuditPlanView';
import { BodyView } from './components/BodyView';
import { CoverScreen } from './components/CoverScreen';
import { DailyChallengesView } from './components/DailyChallengesView';
import { FocusView } from './components/FocusView';
import { GogginsMindsetView } from './components/GogginsMindsetView';
import { LessonDeckModal } from './components/LessonDeckModal';
import { SettingsView } from './components/SettingsView';
import { SpiritualView } from './components/SpiritualView';
import type { User } from 'firebase/auth';
import {
  IosConfirmDialog,
  IosPageHeader,
  TactileBellButton,
  TactileFloatingTabBar,
  TactileOdometer,
  TactileSegmentedTabs,
} from './components/TactilePrimitives';
import { TactileSwipePager } from './components/TactileSwipePager';
import { TodayView } from './components/TodayView';
import { sharedSoundEngine } from './moments/sound';
import {
  DriveBackupMeta,
  deleteProtocolBackupFromDrive,
  findProtocolBackupInDrive,
  getDriveAccessToken,
  initGoogleAuth,
  loadProtocolBackupFromDrive,
  saveProtocolBackupToDrive,
  signInWithGoogleDrive,
  signOutGoogle,
} from './services/googleAuthDrive';
import {
  AppPreferences,
  BuildSubTab,
  DailyLog,
  PhysicalGoal,
  PlanSubTab,
  ProtocolState,
  TabId,
} from './types/protocol';
import { getUiStrings } from './utils/i18n';
import {
  createInitialProtocolState,
  formatIsoDate,
  getOrCreateDailyLog,
  getProtocolDayNumber,
  loadProtocolState,
  resolveEffectiveAccentColor,
  resolveIsDarkTheme,
  saveProtocolState,
  toggleChallengeId,
  toggleFocusAreaSelection,
  validateProtocolImport,
} from './utils/protocol';

export default function App() {
  const todayIso = useMemo(() => formatIsoDate(new Date()), []);
  const urlParams = useMemo(() => {
    if (typeof window === 'undefined') {
      return { autostart: false };
    }
    const sp = new URLSearchParams(window.location.search);
    return {
      autostart: sp.get('autostart') === '1',
    };
  }, []);

  const [state, setState] = useState<ProtocolState>(() => loadProtocolState(todayIso));
  const [activeTab, setActiveTab] = useState<TabId>('today');
  const [buildSubTab, setBuildSubTab] = useState<BuildSubTab>('focus');
  const [planSubTab, setPlanSubTab] = useState<PlanSubTab>('goals');
  const [isDeckOpen, setIsDeckOpen] = useState(false);

  const [googleUser, setGoogleUser] = useState<User | null>(null);
  const [hasDriveToken, setHasDriveToken] = useState(false);
  const [googleAuthError, setGoogleAuthError] = useState<string | null>(null);
  const [cloudBackupMeta, setCloudBackupMeta] = useState<DriveBackupMeta | null>(null);
  const [cloudBusy, setCloudBusy] = useState(false);
  const [cloudMessage, setCloudMessage] = useState<{ kind: 'ok' | 'err'; text: string } | null>(
    null
  );
  const [pendingCloudAction, setPendingCloudAction] = useState<
    'overwrite_backup' | 'restore_backup' | 'delete_backup' | null
  >(null);

  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return true;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    saveProtocolState(state);
  }, [state]);

  useEffect(() => {
    sharedSoundEngine.setEnabled(Boolean(state.preferences.soundEnabled));
  }, [state.preferences.soundEnabled]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    const unsubscribe = initGoogleAuth(
      (user, token) => {
        setGoogleUser(user);
        setHasDriveToken(Boolean(token));
        void findProtocolBackupInDrive(token)
          .then((meta) => setCloudBackupMeta(meta))
          .catch(() => {
            // Silently ignore initial metadata lookup errors until user triggers sync
          });
      },
      (user) => {
        setGoogleUser(user);
        setHasDriveToken(false);
        if (!user) {
          setCloudBackupMeta(null);
        }
      }
    );
    return unsubscribe;
  }, []);

  const language = state.preferences.language;
  const dayNumber = getProtocolDayNumber(state.startDate, state.selectedDate);
  const effectiveAccent = resolveEffectiveAccentColor(state.preferences, dayNumber);
  const isDark = resolveIsDarkTheme(state.preferences.themeMode, systemPrefersDark);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = language;
    root.dir = language === 'ar' ? 'rtl' : 'ltr';
    root.classList.toggle('dark', isDark);
    root.setAttribute('data-accent', effectiveAccent);
    root.setAttribute('data-font', state.preferences.customFont);
  }, [language, isDark, effectiveAccent, state.preferences.customFont]);

  const t = getUiStrings(language);
  const tabs: Array<{
    id: TabId;
    label: string;
    title: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'today', label: t.tabs.today, title: t.tabTitles.today, icon: CheckSquare },
    { id: 'spiritual', label: t.tabs.spiritual, title: t.tabTitles.spiritual, icon: MoonStar },
    { id: 'build', label: t.tabs.build, title: t.tabTitles.build, icon: Timer },
    { id: 'plan', label: t.tabs.plan, title: t.tabTitles.plan, icon: Target },
    { id: 'settings', label: t.tabs.settings, title: t.tabTitles.settings, icon: Settings },
  ];

  const handleNavigateFromDeck = (tab: TabId, subTab?: BuildSubTab | PlanSubTab) => {
    setState((prev) => ({ ...prev, hasStarted: true }));
    setActiveTab(tab);
    if (tab === 'build' && (subTab === 'focus' || subTab === 'body')) {
      setBuildSubTab(subTab);
    } else if (tab === 'plan' && (subTab === 'goals' || subTab === 'challenges' || subTab === 'goggins')) {
      setPlanSubTab(subTab);
    }
  };

  const showCover = !state.hasStarted && !urlParams.autostart;
  const currentLog = getOrCreateDailyLog(state, state.selectedDate);
  const currentTabMeta = tabs.find((tab) => tab.id === activeTab) ?? tabs[0];
  const activeTabIndex = tabs.findIndex((tab) => tab.id === activeTab);
  const buildSubOrder: BuildSubTab[] = ['focus', 'body'];
  const buildSubIndex = buildSubOrder.indexOf(buildSubTab);
  const planSubOrder: PlanSubTab[] = ['goals', 'challenges', 'goggins'];
  const planSubIndex = planSubOrder.indexOf(planSubTab);

  const updatePreferences = (patch: Partial<AppPreferences>) => {
    setState((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        ...patch,
      },
    }));
  };

  const updateCurrentLog = (updater: (prev: DailyLog) => DailyLog) => {
    setState((prev) => {
      const existing = getOrCreateDailyLog(prev, prev.selectedDate);
      const updated = updater(existing);
      return {
        ...prev,
        dailyLogs: {
          ...prev.dailyLogs,
          [prev.selectedDate]: updated,
        },
      };
    });
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `protocol-90-backup-${todayIso}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (raw: string): boolean => {
    const imported = validateProtocolImport(raw, todayIso);
    if (!imported) return false;
    setState({ ...imported, hasStarted: true });
    return true;
  };

  const handleResetProtocol = () => {
    const fresh = createInitialProtocolState(todayIso);
    setState({
      ...fresh,
      hasStarted: true,
      preferences: state.preferences,
    });
  };

  const handleGoogleSignIn = async () => {
    setCloudBusy(true);
    setGoogleAuthError(null);
    setCloudMessage(null);
    try {
      const { user, accessToken } = await signInWithGoogleDrive();
      setGoogleUser(user);
      setHasDriveToken(true);
      try {
        const meta = await findProtocolBackupInDrive(accessToken);
        setCloudBackupMeta(meta);
      } catch {
        setCloudBackupMeta(null);
      }
      setState((prev) => ({ ...prev, hasStarted: true }));
    } catch (err) {
      const msg =
        language === 'ar'
          ? 'تعذر إتمام تسجيل الدخول بحساب Google. تأكد من السماح بالنوافذ المنبثقة وأعد المحاولة.'
          : 'Could not complete Google Sign-In. Please allow popups and try again.';
      setGoogleAuthError(msg);
      setCloudMessage({ kind: 'err', text: msg });
      console.error('Google Sign-In failed:', err);
    } finally {
      setCloudBusy(false);
    }
  };

  const handleGoogleSignOut = async () => {
    setCloudBusy(true);
    try {
      await signOutGoogle();
      setGoogleUser(null);
      setHasDriveToken(false);
      setCloudBackupMeta(null);
      setCloudMessage(null);
    } finally {
      setCloudBusy(false);
    }
  };

  const executeDriveSave = async (existingFileId?: string | null) => {
    const token = getDriveAccessToken();
    if (!token) {
      setHasDriveToken(false);
      setCloudMessage({ kind: 'err', text: t.settings.cloudErrGeneric });
      return;
    }
    setCloudBusy(true);
    setCloudMessage(null);
    try {
      const saved = await saveProtocolBackupToDrive(token, state, existingFileId);
      setCloudBackupMeta(saved);
      setCloudMessage({ kind: 'ok', text: t.settings.cloudSavedOk });
    } catch {
      setCloudMessage({ kind: 'err', text: t.settings.cloudErrGeneric });
    } finally {
      setCloudBusy(false);
    }
  };

  const handleCloudSaveRequest = () => {
    if (cloudBackupMeta?.fileId) {
      setPendingCloudAction('overwrite_backup');
    } else {
      void executeDriveSave(null);
    }
  };

  const handleConfirmCloudAction = async () => {
    const action = pendingCloudAction;
    if (!action) return;
    const token = getDriveAccessToken();
    if (!token) {
      setPendingCloudAction(null);
      setHasDriveToken(false);
      setCloudMessage({ kind: 'err', text: t.settings.cloudErrGeneric });
      return;
    }

    setCloudBusy(true);
    setCloudMessage(null);
    try {
      if (action === 'overwrite_backup' && cloudBackupMeta?.fileId) {
        const saved = await saveProtocolBackupToDrive(token, state, cloudBackupMeta.fileId);
        setCloudBackupMeta(saved);
        setCloudMessage({ kind: 'ok', text: t.settings.cloudSavedOk });
      } else if (action === 'restore_backup' && cloudBackupMeta?.fileId) {
        const restored = await loadProtocolBackupFromDrive(
          token,
          cloudBackupMeta.fileId,
          todayIso
        );
        if (restored) {
          setState({ ...restored, hasStarted: true });
          setCloudMessage({ kind: 'ok', text: t.settings.cloudRestoredOk });
        } else {
          setCloudMessage({ kind: 'err', text: t.settings.importError });
        }
      } else if (action === 'delete_backup' && cloudBackupMeta?.fileId) {
        await deleteProtocolBackupFromDrive(token, cloudBackupMeta.fileId);
        setCloudBackupMeta(null);
        setCloudMessage({ kind: 'ok', text: t.settings.cloudDeletedOk });
      }
    } catch {
      setCloudMessage({ kind: 'err', text: t.settings.cloudErrGeneric });
    } finally {
      setCloudBusy(false);
      setPendingCloudAction(null);
    }
  };

  if (showCover) {
    return (
      <>
        <CoverScreen
          language={language}
          isDark={isDark}
          soundEnabled={Boolean(state.preferences.soundEnabled)}
          googleUserEmail={googleUser?.email}
          googleSigningIn={cloudBusy}
          googleAuthError={googleAuthError}
          onToggleSound={() =>
            updatePreferences({ soundEnabled: !(state.preferences.soundEnabled ?? false) })
          }
          onToggleLanguage={(lang) => updatePreferences({ language: lang })}
          onToggleTheme={(mode) => updatePreferences({ themeMode: mode })}
          onStartAsGuest={() => setState((prev) => ({ ...prev, hasStarted: true }))}
          onGoogleSignIn={handleGoogleSignIn}
          onOpenDeck={() => setIsDeckOpen(true)}
        />
        <LessonDeckModal
          language={language}
          isOpen={isDeckOpen}
          onClose={() => setIsDeckOpen(false)}
          onNavigateTab={handleNavigateFromDeck}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip ios-ambient-bg text-slate-900 dark:text-white flex flex-col">
      {/* iOS 27 Scroll-Edge Floating Glass Header (No Hard 1px Border) */}
      <header className="sticky top-0 z-30 w-full ios-scroll-edge-top">
        {/* Mobile Compact Glass Pill Strip */}
        <div className="lg:hidden px-3.5 pt-2 pb-1.5 flex items-center justify-between gap-2">
          <div className="ios-glass-pill rounded-full px-3.5 py-1.5 min-w-0 flex items-center gap-2">
            <span className="text-sm font-bold text-slate-900 dark:text-white font-display truncate">
              {currentTabMeta.title}
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums whitespace-nowrap shrink-0 inline-flex items-center gap-0.5">
              · <TactileOdometer value={dayNumber} />/90
            </span>
          </div>

          <div className="ios-glass-pill rounded-full p-1 flex items-center gap-1 shrink-0">
            <TactileBellButton
              enabled={Boolean(state.preferences.soundEnabled)}
              onToggle={() =>
                updatePreferences({ soundEnabled: !(state.preferences.soundEnabled ?? false) })
              }
              ariaLabel={language === 'ar' ? 'تبديل الصوت الفيزيائي' : 'Toggle tactile audio'}
            />

            <button
              type="button"
              onClick={() => {
                sharedSoundEngine.playTick(1.0);
                setIsDeckOpen(true);
              }}
              aria-label={language === 'ar' ? 'عرض بطاقات الدرس' : 'View lesson cards'}
              className="ios-pressable min-h-[38px] px-3 py-1.5 rounded-full bg-[var(--accent-primary)] text-xs font-semibold text-white inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-sm"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{t.cardsBtn}</span>
            </button>
          </div>
        </div>

        {/* Desktop 3-Zone Floating Liquid Glass Bar */}
        <div className="hidden lg:flex max-w-6xl mx-auto px-8 pt-4 pb-2 items-center justify-between gap-6">
          {/* Zone 1: Brand Wordmark Pill */}
          <button
            type="button"
            onClick={() => setActiveTab('today')}
            className="ios-pressable ios-glass-pill rounded-full px-4 py-2 text-base font-extrabold tracking-tight text-slate-900 dark:text-white font-display whitespace-nowrap shrink-0"
          >
            {t.brand}
          </button>

          {/* Zone 2: Floating Liquid Glass Segmented Navigation (Single Unified Glass Capsule) */}
          <nav
            aria-label={language === 'ar' ? 'التنقل الرئيسي' : 'Primary Navigation'}
            className="ios-glass-pill rounded-full p-1"
          >
            <TactileSegmentedTabs
              variant="glass"
              bare
              size="sm"
              ariaLabel={language === 'ar' ? 'التنقل الرئيسي' : 'Primary Navigation'}
              value={activeTab}
              onChange={setActiveTab}
              options={tabs.map((tab) => ({
                id: tab.id,
                label: tab.label,
              }))}
            />
          </nav>

          {/* Zone 3: Sound Bell + Lesson Cards CTA */}
          <div className="ios-glass-pill rounded-full p-1 flex items-center gap-1.5 shrink-0">
            <TactileBellButton
              enabled={Boolean(state.preferences.soundEnabled)}
              onToggle={() =>
                updatePreferences({ soundEnabled: !(state.preferences.soundEnabled ?? false) })
              }
              ariaLabel={language === 'ar' ? 'تبديل الصوت الفيزيائي' : 'Toggle tactile audio'}
            />
            <button
              type="button"
              onClick={() => {
                sharedSoundEngine.playTick(1.0);
                setIsDeckOpen(true);
              }}
              className="ios-pressable min-h-[40px] px-4 py-2 rounded-full bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-xs font-semibold text-white inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 shadow-sm"
            >
              <BookOpen className="w-4 h-4" />
              <span>{t.cardsFullBtn}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Workspace (Swipeable Left/Right Across All 5 Menus) */}
      <TactileSwipePager
        isRtl={language === 'ar'}
        canGoPrev={activeTabIndex > 0}
        canGoNext={activeTabIndex < tabs.length - 1}
        onGoPrev={() => {
          if (activeTabIndex > 0) setActiveTab(tabs[activeTabIndex - 1].id);
        }}
        onGoNext={() => {
          if (activeTabIndex < tabs.length - 1) setActiveTab(tabs[activeTabIndex + 1].id);
        }}
        className="flex-1 w-full min-w-0 flex flex-col"
      >
        <main
          key={activeTab}
          className="animate-ios-enter flex-1 w-full min-w-0 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 pb-28 lg:pb-14"
        >
        {activeTab === 'today' ? (
          <TodayView
            language={language}
            todayIso={todayIso}
            startDate={state.startDate}
            selectedDate={state.selectedDate}
            log={currentLog}
            proteinTarget={state.proteinTarget}
            stepsTarget={state.stepsTarget}
            onSelectDate={(isoDate) => setState((prev) => ({ ...prev, selectedDate: isoDate }))}
            onUpdateLog={updateCurrentLog}
            onNavigate={(tab, subTab) => {
              setActiveTab(tab);
              if (tab === 'build' && subTab) setBuildSubTab(subTab);
            }}
          />
        ) : null}

        {activeTab === 'build' ? (
          <div className="space-y-5">
            <IosPageHeader
              eyebrow={
                language === 'ar'
                  ? `التركيز والجسد · اليوم ${dayNumber} من 90`
                  : `Focus & Body · Day ${dayNumber} of 90`
              }
              title={t.tabTitles.build}
              subtitle={
                language === 'ar'
                  ? 'مساحة هادئة للتركيز العميق وبناء المهارة، مع متابعة التمرين والبروتين والخطوات'
                  : 'A calm workspace for deep focus and skill building, alongside training, protein, and steps'
              }
            />

            <TactileSegmentedTabs
              fullWidth
              variant="glass"
              ariaLabel={language === 'ar' ? 'أقسام التركيز والجسد' : 'Focus and body sections'}
              value={buildSubTab}
              onChange={setBuildSubTab}
              options={[
                { id: 'focus', label: language === 'ar' ? 'التركيز والمشاريع' : 'Focus & Projects' },
                { id: 'body', label: language === 'ar' ? 'الجسد والتمرين' : 'Body & Training' },
              ]}
            />

            <TactileSwipePager
              isRtl={language === 'ar'}
              allowEdgeBubble
              canGoPrev={buildSubIndex > 0}
              canGoNext={buildSubIndex < buildSubOrder.length - 1}
              onGoPrev={() => {
                if (buildSubIndex > 0) setBuildSubTab(buildSubOrder[buildSubIndex - 1]);
              }}
              onGoNext={() => {
                if (buildSubIndex < buildSubOrder.length - 1) {
                  setBuildSubTab(buildSubOrder[buildSubIndex + 1]);
                }
              }}
            >
            {buildSubTab === 'focus' ? (
              <FocusView
                language={language}
                log={currentLog}
                primarySkill={state.primarySkill}
                totalSkillMinutes={state.totalSkillMinutes}
                detoxApps={state.detoxApps}
                realProjects={state.realProjects}
                onUpdatePrimarySkill={(skill) =>
                  setState((prev) => ({ ...prev, primarySkill: skill }))
                }
                onLogFocusMinutes={(minutes) =>
                  setState((prev) => {
                    const existing = getOrCreateDailyLog(prev, prev.selectedDate);
                    return {
                      ...prev,
                      totalSkillMinutes: prev.totalSkillMinutes + minutes,
                      dailyLogs: {
                        ...prev.dailyLogs,
                        [prev.selectedDate]: {
                          ...existing,
                          focusMinutes: existing.focusMinutes + minutes,
                        },
                      },
                    };
                  })
                }
                onLogUrgeDefeated={() =>
                  updateCurrentLog((prev) => ({
                    ...prev,
                    urgesDefeated: (prev.urgesDefeated ?? 0) + 1,
                  }))
                }
                onToggleDetoxApp={(id) =>
                  setState((prev) => ({
                    ...prev,
                    detoxApps: prev.detoxApps.map((a) =>
                      a.id === id ? { ...a, deletedOrRestricted: !a.deletedOrRestricted } : a
                    ),
                  }))
                }
                onAddDetoxApp={(name) =>
                  setState((prev) => ({
                    ...prev,
                    detoxApps: [
                      ...prev.detoxApps,
                      {
                        id: `app-${Date.now()}`,
                        name,
                        deletedOrRestricted: true,
                        minutesSavedPerDay: 30,
                      },
                    ],
                  }))
                }
                onDeleteDetoxApp={(id) =>
                  setState((prev) => ({
                    ...prev,
                    detoxApps: prev.detoxApps.filter((a) => a.id !== id),
                  }))
                }
                onAddProject={(title, skillTag) =>
                  setState((prev) => ({
                    ...prev,
                    realProjects: [
                      {
                        id: `proj-${Date.now()}`,
                        title,
                        skillTag,
                        progress: 10,
                        status: 'active',
                      },
                      ...prev.realProjects,
                    ],
                  }))
                }
                onUpdateProjectProgress={(id, progress) =>
                  setState((prev) => ({
                    ...prev,
                    realProjects: prev.realProjects.map((p) =>
                      p.id === id
                        ? { ...p, progress, status: progress === 100 ? 'shipped' : 'active' }
                        : p
                    ),
                  }))
                }
                onDeleteProject={(id) =>
                  setState((prev) => ({
                    ...prev,
                    realProjects: prev.realProjects.filter((p) => p.id !== id),
                  }))
                }
              />
            ) : (
              <BodyView
                language={language}
                selectedDate={state.selectedDate}
                log={currentLog}
                physicalGoal={state.physicalGoal}
                proteinTarget={state.proteinTarget}
                stepsTarget={state.stepsTarget}
                weeklyWorkoutPlan={state.weeklyWorkoutPlan}
                onUpdateLog={updateCurrentLog}
                onUpdateGoalConfig={(goal: PhysicalGoal, protein: number, steps: number) =>
                  setState((prev) => ({
                    ...prev,
                    physicalGoal: goal,
                    proteinTarget: protein,
                    stepsTarget: steps,
                  }))
                }
                onUpdateWorkoutDay={(dayIndex, title, isRest) =>
                  setState((prev) => ({
                    ...prev,
                    weeklyWorkoutPlan: prev.weeklyWorkoutPlan.map((d) =>
                      d.dayIndex === dayIndex ? { ...d, title, isRest } : d
                    ),
                  }))
                }
              />
            )}
            </TactileSwipePager>
          </div>
        ) : null}

        {activeTab === 'plan' ? (
          <div className="space-y-5">
            <IosPageHeader
              eyebrow={
                language === 'ar'
                  ? `الخطة والعقلية · اليوم ${dayNumber} من 90`
                  : `Plan & Mindset · Day ${dayNumber} of 90`
              }
              title={t.tabTitles.plan}
              subtitle={
                language === 'ar'
                  ? 'أهداف الـ 90 يوماً والبيئة، التحديات اليومية البسيطة، وعقلية غوغينز بدون تعقيد'
                  : '90-day goals & environment, simple daily challenges, and Goggins mindset without clutter'
              }
            />

            <TactileSegmentedTabs
              fullWidth
              variant="glass"
              ariaLabel={language === 'ar' ? 'أقسام الخطة والعقلية' : 'Plan and mindset sections'}
              value={planSubTab}
              onChange={setPlanSubTab}
              options={[
                { id: 'goals', label: t.planSub.goals },
                { id: 'challenges', label: t.planSub.challenges },
                { id: 'goggins', label: t.planSub.goggins },
              ]}
            />

            <TactileSwipePager
              isRtl={language === 'ar'}
              allowEdgeBubble
              canGoPrev={planSubIndex > 0}
              canGoNext={planSubIndex < planSubOrder.length - 1}
              onGoPrev={() => {
                if (planSubIndex > 0) setPlanSubTab(planSubOrder[planSubIndex - 1]);
              }}
              onGoNext={() => {
                if (planSubIndex < planSubOrder.length - 1) {
                  setPlanSubTab(planSubOrder[planSubIndex + 1]);
                }
              }}
            >
            {planSubTab === 'goals' ? (
              <AuditPlanView
                language={language}
                startDate={state.startDate}
                selectedDate={state.selectedDate}
                log={currentLog}
                unhappinessItems={state.unhappinessItems}
                stuckHabits={state.stuckHabits}
                selectedAreaIds={state.selectedAreaIds}
                goals90={state.goals90}
                socialBoundaries={state.socialBoundaries}
                promises={state.promises}
                sundayReviews={state.sundayReviews}
                onAddUnhappiness={(text) =>
                  setState((prev) => ({
                    ...prev,
                    unhappinessItems: [
                      { id: `u-${Date.now()}`, text, resolved: false },
                      ...prev.unhappinessItems,
                    ],
                  }))
                }
                onToggleUnhappiness={(id) =>
                  setState((prev) => ({
                    ...prev,
                    unhappinessItems: prev.unhappinessItems.map((u) =>
                      u.id === id ? { ...u, resolved: !u.resolved } : u
                    ),
                  }))
                }
                onDeleteUnhappiness={(id) =>
                  setState((prev) => ({
                    ...prev,
                    unhappinessItems: prev.unhappinessItems.filter((u) => u.id !== id),
                  }))
                }
                onAddStuckHabit={(text) =>
                  setState((prev) => ({
                    ...prev,
                    stuckHabits: [
                      { id: `h-${Date.now()}`, text, overcome: false },
                      ...prev.stuckHabits,
                    ],
                  }))
                }
                onToggleStuckHabit={(id) =>
                  setState((prev) => ({
                    ...prev,
                    stuckHabits: prev.stuckHabits.map((h) =>
                      h.id === id ? { ...h, overcome: !h.overcome } : h
                    ),
                  }))
                }
                onDeleteStuckHabit={(id) =>
                  setState((prev) => ({
                    ...prev,
                    stuckHabits: prev.stuckHabits.filter((h) => h.id !== id),
                  }))
                }
                onToggleFocusArea={(areaId) =>
                  setState((prev) => ({
                    ...prev,
                    selectedAreaIds: toggleFocusAreaSelection(prev.selectedAreaIds, areaId, 3),
                  }))
                }
                onAddGoal90={(areaId, title) =>
                  setState((prev) => ({
                    ...prev,
                    goals90: [
                      { id: `g-${Date.now()}`, areaId, title, progress: 0 },
                      ...prev.goals90,
                    ],
                  }))
                }
                onUpdateGoal90Progress={(id, progress) =>
                  setState((prev) => ({
                    ...prev,
                    goals90: prev.goals90.map((g) => (g.id === id ? { ...g, progress } : g)),
                  }))
                }
                onDeleteGoal90={(id) =>
                  setState((prev) => ({
                    ...prev,
                    goals90: prev.goals90.filter((g) => g.id !== id),
                  }))
                }
                onUpdateLog={updateCurrentLog}
                onToggleSocialBoundary={(id) =>
                  setState((prev) => ({
                    ...prev,
                    socialBoundaries: prev.socialBoundaries.map((b) =>
                      b.id === id ? { ...b, actionTaken: !b.actionTaken } : b
                    ),
                  }))
                }
                onAddSocialBoundary={(description) =>
                  setState((prev) => ({
                    ...prev,
                    socialBoundaries: [
                      { id: `sb-${Date.now()}`, description, actionTaken: false },
                      ...prev.socialBoundaries,
                    ],
                  }))
                }
                onDeleteSocialBoundary={(id) =>
                  setState((prev) => ({
                    ...prev,
                    socialBoundaries: prev.socialBoundaries.filter((b) => b.id !== id),
                  }))
                }
                onAddPromise={(promise) =>
                  setState((prev) => ({
                    ...prev,
                    promises: [{ id: `pr-${Date.now()}`, promise, kept: null }, ...prev.promises],
                  }))
                }
                onSetPromiseStatus={(id, kept) =>
                  setState((prev) => ({
                    ...prev,
                    promises: prev.promises.map((p) => (p.id === id ? { ...p, kept } : p)),
                  }))
                }
                onDeletePromise={(id) =>
                  setState((prev) => ({
                    ...prev,
                    promises: prev.promises.filter((p) => p.id !== id),
                  }))
                }
                onAddSundayReview={(wins, adjustment) =>
                  setState((prev) => ({
                    ...prev,
                    sundayReviews: [
                      { id: `rev-${Date.now()}`, date: prev.selectedDate, wins, adjustment },
                      ...prev.sundayReviews,
                    ],
                  }))
                }
                onOpenDeck={() => setIsDeckOpen(true)}
              />
            ) : null}

            {planSubTab === 'challenges' ? (
              <DailyChallengesView
                language={language}
                completedChallengeIds={currentLog.completedChallengeIds ?? []}
                customChallenges={state.customChallenges ?? []}
                onToggleChallenge={(id) =>
                  updateCurrentLog((prev) => ({
                    ...prev,
                    completedChallengeIds: toggleChallengeId(prev.completedChallengeIds ?? [], id),
                  }))
                }
                onCompleteChallenge={(id) =>
                  updateCurrentLog((prev) => ({
                    ...prev,
                    completedChallengeIds: (prev.completedChallengeIds ?? []).includes(id)
                      ? prev.completedChallengeIds
                      : [...(prev.completedChallengeIds ?? []), id],
                  }))
                }
                onAddCustomChallenge={(title, scienceNote, durationSec) =>
                  setState((prev) => ({
                    ...prev,
                    customChallenges: [
                      { id: `cch-${Date.now()}`, title, scienceNote, durationSec },
                      ...(prev.customChallenges ?? []),
                    ],
                  }))
                }
                onDeleteCustomChallenge={(id) =>
                  setState((prev) => ({
                    ...prev,
                    customChallenges: (prev.customChallenges ?? []).filter((c) => c.id !== id),
                  }))
                }
              />
            ) : null}

            {planSubTab === 'goggins' ? (
              <GogginsMindsetView
                language={language}
                cookieJar={state.cookieJar}
                accountabilityMirrorNote={state.accountabilityMirrorNote}
                favoriteQuoteIds={state.favoriteQuoteIds}
                onAddCookieVictory={(victory) =>
                  setState((prev) => ({
                    ...prev,
                    cookieJar: [
                      { id: `cj-${Date.now()}`, victory, dateLabel: prev.selectedDate },
                      ...prev.cookieJar,
                    ],
                  }))
                }
                onDeleteCookieVictory={(id) =>
                  setState((prev) => ({
                    ...prev,
                    cookieJar: prev.cookieJar.filter((item) => item.id !== id),
                  }))
                }
                onUpdateMirrorNote={(note) =>
                  setState((prev) => ({ ...prev, accountabilityMirrorNote: note }))
                }
                onToggleFavoriteQuote={(quoteId) =>
                  setState((prev) => ({
                    ...prev,
                    favoriteQuoteIds: prev.favoriteQuoteIds.includes(quoteId)
                      ? prev.favoriteQuoteIds.filter((id) => id !== quoteId)
                      : [...prev.favoriteQuoteIds, quoteId],
                  }))
                }
              />
            ) : null}
            </TactileSwipePager>
          </div>
        ) : null}

        {activeTab === 'spiritual' ? (
          <SpiritualView
            language={language}
            state={state}
            currentLog={currentLog}
            onUpdateSpiritual={(updater) =>
              updateCurrentLog((prev) => ({
                ...prev,
                spiritual: updater(prev.spiritual),
              }))
            }
            onUpdateQuranPlan={(dailyGoalPages, offsetPages) =>
              setState((prev) => ({
                ...prev,
                quranDailyGoalPages: dailyGoalPages,
                quranTotalPagesOffset: offsetPages,
              }))
            }
          />
        ) : null}

        {activeTab === 'settings' ? (
          <SettingsView
            preferences={state.preferences}
            protocolDay={dayNumber}
            googleUser={
              googleUser
                ? {
                    displayName: googleUser.displayName,
                    email: googleUser.email,
                    photoURL: googleUser.photoURL,
                  }
                : null
            }
            hasDriveToken={hasDriveToken}
            cloudBackupModified={cloudBackupMeta?.modifiedTime ?? null}
            cloudBusy={cloudBusy}
            cloudMessage={cloudMessage}
            onUpdatePreferences={updatePreferences}
            onExportJson={handleExportJson}
            onImportJson={handleImportJson}
            onResetProtocol={handleResetProtocol}
            onGoogleSignIn={handleGoogleSignIn}
            onGoogleSignOut={handleGoogleSignOut}
            onCloudSaveRequest={handleCloudSaveRequest}
            onCloudRestoreRequest={() => setPendingCloudAction('restore_backup')}
            onCloudDeleteRequest={() => setPendingCloudAction('delete_backup')}
            onOpenSplash={() => {
              setState((prev) => ({ ...prev, hasStarted: false }));
            }}
          />
        ) : null}
      </main>
      </TactileSwipePager>

      {/* iOS 27 Floating Liquid Glass Bottom Tab Bar (Mobile Only) */}
      <TactileFloatingTabBar
        items={tabs}
        activeId={activeTab}
        onSelect={setActiveTab}
        ariaLabel={language === 'ar' ? 'شريط التنقل السفلي' : 'Bottom Navigation'}
      />

      {/* Original 6-Slide Lesson Deck Modal */}
      <LessonDeckModal
        language={language}
        isOpen={isDeckOpen}
        onClose={() => setIsDeckOpen(false)}
        onNavigateTab={handleNavigateFromDeck}
      />

      {/* Explicit Confirmation Dialog for Mutating / Destructive Google Drive Operations */}
      <IosConfirmDialog
        isOpen={pendingCloudAction !== null}
        busy={cloudBusy}
        destructive={pendingCloudAction === 'delete_backup'}
        title={
          pendingCloudAction === 'overwrite_backup'
            ? language === 'ar'
              ? 'تحديث النسخة الاحتياطية على Google Drive؟'
              : 'Update Google Drive Backup?'
            : pendingCloudAction === 'restore_backup'
              ? language === 'ar'
                ? 'استعادة النسخة من Google Drive؟'
                : 'Restore Backup from Google Drive?'
              : language === 'ar'
                ? 'حذف النسخة الاحتياطية السحابية؟'
                : 'Delete Google Drive Backup?'
        }
        description={
          pendingCloudAction === 'overwrite_backup'
            ? language === 'ar'
              ? 'سيتم استبدال ملف السجل السابق (protocol-90-state.json) في مجلد تطبيقك على Google Drive ببياناتك الحالية.'
              : 'This will overwrite your existing backup file (protocol-90-state.json) in Google Drive with your current progress.'
            : pendingCloudAction === 'restore_backup'
              ? language === 'ar'
                ? 'سيتم استبدال بيانات جهازك الحالية بالنسخة المحفوظة في Google Drive.'
                : 'This will replace your current device logs with the saved backup from Google Drive.'
              : language === 'ar'
                ? 'سيتم حذف ملف النسخة الاحتياطية نهائياً من Google Drive ولن يتأثر سجل جهازك الحالي.'
                : 'This will permanently delete your cloud backup file from Google Drive. Your local device data will remain untouched.'
        }
        confirmLabel={
          pendingCloudAction === 'delete_backup'
            ? language === 'ar'
              ? 'نعم، احذف النسخة'
              : 'Delete Backup'
            : language === 'ar'
              ? 'تأكيد التنفيذ'
              : 'Confirm'
        }
        cancelLabel={language === 'ar' ? 'إلغاء' : 'Cancel'}
        onConfirm={() => void handleConfirmCloudAction()}
        onCancel={() => setPendingCloudAction(null)}
      />
    </div>
  );
}
