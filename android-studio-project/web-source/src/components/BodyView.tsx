import React, { useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Dumbbell,
  Footprints,
  Moon,
  Plus,
} from 'lucide-react';
import { sharedSoundEngine } from '../moments/sound';
import { AppLanguage, DailyLog, PhysicalGoal, RecoveryLevel, WorkoutDay } from '../types/protocol';
import { getArabicWeekDayIndex } from '../utils/protocol';
import {
  TactileOdometer,
  TactileRippleButton,
  TactileSegmentedTabs,
  TactileStretchToggle,
  TactileTideGauge,
} from './TactilePrimitives';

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
  const [showPlanCustomize, setShowPlanCustomize] = useState(false);
  const [editingDayIdx, setEditingDayIdx] = useState<number | null>(null);
  const [workoutDraft, setWorkoutDraft] = useState('');

  const todayWorkoutIndex = getArabicWeekDayIndex(selectedDate);
  const todayWorkout =
    weeklyWorkoutPlan.find((d) => d.dayIndex === todayWorkoutIndex) ?? weeklyWorkoutPlan[0];
  const goalLabels = isAr ? GOAL_LABELS_AR : GOAL_LABELS_EN;
  const recoveryLabels = isAr ? RECOVERY_LABELS_AR : RECOVERY_LABELS_EN;

  return (
    <div className="space-y-5 animate-ios-enter">
      {/* Top 2-Column Tactile Tide Cards: Protein & Steps */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
        <section className="ios-card-hero rounded-[28px] p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {isAr ? 'البروتين اليومي' : 'Daily Protein'}
              </p>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white font-mono tabular-nums flex items-baseline gap-1.5">
                <TactileOdometer value={log.proteinGrams} />
                <span className="text-sm font-sans text-slate-500 dark:text-slate-400">
                  / {proteinTarget} {isAr ? 'جم' : 'g'}
                </span>
              </h2>
            </div>
            <TactileTideGauge
              value={log.proteinGrams}
              max={proteinTarget}
              size={80}
              subLabel={isAr ? 'بروتين' : 'protein'}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[10, 25, 40].map((amt) => (
              <TactileRippleButton
                key={amt}
                soundMode="bloop"
                onClick={() =>
                  onUpdateLog((prev) => ({ ...prev, proteinGrams: prev.proteinGrams + amt }))
                }
                className="ios-pressable min-h-[40px] px-3.5 py-1.5 rounded-full bg-[var(--accent-soft)] text-xs font-semibold text-[var(--accent-text)] font-mono tabular-nums inline-flex items-center gap-1 whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{amt} {isAr ? 'جم' : 'g'}</span>
              </TactileRippleButton>
            ))}
            <button
              type="button"
              onClick={() => {
                sharedSoundEngine.playTick(0.9);
                onUpdateLog((prev) => ({
                  ...prev,
                  proteinGrams: Math.max(0, prev.proteinGrams - 10),
                }));
              }}
              className="ios-pressable min-h-[40px] px-3.5 py-1.5 rounded-full bg-black/[0.05] dark:bg-white/[0.08] text-xs text-slate-600 dark:text-slate-300 font-mono tabular-nums whitespace-nowrap"
            >
              -10
            </button>
          </div>
        </section>

        <section className="ios-card-hero rounded-[28px] p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 inline-flex items-center gap-1.5">
                <Footprints className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                <span>{isAr ? 'الخطوات اليومية' : 'Daily Steps'}</span>
              </p>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white font-mono tabular-nums flex items-baseline gap-1.5">
                <TactileOdometer value={log.stepsCount} />
                <span className="text-sm font-sans text-slate-500 dark:text-slate-400">
                  / {stepsTarget.toLocaleString('en-US')}
                </span>
              </h2>
            </div>
            <TactileTideGauge
              value={log.stepsCount}
              max={stepsTarget}
              size={80}
              subLabel={isAr ? 'خطوة' : 'steps'}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[500, 1000, 2500].map((amt) => (
              <TactileRippleButton
                key={amt}
                soundMode="bloop"
                onClick={() =>
                  onUpdateLog((prev) => ({ ...prev, stepsCount: prev.stepsCount + amt }))
                }
                className="ios-pressable min-h-[40px] px-3.5 py-1.5 rounded-full bg-[var(--accent-soft)] text-xs font-semibold text-[var(--accent-text)] font-mono tabular-nums inline-flex items-center gap-1 whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{amt.toLocaleString('en-US')}</span>
              </TactileRippleButton>
            ))}
            <button
              type="button"
              onClick={() => {
                sharedSoundEngine.playTick(0.9);
                onUpdateLog((prev) => ({
                  ...prev,
                  stepsCount: Math.max(0, prev.stepsCount - 500),
                }));
              }}
              className="ios-pressable min-h-[40px] px-3.5 py-1.5 rounded-full bg-black/[0.05] dark:bg-white/[0.08] text-xs text-slate-600 dark:text-slate-300 font-mono tabular-nums whitespace-nowrap"
            >
              -500
            </button>
          </div>
        </section>
      </div>

      {/* Today's Workout, Nutrition Toggle & Recovery */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <section className="lg:col-span-7 ios-card rounded-[26px] p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-display flex items-center gap-2">
                <Dumbbell className="w-4 h-4 text-[var(--accent-text)]" />
                <span>
                  {isAr ? `تمرين اليوم (${todayWorkout.dayName})` : `Today (${todayWorkout.dayNameEn})`}
                </span>
              </h3>
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200 mt-1">
                {todayWorkout.title}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                sharedSoundEngine.playSnap(!log.workoutCompleted);
                onUpdateLog((prev) => ({ ...prev, workoutCompleted: !prev.workoutCompleted }));
              }}
              className={`ios-pressable min-h-[42px] px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
                log.workoutCompleted
                  ? 'bg-[var(--accent-primary)] text-white shadow-sm'
                  : 'bg-black/[0.05] dark:bg-white/[0.08] text-slate-800 dark:text-slate-200'
              }`}
            >
              <Check className="w-4 h-4" />
              <span>
                {isAr
                  ? log.workoutCompleted
                    ? 'أُنجز التمرين'
                    : 'تسجيل التمرين'
                  : log.workoutCompleted
                    ? 'Workout Done'
                    : 'Log Workout'}
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              sharedSoundEngine.playSnap(!log.nutritionAdhered);
              onUpdateLog((prev) => ({ ...prev, nutritionAdhered: !prev.nutritionAdhered }));
            }}
            className="ios-pressable w-full min-h-[48px] px-4 py-2.5 ios-inset-group flex items-center justify-between gap-3 text-start"
          >
            <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
              {isAr
                ? `التزمت بالتغذية (${goalLabels[physicalGoal]})`
                : `Followed nutrition (${goalLabels[physicalGoal]})`}
            </span>
            <TactileStretchToggle checked={log.nutritionAdhered} size="sm" />
          </button>

          {/* Collapsible Weekly Split & Goal Config */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setShowPlanCustomize((v) => !v)}
              className="ios-pressable min-h-[38px] px-3.5 py-1.5 rounded-full bg-black/[0.05] dark:bg-white/[0.08] text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5"
            >
              <span>
                {isAr ? 'تخصيص جدول الأسبوع والأهداف' : 'Customize Weekly Plan & Targets'}
              </span>
              {showPlanCustomize ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>

            {showPlanCustomize ? (
              <div className="mt-4 space-y-4 pt-4 border-t border-black/[0.06] dark:border-white/[0.08] animate-ios-enter">
                <TactileSegmentedTabs
                  fullWidth
                  size="sm"
                  variant="glass"
                  ariaLabel={isAr ? 'الهدف البدني' : 'Body Goal'}
                  value={physicalGoal}
                  onChange={(goalKey) =>
                    onUpdateGoalConfig(goalKey as PhysicalGoal, proteinTarget, stepsTarget)
                  }
                  options={[
                    { id: 'cut', label: isAr ? 'تنشيف' : 'Cut' },
                    { id: 'lean_bulk', label: isAr ? 'تضخيم نظيف' : 'Lean Bulk' },
                    { id: 'performance', label: isAr ? 'قوة ولياقة' : 'Strength' },
                  ]}
                />

                <div className="grid grid-cols-2 gap-3">
                  <label className="space-y-1">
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
                      className="w-full min-h-[40px] px-3.5 rounded-full bg-black/[0.04] dark:bg-black/40 border border-black/[0.08] dark:border-white/[0.1] text-sm font-mono tabular-nums text-slate-900 dark:text-white"
                    />
                  </label>
                  <label className="space-y-1">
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
                      className="w-full min-h-[40px] px-3.5 rounded-full bg-black/[0.04] dark:bg-black/40 border border-black/[0.08] dark:border-white/[0.1] text-sm font-mono tabular-nums text-slate-900 dark:text-white"
                    />
                  </label>
                </div>

                <ul className="ios-inset-group divide-y divide-black/[0.06] dark:divide-white/[0.06]">
                  {weeklyWorkoutPlan.map((day) => {
                    const isEditing = editingDayIdx === day.dayIndex;
                    return (
                      <li key={day.dayIndex} className="px-4 py-2.5 flex items-center justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {isAr ? day.dayName : day.dayNameEn}
                          </p>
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
                                className="flex-1 min-w-0 min-h-[38px] px-3 rounded-full bg-white dark:bg-black/40 border border-black/[0.1] dark:border-white/[0.15] text-xs text-slate-900 dark:text-white"
                              />
                              <button
                                type="submit"
                                className="ios-pressable min-h-[38px] px-3 rounded-full bg-[var(--accent-primary)] text-xs text-white font-semibold"
                              >
                                {isAr ? 'حفظ' : 'Save'}
                              </button>
                            </form>
                          ) : (
                            <p className="text-sm font-medium text-slate-800 dark:text-slate-100 truncate">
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
                            className="ios-pressable min-h-[34px] px-3 rounded-full text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white"
                          >
                            {isAr ? 'تعديل' : 'Edit'}
                          </button>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : null}
          </div>
        </section>

        {/* Sleep & Recovery Card */}
        <section className="lg:col-span-5 ios-card rounded-[26px] p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-bold text-slate-900 dark:text-white font-display flex items-center gap-2">
              <Moon className="w-4 h-4 text-[var(--accent-text)]" />
              <span>{isAr ? 'النوم والاستشفاء' : 'Sleep & Recovery'}</span>
            </h3>
            <span className="text-sm font-bold text-[var(--accent-text)] font-mono tabular-nums">
              {log.sleepHours} {isAr ? 'س' : 'hrs'}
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
            className="ios-slider w-full"
          />

          <TactileSegmentedTabs
            fullWidth
            size="sm"
            variant="glass"
            ariaLabel={isAr ? 'جودة الاستشفاء' : 'Recovery Quality'}
            value={log.recoveryLevel}
            onChange={(level) =>
              onUpdateLog((prev) => ({ ...prev, recoveryLevel: level as RecoveryLevel }))
            }
            options={(['low', 'medium', 'high'] as RecoveryLevel[]).map((level) => ({
              id: level,
              label: recoveryLabels[level],
            }))}
          />
        </section>
      </div>
    </div>
  );
};
