import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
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
import { sharedSoundEngine } from '../moments/sound';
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
import {
  IosPageHeader,
  TactileOdometer,
  TactileRippleButton,
  TactileSegmentedTabs,
  TactileStretchToggle,
  TactileTideGauge,
} from './TactilePrimitives';
import { TactileSwipePager } from './TactileSwipePager';

interface SpiritualViewProps {
  language: AppLanguage;
  state: ProtocolState;
  currentLog: DailyLog;
  onUpdateSpiritual: (updater: (prev: DailySpiritualLog) => DailySpiritualLog) => void;
  onUpdateQuranPlan: (dailyGoalPages: number, offsetPages: number) => void;
}

type SpiritualSection = 'prayers' | 'quran_adhkar' | 'hadith_awards';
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

  const sectionOrder: SpiritualSection[] = ['prayers', 'quran_adhkar', 'hadith_awards'];
  const [section, setSection] = useState<SpiritualSection>('prayers');
  const sectionIdx = sectionOrder.indexOf(section);
  const [showQuranConfig, setShowQuranConfig] = useState(false);
  const [showTasbeehLibrary, setShowTasbeehLibrary] = useState(false);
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
    <div className="space-y-5">
      <IosPageHeader
        eyebrow={isAr ? 'الجانب الروحي' : 'Spiritual Anchor'}
        title={isAr ? 'العبادات والسكينة' : 'Worship & Stillness'}
        subtitle={
          isAr
            ? 'اختر القسم الذي تحتاجه الآن بدون إطالة أو تشتيت'
            : 'Focus on one spiritual routine at a time without visual noise'
        }
      />

      <TactileSegmentedTabs
        fullWidth
        variant="glass"
        ariaLabel={isAr ? 'أقسام العبادة' : 'Worship sections'}
        value={section}
        onChange={(v) => setSection(v as SpiritualSection)}
        options={[
          { id: 'prayers', label: isAr ? 'الصلوات الخمس' : 'Prayers' },
          { id: 'quran_adhkar', label: isAr ? 'القرآن والأذكار' : 'Quran & Adhkar' },
          { id: 'hadith_awards', label: isAr ? 'الأحاديث والإنجاز' : 'Hadith & Badges' },
        ]}
      />

      <TactileSwipePager
        isRtl={isAr}
        allowEdgeBubble
        canGoPrev={sectionIdx > 0}
        canGoNext={sectionIdx < sectionOrder.length - 1}
        onGoPrev={() => {
          if (sectionIdx > 0) setSection(sectionOrder[sectionIdx - 1]);
        }}
        onGoNext={() => {
          if (sectionIdx < sectionOrder.length - 1) setSection(sectionOrder[sectionIdx + 1]);
        }}
      >
      {/* 1. Prayers */}
      {section === 'prayers' ? (
        <section className="ios-card-hero rounded-[28px] p-5 sm:p-6 space-y-5 animate-ios-enter">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-1 min-w-0">
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white font-display">
                {isAr ? 'الصلوات الخمس اليوم' : 'Five Daily Prayers'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {isAr
                  ? `في المسجد: ${todayMosque}/5 · نسبة الجماعة الإجمالية: ${prayerStats.overallMosqueRate}%`
                  : `Mosque today: ${todayMosque}/5 · All-time mosque rate: ${prayerStats.overallMosqueRate}%`}
              </p>
            </div>

            <TactileTideGauge
              value={todayMosque + todayOutside}
              max={5}
              size={76}
              subLabel={`${todayMosque}/5`}
            />
          </div>

          <div className="ios-inset-group divide-y divide-black/[0.06] dark:divide-white/[0.08]">
            {PRAYER_LIST.map((prayer) => {
              const status = todayPrayers[prayer.id];
              const stat = prayerStats.byPrayer[prayer.id];

              return (
                <div
                  key={prayer.id}
                  className="px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-2">
                      <h3 className="text-base font-bold text-slate-900 dark:text-white font-display">
                        {isAr ? prayer.nameAr : prayer.nameEn}
                      </h3>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {isAr ? prayer.rakaatAr : prayer.rakaatEn}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                      {isAr
                        ? `مسجد ${stat.mosque} · جماعة ${stat.mosqueRate}%`
                        : `Mosque ${stat.mosque} · ${stat.mosqueRate}%`}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 sm:flex items-center gap-2 shrink-0">
                    <TactileRippleButton
                      soundMode="snap"
                      aria-label={`${isAr ? prayer.nameAr : prayer.nameEn}: ${isAr ? 'في المسجد' : 'In Mosque'}`}
                      onClick={() => setPrayerStatus(prayer.id, 'mosque')}
                      className={`ios-pressable min-h-[40px] px-3.5 py-1.5 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1 transition-colors whitespace-nowrap ${
                        status === 'mosque'
                          ? 'bg-emerald-600 text-white shadow-sm'
                          : 'bg-white dark:bg-white/[0.08] text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5 shrink-0" />
                      <span>{isAr ? 'المسجد' : 'Mosque'}</span>
                    </TactileRippleButton>

                    <TactileRippleButton
                      soundMode="tick"
                      aria-label={`${isAr ? prayer.nameAr : prayer.nameEn}: ${isAr ? 'خارج المسجد' : 'Outside Mosque'}`}
                      onClick={() => setPrayerStatus(prayer.id, 'outside')}
                      className={`ios-pressable min-h-[40px] px-3.5 py-1.5 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1 transition-colors whitespace-nowrap ${
                        status === 'outside'
                          ? 'bg-[var(--accent-primary)] text-white shadow-sm'
                          : 'bg-white dark:bg-white/[0.08] text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5 shrink-0" />
                      <span>{isAr ? 'حاضر' : 'Outside'}</span>
                    </TactileRippleButton>

                    <TactileRippleButton
                      soundMode="tick"
                      aria-label={`${isAr ? prayer.nameAr : prayer.nameEn}: ${isAr ? 'لم أصلِّ' : 'Missed'}`}
                      onClick={() => setPrayerStatus(prayer.id, 'missed')}
                      className={`ios-pressable min-h-[40px] px-3.5 py-1.5 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1 transition-colors whitespace-nowrap ${
                        status === 'missed'
                          ? 'bg-rose-600 text-white shadow-sm'
                          : 'bg-white dark:bg-white/[0.08] text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <X className="w-3.5 h-3.5 shrink-0" />
                      <span>{isAr ? 'فائتة' : 'Missed'}</span>
                    </TactileRippleButton>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* 2. Quran & Adhkar */}
      {section === 'quran_adhkar' ? (
        <div className="space-y-4 animate-ios-enter">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* Quran Tracker */}
            <section className="lg:col-span-7 ios-card-hero rounded-[26px] p-5 sm:p-6 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <p className="text-xs font-semibold text-[var(--accent-text)] inline-flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4" />
                    <span>{isAr ? 'ورد القرآن الكريم' : 'Daily Quran Wird'}</span>
                  </p>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white font-display flex flex-wrap items-center gap-1.5">
                    <TactileOdometer
                      value={spiritual.quranPagesRead}
                      className="text-[var(--accent-text)]"
                    />
                    <span>
                      {isAr
                        ? `/ ${state.quranDailyGoalPages} صفحة اليوم`
                        : `/ ${state.quranDailyGoalPages} pages today`}
                    </span>
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {spiritual.quranCurrentSurah} · {quranStats.khatmahPct}%{' '}
                    {isAr ? 'من الختمة' : 'of Khatmah'}
                  </p>
                </div>

                <TactileTideGauge
                  value={spiritual.quranPagesRead}
                  max={state.quranDailyGoalPages}
                  size={76}
                  subLabel={isAr ? 'ورد' : 'wird'}
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <TactileRippleButton
                  soundMode="tick"
                  onClick={() =>
                    onUpdateSpiritual((prev) => ({
                      ...prev,
                      quranPagesRead: Math.max(0, prev.quranPagesRead - 1),
                    }))
                  }
                  aria-label={isAr ? 'إنقاص صفحة' : 'Decrease 1 page'}
                  className="ios-pressable min-h-[42px] min-w-[42px] rounded-full bg-black/[0.05] dark:bg-white/[0.08] text-slate-700 dark:text-slate-200 flex items-center justify-center"
                >
                  <Minus className="w-4 h-4" />
                </TactileRippleButton>
                {[1, 2, 5, 10].map((inc) => (
                  <TactileRippleButton
                    key={inc}
                    soundMode="bloop"
                    onClick={() =>
                      onUpdateSpiritual((prev) => ({
                        ...prev,
                        quranPagesRead: Math.min(604, prev.quranPagesRead + inc),
                      }))
                    }
                    className="ios-pressable min-h-[42px] px-4 py-2 rounded-full bg-[var(--accent-soft)] text-[var(--accent-text)] text-xs font-bold tabular-nums whitespace-nowrap"
                  >
                    +{inc} {isAr ? 'ص' : 'p'}
                  </TactileRippleButton>
                ))}

                <button
                  type="button"
                  onClick={() => setShowQuranConfig((v) => !v)}
                  className="ios-pressable ms-auto min-h-[40px] px-3.5 py-1.5 rounded-full bg-black/[0.05] dark:bg-white/[0.08] text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1 whitespace-nowrap"
                >
                  <span>{isAr ? 'الخطة والسورة' : 'Plan & Surah'}</span>
                  {showQuranConfig ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
              </div>

              {showQuranConfig ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-black/[0.06] dark:border-white/[0.08] animate-ios-enter">
                  <label className="space-y-1.5">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">
                      {isAr ? 'الهدف اليومي (صفحة)' : 'Daily Goal (pages)'}
                    </span>
                    <div className="flex gap-1.5">
                      {[4, 10, 20].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => onUpdateQuranPlan(preset, state.quranTotalPagesOffset)}
                          className={`ios-pressable min-h-[40px] flex-1 px-2.5 rounded-full text-xs font-semibold tabular-nums ${
                            state.quranDailyGoalPages === preset
                              ? 'bg-[var(--accent-primary)] text-white'
                              : 'bg-black/[0.05] dark:bg-white/[0.08] text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {preset}
                        </button>
                      ))}
                      <input
                        type="number"
                        min={1}
                        max={100}
                        value={state.quranDailyGoalPages}
                        aria-label={isAr ? 'هدف الصفحات اليومي' : 'Custom daily pages goal'}
                        onChange={(e) =>
                          onUpdateQuranPlan(
                            Math.max(1, Math.min(100, Number(e.target.value) || 1)),
                            state.quranTotalPagesOffset
                          )
                        }
                        className="w-16 min-h-[40px] px-2 rounded-full bg-black/[0.05] dark:bg-black/40 border border-black/[0.06] dark:border-white/[0.1] text-xs font-mono text-center text-slate-900 dark:text-white"
                      />
                    </div>
                  </label>

                  <label className="space-y-1.5">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">
                      {isAr ? 'السورة الحالية' : 'Current Surah'}
                    </span>
                    <select
                      value={spiritual.quranCurrentSurah}
                      onChange={(e) =>
                        onUpdateSpiritual((prev) => ({
                          ...prev,
                          quranCurrentSurah: e.target.value,
                        }))
                      }
                      aria-label={isAr ? 'السورة الحالية' : 'Current Surah'}
                      className="w-full min-h-[40px] px-3.5 py-2 rounded-full bg-black/[0.05] dark:bg-black/40 border border-black/[0.06] dark:border-white/[0.1] text-xs text-slate-900 dark:text-white"
                    >
                      {QURAN_SURAH_SUGGESTIONS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              ) : null}
            </section>

            {/* 4 Daily Adhkar Toggles */}
            <section className="lg:col-span-5 ios-card rounded-[26px] p-5 sm:p-6 space-y-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-display flex items-center gap-2">
                <Sun className="w-4 h-4 text-[var(--accent-text)]" />
                <span>{isAr ? 'أذكار التحصين اليومية' : 'Daily Adhkar'}</span>
              </h3>

              <div className="ios-inset-group divide-y divide-black/[0.06] dark:divide-white/[0.08]">
                {(
                  [
                    { key: 'morningAdhkarDone', labelAr: 'أذكار الصباح', labelEn: 'Morning Adhkar', Icon: Sun },
                    { key: 'eveningAdhkarDone', labelAr: 'أذكار المساء', labelEn: 'Evening Adhkar', Icon: MoonStar },
                    { key: 'afterPrayerAdhkarDone', labelAr: 'أذكار بعد الصلاة', labelEn: 'Post-Prayer', Icon: CheckCircle2 },
                    { key: 'sleepAdhkarDone', labelAr: 'أذكار النوم والملك', labelEn: 'Sleep & Al-Mulk', Icon: MoonStar },
                  ] as const
                ).map(({ key, labelAr, labelEn, Icon }) => {
                  const checked = spiritual[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        sharedSoundEngine.playSnap(!checked);
                        onUpdateSpiritual((prev) => ({ ...prev, [key]: !prev[key] }));
                      }}
                      className="ios-pressable w-full min-h-[50px] px-4 py-3 flex items-center justify-between gap-3 text-start"
                    >
                      <span className="flex items-center gap-2.5 text-sm font-medium text-slate-800 dark:text-slate-100">
                        <Icon className="w-4 h-4 text-[var(--accent-text)] shrink-0" />
                        <span>{isAr ? labelAr : labelEn}</span>
                      </span>
                      <TactileStretchToggle checked={checked} size="sm" />
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Collapsible Tasbeeh & Adhkar Library */}
          <section className="ios-card rounded-[26px] p-5 sm:p-6 space-y-4">
            <button
              type="button"
              onClick={() => setShowTasbeehLibrary((v) => !v)}
              className="w-full flex items-center justify-between gap-3 text-start"
            >
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white font-display flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[var(--accent-text)]" />
                  <span>{isAr ? 'السبحة التفاعلية والأذكار' : 'Interactive Tasbeeh & Adhkar'}</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {isAr ? 'اضغط للفتح والعد المباشر' : 'Tap to expand and count repetitions'}
                </p>
              </div>
              <span className="min-h-[36px] min-w-[36px] rounded-full bg-black/[0.05] dark:bg-white/[0.08] flex items-center justify-center text-slate-700 dark:text-slate-200">
                {showTasbeehLibrary ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </span>
            </button>

            {showTasbeehLibrary ? (
              <div className="space-y-4 pt-2 animate-ios-enter">
                <TactileSegmentedTabs
                  size="sm"
                  variant="glass"
                  ariaLabel={isAr ? 'تصنيف الأذكار' : 'Filter Adhkar'}
                  value={adhkarFilter}
                  onChange={(val) => setAdhkarFilter(val as AdhkarFilter)}
                  options={[
                    { id: 'all', label: isAr ? 'الكل' : 'All' },
                    { id: 'morning', label: isAr ? 'الصباح' : 'Morning' },
                    { id: 'evening', label: isAr ? 'المساء' : 'Evening' },
                    { id: 'tasbeeh', label: isAr ? 'تسبيح' : 'Tasbeeh' },
                  ]}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {visibleAdhkar.map((dhikr) => {
                    const count = spiritual.adhkarCounts[dhikr.id] ?? 0;
                    const reached = count >= dhikr.targetCount;
                    return (
                      <article
                        key={dhikr.id}
                        className={`p-4 rounded-[20px] border flex flex-col justify-between gap-3 ${
                          reached
                            ? 'bg-[var(--accent-soft)] border-[var(--accent-border)]'
                            : 'ios-inset-group'
                        }`}
                      >
                        <div className="space-y-1">
                          <p className="text-xs font-semibold text-[var(--accent-text)]">
                            {isAr ? dhikr.virtueAr : dhikr.virtueEn}
                          </p>
                          <p className="text-sm font-semibold text-slate-900 dark:text-white leading-relaxed">
                            {dhikr.textAr}
                          </p>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-black/[0.06] dark:border-white/[0.06]">
                          <TactileRippleButton
                            soundMode="bloop"
                            onClick={() =>
                              onUpdateSpiritual((prev) => ({
                                ...prev,
                                adhkarCounts: {
                                  ...prev.adhkarCounts,
                                  [dhikr.id]: (prev.adhkarCounts[dhikr.id] ?? 0) + 1,
                                },
                              }))
                            }
                            className={`ios-pressable min-h-[40px] px-4 py-1.5 rounded-full text-xs font-bold tabular-nums inline-flex items-center gap-2 ${
                              reached
                                ? 'bg-[var(--accent-primary)] text-white'
                                : 'bg-white dark:bg-white/[0.08] text-slate-800 dark:text-slate-100'
                            }`}
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <TactileOdometer value={count} />
                            <span>/ {dhikr.targetCount}</span>
                          </TactileRippleButton>

                          {count > 0 ? (
                            <button
                              type="button"
                              aria-label={isAr ? 'تصفير العداد' : 'Reset count'}
                              onClick={() =>
                                onUpdateSpiritual((prev) => ({
                                  ...prev,
                                  adhkarCounts: { ...prev.adhkarCounts, [dhikr.id]: 0 },
                                }))
                              }
                              className="ios-pressable min-h-[38px] min-w-[38px] rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-white flex items-center justify-center"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                            </button>
                          ) : null}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </section>
        </div>
      ) : null}

      {/* 3. Authentic Hadiths & Spiritual Achievements */}
      {section === 'hadith_awards' ? (
        <div className="space-y-4 animate-ios-enter">
          <section className="ios-card rounded-[26px] p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white font-display flex items-center gap-2">
                  <ScrollText className="w-4 h-4 text-[var(--accent-text)]" />
                  <span>
                    {isAr
                      ? `5 أحاديث نبوية صحيحة (${hadithsDoneCount}/5)`
                      : `5 Authentic Hadiths (${hadithsDoneCount}/5)`}
                  </span>
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setHadithBatch((b) => (b === 0 ? 1 : 0))}
                className="ios-pressable min-h-[38px] px-3.5 py-1.5 rounded-full bg-black/[0.05] dark:bg-white/[0.08] text-xs font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap"
              >
                {isAr
                  ? `المجموعة ${hadithBatch + 1}/2`
                  : `Set ${hadithBatch + 1}/2`}
              </button>
            </div>

            <div className="space-y-3">
              {dailyHadiths.map((hadith, idx) => {
                const read = spiritual.hadithsReadIds.includes(hadith.id);
                return (
                  <article
                    key={hadith.id}
                    className={`p-4 rounded-[20px] border transition-colors ${
                      read
                        ? 'bg-[var(--accent-soft)] border-[var(--accent-border)]'
                        : 'ios-inset-group'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 space-y-1">
                        <p className="text-xs font-mono text-[var(--accent-text)] tabular-nums">
                          0{idx + 1} · {isAr ? hadith.narratorAr : hadith.narratorEn} · {hadith.source}
                        </p>
                        <p className="text-sm font-bold text-slate-900 dark:text-white leading-relaxed">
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
                        className={`ios-pressable min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1 shrink-0 whitespace-nowrap ${
                          read
                            ? 'bg-[var(--accent-primary)] text-white'
                            : 'bg-white dark:bg-white/[0.08] text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{read ? (isAr ? 'مقروء' : 'Read') : isAr ? 'قرأته' : 'Read'}</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          <section className="ios-card rounded-[26px] p-5 sm:p-6 space-y-3">
            <h3 className="text-base font-bold text-slate-900 dark:text-white font-display flex items-center gap-2">
              <Award className="w-4 h-4 text-[var(--accent-text)]" />
              <span>
                {isAr
                  ? `الإنجازات الروحية (${unlockedCount}/${achievements.length})`
                  : `Achievements (${unlockedCount}/${achievements.length})`}
              </span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {achievements.map((ach) => {
                const pct = Math.min(100, Math.round((ach.current / Math.max(1, ach.target)) * 100));
                return (
                  <div
                    key={ach.id}
                    className={`p-3.5 rounded-[18px] border space-y-2 ${
                      ach.unlocked
                        ? 'bg-[var(--accent-soft)] border-[var(--accent-border)]'
                        : 'ios-inset-group'
                    }`}
                  >
                    <p className="text-sm font-bold text-slate-900 dark:text-white font-display">
                      {isAr ? ach.titleAr : ach.titleEn}
                    </p>
                    <div className="h-1.5 w-full rounded-full bg-black/[0.08] dark:bg-white/[0.1] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[var(--accent-primary)]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                      {ach.current} / {ach.target}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      ) : null}
      </TactileSwipePager>
    </div>
  );
};
