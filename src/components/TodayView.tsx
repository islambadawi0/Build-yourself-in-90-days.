import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Clock,
  Flame,
  Footprints,
  Moon,
  MoonStar,
  Plus,
  ShieldAlert,
  Timer,
  Trash2,
} from 'lucide-react';
import { GOGGINS_QUOTES } from '../data/goggins';
import { PRAYER_LIST } from '../data/spiritual';
import { sharedSoundEngine } from '../moments/sound';
import { AppLanguage, BuildSubTab, DailyLog, DailyTask, TabId } from '../types/protocol';
import {
  calculateDailyDisciplineScore,
  calculateSleepDurationHours,
  getProtocolDayNumber,
  getShortDayLabel,
  shiftIsoDate,
} from '../utils/protocol';
import {
  IosPageHeader,
  TactileCheckItem,
  TactileOdometer,
  TactileRippleButton,
  TactileStretchToggle,
  TactileTideGauge,
} from './TactilePrimitives';
import { TactileSwipePager } from './TactileSwipePager';

interface TodayViewProps {
  language: AppLanguage;
  todayIso: string;
  startDate: string;
  selectedDate: string;
  log: DailyLog;
  proteinTarget: number;
  stepsTarget: number;
  onSelectDate: (isoDate: string) => void;
  onUpdateLog: (updater: (prev: DailyLog) => DailyLog) => void;
  onNavigate: (tab: TabId, subTab?: BuildSubTab) => void;
}

export const TodayView: React.FC<TodayViewProps> = ({
  language,
  todayIso,
  startDate,
  selectedDate,
  log,
  proteinTarget,
  stepsTarget,
  onSelectDate,
  onUpdateLog,
  onNavigate,
}) => {
  const isAr = language === 'ar';
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [showAddTask, setShowAddTask] = useState(false);
  const [editingHardest, setEditingHardest] = useState(false);
  const [hardestDraft, setHardestDraft] = useState(log.hardestTaskTitle);
  const [showSleepTimes, setShowSleepTimes] = useState(false);
  const [formError, setFormError] = useState('');

  const score = calculateDailyDisciplineScore(log, proteinTarget, stepsTarget);
  const dayNumber = getProtocolDayNumber(startDate, selectedDate);
  const sleepDuration = calculateSleepDurationHours(log.sleepTime, log.wakeTime);
  const dailyQuote = GOGGINS_QUOTES[(dayNumber - 1) % GOGGINS_QUOTES.length];

  const prayersDone = PRAYER_LIST.filter(
    (p) => log.spiritual.prayers[p.id] === 'mosque' || log.spiritual.prayers[p.id] === 'outside'
  ).length;

  const dateStrip = Array.from({ length: 7 }, (_, i) => shiftIsoDate(todayIso, i - 3));
  const selectedDayIdx = dateStrip.indexOf(selectedDate);

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTaskTitle.trim();
    if (!trimmed) {
      setFormError(isAr ? 'اكتب عنوان المهمة أولاً' : 'Enter a task title first');
      return;
    }
    setFormError('');
    const task: DailyTask = {
      id: `task-${Date.now()}`,
      title: trimmed,
      completed: false,
      plannedNightBefore: log.plannedNightBefore,
    };
    onUpdateLog((prev) => ({
      ...prev,
      tasks: [task, ...prev.tasks],
    }));
    setNewTaskTitle('');
    setShowAddTask(false);
  };

  const handleSaveHardest = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = hardestDraft.trim();
    if (!trimmed) return;
    onUpdateLog((prev) => ({ ...prev, hardestTaskTitle: trimmed }));
    setEditingHardest(false);
  };

  return (
    <div className="space-y-5 min-w-0 w-full">
      <IosPageHeader
        eyebrow={
          isAr
            ? `اليوم ${dayNumber} من 90`
            : `Day ${dayNumber} of 90`
        }
        title={isAr ? 'يومك بهدوء' : 'Calm Daily Execution'}
        subtitle={
          isAr
            ? 'ركّز على المهمة الأهم أولاً وأتمم أساسيات يومك بلا تشتيت'
            : 'Complete your hardest task first and lock in today’s essentials without noise'
        }
      />

      {/* Unified 7-Day Week Capsule (Swipeable Day-by-Day) */}
      <TactileSwipePager
        isRtl={isAr}
        allowEdgeBubble
        canGoPrev={selectedDayIdx > 0}
        canGoNext={selectedDayIdx >= 0 && selectedDayIdx < dateStrip.length - 1}
        onGoPrev={() => {
          if (selectedDayIdx > 0) onSelectDate(dateStrip[selectedDayIdx - 1]);
        }}
        onGoNext={() => {
          if (selectedDayIdx >= 0 && selectedDayIdx < dateStrip.length - 1) {
            onSelectDate(dateStrip[selectedDayIdx + 1]);
          }
        }}
      >
      <section
        aria-label={isAr ? 'اختيار اليوم' : 'Select Date'}
        className="w-full max-w-full ios-glass-pill rounded-[24px] p-1.5 grid grid-cols-7 gap-1"
      >
        {dateStrip.map((iso) => {
          const { dayName, dayNum } = getShortDayLabel(iso, language);
          const isSelected = iso === selectedDate;
          const isToday = iso === todayIso;
          return (
            <button
              key={iso}
              type="button"
              onClick={() => {
                sharedSoundEngine.playTick(isSelected ? 0.94 : 1.06);
                onSelectDate(iso);
              }}
              className={`ios-pressable min-h-[50px] min-w-0 px-1 py-1.5 rounded-[18px] flex flex-col items-center justify-center transition-colors whitespace-nowrap ${
                isSelected
                  ? 'bg-[var(--accent-primary)] text-white shadow-sm'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-black/[0.05] dark:hover:bg-white/[0.08]'
              }`}
            >
              <span className="text-[10px] sm:text-[11px] opacity-85 truncate max-w-full font-medium">
                {isToday ? (isAr ? 'اليوم' : 'Today') : dayName}
              </span>
              <span className="text-xs sm:text-sm font-bold font-mono tabular-nums mt-0.5">
                {dayNum}
              </span>
            </button>
          );
        })}
      </section>
      </TactileSwipePager>

      {/* Single Calm Hero Row: Score Gauge + Hardest Task Before Social Media */}
      <section className="ios-card-hero rounded-[28px] p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-4 flex items-center justify-between lg:justify-start gap-4 lg:border-e border-black/[0.06] dark:border-white/[0.08] lg:pe-6">
          <TactileTideGauge
            value={score.completedCount}
            max={score.totalCount}
            size={88}
            subLabel={`${score.completedCount}/${score.totalCount}`}
          />
          <div className="space-y-1 min-w-0">
            <p className="text-xs font-semibold text-[var(--accent-text)] tabular-nums">
              {isAr ? `الالتزام اليومي · ${score.percentage}%` : `Daily Score · ${score.percentage}%`}
            </p>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white font-display">
              {isAr
                ? score.percentage >= 80
                  ? 'ثبات رائع'
                  : score.percentage >= 40
                    ? 'على المسار'
                    : 'ابدأ بالأصعب'
                : score.percentage >= 80
                  ? 'Steady Discipline'
                  : score.percentage >= 40
                    ? 'On Track'
                    : 'Start With Focus'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {isAr
                ? `${score.completedCount} من ${score.totalCount} معايير`
                : `${score.completedCount} of ${score.totalCount} complete`}
            </p>
          </div>
        </div>

        <div className="lg:col-span-8 space-y-3 min-w-0">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <p className="text-xs font-semibold text-[var(--accent-text)] inline-flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>
                  {isAr ? 'أولوية اليوم قبل فتح السوشيال ميديا' : 'Priority Before Social Media'}
                </span>
              </p>
              {!editingHardest ? (
                <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">
                  {log.hardestTaskTitle}
                </h3>
              ) : null}
            </div>
            {!editingHardest ? (
              <button
                type="button"
                onClick={() => {
                  setHardestDraft(log.hardestTaskTitle);
                  setEditingHardest(true);
                }}
                className="ios-pressable min-h-[36px] px-3.5 py-1 rounded-full bg-black/[0.05] dark:bg-white/[0.09] hover:bg-black/[0.09] dark:hover:bg-white/[0.15] text-xs font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0"
              >
                {isAr ? 'تعديل' : 'Edit'}
              </button>
            ) : null}
          </div>

          {editingHardest ? (
            <form onSubmit={handleSaveHardest} className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={hardestDraft}
                onChange={(e) => setHardestDraft(e.target.value)}
                aria-label={isAr ? 'المهمة الأصعب اليوم' : 'Hardest task today'}
                className="flex-1 min-w-0 min-h-[44px] px-4 py-2 rounded-full bg-black/[0.04] dark:bg-[#2C2C2E] border border-black/[0.08] dark:border-white/[0.1] text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[var(--accent-primary)]"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="ios-pressable min-h-[44px] px-5 py-2 rounded-full bg-[var(--accent-primary)] text-xs font-semibold text-white whitespace-nowrap shrink-0"
                >
                  {isAr ? 'حفظ' : 'Save'}
                </button>
                <button
                  type="button"
                  onClick={() => setEditingHardest(false)}
                  className="ios-pressable min-h-[44px] px-4 py-2 rounded-full bg-black/[0.06] dark:bg-white/[0.1] text-xs font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0"
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
              </div>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => {
                sharedSoundEngine.playSnap(!log.hardestTaskBeforeSocial);
                onUpdateLog((prev) => ({
                  ...prev,
                  hardestTaskBeforeSocial: !prev.hardestTaskBeforeSocial,
                }));
              }}
              className={`ios-pressable w-full min-h-[48px] px-4 py-2.5 rounded-[18px] text-sm font-semibold inline-flex items-center justify-between gap-3 transition-colors ${
                log.hardestTaskBeforeSocial
                  ? 'bg-[var(--accent-soft)] border border-[var(--accent-border)] text-slate-900 dark:text-white'
                  : 'ios-inset-group text-slate-800 dark:text-slate-100'
              }`}
            >
              <span>
                {isAr
                  ? log.hardestTaskBeforeSocial
                    ? 'أنجزت المهمة الأصعب قبل السوشيال ميديا'
                    : 'اضغط لتأكيد الإنجاز قبل السوشيال ميديا'
                  : log.hardestTaskBeforeSocial
                    ? 'Hardest task completed before social media'
                    : 'Tap when completed before social media'}
              </span>
              <TactileStretchToggle checked={log.hardestTaskBeforeSocial} size="sm" />
            </button>
          )}
        </div>
      </section>

      {/* Quiet Quick-Jump Bar (Replaces Noisy 4-Card Bento Grid) */}
      <div className="ios-card rounded-[22px] p-2 grid grid-cols-3 gap-1.5">
        <button
          type="button"
          onClick={() => onNavigate('spiritual')}
          className="ios-pressable min-h-[46px] px-1.5 sm:px-3 py-2 rounded-[16px] hover:bg-black/[0.04] dark:hover:bg-white/[0.06] flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 text-[11px] sm:text-xs font-semibold text-slate-800 dark:text-slate-100 transition-colors"
        >
          <MoonStar className="w-4 h-4 text-[var(--accent-text)] shrink-0" />
          <span className="whitespace-nowrap tabular-nums">
            {isAr ? `الصلوات ${prayersDone}/5` : `Prayers ${prayersDone}/5`}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('build', 'focus')}
          className="ios-pressable min-h-[46px] px-1.5 sm:px-3 py-2 rounded-[16px] hover:bg-black/[0.04] dark:hover:bg-white/[0.06] flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 text-[11px] sm:text-xs font-semibold text-slate-800 dark:text-slate-100 transition-colors"
        >
          <Timer className="w-4 h-4 text-[var(--accent-text)] shrink-0" />
          <span className="whitespace-nowrap tabular-nums">
            {isAr ? `التركيز ${log.focusMinutes}د` : `Focus ${log.focusMinutes}m`}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('build', 'body')}
          className="ios-pressable min-h-[46px] px-1.5 sm:px-3 py-2 rounded-[16px] hover:bg-black/[0.04] dark:hover:bg-white/[0.06] flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 text-[11px] sm:text-xs font-semibold text-slate-800 dark:text-slate-100 transition-colors"
        >
          <Footprints className="w-4 h-4 text-[var(--accent-text)] shrink-0" />
          <span className="whitespace-nowrap tabular-nums">
            {log.stepsCount.toLocaleString('en-US')} {isAr ? 'خطوة' : 'steps'}
          </span>
        </button>
      </div>

      {/* Main Clean 2-Column Workspace: Today's Tasks + 3 Core Rules */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Today's Tasks */}
        <section className="lg:col-span-7 ios-card rounded-[26px] p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-display">
                {isAr ? 'مهام اليوم' : 'Today’s Tasks'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums flex items-center gap-1">
                <TactileOdometer value={log.tasks.filter((t) => t.completed).length} />
                <span>/ {log.tasks.length}</span>
                <span>{isAr ? 'مكتمل' : 'done'}</span>
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowAddTask((v) => !v)}
              className="ios-pressable min-h-[38px] px-3.5 py-1.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent-text)] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isAr ? 'مهمة جديدة' : 'New Task'}</span>
            </button>
          </div>

          {showAddTask ? (
            <form onSubmit={handleAddTask} className="space-y-1.5 animate-ios-enter">
              <div className="flex gap-2">
                <input
                  type="text"
                  autoFocus
                  value={newTaskTitle}
                  onChange={(e) => {
                    setNewTaskTitle(e.target.value);
                    if (formError) setFormError('');
                  }}
                  placeholder={isAr ? 'اكتب مهمة واضحة ليومك...' : 'Clear task for today...'}
                  aria-label={isAr ? 'عنوان المهمة الجديدة' : 'New task title'}
                  className="flex-1 min-w-0 min-h-[44px] px-4 py-2 rounded-full bg-black/[0.045] dark:bg-[#2C2C2E] border border-black/[0.06] dark:border-white/[0.08] text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[var(--accent-primary)]"
                />
                <TactileRippleButton
                  type="submit"
                  soundMode="snap"
                  className="ios-pressable min-h-[44px] px-4 py-2 rounded-full bg-[var(--accent-primary)] text-white text-xs font-semibold whitespace-nowrap shrink-0"
                >
                  {isAr ? 'حفظ' : 'Save'}
                </TactileRippleButton>
              </div>
              {formError ? <p className="text-xs text-rose-500 px-2">{formError}</p> : null}
            </form>
          ) : null}

          {log.tasks.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-500 dark:text-slate-400 ios-inset-group">
              {isAr ? 'لا توجد مهام اليوم. أضف أول مهمة بهدوء.' : 'No tasks yet. Add one calmly.'}
            </div>
          ) : (
            <ul className="divide-y divide-black/[0.06] dark:divide-white/[0.08]">
              {log.tasks.map((task) => (
                <TactileCheckItem
                  key={task.id}
                  checked={task.completed}
                  label={task.title}
                  onToggle={() =>
                    onUpdateLog((prev) => ({
                      ...prev,
                      tasks: prev.tasks.map((t) =>
                        t.id === task.id ? { ...t, completed: !t.completed } : t
                      ),
                    }))
                  }
                  rightAction={
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateLog((prev) => ({
                          ...prev,
                          tasks: prev.tasks.filter((t) => t.id !== task.id),
                        }))
                      }
                      aria-label={`${isAr ? 'حذف المهمة' : 'Delete task'}: ${task.title}`}
                      className="ios-pressable min-h-[38px] min-w-[38px] rounded-full text-slate-400 hover:text-rose-500 flex items-center justify-center shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  }
                />
              ))}
            </ul>
          )}
        </section>

        {/* Sleep & 3 Daily Rules */}
        <section className="lg:col-span-5 ios-card rounded-[26px] p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-display">
                {isAr ? 'أساسيات الانضباط والنوم' : 'Sleep & Core Rules'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                {isAr
                  ? `النوم: ${log.sleepTime} – ${log.wakeTime} (${sleepDuration} س)`
                  : `Sleep: ${log.sleepTime} – ${log.wakeTime} (${sleepDuration}h)`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowSleepTimes((v) => !v)}
              className="ios-pressable min-h-[36px] px-3 py-1 rounded-full bg-black/[0.05] dark:bg-white/[0.08] text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1 whitespace-nowrap"
            >
              <span>{isAr ? 'الأوقات' : 'Hours'}</span>
              {showSleepTimes ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>

          {showSleepTimes ? (
            <div className="grid grid-cols-2 gap-3 animate-ios-enter">
              <label className="block min-w-0 space-y-1">
                <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <Moon className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                  <span>{isAr ? 'النوم' : 'Bedtime'}</span>
                </span>
                <input
                  type="time"
                  value={log.sleepTime}
                  onChange={(e) =>
                    onUpdateLog((prev) => ({ ...prev, sleepTime: e.target.value }))
                  }
                  className="w-full min-h-[42px] px-3 py-1.5 rounded-[14px] bg-black/[0.045] dark:bg-[#2C2C2E] border border-black/[0.06] dark:border-white/[0.08] text-sm text-slate-900 dark:text-white font-mono tabular-nums"
                />
              </label>
              <label className="block min-w-0 space-y-1">
                <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                  <span>{isAr ? 'الاستيقاظ' : 'Wake'}</span>
                </span>
                <input
                  type="time"
                  value={log.wakeTime}
                  onChange={(e) =>
                    onUpdateLog((prev) => ({ ...prev, wakeTime: e.target.value }))
                  }
                  className="w-full min-h-[42px] px-3 py-1.5 rounded-[14px] bg-black/[0.045] dark:bg-[#2C2C2E] border border-black/[0.06] dark:border-white/[0.08] text-sm text-slate-900 dark:text-white font-mono tabular-nums"
                />
              </label>
            </div>
          ) : null}

          <div className="ios-inset-group divide-y divide-black/[0.06] dark:divide-white/[0.08]">
            <button
              type="button"
              onClick={() => {
                sharedSoundEngine.playSnap(!log.sleepScheduleKept);
                onUpdateLog((prev) => ({ ...prev, sleepScheduleKept: !prev.sleepScheduleKept }));
              }}
              className="ios-pressable w-full min-h-[50px] px-4 py-3 flex items-center justify-between gap-3 text-start"
            >
              <span className="text-sm font-medium text-slate-800 dark:text-slate-100">
                {isAr ? 'التزمت بموعد النوم والاستيقاظ' : 'Kept sleep & wake schedule'}
              </span>
              <TactileStretchToggle checked={log.sleepScheduleKept} size="sm" />
            </button>

            <button
              type="button"
              onClick={() => {
                sharedSoundEngine.playSnap(!log.plannedNightBefore);
                onUpdateLog((prev) => ({ ...prev, plannedNightBefore: !prev.plannedNightBefore }));
              }}
              className="ios-pressable w-full min-h-[50px] px-4 py-3 flex items-center justify-between gap-3 text-start"
            >
              <span className="text-sm font-medium text-slate-800 dark:text-slate-100">
                {isAr ? 'خططت ليومي قبل النوم' : 'Planned day the night before'}
              </span>
              <TactileStretchToggle checked={log.plannedNightBefore} size="sm" />
            </button>

            <button
              type="button"
              onClick={() => {
                sharedSoundEngine.playSnap(!log.actedWithoutMotivation);
                onUpdateLog((prev) => ({
                  ...prev,
                  actedWithoutMotivation: !prev.actedWithoutMotivation,
                }));
              }}
              className="ios-pressable w-full min-h-[50px] px-4 py-3 flex items-center justify-between gap-3 text-start"
            >
              <span className="text-sm font-medium text-slate-800 dark:text-slate-100 inline-flex items-center gap-2">
                <Flame className="w-4 h-4 text-[var(--accent-text)] shrink-0" />
                <span>{isAr ? 'أنجزت بدون انتظار الحافز' : 'Acted without motivation'}</span>
              </span>
              <TactileStretchToggle checked={log.actedWithoutMotivation} size="sm" />
            </button>
          </div>
        </section>
      </div>

      {/* Quiet Single-Line Daily Quote */}
      <p className="text-center text-xs text-slate-500 dark:text-slate-400 px-3 pt-1">
        «{isAr ? dailyQuote.quoteAr : dailyQuote.quoteEn}» — David Goggins
      </p>
    </div>
  );
};
