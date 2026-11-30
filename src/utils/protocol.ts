import {
  AccentColorId,
  AppPreferences,
  DailyLog,
  DailySpiritualLog,
  FocusAreaOption,
  PrayerName,
  PromiseItem,
  ProtocolState,
  ThemeMode,
  WorkoutDay,
} from '../types/protocol';

export const STORAGE_KEY = 'protocol_90_state_v2';

export const ACCENT_PALETTE_ORDER: AccentColorId[] = [
  'cobalt',
  'emerald',
  'amber',
  'crimson',
  'indigo',
  'steel',
];

export const FOCUS_AREA_OPTIONS: FocusAreaOption[] = [
  {
    id: 'body',
    labelAr: 'اللياقة والقوة البدنية',
    labelEn: 'Physical Strength & Fitness',
    summaryAr: 'تدريب منتظم، بروتين، خطوات، ونوم عميق',
    summaryEn: 'Structured training, protein, steps, and recovery',
  },
  {
    id: 'skill',
    labelAr: 'مهارة عالية القيمة',
    labelEn: 'High-Value Skill',
    summaryAr: 'تركيز يومي 60–90 دقيقة وبناء مشاريع',
    summaryEn: '60–90 min daily deep work & shipping real projects',
  },
  {
    id: 'discipline',
    labelAr: 'الانضباط والنوم المبكر',
    labelEn: 'Discipline & Sleep',
    summaryAr: 'ساعات نوم ثابتة وإنجاز الأصعب أولاً',
    summaryEn: 'Fixed sleep/wake times and hardest task first',
  },
  {
    id: 'focus',
    labelAr: 'التحرر من التصفح',
    labelEn: 'Scroll-Free Focus',
    summaryAr: 'حذف التطبيقات المشتتة واستبدالها بالإنتاج',
    summaryEn: 'Delete time-wasting apps and replace scrolling with creation',
  },
  {
    id: 'environment',
    labelAr: 'البيئة والعلاقات',
    labelEn: 'Environment & Standards',
    summaryAr: 'غرفة منظمة وحدود مع الأشخاص المحبطين',
    summaryEn: 'Clean workspace, clear boundaries, and Sunday reviews',
  },
  {
    id: 'finance',
    labelAr: 'الدخل والاستقرار المالي',
    labelEn: 'Income & Financial Stability',
    summaryAr: 'التزام بميزانية وتطوير مصدر دخل عملي',
    summaryEn: 'Consistent budgeting and building real income streams',
  },
];

export const DEFAULT_WEEKLY_WORKOUTS: WorkoutDay[] = [
  { dayIndex: 0, dayName: 'السبت', dayNameEn: 'Sat', title: 'صدر + ترايسبس', isRest: false },
  { dayIndex: 1, dayName: 'الأحد', dayNameEn: 'Sun', title: 'ظهر + بايسبس', isRest: false },
  { dayIndex: 2, dayName: 'الإثنين', dayNameEn: 'Mon', title: 'مشي سريع واستشفاء', isRest: true },
  { dayIndex: 3, dayName: 'الثلاثاء', dayNameEn: 'Tue', title: 'أرجل + عضلات البطن', isRest: false },
  { dayIndex: 4, dayName: 'الأربعاء', dayNameEn: 'Wed', title: 'أكتاف + ذراعين', isRest: false },
  { dayIndex: 5, dayName: 'الخميس', dayNameEn: 'Thu', title: 'تمرين كامل + كارديو', isRest: false },
  { dayIndex: 6, dayName: 'الجمعة', dayNameEn: 'Fri', title: 'راحة كاملة وتمدد', isRest: true },
];

export const DEFAULT_PREFERENCES: AppPreferences = {
  language: 'ar',
  themeMode: 'dark',
  accentColor: 'cobalt',
  dynamicAutoColor: false,
  customFont: 'cairo',
  soundEnabled: false,
};

export function resolveEffectiveAccentColor(
  preferences: AppPreferences,
  protocolDay: number
): AccentColorId {
  if (!preferences.dynamicAutoColor) {
    return preferences.accentColor;
  }
  const safeDay = Math.max(1, protocolDay);
  const phaseIndex = Math.floor((safeDay - 1) / 15) % ACCENT_PALETTE_ORDER.length;
  return ACCENT_PALETTE_ORDER[phaseIndex];
}

export function resolveIsDarkTheme(themeMode: ThemeMode, systemPrefersDark: boolean): boolean {
  if (themeMode === 'dark') return true;
  if (themeMode === 'light') return false;
  return systemPrefersDark;
}

export function formatIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseIsoDate(isoDate: string): Date {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0);
}

export function shiftIsoDate(isoDate: string, offsetDays: number): string {
  const d = parseIsoDate(isoDate);
  d.setDate(d.getDate() + offsetDays);
  return formatIsoDate(d);
}

export function getArabicWeekDayIndex(isoDate: string): number {
  const jsDay = parseIsoDate(isoDate).getDay();
  return (jsDay + 1) % 7;
}

export function getShortDayLabel(
  isoDate: string,
  lang: 'ar' | 'en' = 'ar'
): { dayName: string; dayNum: string } {
  const namesAr = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  const namesEn = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const date = parseIsoDate(isoDate);
  return {
    dayName: lang === 'en' ? namesEn[date.getDay()] : namesAr[date.getDay()],
    dayNum: String(date.getDate()),
  };
}

export function isSunday(isoDate: string): boolean {
  return parseIsoDate(isoDate).getDay() === 0;
}

export function getProtocolDayNumber(startDate: string, currentDate: string): number {
  const start = parseIsoDate(startDate).getTime();
  const current = parseIsoDate(currentDate).getTime();
  const diffDays = Math.floor((current - start) / (1000 * 60 * 60 * 24)) + 1;
  return Math.min(90, Math.max(1, diffDays));
}

export function calculateSleepDurationHours(sleepTime: string, wakeTime: string): number {
  const [sh, sm] = sleepTime.split(':').map(Number);
  const [wh, wm] = wakeTime.split(':').map(Number);
  if ([sh, sm, wh, wm].some((n) => Number.isNaN(n))) return 0;
  const startMins = sh * 60 + sm;
  let endMins = wh * 60 + wm;
  if (endMins <= startMins) {
    endMins += 24 * 60;
  }
  return Math.round(((endMins - startMins) / 60) * 10) / 10;
}

export function calculateDailyDisciplineScore(
  log: DailyLog,
  proteinTarget: number,
  stepsTarget: number
): { completedCount: number; totalCount: number; percentage: number } {
  const checks = [
    log.hardestTaskBeforeSocial,
    log.sleepScheduleKept,
    log.plannedNightBefore,
    log.actedWithoutMotivation,
    log.workoutCompleted,
    log.proteinGrams >= proteinTarget && log.stepsCount >= stepsTarget,
    log.focusMinutes >= 60,
    log.roomOrganized && log.workspaceClean,
  ];
  const completedCount = checks.filter(Boolean).length;
  const totalCount = checks.length;
  const percentage = Math.round((completedCount / totalCount) * 100);
  return { completedCount, totalCount, percentage };
}

export function toggleFocusAreaSelection(
  selectedIds: string[],
  areaId: string,
  maxAreas = 3
): string[] {
  if (selectedIds.includes(areaId)) {
    return selectedIds.filter((id) => id !== areaId);
  }
  if (selectedIds.length >= maxAreas) {
    return selectedIds;
  }
  return [...selectedIds, areaId];
}

export function formatTimerClock(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function calculatePromiseIntegrity(promises: PromiseItem[]): {
  kept: number;
  broken: number;
  pending: number;
  rate: number;
} {
  const kept = promises.filter((p) => p.kept === true).length;
  const broken = promises.filter((p) => p.kept === false).length;
  const pending = promises.filter((p) => p.kept === null).length;
  const decided = kept + broken;
  const rate = decided === 0 ? 100 : Math.round((kept / decided) * 100);
  return { kept, broken, pending, rate };
}

export function clampPercentage(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.min(100, Math.max(0, Math.round(value)));
}

export function createDefaultSpiritualLog(): DailySpiritualLog {
  return {
    prayers: {
      fajr: 'pending',
      dhuhr: 'pending',
      asr: 'pending',
      maghrib: 'pending',
      isha: 'pending',
    },
    quranPagesRead: 4,
    quranCurrentSurah: 'سورة البقرة',
    morningAdhkarDone: false,
    eveningAdhkarDone: false,
    sleepAdhkarDone: false,
    afterPrayerAdhkarDone: false,
    adhkarCounts: {},
    hadithsReadIds: [],
  };
}

export function createDefaultDailyLog(date: string): DailyLog {
  return {
    date,
    hardestTaskTitle: 'إنجاز 60 دقيقة عمل عميق على المشروع قبل فتح السوشيال ميديا',
    hardestTaskBeforeSocial: false,
    sleepTime: '23:00',
    wakeTime: '06:00',
    sleepScheduleKept: false,
    plannedNightBefore: true,
    actedWithoutMotivation: false,
    tasks: [
      {
        id: 'task-1',
        title: 'مراجعة قائمة المهام في الليلة السابقة',
        completed: true,
        plannedNightBefore: true,
      },
      {
        id: 'task-2',
        title: 'جلسة تركيز 60 دقيقة بدون هاتف',
        completed: false,
        plannedNightBefore: true,
      },
      {
        id: 'task-3',
        title: 'إنهاء التمرين وتحقيق هدف البروتين',
        completed: false,
        plannedNightBefore: true,
      },
    ],
    proteinGrams: 65,
    stepsCount: 4200,
    workoutCompleted: false,
    nutritionAdhered: true,
    sleepHours: 7,
    recoveryLevel: 'medium',
    focusMinutes: 30,
    urgesDefeated: 0,
    completedChallengeIds: [],
    spiritual: createDefaultSpiritualLog(),
    roomOrganized: true,
    workspaceClean: false,
  };
}

export function createInitialProtocolState(todayIso: string): ProtocolState {
  return {
    hasStarted: false,
    startDate: todayIso,
    selectedDate: todayIso,
    preferences: { ...DEFAULT_PREFERENCES },
    unhappinessItems: [
      { id: 'u1', text: 'إهدار ساعتين ليلاً في التصفح العشوائي قبل النوم', resolved: false },
      { id: 'u2', text: 'تأجيل المهام الصعبة انتظاراً للشعور بالحماس', resolved: false },
    ],
    stuckHabits: [
      { id: 'h1', text: 'فتح الهاتف فور الاستيقاظ وقبل إنجاز أي مهمة', overcome: false },
      { id: 'h2', text: 'السهر المتأخر وعدم ثبات مواعيد الاستيقاظ', overcome: false },
    ],
    selectedAreaIds: ['body', 'skill', 'discipline'],
    goals90: [
      { id: 'g1', areaId: 'body', title: 'الالتزام بـ 50 حصة تدريبية وخفض الدهون بشكل ملحوظ', progress: 18 },
      { id: 'g2', areaId: 'skill', title: 'بناء وإطلاق مشروعين حقيقيين في المهارة الأساسية', progress: 25 },
      { id: 'g3', areaId: 'discipline', title: 'تثبيت الاستيقاظ الساعة 6:00 صباحاً لمدة 90 يوماً', progress: 12 },
    ],
    physicalGoal: 'cut',
    proteinTarget: 150,
    stepsTarget: 10000,
    weeklyWorkoutPlan: DEFAULT_WEEKLY_WORKOUTS,
    primarySkill: 'تطوير التطبيقات وتصميم المنتجات',
    totalSkillMinutes: 180,
    detoxApps: [
      { id: 'a1', name: 'تيك توك (TikTok)', deletedOrRestricted: true, minutesSavedPerDay: 55 },
      { id: 'a2', name: 'إنستغرام ريلز', deletedOrRestricted: false, minutesSavedPerDay: 40 },
      { id: 'a3', name: 'يوتيوب شورتس', deletedOrRestricted: false, minutesSavedPerDay: 35 },
    ],
    realProjects: [
      { id: 'p1', title: 'بناء تطبيق شخصي متكامل بدلاً من مشاهدة الدروس', skillTag: 'برمجة', progress: 45, status: 'active' },
      { id: 'p2', title: 'إعداد معرض أعمال احترافي من 3 مشاريع حقيقية', skillTag: 'تصميم', progress: 20, status: 'active' },
    ],
    socialBoundaries: [
      { id: 's1', description: 'تقليل الجلوس مع الأشخاص الذين يستهلكون الوقت في الشكوى والتسويف', actionTaken: true },
      { id: 's2', description: 'الاعتذار عن السهرات الليلية التي تفسد نظام النوم', actionTaken: false },
    ],
    promises: [
      { id: 'pr1', promise: 'النوم قبل الساعة 11:30 مساءً طوال الأسبوع', kept: true },
      { id: 'pr2', promise: 'عدم لمس السوشيال ميديا قبل الساعة 12 ظهراً', kept: null },
    ],
    sundayReviews: [
      {
        id: 'rev1',
        date: shiftIsoDate(todayIso, -7),
        wins: 'تم حذف تيك توك والالتزام بـ 4 حصص تدريب متتالية.',
        adjustment: 'تجهيز ملابس التمرين وقائمة المهام في الليلة السابقة لتقليل التردد صباحاً.',
      },
    ],
    cookieJar: [
      {
        id: 'cj1',
        victory: 'أنهيت التمرين والعمل على مشروعي رغم الإرهاق وقلة الحافز في بداية الأسبوع.',
        dateLabel: shiftIsoDate(todayIso, -3),
      },
      {
        id: 'cj2',
        victory: 'التزمت بمنع التصفح الصباحي 3 أيام متتالية وأنجزت أصعب مهمة أولاً.',
        dateLabel: shiftIsoDate(todayIso, -1),
      },
    ],
    accountabilityMirrorNote: 'لا مزيد من انتظار الحافز. سأحترم وعودي لنفسي وأنهي المهمة الصعبة قبل أي ترفيه.',
    favoriteQuoteIds: ['q1', 'q2'],
    implementationIntentions: [
      {
        id: 'ii1',
        trigger: 'إذا شعرت بالملل وامتدت يدي لفتح السوشيال ميديا',
        action: 'سأضع الهاتف بعيداً وأشرب كوب ماء ثم أبدأ 5 دقائق من المهمة الأصعب',
        triggeredCount: 2,
      },
      {
        id: 'ii2',
        trigger: 'إذا اقتربت الساعة 11:00 مساءً وراودني السهر',
        action: 'سأغلق الشاشات فوراً وأكتب 3 مهام للغد قبل النوم',
        triggeredCount: 1,
      },
    ],
    customChallenges: [],
    quranDailyGoalPages: 10,
    quranTotalPagesOffset: 0,
    dailyLogs: {
      [todayIso]: createDefaultDailyLog(todayIso),
    },
  };
}

export function getOrCreateDailyLog(state: ProtocolState, date: string): DailyLog {
  const existing = state.dailyLogs[date];
  if (!existing) return createDefaultDailyLog(date);
  const defaultSpiritual = createDefaultSpiritualLog();
  return {
    ...createDefaultDailyLog(date),
    ...existing,
    completedChallengeIds: existing.completedChallengeIds ?? [],
    spiritual: {
      ...defaultSpiritual,
      ...(existing.spiritual ?? {}),
      prayers: {
        ...defaultSpiritual.prayers,
        ...(existing.spiritual?.prayers ?? {}),
      },
      adhkarCounts: {
        ...(existing.spiritual?.adhkarCounts ?? {}),
      },
      hadithsReadIds: existing.spiritual?.hadithsReadIds ?? [],
    },
  };
}

export function toggleChallengeId(completedIds: string[], id: string): string[] {
  return completedIds.includes(id)
    ? completedIds.filter((item) => item !== id)
    : [...completedIds, id];
}

export function calculateChallengeCompletionRate(
  completedIds: string[],
  totalChallenges: number
): number {
  if (totalChallenges <= 0) return 0;
  const uniqueCompleted = new Set(completedIds).size;
  return clampPercentage((uniqueCompleted / totalChallenges) * 100);
}

export interface PerPrayerStat {
  mosque: number;
  outside: number;
  missed: number;
  logged: number;
  mosqueRate: number;
  prayedRate: number;
}

export interface PrayerStatsSummary {
  byPrayer: Record<PrayerName, PerPrayerStat>;
  totalMosque: number;
  totalOutside: number;
  totalMissed: number;
  totalLogged: number;
  overallMosqueRate: number;
  overallPrayedRate: number;
}

const PRAYER_NAMES: PrayerName[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

export function calculatePrayerStats(dailyLogs: Record<string, DailyLog>): PrayerStatsSummary {
  const byPrayer: Record<PrayerName, PerPrayerStat> = {
    fajr: { mosque: 0, outside: 0, missed: 0, logged: 0, mosqueRate: 0, prayedRate: 0 },
    dhuhr: { mosque: 0, outside: 0, missed: 0, logged: 0, mosqueRate: 0, prayedRate: 0 },
    asr: { mosque: 0, outside: 0, missed: 0, logged: 0, mosqueRate: 0, prayedRate: 0 },
    maghrib: { mosque: 0, outside: 0, missed: 0, logged: 0, mosqueRate: 0, prayedRate: 0 },
    isha: { mosque: 0, outside: 0, missed: 0, logged: 0, mosqueRate: 0, prayedRate: 0 },
  };

  for (const log of Object.values(dailyLogs)) {
    const prayers = log.spiritual?.prayers;
    if (!prayers) continue;
    for (const name of PRAYER_NAMES) {
      const status = prayers[name];
      if (status === 'mosque') byPrayer[name].mosque += 1;
      else if (status === 'outside') byPrayer[name].outside += 1;
      else if (status === 'missed') byPrayer[name].missed += 1;
    }
  }

  let totalMosque = 0;
  let totalOutside = 0;
  let totalMissed = 0;

  for (const name of PRAYER_NAMES) {
    const s = byPrayer[name];
    s.logged = s.mosque + s.outside + s.missed;
    s.mosqueRate = s.logged === 0 ? 0 : Math.round((s.mosque / s.logged) * 100);
    s.prayedRate = s.logged === 0 ? 0 : Math.round(((s.mosque + s.outside) / s.logged) * 100);
    totalMosque += s.mosque;
    totalOutside += s.outside;
    totalMissed += s.missed;
  }

  const totalLogged = totalMosque + totalOutside + totalMissed;
  const overallMosqueRate = totalLogged === 0 ? 0 : Math.round((totalMosque / totalLogged) * 100);
  const overallPrayedRate =
    totalLogged === 0 ? 0 : Math.round(((totalMosque + totalOutside) / totalLogged) * 100);

  return {
    byPrayer,
    totalMosque,
    totalOutside,
    totalMissed,
    totalLogged,
    overallMosqueRate,
    overallPrayedRate,
  };
}

export function calculateQuranPlanStats(
  pagesToday: number,
  dailyGoalPages: number,
  dailyLogs: Record<string, DailyLog>,
  offsetPages = 0
): {
  dailyPct: number;
  totalPagesRead: number;
  currentKhatmahPages: number;
  khatmahPct: number;
  completedKhatmahs: number;
  daysToFinish: number;
} {
  const safeGoal = Math.max(1, Math.round(dailyGoalPages));
  const loggedPages = Object.values(dailyLogs).reduce(
    (sum, item) => sum + (item.spiritual?.quranPagesRead ?? 0),
    0
  );
  const totalPagesRead = Math.max(0, Math.round(loggedPages + offsetPages));
  const completedKhatmahs = Math.floor(totalPagesRead / 604);
  const currentKhatmahPages = totalPagesRead % 604;
  const remaining = 604 - currentKhatmahPages;
  return {
    dailyPct: clampPercentage((pagesToday / safeGoal) * 100),
    totalPagesRead,
    currentKhatmahPages,
    khatmahPct: clampPercentage((currentKhatmahPages / 604) * 100),
    completedKhatmahs,
    daysToFinish: Math.ceil(remaining / safeGoal),
  };
}

export interface SpiritualAchievement {
  id: string;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
  current: number;
  target: number;
  unlocked: boolean;
}

export function evaluateSpiritualAchievements(
  state: ProtocolState,
  currentLog: DailyLog
): SpiritualAchievement[] {
  const prayerStats = calculatePrayerStats(state.dailyLogs);
  const quranStats = calculateQuranPlanStats(
    currentLog.spiritual?.quranPagesRead ?? 0,
    state.quranDailyGoalPages ?? 10,
    state.dailyLogs,
    state.quranTotalPagesOffset ?? 0
  );

  const todayPrayers = currentLog.spiritual?.prayers ?? createDefaultSpiritualLog().prayers;
  const todayMosqueCount = PRAYER_NAMES.filter((p) => todayPrayers[p] === 'mosque').length;
  const todayHadithsCount = currentLog.spiritual?.hadithsReadIds?.length ?? 0;
  const todayAdhkarDone =
    (currentLog.spiritual?.morningAdhkarDone ? 1 : 0) +
    (currentLog.spiritual?.eveningAdhkarDone ? 1 : 0);

  return [
    {
      id: 'ach-mosque-5',
      titleAr: 'فارس المسجد اليومي',
      titleEn: '5/5 Mosque Prayers',
      descAr: 'أدّ الصلوات الخمس كاملة في المسجد في يوم واحد',
      descEn: 'Pray all 5 daily prayers in the mosque in a single day',
      current: todayMosqueCount,
      target: 5,
      unlocked: todayMosqueCount >= 5,
    },
    {
      id: 'ach-fajr',
      titleAr: 'ثبات الفجر في جماعة',
      titleEn: 'Fajr Guardian',
      descAr: 'صلِّ الفجر في المسجد 3 أيام على الأقل',
      descEn: 'Pray Fajr in the mosque on 3+ logged days',
      current: prayerStats.byPrayer.fajr.mosque,
      target: 3,
      unlocked: prayerStats.byPrayer.fajr.mosque >= 3,
    },
    {
      id: 'ach-quran-daily',
      titleAr: 'الالتزام بالورد اليومي',
      titleEn: 'Daily Quran Wird',
      descAr: 'أتمّ هدفك اليومي من صفحات القرآن الكريم',
      descEn: 'Complete your daily Quran pages target',
      current: currentLog.spiritual?.quranPagesRead ?? 0,
      target: Math.max(1, state.quranDailyGoalPages ?? 10),
      unlocked:
        (currentLog.spiritual?.quranPagesRead ?? 0) >= Math.max(1, state.quranDailyGoalPages ?? 10),
    },
    {
      id: 'ach-quran-100',
      titleAr: 'قارئ المائة صفحة',
      titleEn: '100-Page Milestone',
      descAr: 'اجمع قراءة 100 صفحة في رحلة الـ 90 يوماً',
      descEn: 'Reach 100 cumulative Quran pages read',
      current: Math.min(100, quranStats.totalPagesRead),
      target: 100,
      unlocked: quranStats.totalPagesRead >= 100,
    },
    {
      id: 'ach-adhkar',
      titleAr: 'حصن الصباح والمساء',
      titleEn: 'Morning & Evening Adhkar',
      descAr: 'أتمّ أذكار الصباح وأذكار المساء في يومك',
      descEn: 'Complete both Morning and Evening Adhkar today',
      current: todayAdhkarDone,
      target: 2,
      unlocked: todayAdhkarDone >= 2,
    },
    {
      id: 'ach-hadith-5',
      titleAr: 'رفيق السنة (5 أحاديث)',
      titleEn: '5 Daily Hadiths',
      descAr: 'اقرأ وتدبّر 5 أحاديث نبوية في اليوم',
      descEn: 'Read and reflect on 5 authentic Hadiths today',
      current: todayHadithsCount,
      target: 5,
      unlocked: todayHadithsCount >= 5,
    },
  ];
}

export function validateProtocolImport(rawJson: string, todayIso: string): ProtocolState | null {
  try {
    const parsed = JSON.parse(rawJson) as Partial<ProtocolState>;
    if (!parsed || typeof parsed !== 'object' || typeof parsed.startDate !== 'string') {
      return null;
    }
    const base = createInitialProtocolState(todayIso);
    return {
      ...base,
      ...parsed,
      preferences: {
        ...DEFAULT_PREFERENCES,
        ...(parsed.preferences ?? {}),
      },
      dailyLogs: {
        ...base.dailyLogs,
        ...(parsed.dailyLogs ?? {}),
      },
    };
  } catch {
    return null;
  }
}

export function loadProtocolState(todayIso: string): ProtocolState {
  if (typeof window === 'undefined') {
    return createInitialProtocolState(todayIso);
  }
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ??
      window.localStorage.getItem('protocol_90_state_v1');
    if (!raw) return createInitialProtocolState(todayIso);
    const parsed = JSON.parse(raw) as Partial<ProtocolState>;
    const initial = createInitialProtocolState(todayIso);
    return {
      ...initial,
      ...parsed,
      selectedDate: todayIso,
      preferences: {
        ...DEFAULT_PREFERENCES,
        ...(parsed.preferences ?? {}),
      },
      dailyLogs: {
        ...initial.dailyLogs,
        ...(parsed.dailyLogs ?? {}),
      },
    };
  } catch {
    return createInitialProtocolState(todayIso);
  }
}

export function saveProtocolState(state: ProtocolState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors
  }
}
