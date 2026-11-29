import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BrainCircuit,
  Check,
  Clock,
  Flame,
  Moon,
  Plus,
  ShieldAlert,
  Trash2,
  Zap,
} from 'lucide-react';
import { SCIENCE_DAILY_CHALLENGES } from '../data/dailyChallenges';
import { GOGGINS_QUOTES } from '../data/goggins';
import {
  AppLanguage,
  DailyLog,
  DailyTask,
  ImplementationIntention,
} from '../types/protocol';
import {
  calculateDailyDisciplineScore,
  calculateSleepDurationHours,
  getProtocolDayNumber,
  getShortDayLabel,
  shiftIsoDate,
} from '../utils/protocol';
import { RingProgress } from './RingProgress';

interface TodayViewProps {
  language: AppLanguage;
  todayIso: string;
  startDate: string;
  selectedDate: string;
  log: DailyLog;
  proteinTarget: number;
  stepsTarget: number;
  implementationIntentions: ImplementationIntention[];
  onSelectDate: (isoDate: string) => void;
  onUpdateLog: (updater: (prev: DailyLog) => DailyLog) => void;
  onAddIntention: (trigger: string, action: string) => void;
  onTriggerIntention: (id: string) => void;
  onDeleteIntention: (id: string) => void;
  onToggleChallenge?: (id: string) => void;
  onOpenChallenges?: () => void;
}

export const TodayView: React.FC<TodayViewProps> = ({
  language,
  todayIso,
  startDate,
  selectedDate,
  log,
  proteinTarget,
  stepsTarget,
  implementationIntentions,
  onSelectDate,
  onUpdateLog,
  onAddIntention,
  onTriggerIntention,
  onDeleteIntention,
  onToggleChallenge,
  onOpenChallenges,
}) => {
  const isAr = language === 'ar';
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [editingHardest, setEditingHardest] = useState(false);
  const [hardestDraft, setHardestDraft] = useState(log.hardestTaskTitle);
  const [formError, setFormError] = useState('');

  const [triggerDraft, setTriggerDraft] = useState('');
  const [actionDraft, setActionDraft] = useState('');

  const score = calculateDailyDisciplineScore(log, proteinTarget, stepsTarget);
  const dayNumber = getProtocolDayNumber(startDate, selectedDate);
  const sleepDuration = calculateSleepDurationHours(log.sleepTime, log.wakeTime);
  const dailyQuote = GOGGINS_QUOTES[(dayNumber - 1) % GOGGINS_QUOTES.length];

  const dateStrip = Array.from({ length: 7 }, (_, i) => shiftIsoDate(todayIso, i - 3));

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
  };

  const handleSaveHardest = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = hardestDraft.trim();
    if (!trimmed) return;
    onUpdateLog((prev) => ({ ...prev, hardestTaskTitle: trimmed }));
    setEditingHardest(false);
  };

  return (
    <div className="space-y-6 min-w-0 w-full">
      {/* Horizontal 7-Day Date Scroller */}
      <section
        aria-label={isAr ? 'اختيار اليوم' : 'Select Date'}
        className="w-full max-w-full grid grid-cols-7 gap-1.5 sm:flex sm:items-center sm:gap-2 sm:overflow-x-auto no-scrollbar pb-1"
      >
        {dateStrip.map((iso) => {
          const { dayName, dayNum } = getShortDayLabel(iso, language);
          const isSelected = iso === selectedDate;
          const isToday = iso === todayIso;
          return (
            <button
              key={iso}
              type="button"
              onClick={() => onSelectDate(iso)}
              className={`min-h-[54px] min-w-0 sm:min-w-[64px] px-1 sm:px-3 py-2 rounded-2xl flex flex-col items-center justify-center transition-colors whitespace-nowrap sm:shrink-0 border ${
                isSelected
                  ? 'bg-[var(--accent-primary)] border-[var(--accent-border)] text-white'
                  : 'bg-white dark:bg-[#0D1320] border-slate-200 dark:border-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#141D2F]'
              }`}
            >
              <span className="text-[10px] sm:text-[11px] opacity-85 truncate max-w-full">
                {isToday ? (isAr ? 'اليوم' : 'Today') : dayName}
              </span>
              <span className="text-xs sm:text-sm font-bold font-mono tabular-nums mt-0.5">
                {dayNum}
              </span>
            </button>
          );
        })}
      </section>

      {/* Daily David Goggins Motivation Strip */}
      <section className="bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800/80 rounded-2xl px-4 py-3.5 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100">
          «{isAr ? dailyQuote.quoteAr : dailyQuote.quoteEn}»
        </p>
        <span className="text-xs text-[var(--accent-text)] font-medium whitespace-nowrap">
          David Goggins · {dailyQuote.sourceBook}
        </span>
      </section>

      {/* Top Row: Discipline Score Ring + Hardest Task Before Social Media */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch min-w-0">
        <section className="lg:col-span-5 min-w-0 bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-5 sm:p-6 flex items-center justify-between gap-4">
          <div className="space-y-2 min-w-0">
            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {isAr
                ? `اليوم ${dayNumber} من 90 · انضباطك اليومي`
                : `Day ${dayNumber} of 90 · Daily Discipline`}
            </p>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white font-display">
              {isAr
                ? score.percentage >= 80
                  ? 'تنفيذ صارم ومنضبط'
                  : score.percentage >= 40
                    ? 'مستمر في البناء'
                    : 'ابدأ بالمهمة الأصعب'
                : score.percentage >= 80
                  ? 'Relentless Execution'
                  : score.percentage >= 40
                    ? 'Building Momentum'
                    : 'Attack the Hardest Task'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed tabular-nums">
              {isAr
                ? `أتممت ${score.completedCount} من ${score.totalCount} معايير يومية بدون انتظار الحافز.`
                : `Completed ${score.completedCount} of ${score.totalCount} standards without waiting for motivation.`}
            </p>
          </div>
          <RingProgress
            value={score.completedCount}
            max={score.totalCount}
            size={92}
            strokeWidth={8}
            centerLabel={`${score.percentage}%`}
            subLabel={`${score.completedCount}/${score.totalCount}`}
          />
        </section>

        {/* Hardest Task Before Social Media */}
        <section className="lg:col-span-7 min-w-0 bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs font-medium text-[var(--accent-text)] inline-flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>
                  {isAr
                    ? 'أنجز أصعب مهامك قبل فتح وسائل التواصل الاجتماعي'
                    : 'Complete your hardest task before opening social media'}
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
                className="min-h-[40px] px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-[#141D2F] hover:bg-slate-200 dark:hover:bg-[#1B263D] text-xs font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap shrink-0"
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
                className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#060911] border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[var(--accent-primary)]"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-xs font-semibold text-white whitespace-nowrap shrink-0"
                >
                  {isAr ? 'حفظ' : 'Save'}
                </button>
                <button
                  type="button"
                  onClick={() => setEditingHardest(false)}
                  className="min-h-[44px] px-3 py-2 rounded-xl bg-slate-100 dark:bg-[#141D2F] text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap shrink-0"
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
              </div>
            </form>
          ) : (
            <button
              type="button"
              onClick={() =>
                onUpdateLog((prev) => ({
                  ...prev,
                  hardestTaskBeforeSocial: !prev.hardestTaskBeforeSocial,
                }))
              }
              className={`w-full min-h-[48px] px-4 py-3 rounded-2xl border text-sm font-semibold inline-flex items-center justify-between gap-3 transition-colors ${
                log.hardestTaskBeforeSocial
                  ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-slate-900 dark:text-white'
                  : 'bg-slate-100 dark:bg-[#141D2F] border-slate-200 dark:border-slate-700/70 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-[#1A253B]'
              }`}
            >
              <span>
                {isAr
                  ? log.hardestTaskBeforeSocial
                    ? 'تم إنجاز المهمة الأصعب قبل فتح السوشيال ميديا'
                    : 'اضغط لتأكيد الإنجاز قبل فتح السوشيال ميديا'
                  : log.hardestTaskBeforeSocial
                    ? 'Completed hardest task before social media'
                    : 'Tap to confirm completion before social media'}
              </span>
              <span
                className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                  log.hardestTaskBeforeSocial
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'bg-slate-300 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                }`}
              >
                <Check className="w-4 h-4" />
              </span>
            </button>
          )}
        </section>
      </div>

      {/* Second Row: Sleep/Discipline Controls + Daily Task List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start min-w-0">
        <section className="lg:col-span-5 min-w-0 bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-5 sm:p-6 space-y-5">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white font-display">
              {isAr ? 'نظام النوم والالتزام' : 'Sleep & Discipline Rules'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {isAr
                ? 'اضبط ساعات نومك واستيقاظك وتوقف عن انتظار الحافز'
                : 'Regulate sleep hours and execute without relying on motivation'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 min-w-0">
            <label className="block min-w-0 space-y-1.5">
              <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Moon className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                <span>{isAr ? 'وقت النوم' : 'Bedtime'}</span>
              </span>
              <input
                type="time"
                value={log.sleepTime}
                onChange={(e) =>
                  onUpdateLog((prev) => ({ ...prev, sleepTime: e.target.value }))
                }
                className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#060911] border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white font-mono tabular-nums focus:outline-none focus:border-[var(--accent-primary)]"
              />
            </label>

            <label className="block min-w-0 space-y-1.5">
              <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                <span>{isAr ? 'الاستيقاظ' : 'Wake up'}</span>
              </span>
              <input
                type="time"
                value={log.wakeTime}
                onChange={(e) =>
                  onUpdateLog((prev) => ({ ...prev, wakeTime: e.target.value }))
                }
                className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#060911] border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white font-mono tabular-nums focus:outline-none focus:border-[var(--accent-primary)]"
              />
            </label>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums border-b border-slate-200 dark:border-slate-800/80 pb-3">
            {isAr ? 'مدة النوم المخططة: ' : 'Planned sleep: '}
            <strong className="text-slate-900 dark:text-slate-100">
              {sleepDuration} {isAr ? 'ساعات' : 'hrs'}
            </strong>
          </p>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() =>
                onUpdateLog((prev) => ({ ...prev, sleepScheduleKept: !prev.sleepScheduleKept }))
              }
              className="w-full min-h-[48px] px-3.5 py-2.5 rounded-2xl bg-slate-100 dark:bg-[#141D2F] hover:bg-slate-200 dark:hover:bg-[#1A253B] flex items-center justify-between gap-3 text-start transition-colors"
            >
              <span className="text-sm text-slate-800 dark:text-slate-200">
                {isAr ? 'التزمت بساعات النوم والاستيقاظ' : 'Kept sleep & wake schedule'}
              </span>
              <span
                className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                  log.sleepScheduleKept
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'bg-slate-300 dark:bg-slate-800 text-slate-500'
                }`}
              >
                <Check className="w-4 h-4" />
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                onUpdateLog((prev) => ({ ...prev, plannedNightBefore: !prev.plannedNightBefore }))
              }
              className="w-full min-h-[48px] px-3.5 py-2.5 rounded-2xl bg-slate-100 dark:bg-[#141D2F] hover:bg-slate-200 dark:hover:bg-[#1A253B] flex items-center justify-between gap-3 text-start transition-colors"
            >
              <span className="text-sm text-slate-800 dark:text-slate-200">
                {isAr ? 'خططت ليومي في الليلة السابقة' : 'Planned day the night before'}
              </span>
              <span
                className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                  log.plannedNightBefore
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'bg-slate-300 dark:bg-slate-800 text-slate-500'
                }`}
              >
                <Check className="w-4 h-4" />
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                onUpdateLog((prev) => ({
                  ...prev,
                  actedWithoutMotivation: !prev.actedWithoutMotivation,
                }))
              }
              className="w-full min-h-[48px] px-3.5 py-2.5 rounded-2xl bg-slate-100 dark:bg-[#141D2F] hover:bg-slate-200 dark:hover:bg-[#1A253B] flex items-center justify-between gap-3 text-start transition-colors"
            >
              <span className="text-sm text-slate-800 dark:text-slate-200 inline-flex items-center gap-2">
                <Flame className="w-4 h-4 text-[var(--accent-text)] shrink-0" />
                <span>
                  {isAr ? 'أنجزت بدون الاعتماد على الحافز' : 'Executed without relying on motivation'}
                </span>
              </span>
              <span
                className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                  log.actedWithoutMotivation
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'bg-slate-300 dark:bg-slate-800 text-slate-500'
                }`}
              >
                <Check className="w-4 h-4" />
              </span>
            </button>
          </div>
        </section>

        {/* Daily Action List */}
        <section className="lg:col-span-7 min-w-0 bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-display">
                {isAr ? 'خطة اليوم التنفيذية' : 'Daily Action Plan'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                {log.tasks.filter((t) => t.completed).length} / {log.tasks.length}{' '}
                {isAr ? 'مهام مكتملة' : 'tasks completed'}
              </p>
            </div>
          </div>

          <form onSubmit={handleAddTask} className="space-y-1.5">
            <div className="flex gap-2">
              <input
                type="text"
                value={newTaskTitle}
                onChange={(e) => {
                  setNewTaskTitle(e.target.value);
                  if (formError) setFormError('');
                }}
                placeholder={
                  isAr
                    ? 'أضف مهمة واضحة ليومك أو للغد...'
                    : 'Add a clear task for today or tomorrow...'
                }
                aria-label={isAr ? 'عنوان المهمة الجديدة' : 'New task title'}
                className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#060911] border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[var(--accent-primary)]"
              />
              <button
                type="submit"
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>{isAr ? 'إضافة' : 'Add'}</span>
              </button>
            </div>
            {formError ? <p className="text-xs text-rose-500">{formError}</p> : null}
          </form>

          {log.tasks.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-500 dark:text-slate-400 border border-dashed border-slate-300 dark:border-slate-800 rounded-2xl">
              {isAr
                ? 'لا توجد مهام مضافة لهذا اليوم بعد. خطط ليومك الآن.'
                : 'No tasks for this day yet. Plan your day now.'}
            </div>
          ) : (
            <ul className="divide-y divide-slate-200 dark:divide-slate-800/70">
              {log.tasks.map((task) => (
                <li key={task.id} className="py-2.5 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateLog((prev) => ({
                        ...prev,
                        tasks: prev.tasks.map((t) =>
                          t.id === task.id ? { ...t, completed: !t.completed } : t
                        ),
                      }))
                    }
                    className="flex-1 min-h-[44px] flex items-center gap-3 text-start"
                  >
                    <span
                      className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                        task.completed
                          ? 'bg-[var(--accent-primary)] text-white'
                          : 'bg-slate-100 dark:bg-[#141D2F] border border-slate-300 dark:border-slate-700 text-transparent'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                    </span>
                    <span
                      className={`text-sm leading-snug ${
                        task.completed
                          ? 'line-through text-slate-400 dark:text-slate-500'
                          : 'text-slate-800 dark:text-slate-100'
                      }`}
                    >
                      {task.title}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onUpdateLog((prev) => ({
                        ...prev,
                        tasks: prev.tasks.filter((t) => t.id !== task.id),
                      }))
                    }
                    aria-label={`${isAr ? 'حذف المهمة' : 'Delete task'}: ${task.title}`}
                    className="min-h-[44px] min-w-[44px] rounded-xl text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-[#141D2F] flex items-center justify-center transition-colors shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Behavioral Psychology: Implementation Intentions (If-Then Protocol) */}
      <section className="bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-5 sm:p-6 space-y-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white font-display flex items-center gap-2">
            <Zap className="w-4 h-4 text-[var(--accent-text)]" />
            <span>
              {isAr
                ? 'خطط التنفيذ السلوكية (إذا حدث المحفز ← فسأفعل)'
                : 'Behavioral Implementation Intentions (If-Then Plans)'}
            </span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {isAr
              ? 'أسلوب علمي معتمد في علم النفس السلوكي لكسر العادات التلقائية قبل وقوعها'
              : 'Evidence-based trigger-replacement rules to intercept habits before relapse'}
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!triggerDraft.trim() || !actionDraft.trim()) return;
            onAddIntention(triggerDraft.trim(), actionDraft.trim());
            setTriggerDraft('');
            setActionDraft('');
          }}
          className="grid grid-cols-1 sm:grid-cols-12 gap-2"
        >
          <input
            type="text"
            value={triggerDraft}
            onChange={(e) => setTriggerDraft(e.target.value)}
            placeholder={isAr ? 'إذا حدث... (مثال: شعرت بالملل ليلاً)' : 'If trigger...'}
            aria-label={isAr ? 'المحفز' : 'If trigger'}
            className="sm:col-span-5 min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#060911] border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[var(--accent-primary)]"
          />
          <input
            type="text"
            value={actionDraft}
            onChange={(e) => setActionDraft(e.target.value)}
            placeholder={isAr ? 'فسأفعل... (مثال: أقرأ 5 صفحات فوراً)' : 'Then action...'}
            aria-label={isAr ? 'الاستجابة البديلة' : 'Then action'}
            className="sm:col-span-5 min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#060911] border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[var(--accent-primary)]"
          />
          <button
            type="submit"
            className="sm:col-span-2 min-h-[44px] px-4 py-2 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-xs font-semibold text-white whitespace-nowrap"
          >
            {isAr ? 'إضافة قاعدة' : 'Add Rule'}
          </button>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {implementationIntentions.map((rule) => (
            <div
              key={rule.id}
              className="p-4 rounded-2xl bg-slate-50 dark:bg-[#141D2F]/60 border border-slate-200 dark:border-slate-800/80 flex flex-col justify-between gap-3"
            >
              <div className="space-y-1">
                <p className="text-xs font-medium text-[var(--accent-text)]">{rule.trigger}</p>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  {rule.action}
                </p>
              </div>
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-800/70">
                <button
                  type="button"
                  onClick={() => onTriggerIntention(rule.id)}
                  className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[var(--accent-soft)] text-[var(--accent-text)] text-xs font-semibold tabular-nums whitespace-nowrap"
                >
                  {isAr ? `نجحت في تطبيقه (${rule.triggeredCount})` : `Applied (${rule.triggeredCount})`}
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteIntention(rule.id)}
                  aria-label={isAr ? 'حذف القاعدة' : 'Delete rule'}
                  className="min-h-[40px] min-w-[40px] rounded-xl text-slate-400 hover:text-rose-500 flex items-center justify-center"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
      {/* Featured Science-Backed Daily Brain Challenge */}
      {(() => {
        const dayIdx = (getProtocolDayNumber(startDate, selectedDate) - 1) % SCIENCE_DAILY_CHALLENGES.length;
        const featured = SCIENCE_DAILY_CHALLENGES[dayIdx] ?? SCIENCE_DAILY_CHALLENGES[0];
        const done = (log.completedChallengeIds ?? []).includes(featured.id);
        const totalDone = (log.completedChallengeIds ?? []).length;

        return (
          <section className="bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <p className="text-xs font-medium text-[var(--accent-text)] inline-flex items-center gap-1.5 tabular-nums">
                <BrainCircuit className="w-4 h-4" />
                <span>
                  {isAr
                    ? `التحدي العصبي لليوم · منجز ${totalDone}/${SCIENCE_DAILY_CHALLENGES.length}`
                    : `Today's Neuro Challenge · ${totalDone}/${SCIENCE_DAILY_CHALLENGES.length} done`}
                </span>
              </p>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white font-display">
                {isAr ? featured.titleAr : featured.titleEn}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {isAr ? featured.scienceAr : featured.scienceEn}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {onToggleChallenge ? (
                <button
                  type="button"
                  onClick={() => onToggleChallenge(featured.id)}
                  className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap transition-colors ${
                    done
                      ? 'bg-[var(--accent-primary)] text-white'
                      : 'bg-slate-100 dark:bg-[#141D2F] hover:bg-slate-200 dark:hover:bg-[#1B263D] text-slate-800 dark:text-slate-100'
                  }`}
                >
                  <Check className="w-4 h-4" />
                  <span>
                    {done
                      ? isAr
                        ? 'تم إنجاز التحدي'
                        : 'Completed'
                      : isAr
                        ? 'تم التنفيذ اليوم'
                        : 'Mark Done'}
                  </span>
                </button>
              ) : null}

              {onOpenChallenges ? (
                <button
                  type="button"
                  onClick={onOpenChallenges}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[var(--accent-soft)] text-[var(--accent-text)] hover:opacity-90 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <span>{isAr ? 'عرض الـ 10 تحديات' : 'All 10 Challenges'}</span>
                  {isAr ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
                </button>
              ) : null}
            </div>
          </section>
        );
      })()}
    </div>
  );
};
