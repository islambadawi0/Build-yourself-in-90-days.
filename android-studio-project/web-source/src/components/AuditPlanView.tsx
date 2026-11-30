import React, { useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Compass,
  Eye,
  Home,
  Plus,
  Target,
  Trash2,
} from 'lucide-react';
import { sharedSoundEngine } from '../moments/sound';
import {
  AppLanguage,
  DailyLog,
  Goal90Day,
  PromiseItem,
  SocialBoundaryItem,
  StuckHabit,
  SundayReview,
  UnhappinessItem,
} from '../types/protocol';
import {
  FOCUS_AREA_OPTIONS,
  calculatePromiseIntegrity,
  clampPercentage,
  getProtocolDayNumber,
  isSunday,
} from '../utils/protocol';
import { TactileCheckItem, TactileStretchToggle } from './TactilePrimitives';

interface AuditPlanViewProps {
  language: AppLanguage;
  startDate: string;
  selectedDate: string;
  log: DailyLog;
  unhappinessItems: UnhappinessItem[];
  stuckHabits: StuckHabit[];
  selectedAreaIds: string[];
  goals90: Goal90Day[];
  socialBoundaries: SocialBoundaryItem[];
  promises: PromiseItem[];
  sundayReviews: SundayReview[];
  onAddUnhappiness: (text: string) => void;
  onToggleUnhappiness: (id: string) => void;
  onDeleteUnhappiness: (id: string) => void;
  onAddStuckHabit: (text: string) => void;
  onToggleStuckHabit: (id: string) => void;
  onDeleteStuckHabit: (id: string) => void;
  onToggleFocusArea: (areaId: string) => void;
  onAddGoal90: (areaId: string, title: string) => void;
  onUpdateGoal90Progress: (id: string, progress: number) => void;
  onDeleteGoal90: (id: string) => void;
  onUpdateLog: (updater: (prev: DailyLog) => DailyLog) => void;
  onToggleSocialBoundary: (id: string) => void;
  onAddSocialBoundary: (description: string) => void;
  onDeleteSocialBoundary: (id: string) => void;
  onAddPromise: (promise: string) => void;
  onSetPromiseStatus: (id: string, kept: boolean) => void;
  onDeletePromise: (id: string) => void;
  onAddSundayReview: (wins: string, adjustment: string) => void;
  onOpenDeck: () => void;
}

export const AuditPlanView: React.FC<AuditPlanViewProps> = ({
  language,
  startDate,
  selectedDate,
  log,
  unhappinessItems,
  stuckHabits,
  selectedAreaIds,
  goals90,
  socialBoundaries,
  promises,
  sundayReviews,
  onAddUnhappiness,
  onToggleUnhappiness,
  onDeleteUnhappiness,
  onAddStuckHabit,
  onToggleStuckHabit,
  onDeleteStuckHabit,
  onToggleFocusArea,
  onAddGoal90,
  onUpdateGoal90Progress,
  onDeleteGoal90,
  onUpdateLog,
  onToggleSocialBoundary,
  onAddSocialBoundary,
  onDeleteSocialBoundary,
  onAddPromise,
  onSetPromiseStatus,
  onDeletePromise,
  onAddSundayReview,
  onOpenDeck,
}) => {
  const isAr = language === 'ar';
  const [showAddGoal, setShowAddGoal] = useState(false);
  const [goalTitleDraft, setGoalTitleDraft] = useState('');
  const [goalAreaId, setGoalAreaId] = useState(selectedAreaIds[0] ?? 'body');

  const [showHonestAudit, setShowHonestAudit] = useState(false);
  const [unhappyDraft, setUnhappyDraft] = useState('');
  const [habitDraft, setHabitDraft] = useState('');

  const [showEnvironment, setShowEnvironment] = useState(false);
  const [newBoundary, setNewBoundary] = useState('');
  const [newPromise, setNewPromise] = useState('');
  const [winsDraft, setWinsDraft] = useState('');
  const [adjustmentDraft, setAdjustmentDraft] = useState('');
  const [reviewError, setReviewError] = useState('');

  const dayNumber = getProtocolDayNumber(startDate, selectedDate);
  const overall90Progress =
    goals90.length === 0
      ? 0
      : Math.round(goals90.reduce((sum, g) => sum + g.progress, 0) / goals90.length);
  const integrity = calculatePromiseIntegrity(promises);
  const sundayToday = isSunday(selectedDate);

  return (
    <div className="space-y-5 animate-ios-enter">
      {/* Compact 90-Day Banner */}
      <section className="ios-card-hero rounded-[28px] p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs text-[var(--accent-text)] font-semibold tabular-nums">
            {isAr ? `اليوم ${dayNumber} من 90` : `Day ${dayNumber} of 90`}
          </p>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white font-display">
            {isAr ? 'خطة الـ 90 يوماً' : '90-Day Goals'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {isAr
              ? `تقدم الأهداف: ${overall90Progress}% · مجالات التركيز: ${selectedAreaIds.length}/3`
              : `Goal progress: ${overall90Progress}% · Focus areas: ${selectedAreaIds.length}/3`}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenDeck}
          className="ios-pressable min-h-[40px] px-4 py-2 rounded-full bg-black/[0.05] dark:bg-white/[0.08] text-xs font-semibold text-slate-800 dark:text-slate-100 inline-flex items-center gap-2 whitespace-nowrap shrink-0"
        >
          <BookOpen className="w-4 h-4 text-[var(--accent-text)]" />
          <span>{isAr ? 'البطاقات الأصلية (6)' : 'Original Cards (6)'}</span>
        </button>
      </section>

      {/* Priority 3 Areas + 90-Day Goals */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <section className="lg:col-span-5 ios-card rounded-[26px] p-5 sm:p-6 space-y-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white font-display flex items-center gap-2">
              <Compass className="w-4 h-4 text-[var(--accent-text)]" />
              <span>{isAr ? 'أولوياتك الـ 3' : 'Top 3 Focus Areas'}</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              {selectedAreaIds.length} / 3 {isAr ? 'محددة' : 'selected'}
            </p>
          </div>

          <div className="ios-inset-group divide-y divide-black/[0.06] dark:divide-white/[0.06]">
            {FOCUS_AREA_OPTIONS.map((area) => {
              const selected = selectedAreaIds.includes(area.id);
              const disabled = !selected && selectedAreaIds.length >= 3;
              return (
                <button
                  key={area.id}
                  type="button"
                  disabled={disabled}
                  onClick={() => onToggleFocusArea(area.id)}
                  className={`ios-pressable w-full min-h-[54px] px-4 py-2.5 text-start flex items-center justify-between gap-3 transition-colors ${
                    selected
                      ? 'bg-[var(--accent-soft)] text-slate-900 dark:text-white'
                      : disabled
                        ? 'text-slate-400 opacity-50 cursor-not-allowed'
                        : 'text-slate-800 dark:text-slate-200'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">{isAr ? area.labelAr : area.labelEn}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {isAr ? area.summaryAr : area.summaryEn}
                    </p>
                  </div>
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                      selected ? 'bg-[var(--accent-primary)] text-white' : 'bg-black/[0.08] dark:bg-white/[0.1] text-transparent'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-7 ios-card rounded-[26px] p-5 sm:p-6 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-display flex items-center gap-2">
                <Target className="w-4 h-4 text-[var(--accent-text)]" />
                <span>{isAr ? 'أهداف الـ 90 يوماً' : '90-Day Goals'}</span>
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setShowAddGoal((v) => !v)}
              className="ios-pressable min-h-[36px] px-3.5 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--accent-text)] text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isAr ? 'هدف جديد' : 'Add Goal'}</span>
            </button>
          </div>

          {showAddGoal ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!goalTitleDraft.trim()) return;
                onAddGoal90(goalAreaId, goalTitleDraft.trim());
                setGoalTitleDraft('');
                setShowAddGoal(false);
              }}
              className="flex flex-col sm:flex-row gap-2 animate-ios-enter"
            >
              <select
                value={goalAreaId}
                onChange={(e) => setGoalAreaId(e.target.value)}
                aria-label={isAr ? 'المجال المرتبط بالهدف' : 'Goal focus area'}
                className="min-h-[42px] px-3.5 rounded-full bg-black/[0.04] dark:bg-black/40 border border-black/[0.08] dark:border-white/[0.1] text-xs text-slate-800 dark:text-slate-200"
              >
                {FOCUS_AREA_OPTIONS.filter((a) => selectedAreaIds.includes(a.id)).map((a) => (
                  <option key={a.id} value={a.id}>
                    {isAr ? a.labelAr : a.labelEn}
                  </option>
                ))}
              </select>
              <input
                type="text"
                autoFocus
                value={goalTitleDraft}
                onChange={(e) => setGoalTitleDraft(e.target.value)}
                placeholder={isAr ? 'هدف محدد للـ 90 يوماً...' : 'Measurable 90-day goal...'}
                aria-label={isAr ? 'عنوان هدف الـ 90 يوماً' : '90-day goal title'}
                className="flex-1 min-w-0 min-h-[42px] px-4 rounded-full bg-black/[0.04] dark:bg-black/40 border border-black/[0.08] dark:border-white/[0.1] text-sm text-slate-900 dark:text-white"
              />
              <button
                type="submit"
                className="ios-pressable min-h-[42px] px-4 rounded-full bg-[var(--accent-primary)] text-xs font-semibold text-white whitespace-nowrap"
              >
                {isAr ? 'حفظ' : 'Save'}
              </button>
            </form>
          ) : null}

          <div className="space-y-2.5">
            {goals90.map((goal) => {
              const area = FOCUS_AREA_OPTIONS.find((a) => a.id === goal.areaId);
              const areaLabel = area ? (isAr ? area.labelAr : area.labelEn) : '';
              return (
                <div key={goal.id} className="p-4 rounded-[20px] ios-inset-group space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs text-[var(--accent-text)] font-medium tabular-nums">
                        {areaLabel} · {goal.progress}%
                      </p>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                        {goal.title}
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteGoal90(goal.id)}
                      aria-label={isAr ? `حذف الهدف ${goal.title}` : `Delete goal ${goal.title}`}
                      className="ios-pressable min-h-[36px] min-w-[36px] rounded-full text-slate-400 hover:text-rose-500 flex items-center justify-center shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={goal.progress}
                    aria-label={isAr ? `تقدم هدف ${goal.title}` : `Progress for ${goal.title}`}
                    onChange={(e) =>
                      onUpdateGoal90Progress(goal.id, clampPercentage(Number(e.target.value)))
                    }
                    className="ios-slider w-full"
                  />
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Collapsible Disclosure 1: Honest Self-Audit */}
      <section className="ios-card rounded-[26px] p-5 sm:p-6 space-y-4">
        <button
          type="button"
          onClick={() => setShowHonestAudit((v) => !v)}
          className="w-full flex items-center justify-between gap-3 text-start"
        >
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-[var(--accent-text)]" />
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-display">
                {isAr ? 'المراجعة الصادقة والعادات العالقة' : 'Honest Audit & Stuck Habits'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isAr
                  ? `${unhappinessItems.length} ملاحظات · ${stuckHabits.length} عادات`
                  : `${unhappinessItems.length} notes · ${stuckHabits.length} habits`}
              </p>
            </div>
          </div>
          <span className="min-h-[36px] min-w-[36px] rounded-full bg-black/[0.05] dark:bg-white/[0.08] flex items-center justify-center text-slate-700 dark:text-slate-200">
            {showHonestAudit ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </span>
        </button>

        {showHonestAudit ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2 border-t border-black/[0.06] dark:border-white/[0.08] animate-ios-enter">
            <div className="space-y-3">
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                {isAr ? 'ما يجعلك غير سعيد' : 'What makes you unhappy'}
              </p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!unhappyDraft.trim()) return;
                  onAddUnhappiness(unhappyDraft.trim());
                  setUnhappyDraft('');
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={unhappyDraft}
                  onChange={(e) => setUnhappyDraft(e.target.value)}
                  placeholder={isAr ? 'أضف ملاحظة صريحة...' : 'Add note...'}
                  aria-label={isAr ? 'ما يجعلك غير سعيد' : 'What makes you unhappy'}
                  className="flex-1 min-w-0 min-h-[40px] px-3.5 rounded-full bg-black/[0.04] dark:bg-black/40 border border-black/[0.08] dark:border-white/[0.1] text-sm text-slate-900 dark:text-white"
                />
                <button
                  type="submit"
                  className="ios-pressable min-h-[40px] px-4 rounded-full bg-[var(--accent-primary)] text-xs font-semibold text-white"
                >
                  {isAr ? 'إضافة' : 'Add'}
                </button>
              </form>
              <ul className="ios-inset-group px-3 divide-y divide-black/[0.06] dark:divide-white/[0.06]">
                {unhappinessItems.map((item) => (
                  <TactileCheckItem
                    key={item.id}
                    checked={item.resolved}
                    label={item.text}
                    onToggle={() => onToggleUnhappiness(item.id)}
                    rightAction={
                      <button
                        type="button"
                        onClick={() => onDeleteUnhappiness(item.id)}
                        aria-label={isAr ? 'حذف الملاحظة' : 'Delete item'}
                        className="ios-pressable min-h-[36px] min-w-[36px] rounded-full text-slate-400 hover:text-rose-500 flex items-center justify-center shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    }
                  />
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                {isAr ? 'عادات تبقيك عالقاً' : 'Habits keeping you stuck'}
              </p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!habitDraft.trim()) return;
                  onAddStuckHabit(habitDraft.trim());
                  setHabitDraft('');
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={habitDraft}
                  onChange={(e) => setHabitDraft(e.target.value)}
                  placeholder={isAr ? 'أضف عادة سلبية...' : 'Add habit...'}
                  aria-label={isAr ? 'عادة تبقيك عالقاً' : 'Stuck habit'}
                  className="flex-1 min-w-0 min-h-[40px] px-3.5 rounded-full bg-black/[0.04] dark:bg-black/40 border border-black/[0.08] dark:border-white/[0.1] text-sm text-slate-900 dark:text-white"
                />
                <button
                  type="submit"
                  className="ios-pressable min-h-[40px] px-4 rounded-full bg-[var(--accent-primary)] text-xs font-semibold text-white"
                >
                  {isAr ? 'إضافة' : 'Add'}
                </button>
              </form>
              <ul className="ios-inset-group px-3 divide-y divide-black/[0.06] dark:divide-white/[0.06]">
                {stuckHabits.map((habit) => (
                  <TactileCheckItem
                    key={habit.id}
                    checked={habit.overcome}
                    label={habit.text}
                    onToggle={() => onToggleStuckHabit(habit.id)}
                    rightAction={
                      <button
                        type="button"
                        onClick={() => onDeleteStuckHabit(habit.id)}
                        aria-label={isAr ? 'حذف العادة' : 'Delete habit'}
                        className="ios-pressable min-h-[36px] min-w-[36px] rounded-full text-slate-400 hover:text-rose-500 flex items-center justify-center shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    }
                  />
                ))}
              </ul>
            </div>
          </div>
        ) : null}
      </section>

      {/* Collapsible Disclosure 2: Environment, Promises & Sunday Review */}
      <section className="ios-card rounded-[26px] p-5 sm:p-6 space-y-4">
        <button
          type="button"
          onClick={() => setShowEnvironment((v) => !v)}
          className="w-full flex items-center justify-between gap-3 text-start"
        >
          <div className="flex items-center gap-2">
            <Home className="w-4 h-4 text-[var(--accent-text)]" />
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-display">
                {isAr ? 'البيئة، الوعود ومراجعة الأحد' : 'Environment, Promises & Sunday Review'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {sundayToday
                  ? isAr
                    ? 'اليوم هو الأحد · حان وقت المراجعة'
                    : 'Today is Sunday · Time to review'
                  : isAr
                    ? `نسبة الوفاء بالوعود: ${integrity.rate}%`
                    : `Promise integrity: ${integrity.rate}%`}
              </p>
            </div>
          </div>
          <span className="min-h-[36px] min-w-[36px] rounded-full bg-black/[0.05] dark:bg-white/[0.08] flex items-center justify-center text-slate-700 dark:text-slate-200">
            {showEnvironment ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </span>
        </button>

        {showEnvironment ? (
          <div className="space-y-5 pt-3 border-t border-black/[0.06] dark:border-white/[0.08] animate-ios-enter">
            {/* Workspace & Room Toggles */}
            <div className="ios-inset-group divide-y divide-black/[0.06] dark:divide-white/[0.06]">
              <button
                type="button"
                onClick={() => {
                  sharedSoundEngine.playSnap(!log.roomOrganized);
                  onUpdateLog((prev) => ({ ...prev, roomOrganized: !prev.roomOrganized }));
                }}
                className="ios-pressable w-full min-h-[48px] px-4 py-2.5 flex items-center justify-between gap-3 text-start"
              >
                <span className="text-sm font-medium text-slate-800 dark:text-slate-100">
                  {isAr ? 'الغرفة مرتبة' : 'Room tidy & organized'}
                </span>
                <TactileStretchToggle checked={log.roomOrganized} size="sm" />
              </button>
              <button
                type="button"
                onClick={() => {
                  sharedSoundEngine.playSnap(!log.workspaceClean);
                  onUpdateLog((prev) => ({ ...prev, workspaceClean: !prev.workspaceClean }));
                }}
                className="ios-pressable w-full min-h-[48px] px-4 py-2.5 flex items-center justify-between gap-3 text-start"
              >
                <span className="text-sm font-medium text-slate-800 dark:text-slate-100">
                  {isAr ? 'مكتب العمل خالٍ من المشتتات' : 'Workspace distraction-free'}
                </span>
                <TactileStretchToggle checked={log.workspaceClean} size="sm" />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Boundaries & Promises */}
              <div className="space-y-4">
                <div className="space-y-2.5">
                  <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {isAr ? 'الحدود الاجتماعية' : 'Social Boundaries'}
                  </p>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!newBoundary.trim()) return;
                      onAddSocialBoundary(newBoundary.trim());
                      setNewBoundary('');
                    }}
                    className="flex gap-2"
                  >
                    <input
                      type="text"
                      value={newBoundary}
                      onChange={(e) => setNewBoundary(e.target.value)}
                      placeholder={isAr ? 'حد يحمي وقتك...' : 'Protective boundary...'}
                      aria-label={isAr ? 'إضافة حد اجتماعي' : 'Add social boundary'}
                      className="flex-1 min-w-0 min-h-[40px] px-3.5 rounded-full bg-black/[0.04] dark:bg-black/40 border border-black/[0.08] dark:border-white/[0.1] text-sm text-slate-900 dark:text-white"
                    />
                    <button
                      type="submit"
                      className="ios-pressable min-h-[40px] px-4 rounded-full bg-[var(--accent-primary)] text-xs font-semibold text-white"
                    >
                      {isAr ? 'إضافة' : 'Add'}
                    </button>
                  </form>
                  <ul className="ios-inset-group px-3 divide-y divide-black/[0.06] dark:divide-white/[0.06]">
                    {socialBoundaries.map((item) => (
                      <TactileCheckItem
                        key={item.id}
                        checked={item.actionTaken}
                        label={item.description}
                        onToggle={() => onToggleSocialBoundary(item.id)}
                        rightAction={
                          <button
                            type="button"
                            onClick={() => onDeleteSocialBoundary(item.id)}
                            aria-label={isAr ? 'حذف الحد الاجتماعي' : 'Delete social boundary'}
                            className="ios-pressable min-h-[36px] min-w-[36px] rounded-full text-slate-400 hover:text-rose-500 flex items-center justify-center shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        }
                      />
                    ))}
                  </ul>
                </div>

                <div className="space-y-2.5">
                  <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {isAr ? 'الوفاء بالوعود' : 'Kept Promises'}
                  </p>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!newPromise.trim()) return;
                      onAddPromise(newPromise.trim());
                      setNewPromise('');
                    }}
                    className="flex gap-2"
                  >
                    <input
                      type="text"
                      value={newPromise}
                      onChange={(e) => setNewPromise(e.target.value)}
                      placeholder={isAr ? 'وعد لنفسك...' : 'Promise to keep...'}
                      aria-label={isAr ? 'إضافة وعد' : 'Add promise'}
                      className="flex-1 min-w-0 min-h-[40px] px-3.5 rounded-full bg-black/[0.04] dark:bg-black/40 border border-black/[0.08] dark:border-white/[0.1] text-sm text-slate-900 dark:text-white"
                    />
                    <button
                      type="submit"
                      className="ios-pressable min-h-[40px] px-4 rounded-full bg-[var(--accent-primary)] text-xs font-semibold text-white"
                    >
                      {isAr ? 'إضافة' : 'Add'}
                    </button>
                  </form>
                  <ul className="ios-inset-group divide-y divide-black/[0.06] dark:divide-white/[0.06]">
                    {promises.map((p) => (
                      <li key={p.id} className="px-4 py-3 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-medium text-slate-800 dark:text-slate-100">
                            {p.promise}
                          </span>
                          <button
                            type="button"
                            onClick={() => onDeletePromise(p.id)}
                            aria-label={isAr ? 'حذف الوعد' : 'Delete promise'}
                            className="ios-pressable min-h-[34px] min-w-[34px] rounded-full text-slate-400 hover:text-rose-500 flex items-center justify-center shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onSetPromiseStatus(p.id, true)}
                            className={`ios-pressable min-h-[34px] px-3 rounded-full text-xs font-semibold ${
                              p.kept === true
                                ? 'bg-[var(--accent-primary)] text-white'
                                : 'bg-white dark:bg-white/[0.08] text-slate-700 dark:text-slate-200'
                            }`}
                          >
                            {isAr ? 'وفيت به' : 'Kept'}
                          </button>
                          <button
                            type="button"
                            onClick={() => onSetPromiseStatus(p.id, false)}
                            className={`ios-pressable min-h-[34px] px-3 rounded-full text-xs font-semibold ${
                              p.kept === false
                                ? 'bg-rose-600 text-white'
                                : 'bg-white dark:bg-white/[0.08] text-slate-500'
                            }`}
                          >
                            {isAr ? 'لم أفِ' : 'Broken'}
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Sunday Review */}
              <div className="space-y-3">
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {isAr ? 'مراجعة يوم الأحد' : 'Sunday Weekly Review'}
                </p>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!winsDraft.trim() || !adjustmentDraft.trim()) {
                      setReviewError(
                        isAr ? 'اكتب الإنجازات والتعديل المطلوب' : 'Enter wins and adjustment'
                      );
                      return;
                    }
                    setReviewError('');
                    onAddSundayReview(winsDraft.trim(), adjustmentDraft.trim());
                    setWinsDraft('');
                    setAdjustmentDraft('');
                  }}
                  className="space-y-2.5"
                >
                  <textarea
                    rows={2}
                    value={winsDraft}
                    onChange={(e) => {
                      setWinsDraft(e.target.value);
                      if (reviewError) setReviewError('');
                    }}
                    placeholder={isAr ? 'إنجازات الأسبوع...' : 'Weekly wins...'}
                    aria-label={isAr ? 'إنجازات الأسبوع' : 'Weekly wins'}
                    className="w-full px-3.5 py-2.5 rounded-[16px] bg-black/[0.04] dark:bg-black/40 border border-black/[0.08] dark:border-white/[0.1] text-sm text-slate-900 dark:text-white"
                  />
                  <textarea
                    rows={2}
                    value={adjustmentDraft}
                    onChange={(e) => {
                      setAdjustmentDraft(e.target.value);
                      if (reviewError) setReviewError('');
                    }}
                    placeholder={isAr ? 'تعديل الأسبوع القادم...' : 'Next week adjustment...'}
                    aria-label={isAr ? 'التعديل المطلوب للأسبوع القادم' : 'Next week adjustment'}
                    className="w-full px-3.5 py-2.5 rounded-[16px] bg-black/[0.04] dark:bg-black/40 border border-black/[0.08] dark:border-white/[0.1] text-sm text-slate-900 dark:text-white"
                  />
                  {reviewError ? <p className="text-xs text-rose-500">{reviewError}</p> : null}
                  <button
                    type="submit"
                    className="ios-pressable min-h-[40px] px-4 rounded-full bg-[var(--accent-primary)] text-xs font-semibold text-white"
                  >
                    {isAr ? 'حفظ المراجعة' : 'Save Review'}
                  </button>
                </form>

                {sundayReviews.map((rev) => (
                  <article key={rev.id} className="p-3.5 rounded-[18px] ios-inset-group space-y-1 text-xs">
                    <p className="font-mono text-[var(--accent-text)]">{rev.date}</p>
                    <p className="text-slate-800 dark:text-slate-100">{rev.wins}</p>
                    <p className="text-slate-500 dark:text-slate-400">{rev.adjustment}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
};
