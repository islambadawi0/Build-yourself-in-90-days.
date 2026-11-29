import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckSquare,
  Dumbbell,
  Flame,
  MoonStar,
  Settings,
  Timer,
} from 'lucide-react';
import { AuditPlanView } from './components/AuditPlanView';
import { BodyView } from './components/BodyView';
import { CoverScreen } from './components/CoverScreen';
import { DailyChallengesView } from './components/DailyChallengesView';
import { EnvironmentView } from './components/EnvironmentView';
import { FocusView } from './components/FocusView';
import { GogginsMindsetView } from './components/GogginsMindsetView';
import { LessonDeckModal } from './components/LessonDeckModal';
import { SettingsView } from './components/SettingsView';
import { SpiritualView } from './components/SpiritualView';
import { TodayView } from './components/TodayView';
import {
  AppPreferences,
  DailyLog,
  MindsetSubTab,
  PhysicalGoal,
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
  const autostart = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('autostart') === '1';
  }, []);

  const [state, setState] = useState<ProtocolState>(() => loadProtocolState(todayIso));
  const [activeTab, setActiveTab] = useState<TabId>('today');
  const [mindsetSubTab, setMindsetSubTab] = useState<MindsetSubTab>('goggins');
  const [isDeckOpen, setIsDeckOpen] = useState(false);
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return true;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    saveProtocolState(state);
  }, [state]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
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
    { id: 'body', label: t.tabs.body, title: t.tabTitles.body, icon: Dumbbell },
    { id: 'focus', label: t.tabs.focus, title: t.tabTitles.focus, icon: Timer },
    { id: 'mindset', label: t.tabs.mindset, title: t.tabTitles.mindset, icon: Flame },
    { id: 'settings', label: t.tabs.settings, title: t.tabTitles.settings, icon: Settings },
  ];

  const showCover = !state.hasStarted && !autostart;
  const currentLog = getOrCreateDailyLog(state, state.selectedDate);
  const currentTabMeta = tabs.find((tab) => tab.id === activeTab) ?? tabs[0];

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

  if (showCover) {
    return (
      <>
        <CoverScreen
          language={language}
          onToggleLanguage={(lang) => updatePreferences({ language: lang })}
          onStartProtocol={() => setState((prev) => ({ ...prev, hasStarted: true }))}
          onOpenDeck={() => setIsDeckOpen(true)}
        />
        <LessonDeckModal
          language={language}
          isOpen={isDeckOpen}
          onClose={() => setIsDeckOpen(false)}
          onNavigateTab={(tab, subTab) => {
            setState((prev) => ({ ...prev, hasStarted: true }));
            setActiveTab(tab);
            if (subTab) setMindsetSubTab(subTab);
          }}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-slate-50 dark:bg-[#060911] text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Compact Mobile Header (52px) + 3-Zone Desktop Header */}
      <header className="sticky top-0 z-30 w-full bg-white/90 dark:bg-[#060911]/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800/80">
        {/* Mobile Top App Bar */}
        <div className="lg:hidden h-[52px] px-4 flex items-center justify-between gap-3">
          <div className="min-w-0 flex items-center gap-2">
            <span className="text-sm font-bold text-slate-900 dark:text-white font-display truncate">
              {currentTabMeta.title}
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums whitespace-nowrap shrink-0">
              · {dayNumber}/90
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsDeckOpen(true)}
            aria-label={language === 'ar' ? 'عرض بطاقات الدرس' : 'View lesson cards'}
            className="min-h-[40px] px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-[#141D2F] hover:bg-slate-200 dark:hover:bg-[#1B263D] text-xs font-medium text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <BookOpen className="w-3.5 h-3.5 text-[var(--accent-text)]" />
            <span>{t.cardsBtn}</span>
          </button>
        </div>

        {/* Desktop 3-Zone Top Bar Contract */}
        <div className="hidden lg:flex max-w-6xl mx-auto px-8 h-16 items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('today')}
            className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white font-display whitespace-nowrap shrink-0"
          >
            {t.brand}
          </button>

          {/* Zone 2: 5 Concise Single-Line Nav Links */}
          <nav
            aria-label={language === 'ar' ? 'التنقل الرئيسي' : 'Primary Navigation'}
            className="flex items-center gap-6"
          >
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`min-h-[44px] py-2 text-sm font-medium transition-colors border-b-2 whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'text-slate-900 dark:text-white border-[var(--accent-primary)]'
                      : 'text-slate-500 dark:text-slate-400 border-transparent hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setIsDeckOpen(true)}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-xs font-semibold text-white inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
            >
              <BookOpen className="w-4 h-4" />
              <span>{t.cardsFullBtn}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Workspace */}
      <main className="flex-1 w-full min-w-0 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-24 lg:pb-12">
        {activeTab === 'today' ? (
          <TodayView
            language={language}
            todayIso={todayIso}
            startDate={state.startDate}
            selectedDate={state.selectedDate}
            log={currentLog}
            proteinTarget={state.proteinTarget}
            stepsTarget={state.stepsTarget}
            implementationIntentions={state.implementationIntentions}
            onSelectDate={(isoDate) => setState((prev) => ({ ...prev, selectedDate: isoDate }))}
            onUpdateLog={updateCurrentLog}
            onAddIntention={(trigger, action) =>
              setState((prev) => ({
                ...prev,
                implementationIntentions: [
                  { id: `ii-${Date.now()}`, trigger, action, triggeredCount: 0 },
                  ...prev.implementationIntentions,
                ],
              }))
            }
            onTriggerIntention={(id) =>
              setState((prev) => ({
                ...prev,
                implementationIntentions: prev.implementationIntentions.map((item) =>
                  item.id === id ? { ...item, triggeredCount: item.triggeredCount + 1 } : item
                ),
              }))
            }
            onDeleteIntention={(id) =>
              setState((prev) => ({
                ...prev,
                implementationIntentions: prev.implementationIntentions.filter(
                  (item) => item.id !== id
                ),
              }))
            }
            onToggleChallenge={(id) =>
              updateCurrentLog((prev) => ({
                ...prev,
                completedChallengeIds: toggleChallengeId(prev.completedChallengeIds ?? [], id),
              }))
            }
            onOpenChallenges={() => {
              setActiveTab('mindset');
              setMindsetSubTab('challenges');
            }}
          />
        ) : null}

        {activeTab === 'body' ? (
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
        ) : null}

        {activeTab === 'focus' ? (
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
        ) : null}

        {activeTab === 'mindset' ? (
          <div className="space-y-6">
            {/* Segmented Sub-Navigation for Goggins / Daily Brain Challenges / 90-Day Plan / Environment */}
            <div
              role="tablist"
              aria-label={language === 'ar' ? 'أقسام العقلية والخطة' : 'Mindset and plan sections'}
              className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-1.5 rounded-2xl bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800/80"
            >
              {(
                [
                  { id: 'goggins', label: t.mindsetSub.goggins },
                  { id: 'challenges', label: t.mindsetSub.challenges },
                  { id: 'plan', label: t.mindsetSub.plan },
                  { id: 'environment', label: t.mindsetSub.environment },
                ] as Array<{ id: MindsetSubTab; label: string }>
              ).map((sub) => {
                const isSubActive = mindsetSubTab === sub.id;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    role="tab"
                    aria-selected={isSubActive}
                    onClick={() => setMindsetSubTab(sub.id)}
                    className={`min-h-[44px] px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap truncate ${
                      isSubActive
                        ? 'bg-[var(--accent-primary)] text-white'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {sub.label}
                  </button>
                );
              })}
            </div>

            {mindsetSubTab === 'challenges' ? (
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

            {mindsetSubTab === 'goggins' ? (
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

            {mindsetSubTab === 'plan' ? (
              <AuditPlanView
                language={language}
                startDate={state.startDate}
                selectedDate={state.selectedDate}
                unhappinessItems={state.unhappinessItems}
                stuckHabits={state.stuckHabits}
                selectedAreaIds={state.selectedAreaIds}
                goals90={state.goals90}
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
                onOpenDeck={() => setIsDeckOpen(true)}
              />
            ) : null}

            {mindsetSubTab === 'environment' ? (
              <EnvironmentView
                language={language}
                selectedDate={state.selectedDate}
                log={currentLog}
                socialBoundaries={state.socialBoundaries}
                promises={state.promises}
                sundayReviews={state.sundayReviews}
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
              />
            ) : null}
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
            onUpdatePreferences={updatePreferences}
            onExportJson={handleExportJson}
            onImportJson={handleImportJson}
            onResetProtocol={handleResetProtocol}
          />
        ) : null}
      </main>

      {/* Fixed Bottom Thumb Navigation Bar (Mobile Only, 64px) */}
      <nav
        aria-label={language === 'ar' ? 'شريط التنقل السفلي' : 'Bottom Navigation'}
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#080C16]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800/80 pb-safe"
      >
        <div className="grid grid-cols-6 items-center h-16">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[44px] h-full flex flex-col items-center justify-center gap-1 transition-colors whitespace-nowrap shrink-0 px-0.5 ${
                  isActive
                    ? 'text-[var(--accent-text)]'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Icon className="w-[18px] h-[18px]" />
                <span className="text-[10px] font-medium tracking-tight leading-none">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Original 6-Slide Lesson Deck Modal */}
      <LessonDeckModal
        language={language}
        isOpen={isDeckOpen}
        onClose={() => setIsDeckOpen(false)}
        onNavigateTab={(tab, subTab) => {
          setActiveTab(tab);
          if (subTab) setMindsetSubTab(subTab);
        }}
      />
    </div>
  );
}
