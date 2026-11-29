import React, { useState } from 'react';
import { Check, Dumbbell, Footprints, Moon, Plus, Utensils } from 'lucide-react';
import { AppLanguage, DailyLog, PhysicalGoal, RecoveryLevel, WorkoutDay } from '../types/protocol';
import { getArabicWeekDayIndex } from '../utils/protocol';
import { RingProgress } from './RingProgress';

interface BodyViewProps {
  language: AppLanguage;
  selectedDate: string;
  log: DailyLog;
  physicalGoal: PhysicalGoal;
  proteinTarget: number;
  stepsTarget: number;
  weeklyWorkoutPlan: WorkoutDay[];
  onUpdateLog: (updater: (prev: DailyLog) => DailyLog) => void;
  onUpdateGoalConfig: (goal: PhysicalGoal, proteinTarget: number, stepsTarget: number) => void;
  onUpdateWorkoutDay: (dayIndex: number, title: string, isRest: boolean) => void;
}

const GOAL_LABELS_AR: Record<PhysicalGoal, string> = {
  cut: 'تنشيف وخفض الدهون',
  lean_bulk: 'بناء عضلي نظيف',
  performance: 'قوة ولياقة شاملة',
};

const GOAL_LABELS_EN: Record<PhysicalGoal, string> = {
  cut: 'Lean Fat Loss',
  lean_bulk: 'Clean Lean Bulk',
  performance: 'Strength & Conditioning',
};

const RECOVERY_LABELS_AR: Record<RecoveryLevel, string> = {
  low: 'منخفض',
  medium: 'متوسط',
  high: 'ممتاز',
};

const RECOVERY_LABELS_EN: Record<RecoveryLevel, string> = {
  low: 'Low',
  medium: 'Moderate',
  high: 'Optimal',
};

export const BodyView: React.FC<BodyViewProps> = ({
  language,
  selectedDate,
  log,
  physicalGoal,
  proteinTarget,
  stepsTarget,
  weeklyWorkoutPlan,
  onUpdateLog,
  onUpdateGoalConfig,
  onUpdateWorkoutDay,
}) => {
  const isAr = language === 'ar';
  const [editingDayIdx, setEditingDayIdx] = useState<number | null>(null);
  const [workoutDraft, setWorkoutDraft] = useState('');

  const todayWorkoutIndex = getArabicWeekDayIndex(selectedDate);
  const todayWorkout =
    weeklyWorkoutPlan.find((d) => d.dayIndex === todayWorkoutIndex) ?? weeklyWorkoutPlan[0];
  const goalLabels = isAr ? GOAL_LABELS_AR : GOAL_LABELS_EN;
  const recoveryLabels = isAr ? RECOVERY_LABELS_AR : RECOVERY_LABELS_EN;

  return (
    <div className="space-y-6">
      {/* Top 2-Column Ring Cards: Protein & Steps */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <section className="bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isAr ? 'الهدف اليومي للبروتين' : 'Daily Protein Target'}
              </p>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white font-mono tabular-nums">
                {log.proteinGrams}{' '}
                <span className="text-sm font-sans text-slate-500 dark:text-slate-400">
                  / {proteinTarget} {isAr ? 'جم' : 'g'}
                </span>
              </h2>
            </div>
            <RingProgress value={log.proteinGrams} max={proteinTarget} size={84} strokeWidth={7} />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[10, 25, 40].map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() =>
                  onUpdateLog((prev) => ({
                    ...prev,
                    proteinGrams: prev.proteinGrams + amt,
                  }))
                }
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-[#141D2F] hover:bg-slate-200 dark:hover:bg-[#1B263D] text-xs font-semibold text-[var(--accent-text)] font-mono tabular-nums inline-flex items-center gap-1 whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{amt} {isAr ? 'جم' : 'g'}</span>
              </button>
            ))}
            <button
              type="button"
              onClick={() =>
                onUpdateLog((prev) => ({
                  ...prev,
                  proteinGrams: Math.max(0, prev.proteinGrams - 10),
                }))
              }
              className="min-h-[44px] px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#060911] border border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 font-mono tabular-nums whitespace-nowrap"
            >
              -10 {isAr ? 'جم' : 'g'}
            </button>
          </div>
        </section>

        <section className="bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs text-slate-500 dark:text-slate-400 inline-flex items-center gap-1.5">
                <Footprints className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                <span>{isAr ? 'الخطوات اليومية' : 'Daily Steps'}</span>
              </p>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white font-mono tabular-nums">
                {log.stepsCount.toLocaleString('en-US')}{' '}
                <span className="text-sm font-sans text-slate-500 dark:text-slate-400">
                  / {stepsTarget.toLocaleString('en-US')}
                </span>
              </h2>
            </div>
            <RingProgress value={log.stepsCount} max={stepsTarget} size={84} strokeWidth={7} />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[500, 1000, 2500].map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() =>
                  onUpdateLog((prev) => ({
                    ...prev,
                    stepsCount: prev.stepsCount + amt,
                  }))
                }
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-[#141D2F] hover:bg-slate-200 dark:hover:bg-[#1B263D] text-xs font-semibold text-[var(--accent-text)] font-mono tabular-nums inline-flex items-center gap-1 whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{amt.toLocaleString('en-US')}</span>
              </button>
            ))}
            <button
              type="button"
              onClick={() =>
                onUpdateLog((prev) => ({
                  ...prev,
                  stepsCount: Math.max(0, prev.stepsCount - 500),
                }))
              }
              className="min-h-[44px] px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#060911] border border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 font-mono tabular-nums whitespace-nowrap"
            >
              -500
            </button>
          </div>
        </section>
      </div>

      {/* Workout Plan + Nutrition & Recovery */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <section className="lg:col-span-7 bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800/80 pb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-display flex items-center gap-2">
                <Dumbbell className="w-4 h-4 text-[var(--accent-text)]" />
                <span>{isAr ? 'الخطة التدريبية المنظمة' : 'Structured Workout Plan'}</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {isAr
                  ? `حصة اليوم (${todayWorkout.dayName}): ${todayWorkout.title}`
                  : `Today (${todayWorkout.dayNameEn}): ${todayWorkout.title}`}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onUpdateLog((prev) => ({ ...prev, workoutCompleted: !prev.workoutCompleted }))
              }
              className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
                log.workoutCompleted
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'bg-slate-100 dark:bg-[#141D2F] hover:bg-slate-200 dark:hover:bg-[#1B263D] text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700'
              }`}
            >
              <Check className="w-4 h-4" />
              <span>
                {isAr
                  ? log.workoutCompleted
                    ? 'أُنجز تمرين اليوم'
                    : 'تسجيل إنجاز التمرين'
                  : log.workoutCompleted
                    ? 'Workout Done'
                    : 'Log Workout'}
              </span>
            </button>
          </div>

          <ul className="divide-y divide-slate-200 dark:divide-slate-800/70">
            {weeklyWorkoutPlan.map((day) => {
              const isTodaySplit = day.dayIndex === todayWorkoutIndex;
              const isEditing = editingDayIdx === day.dayIndex;
              return (
                <li key={day.dayIndex} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-xs">
                      <span
                        className={
                          isTodaySplit
                            ? 'font-bold text-[var(--accent-text)]'
                            : 'text-slate-500 dark:text-slate-400'
                        }
                      >
                        {isAr ? day.dayName : day.dayNameEn}
                      </span>
                      {isTodaySplit ? (
                        <>
                          <span aria-hidden="true" className="text-slate-400 dark:text-slate-600">
                            ·
                          </span>
                          <span className="text-[var(--accent-text)] font-medium">
                            {isAr ? 'حصة اليوم' : 'Today'}
                          </span>
                        </>
                      ) : null}
                      {day.isRest ? (
                        <>
                          <span aria-hidden="true" className="text-slate-400 dark:text-slate-600">
                            ·
                          </span>
                          <span className="text-slate-400 dark:text-slate-500">
                            {isAr ? 'استشفاء' : 'Recovery'}
                          </span>
                        </>
                      ) : null}
                    </div>

                    {isEditing ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (workoutDraft.trim()) {
                            onUpdateWorkoutDay(day.dayIndex, workoutDraft.trim(), day.isRest);
                          }
                          setEditingDayIdx(null);
                        }}
                        className="mt-1.5 flex gap-2"
                      >
                        <input
                          type="text"
                          value={workoutDraft}
                          onChange={(e) => setWorkoutDraft(e.target.value)}
                          aria-label={day.dayName}
                          className="flex-1 min-h-[40px] px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-[#060911] border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[var(--accent-primary)]"
                        />
                        <button
                          type="submit"
                          className="min-h-[40px] px-3 rounded-xl bg-[var(--accent-primary)] text-xs text-white font-medium whitespace-nowrap"
                        >
                          {isAr ? 'حفظ' : 'Save'}
                        </button>
                      </form>
                    ) : (
                      <p className="text-sm font-medium text-slate-800 dark:text-slate-100 mt-0.5 truncate">
                        {day.title}
                      </p>
                    )}
                  </div>

                  {!isEditing ? (
                    <button
                      type="button"
                      onClick={() => {
                        setWorkoutDraft(day.title);
                        setEditingDayIdx(day.dayIndex);
                      }}
                      className="min-h-[44px] px-3 rounded-xl text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#141D2F] whitespace-nowrap shrink-0"
                    >
                      {isAr ? 'تعديل' : 'Edit'}
                    </button>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </section>

        <section className="lg:col-span-5 bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-5 sm:p-6 space-y-5">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white font-display flex items-center gap-2">
              <Utensils className="w-4 h-4 text-[var(--accent-text)]" />
              <span>{isAr ? 'التغذية والأهداف البدنية' : 'Nutrition & Physical Goal'}</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {isAr
                ? 'تناول طعامك وفقاً لهدفك البدني واعتبر الاستشفاء جزءاً من التقدم'
                : 'Eat aligned with your goal and treat sleep & recovery as progress'}
            </p>
          </div>

          <div className="space-y-2">
            <span className="text-xs text-slate-500 dark:text-slate-400 block">
              {isAr ? 'الهدف البدني الحالي' : 'Current Body Goal'}
            </span>
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 dark:bg-[#060911] rounded-2xl border border-slate-200 dark:border-slate-800/80">
              {(Object.keys(goalLabels) as PhysicalGoal[]).map((goalKey) => (
                <button
                  key={goalKey}
                  type="button"
                  onClick={() => onUpdateGoalConfig(goalKey, proteinTarget, stepsTarget)}
                  className={`min-h-[44px] px-2 py-2 rounded-xl text-[11px] font-medium transition-colors text-center ${
                    physicalGoal === goalKey
                      ? 'bg-[var(--accent-primary)] text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {isAr
                    ? goalKey === 'cut'
                      ? 'تنشيف'
                      : goalKey === 'lean_bulk'
                        ? 'تضخيم نظيف'
                        : 'قوة ولياقة'
                    : goalKey === 'cut'
                      ? 'Cut'
                      : goalKey === 'lean_bulk'
                        ? 'Lean Bulk'
                        : 'Strength'}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              onUpdateLog((prev) => ({ ...prev, nutritionAdhered: !prev.nutritionAdhered }))
            }
            className="w-full min-h-[48px] px-3.5 py-2.5 rounded-2xl bg-slate-100 dark:bg-[#141D2F] hover:bg-slate-200 dark:hover:bg-[#1A253B] flex items-center justify-between gap-3 text-start transition-colors"
          >
            <span className="text-sm text-slate-800 dark:text-slate-200">
              {isAr
                ? `التزمت بطعامي وفق هدف (${goalLabels[physicalGoal]})`
                : `Followed nutrition plan (${goalLabels[physicalGoal]})`}
            </span>
            <span
              className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                log.nutritionAdhered
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'bg-slate-300 dark:bg-slate-800 text-slate-500'
              }`}
            >
              <Check className="w-4 h-4" />
            </span>
          </button>

          <div className="grid grid-cols-2 gap-3 pt-1 border-t border-slate-200 dark:border-slate-800/80">
            <label className="space-y-1.5">
              <span className="text-xs text-slate-500 dark:text-slate-400 block">
                {isAr ? 'هدف البروتين (جم)' : 'Protein Target (g)'}
              </span>
              <input
                type="number"
                min={40}
                max={350}
                value={proteinTarget}
                onChange={(e) => {
                  const val = Math.max(40, Number(e.target.value) || 40);
                  onUpdateGoalConfig(physicalGoal, val, stepsTarget);
                }}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#060911] border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white font-mono tabular-nums focus:outline-none focus:border-[var(--accent-primary)]"
              />
            </label>
            <label className="space-y-1.5">
              <span className="text-xs text-slate-500 dark:text-slate-400 block">
                {isAr ? 'هدف الخطوات' : 'Steps Target'}
              </span>
              <input
                type="number"
                min={2000}
                max={30000}
                step={500}
                value={stepsTarget}
                onChange={(e) => {
                  const val = Math.max(2000, Number(e.target.value) || 2000);
                  onUpdateGoalConfig(physicalGoal, proteinTarget, val);
                }}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#060911] border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white font-mono tabular-nums focus:outline-none focus:border-[var(--accent-primary)]"
              />
            </label>
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800/80 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
                <Moon className="w-4 h-4 text-[var(--accent-text)]" />
                <span>{isAr ? 'النوم والاستشفاء' : 'Sleep & Recovery'}</span>
              </span>
              <span className="text-sm font-bold text-[var(--accent-text)] font-mono tabular-nums">
                {log.sleepHours} {isAr ? 'ساعات' : 'hrs'}
              </span>
            </div>

            <input
              type="range"
              min={4}
              max={10}
              step={0.5}
              value={log.sleepHours}
              aria-label={isAr ? 'ساعات النوم والاستشفاء' : 'Sleep recovery hours'}
              onChange={(e) =>
                onUpdateLog((prev) => ({ ...prev, sleepHours: Number(e.target.value) }))
              }
              style={{ accentColor: 'var(--accent-hex)' }}
              className="w-full cursor-pointer"
            />

            <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 dark:bg-[#060911] rounded-2xl border border-slate-200 dark:border-slate-800/80">
              {(['low', 'medium', 'high'] as RecoveryLevel[]).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => onUpdateLog((prev) => ({ ...prev, recoveryLevel: level }))}
                  className={`min-h-[40px] px-2 py-1.5 rounded-xl text-xs font-medium transition-colors whitespace-nowrap ${
                    log.recoveryLevel === level
                      ? 'bg-[var(--accent-primary)] text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {recoveryLabels[level]}
                </button>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
