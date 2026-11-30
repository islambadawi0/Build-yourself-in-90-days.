export type TabId = 'today' | 'spiritual' | 'build' | 'plan' | 'settings';

export type BuildSubTab = 'focus' | 'body';

export type PlanSubTab = 'goals' | 'challenges' | 'goggins';

export type MindsetSubTab = 'goggins' | 'challenges' | 'plan' | 'environment';

export type PrayerName = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export type PrayerStatus = 'mosque' | 'outside' | 'missed' | 'pending';

export interface DailySpiritualLog {
  prayers: Record<PrayerName, PrayerStatus>;
  quranPagesRead: number;
  quranCurrentSurah: string;
  morningAdhkarDone: boolean;
  eveningAdhkarDone: boolean;
  sleepAdhkarDone: boolean;
  afterPrayerAdhkarDone: boolean;
  adhkarCounts: Record<string, number>;
  hadithsReadIds: string[];
}

export interface CustomChallenge {
  id: string;
  title: string;
  scienceNote: string;
  durationSec?: number;
}

export type PhysicalGoal = 'cut' | 'lean_bulk' | 'performance';

export type RecoveryLevel = 'low' | 'medium' | 'high';

export type AppLanguage = 'ar' | 'en';

export type ThemeMode = 'dark' | 'light' | 'system';

export type AccentColorId = 'cobalt' | 'emerald' | 'amber' | 'crimson' | 'indigo' | 'steel';

export type CustomFontId = 'cairo' | 'tajawal' | 'readex';

export interface AppPreferences {
  language: AppLanguage;
  themeMode: ThemeMode;
  accentColor: AccentColorId;
  dynamicAutoColor: boolean;
  customFont: CustomFontId;
  soundEnabled?: boolean;
}

export interface DailyTask {
  id: string;
  title: string;
  completed: boolean;
  plannedNightBefore: boolean;
}

export interface DailyLog {
  date: string; // YYYY-MM-DD
  hardestTaskTitle: string;
  hardestTaskBeforeSocial: boolean;
  sleepTime: string; // HH:mm
  wakeTime: string; // HH:mm
  sleepScheduleKept: boolean;
  plannedNightBefore: boolean;
  actedWithoutMotivation: boolean;
  tasks: DailyTask[];
  // Body metrics
  proteinGrams: number;
  stepsCount: number;
  workoutCompleted: boolean;
  nutritionAdhered: boolean;
  sleepHours: number;
  recoveryLevel: RecoveryLevel;
  // Focus & Psychology metrics
  focusMinutes: number;
  urgesDefeated: number;
  completedChallengeIds: string[];
  // Spiritual metrics
  spiritual: DailySpiritualLog;
  // Environment metrics
  roomOrganized: boolean;
  workspaceClean: boolean;
}

export interface WorkoutDay {
  dayIndex: number; // 0 = Saturday ... 6 = Friday
  dayName: string;
  dayNameEn: string;
  title: string;
  isRest: boolean;
}

export interface DetoxApp {
  id: string;
  name: string;
  deletedOrRestricted: boolean;
  minutesSavedPerDay: number;
}

export interface RealProject {
  id: string;
  title: string;
  skillTag: string;
  progress: number; // 0-100
  status: 'active' | 'shipped';
}

export interface UnhappinessItem {
  id: string;
  text: string;
  resolved: boolean;
}

export interface StuckHabit {
  id: string;
  text: string;
  overcome: boolean;
}

export interface Goal90Day {
  id: string;
  areaId: string;
  title: string;
  progress: number; // 0-100
}

export interface SocialBoundaryItem {
  id: string;
  description: string;
  actionTaken: boolean;
}

export interface PromiseItem {
  id: string;
  promise: string;
  kept: boolean | null;
}

export interface SundayReview {
  id: string;
  date: string;
  wins: string;
  adjustment: string;
}

export interface FocusAreaOption {
  id: string;
  labelAr: string;
  labelEn: string;
  summaryAr: string;
  summaryEn: string;
}

export interface CookieJarEntry {
  id: string;
  victory: string;
  dateLabel: string;
}

export interface ImplementationIntention {
  id: string;
  trigger: string;
  action: string;
  triggeredCount: number;
}

export interface ProtocolState {
  hasStarted: boolean;
  startDate: string; // YYYY-MM-DD
  selectedDate: string; // YYYY-MM-DD
  preferences: AppPreferences;
  // Step 1: Audit & 90-Day Goals
  unhappinessItems: UnhappinessItem[];
  stuckHabits: StuckHabit[];
  selectedAreaIds: string[]; // Max 3
  goals90: Goal90Day[];
  // Step 3: Body Config
  physicalGoal: PhysicalGoal;
  proteinTarget: number;
  stepsTarget: number;
  weeklyWorkoutPlan: WorkoutDay[];
  // Step 4: Focus & Future
  primarySkill: string;
  totalSkillMinutes: number;
  detoxApps: DetoxApp[];
  realProjects: RealProject[];
  // Step 5: Environment & Standards
  socialBoundaries: SocialBoundaryItem[];
  promises: PromiseItem[];
  sundayReviews: SundayReview[];
  // Mindset (David Goggins) & Behavioral Psychology
  cookieJar: CookieJarEntry[];
  accountabilityMirrorNote: string;
  favoriteQuoteIds: string[];
  implementationIntentions: ImplementationIntention[];
  customChallenges: CustomChallenge[];
  // Spiritual Plan Config
  quranDailyGoalPages: number;
  quranTotalPagesOffset: number;
  // Daily Logs keyed by YYYY-MM-DD
  dailyLogs: Record<string, DailyLog>;
}
