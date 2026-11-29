import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  Compass,
  Minus,
  MoonStar,
  Plus,
  RotateCcw,
  ScrollText,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import {
  AUTHENTIC_ADHKAR,
  AUTHENTIC_HADITHS,
  PRAYER_LIST,
  QURAN_SURAH_SUGGESTIONS,
} from '../data/spiritual';
import {
  AppLanguage,
  DailyLog,
  DailySpiritualLog,
  PrayerName,
  PrayerStatus,
  ProtocolState,
} from '../types/protocol';
import {
  calculatePrayerStats,
  calculateQuranPlanStats,
  evaluateSpiritualAchievements,
  getProtocolDayNumber,
} from '../utils/protocol';
import { RingProgress } from './RingProgress';

interface SpiritualViewProps {
  language: AppLanguage;
  state: ProtocolState;
  currentLog: DailyLog;
  onUpdateSpiritual: (updater: (prev: DailySpiritualLog) => DailySpiritualLog) => void;
  onUpdateQuranPlan: (dailyGoalPages: number, offsetPages: number) => void;
}

type AdhkarFilter = 'all' | 'morning' | 'evening' | 'tasbeeh';

export const SpiritualView: React.FC<SpiritualViewProps> = ({
  language,
  state,
  currentLog,
  onUpdateSpiritual,
  onUpdateQuranPlan,
}) => {
  const isAr = language === 'ar';
  const spiritual = currentLog.spiritual;

  const [adhkarFilter, setAdhkarFilter] = useState<AdhkarFilter>('all');
  const [hadithBatch, setHadithBatch] = useState<0 | 1>(() => {
    const dayNum = getProtocolDayNumber(state.startDate, state.selectedDate);
    return dayNum % 2 === 1 ? 0 : 1;
  });

  const prayerStats = calculatePrayerStats(state.dailyLogs);
  const quranStats = calculateQuranPlanStats(
    spiritual.quranPagesRead,
    state.quranDailyGoalPages,
    state.dailyLogs,
    state.quranTotalPagesOffset
  );
  const achievements = evaluateSpiritualAchievements(state, currentLog);
  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  const todayPrayers = spiritual.prayers;
  const todayMosque = PRAYER_LIST.filter((p) => todayPrayers[p.id] === 'mosque').length;
  const todayOutside = PRAYER_LIST.filter((p) => todayPrayers[p.id] === 'outside').length;
  const todayMissed = PRAYER_LIST.filter((p) => todayPrayers[p.id] === 'missed').length;

  const dailyHadiths = AUTHENTIC_HADITHS.slice(hadithBatch * 5, hadithBatch * 5 + 5);
  const hadithsDoneCount = dailyHadiths.filter((h) => spiritual.hadithsReadIds.includes(h.id)).length;

  const visibleAdhkar =
    adhkarFilter === 'all'
      ? AUTHENTIC_ADHKAR
      : AUTHENTIC_ADHKAR.filter((d) => d.category === adhkarFilter);

  const setPrayerStatus = (prayerId: PrayerName, status: Exclude<PrayerStatus, 'pending'>) => {
    onUpdateSpiritual((prev) => ({
      ...prev,
      prayers: {
        ...prev.prayers,
        [prayerId]: prev.prayers[prayerId] === status ? 'pending' : status,
      },
    }));
  };

  return (
    <div className="space-y-6">
      {/* Row 1: Five Daily Prayers + Per-Prayer Statistics */}
      <section className="bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800/80 pb-4">
          <div className="space-y-1 min-w-0">
            <p className="text-xs font-medium text-[var(--accent-text)] inline-flex items-center gap-1.5">
              <Compass className="w-4 h-4" />
              <span>
                {isAr
                  ? 'متابعة الصلوات الخمس والإحصائيات التراكمية'
                  : 'Five Daily Prayers & Per-Prayer Analytics'}
              </span>
            </p>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white font-display">
              {isAr ? 'الصلوات الخمس: في المسجد أم خارجه؟' : 'Daily Prayers Tracker'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {isAr
                ? `اليوم: ${todayMosque} في المسجد · ${todayOutside} خارج المسجد · ${todayMissed} لم تُصلَّ | إجمالي المسجد: ${prayerStats.overallMosqueRate}%`
                : `Today: ${todayMosque} mosque · ${todayOutside} outside · ${todayMissed} missed | All-time Mosque: ${prayerStats.overallMosqueRate}%`}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <RingProgress
              value={todayMosque + todayOutside}
              max={5}
              size={76}
              strokeWidth={6}
              centerLabel={`${todayMosque}/5`}
              subLabel={isAr ? 'مسجد' : 'mosque'}
            />
          </div>
        </div>

        {/* 5 Prayer Rows with 3 Checkmarks + Inline Statistics */}
        <div className="divide-y divide-slate-200 dark:divide-slate-800/70">
          {PRAYER_LIST.map((prayer) => {
            const status = todayPrayers[prayer.id];
            const stat = prayerStats.byPrayer[prayer.id];

            return (
              <div
                key={prayer.id}
                className="py-3.5 first:pt-0 last:pb-0 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
              >
                {/* Prayer Title & Live Stats Next to Each Prayer */}
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white font-display">
                      {isAr ? prayer.nameAr : prayer.nameEn}
                    </h3>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {isAr ? prayer.rakaatAr : prayer.rakaatEn}
                    </span>
                  </div>

                  {/* Per-Prayer Statistics Right Next to Each Prayer */}
                  <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                      {isAr ? `مسجد: ${stat.mosque}` : `Mosque: ${stat.mosque}`}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="text-sky-600 dark:text-sky-400 font-semibold">
                      {isAr ? `بيت/منفرد: ${stat.outside}` : `Outside: ${stat.outside}`}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="text-rose-600 dark:text-rose-400 font-semibold">
                      {isAr ? `لم أصلِّ: ${stat.missed}` : `Missed: ${stat.missed}`}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-slate-700 dark:text-slate-300">
                      {isAr ? `جماعة ${stat.mosqueRate}%` : `${stat.mosqueRate}% mosque`}
                    </span>
                  </p>
                </div>

                {/* 3 Explicit Status Buttons (Mosque / Outside / Missed) */}
                <div className="grid grid-cols-3 sm:flex sm:flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    aria-label={`${isAr ? prayer.nameAr : prayer.nameEn}: ${isAr ? 'في المسجد' : 'In Mosque'}`}
                    onClick={() => setPrayerStatus(prayer.id, 'mosque')}
                    className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                      status === 'mosque'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 dark:bg-[#141D2F] text-slate-700 dark:text-slate-300 hover:bg-emerald-500/15 hover:text-emerald-600 dark:hover:text-emerald-400'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5 shrink-0" />
                    <span>{isAr ? 'في المسجد' : 'Mosque'}</span>
                  </button>

                  <button
                    type="button"
                    aria-label={`${isAr ? prayer.nameAr : prayer.nameEn}: ${isAr ? 'خارج المسجد' : 'Outside Mosque'}`}
                    onClick={() => setPrayerStatus(prayer.id, 'outside')}
                    className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                      status === 'outside'
                        ? 'bg-[var(--accent-primary)] text-white'
                        : 'bg-slate-100 dark:bg-[#141D2F] text-slate-700 dark:text-slate-300 hover:bg-[var(--accent-soft)] hover:text-[var(--accent-text)]'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5 shrink-0" />
                    <span>{isAr ? 'في البيت' : 'Outside'}</span>
                  </button>

                  <button
                    type="button"
                    aria-label={`${isAr ? prayer.nameAr : prayer.nameEn}: ${isAr ? 'لم أصلِّ' : 'Missed'}`}
                    onClick={() => setPrayerStatus(prayer.id, 'missed')}
                    className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                      status === 'missed'
                        ? 'bg-rose-600 text-white'
                        : 'bg-slate-100 dark:bg-[#141D2F] text-slate-600 dark:text-slate-400 hover:bg-rose-500/15 hover:text-rose-600 dark:hover:text-rose-400'
                    }`}
                  >
                    <X className="w-3.5 h-3.5 shrink-0" />
                    <span>{isAr ? 'لم أصلِّ' : 'Missed'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Row 2: Quran Wird & Khatmah Plan + Adhkar Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Quran Daily Wird & Plan */}
        <section className="lg:col-span-7 bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-5 sm:p-6 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1 min-w-0">
              <p className="text-xs font-medium text-[var(--accent-text)] inline-flex items-center gap-1.5">
                <BookOpen className="w-4 h-4" />
                <span>{isAr ? 'ورد القرآن الكريم وخطة الختمة' : 'Daily Quran Wird & Khatmah Plan'}</span>
              </p>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white font-display">
                {isAr
                  ? `قرأت اليوم: ${spiritual.quranPagesRead} من ${state.quranDailyGoalPages} صفحة`
                  : `Read Today: ${spiritual.quranPagesRead} / ${state.quranDailyGoalPages} pages`}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {isAr
                  ? `الإجمالي: ${quranStats.totalPagesRead} صفحة (${quranStats.khatmahPct}% من الختمة) · متبقي ${quranStats.daysToFinish} يوماً للختم`
                  : `Total: ${quranStats.totalPagesRead} pages (${quranStats.khatmahPct}% of Khatmah) · ~${quranStats.daysToFinish} days left`}
              </p>
            </div>

            <RingProgress
              value={spiritual.quranPagesRead}
              max={state.quranDailyGoalPages}
              size={78}
              strokeWidth={6}
              centerLabel={`${quranStats.dailyPct}%`}
              subLabel={isAr ? 'الورد' : 'wird'}
            />
          </div>

          {/* Quick Pages Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                onUpdateSpiritual((prev) => ({
                  ...prev,
                  quranPagesRead: Math.max(0, prev.quranPagesRead - 1),
                }))
              }
              aria-label={isAr ? 'إنقاص صفحة' : 'Decrease 1 page'}
              className="min-h-[44px] min-w-[44px] rounded-xl bg-slate-100 dark:bg-[#141D2F] hover:bg-slate-200 dark:hover:bg-[#1B263D] text-slate-700 dark:text-slate-200 flex items-center justify-center"
            >
              <Minus className="w-4 h-4" />
            </button>
            {[1, 2, 5, 10].map((inc) => (
              <button
                key={inc}
                type="button"
                onClick={() =>
                  onUpdateSpiritual((prev) => ({
                    ...prev,
                    quranPagesRead: Math.min(604, prev.quranPagesRead + inc),
                  }))
                }
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[var(--accent-soft)] text-[var(--accent-text)] hover:opacity-90 text-xs font-bold tabular-nums whitespace-nowrap"
              >
                +{inc} {isAr ? (inc === 1 ? 'صفحة' : 'صفحات') : 'p'}
              </button>
            ))}
            <input
              type="number"
              min={0}
              max={604}
              value={spiritual.quranPagesRead}
              aria-label={isAr ? 'عدد الصفحات المقروءة اليوم' : 'Pages read today'}
              onChange={(e) =>
                onUpdateSpiritual((prev) => ({
                  ...prev,
                  quranPagesRead: Math.max(0, Math.min(604, Number(e.target.value) || 0)),
                }))
              }
              className="w-20 min-h-[44px] px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#060911] border border-slate-200 dark:border-slate-800 text-sm font-mono text-center text-slate-900 dark:text-white focus:outline-none focus:border-[var(--accent-primary)] tabular-nums"
            />
          </div>

          {/* Quran Plan Config: Daily Target & Current Surah */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-slate-200 dark:border-slate-800/80">
            <label className="space-y-1.5">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400 block">
                {isAr ? 'خطة الورد اليومي (صفحة / يوم)' : 'Daily Wird Target (pages/day)'}
              </span>
              <div className="flex gap-1.5">
                {[4, 10, 20].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => onUpdateQuranPlan(preset, state.quranTotalPagesOffset)}
                    className={`min-h-[40px] flex-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold tabular-nums transition-colors ${
                      state.quranDailyGoalPages === preset
                        ? 'bg-[var(--accent-primary)] text-white'
                        : 'bg-slate-100 dark:bg-[#141D2F] text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {preset} {isAr ? 'ص' : 'p'}
                  </button>
                ))}
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={state.quranDailyGoalPages}
                  aria-label={isAr ? 'هدف الصفحات اليومي المخصص' : 'Custom daily pages goal'}
                  onChange={(e) =>
                    onUpdateQuranPlan(
                      Math.max(1, Math.min(100, Number(e.target.value) || 1)),
                      state.quranTotalPagesOffset
                    )
                  }
                  className="w-16 min-h-[40px] px-2 rounded-xl bg-slate-50 dark:bg-[#060911] border border-slate-200 dark:border-slate-800 text-xs font-mono text-center text-slate-900 dark:text-white"
                />
              </div>
            </label>

            <label className="space-y-1.5">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400 block">
                {isAr ? 'السورة / موضع القراءة الحالي' : 'Current Surah / Bookmark'}
              </span>
              <select
                value={spiritual.quranCurrentSurah}
                onChange={(e) =>
                  onUpdateSpiritual((prev) => ({ ...prev, quranCurrentSurah: e.target.value }))
                }
                aria-label={isAr ? 'السورة الحالية' : 'Current Surah'}
                className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#060911] border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[var(--accent-primary)]"
              >
                {QURAN_SURAH_SUGGESTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </section>

        {/* Daily Adhkar Checklist */}
        <section className="lg:col-span-5 bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-5 sm:p-6 space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white font-display flex items-center gap-2">
              <Sun className="w-4 h-4 text-[var(--accent-text)]" />
              <span>{isAr ? 'أذكار اليوم والتحصين' : 'Daily Adhkar Checklist'}</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {isAr
                ? 'حافظ على أذكار الصباح والمساء وبعد الصلاة والنوم'
                : 'Guard Morning, Evening, Post-Prayer, and Sleep Adhkar'}
            </p>
          </div>

          <div className="space-y-2.5">
            {(
              [
                {
                  key: 'morningAdhkarDone',
                  labelAr: 'أذكار الصباح',
                  labelEn: 'Morning Adhkar',
                  Icon: Sun,
                },
                {
                  key: 'eveningAdhkarDone',
                  labelAr: 'أذكار المساء',
                  labelEn: 'Evening Adhkar',
                  Icon: MoonStar,
                },
                {
                  key: 'afterPrayerAdhkarDone',
                  labelAr: 'أذكار بعد الصلوات المفروضة',
                  labelEn: 'Post-Prayer Adhkar',
                  Icon: CheckCircle2,
                },
                {
                  key: 'sleepAdhkarDone',
                  labelAr: 'أذكار النوم وسورة الملك',
                  labelEn: 'Sleep Adhkar & Surah Al-Mulk',
                  Icon: MoonStar,
                },
              ] as const
            ).map(({ key, labelAr, labelEn, Icon }) => {
              const checked = spiritual[key];
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() =>
                    onUpdateSpiritual((prev) => ({ ...prev, [key]: !prev[key] }))
                  }
                  className="w-full min-h-[48px] px-4 py-2.5 rounded-2xl bg-slate-100 dark:bg-[#141D2F] hover:bg-slate-200 dark:hover:bg-[#1B263D] flex items-center justify-between gap-3 text-start transition-colors"
                >
                  <span className="flex items-center gap-2.5 text-sm font-medium text-slate-800 dark:text-slate-100">
                    <Icon className="w-4 h-4 text-[var(--accent-text)] shrink-0" />
                    <span>{isAr ? labelAr : labelEn}</span>
                  </span>
                  <span
                    className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                      checked
                        ? 'bg-[var(--accent-primary)] text-white'
                        : 'bg-slate-200 dark:bg-slate-800 text-transparent'
                    }`}
                  >
                    <Check className="w-4 h-4" />
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Row 3: Interactive Adhkar & Tasbeeh Reader */}
      <section className="bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white font-display flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[var(--accent-text)]" />
              <span>{isAr ? 'مكتبة الأذكار والسبحة التفاعلية' : 'Adhkar & Tasbeeh Counter'}</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {isAr
                ? 'اضغط على الذكر للعدّ المباشر حتى إتمام العدد المطلوب'
                : 'Tap any Dhikr button to count repetitions up to its target'}
            </p>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {(
              [
                { id: 'all', ar: 'الكل', en: 'All' },
                { id: 'morning', ar: 'الصباح', en: 'Morning' },
                { id: 'evening', ar: 'المساء', en: 'Evening' },
                { id: 'tasbeeh', ar: 'تسبيح', en: 'Tasbeeh' },
              ] as Array<{ id: AdhkarFilter; ar: string; en: string }>
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setAdhkarFilter(f.id)}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                  adhkarFilter === f.id
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'bg-slate-100 dark:bg-[#141D2F] text-slate-600 dark:text-slate-300'
                }`}
              >
                {isAr ? f.ar : f.en}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {visibleAdhkar.map((dhikr) => {
            const count = spiritual.adhkarCounts[dhikr.id] ?? 0;
            const reached = count >= dhikr.targetCount;

            return (
              <article
                key={dhikr.id}
                className={`p-4 rounded-2xl border flex flex-col justify-between gap-3 transition-colors ${
                  reached
                    ? 'bg-[var(--accent-soft)] border-[var(--accent-border)]'
                    : 'bg-slate-50 dark:bg-[#141D2F]/60 border-slate-200 dark:border-slate-800/80'
                }`}
              >
                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-[var(--accent-text)]">
                    {isAr ? dhikr.virtueAr : dhikr.virtueEn}
                  </p>
                  <p className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white leading-loose">
                    {dhikr.textAr}
                  </p>
                  {!isAr ? (
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      {dhikr.meaningEn}
                    </p>
                  ) : null}
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-800/70">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSpiritual((prev) => ({
                        ...prev,
                        adhkarCounts: {
                          ...prev.adhkarCounts,
                          [dhikr.id]: (prev.adhkarCounts[dhikr.id] ?? 0) + 1,
                        },
                      }))
                    }
                    className={`min-h-[42px] px-4 py-1.5 rounded-xl text-xs font-bold tabular-nums inline-flex items-center gap-2 transition-colors ${
                      reached
                        ? 'bg-[var(--accent-primary)] text-white'
                        : 'bg-white dark:bg-[#060911] border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 hover:border-[var(--accent-primary)]'
                    }`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>
                      {count} / {dhikr.targetCount}
                    </span>
                  </button>

                  {count > 0 ? (
                    <button
                      type="button"
                      aria-label={isAr ? 'تصفير العداد' : 'Reset count'}
                      onClick={() =>
                        onUpdateSpiritual((prev) => ({
                          ...prev,
                          adhkarCounts: {
                            ...prev.adhkarCounts,
                            [dhikr.id]: 0,
                          },
                        }))
                      }
                      className="min-h-[40px] min-w-[40px] rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white flex items-center justify-center"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Row 4: Daily 5 Authentic Hadiths */}
      <section className="bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white font-display flex items-center gap-2">
              <ScrollText className="w-4 h-4 text-[var(--accent-text)]" />
              <span>
                {isAr
                  ? `ورد الـ 5 أحاديث النبوية اليومية (${hadithsDoneCount}/5)`
                  : `5 Daily Authentic Hadiths (${hadithsDoneCount}/5)`}
              </span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {isAr
                ? 'اقرأ 5 أحاديث صحيحة يومياً وتدبّر معانيها في حياتك'
                : 'Read 5 verified Hadiths daily and apply their practical lesson'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setHadithBatch((b) => (b === 0 ? 1 : 0))}
            className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-slate-100 dark:bg-[#141D2F] hover:bg-slate-200 dark:hover:bg-[#1B263D] text-xs font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap"
          >
            {isAr
              ? `تبديل المجموعة (${hadithBatch + 1}/2)`
              : `Switch Set (${hadithBatch + 1}/2)`}
          </button>
        </div>

        <div className="space-y-3">
          {dailyHadiths.map((hadith, idx) => {
            const read = spiritual.hadithsReadIds.includes(hadith.id);
            return (
              <article
                key={hadith.id}
                className={`p-4 rounded-2xl border space-y-2.5 transition-colors ${
                  read
                    ? 'bg-[var(--accent-soft)] border-[var(--accent-border)]'
                    : 'bg-slate-50 dark:bg-[#141D2F]/60 border-slate-200 dark:border-slate-800/80'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1.5">
                    <p className="text-xs font-mono text-[var(--accent-text)] tabular-nums">
                      0{idx + 1} · {isAr ? hadith.narratorAr : hadith.narratorEn} · {hadith.source}
                    </p>
                    <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-relaxed">
                      {isAr ? hadith.textAr : hadith.textEn}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {isAr ? hadith.lessonAr : hadith.lessonEn}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSpiritual((prev) => ({
                        ...prev,
                        hadithsReadIds: prev.hadithsReadIds.includes(hadith.id)
                          ? prev.hadithsReadIds.filter((id) => id !== hadith.id)
                          : [...prev.hadithsReadIds, hadith.id],
                      }))
                    }
                    aria-label={
                      read
                        ? isAr
                          ? `إلغاء قراءة الحديث ${idx + 1}`
                          : `Unmark Hadith ${idx + 1}`
                        : isAr
                          ? `تحديد الحديث ${idx + 1} كمقروء`
                          : `Mark Hadith ${idx + 1} read`
                    }
                    className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors whitespace-nowrap ${
                      read
                        ? 'bg-[var(--accent-primary)] text-white'
                        : 'bg-white dark:bg-[#060911] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-[var(--accent-primary)]'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{read ? (isAr ? 'مقروء' : 'Read') : isAr ? 'قرأته' : 'Mark Read'}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Row 5: Spiritual Achievements */}
      <section className="bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white font-display flex items-center gap-2">
              <Award className="w-4 h-4 text-[var(--accent-text)]" />
              <span>
                {isAr
                  ? `الإنجازات الروحية (${unlockedCount}/${achievements.length})`
                  : `Spiritual Achievements (${unlockedCount}/${achievements.length})`}
              </span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {isAr
                ? 'تُفتح الإنجازات تلقائياً مع ثباتك على الصلوات والقرآن والأذكار والأحاديث'
                : 'Milestones unlock automatically as you stay consistent in worship'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {achievements.map((ach) => {
            const pct = Math.min(100, Math.round((ach.current / Math.max(1, ach.target)) * 100));
            return (
              <article
                key={ach.id}
                className={`p-4 rounded-2xl border space-y-2.5 ${
                  ach.unlocked
                    ? 'bg-[var(--accent-soft)] border-[var(--accent-border)]'
                    : 'bg-slate-50 dark:bg-[#141D2F]/60 border-slate-200 dark:border-slate-800/80'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white font-display">
                      {isAr ? ach.titleAr : ach.titleEn}
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                      {isAr ? ach.descAr : ach.descEn}
                    </p>
                  </div>
                  <span
                    className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 ${
                      ach.unlocked
                        ? 'bg-[var(--accent-primary)] text-white'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-400'
                    }`}
                  >
                    <Award className="w-4 h-4" />
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[var(--accent-primary)] transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                    {ach.current} / {ach.target} · {ach.unlocked ? (isAr ? 'مُنجز' : 'Unlocked') : `${pct}%`}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
