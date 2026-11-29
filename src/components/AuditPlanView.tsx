import React, { useState } from 'react';
import { BookOpen, Check, Compass, Download, Eye, Plus, Target, Trash2 } from 'lucide-react';
import { AppLanguage, Goal90Day, StuckHabit, UnhappinessItem } from '../types/protocol';
import {
  FOCUS_AREA_OPTIONS,
  clampPercentage,
  getProtocolDayNumber,
} from '../utils/protocol';

interface AuditPlanViewProps {
  language: AppLanguage;
  startDate: string;
  selectedDate: string;
  unhappinessItems: UnhappinessItem[];
  stuckHabits: StuckHabit[];
  selectedAreaIds: string[];
  goals90: Goal90Day[];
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
  onOpenDeck: () => void;
}

export const AuditPlanView: React.FC<AuditPlanViewProps> = ({
  language,
  startDate,
  selectedDate,
  unhappinessItems,
  stuckHabits,
  selectedAreaIds,
  goals90,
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
  onOpenDeck,
}) => {
  const isAr = language === 'ar';
  const [unhappyDraft, setUnhappyDraft] = useState('');
  const [habitDraft, setHabitDraft] = useState('');
  const [goalTitleDraft, setGoalTitleDraft] = useState('');
  const [goalAreaId, setGoalAreaId] = useState(selectedAreaIds[0] ?? 'body');

  const dayNumber = getProtocolDayNumber(startDate, selectedDate);
  const overall90Progress =
    goals90.length === 0
      ? 0
      : Math.round(goals90.reduce((sum, g) => sum + g.progress, 0) / goals90.length);

  return (
    <div className="space-y-6">
      {/* Banner: 90-Day Countdown + Original Lesson Deck Access */}
      <section className="bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs text-[var(--accent-text)] font-medium tabular-nums">
            {isAr
              ? `ألقِ نظرة صادقة على حياتك · اليوم ${dayNumber} من 90`
              : `Honest Life Audit · Day ${dayNumber} of 90`}
          </p>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white font-display">
            {isAr ? 'خطة الـ 90 يوماً والمراجعة الصادقة' : '90-Day Blueprint & Honest Audit'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {isAr ? (
              <>
                متوسط تقدم أهدافك:{' '}
                <strong className="text-slate-800 dark:text-slate-200">{overall90Progress}%</strong> ·{' '}
                {selectedAreaIds.length}/3 مجالات مختارة
              </>
            ) : (
              <>
                Average goal progress:{' '}
                <strong className="text-slate-800 dark:text-slate-200">{overall90Progress}%</strong> ·{' '}
                {selectedAreaIds.length}/3 priority areas
              </>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenDeck}
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-[#141D2F] hover:bg-slate-200 dark:hover:bg-[#1B263D] border border-slate-200 dark:border-slate-700/80 text-xs font-semibold text-slate-800 dark:text-slate-100 inline-flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <BookOpen className="w-4 h-4 text-[var(--accent-text)]" />
            <span>{isAr ? 'استعراض بطاقات الدرس (6)' : 'Original Cards (6)'}</span>
          </button>

          <a
            href="/how-to-fix-yourself-android-studio.zip"
            download="how-to-fix-yourself-android-studio.zip"
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-xs font-semibold text-white inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>
              {isAr ? 'تحميل مشروع Android Studio (.zip)' : 'Android Studio Project (.zip)'}
            </span>
          </a>
        </div>
      </section>

      {/* Row 1: What Makes You Unhappy + Habits Keeping You Stuck */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        {/* Unhappiness Log */}
        <section className="bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-5 sm:p-6 space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white font-display flex items-center gap-2">
              <Eye className="w-4 h-4 text-[var(--accent-text)]" />
              <span>{isAr ? 'اكتب ما يجعلك غير سعيد' : 'Write What Makes You Unhappy'}</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {isAr
                ? 'سمّ الأمور بوضوح وصدق لتبدأ بمعالجتها'
                : 'Name the sources of friction clearly so you can fix them'}
            </p>
          </div>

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
              placeholder={
                isAr ? 'ما الشيء الذي يستنزف رضاك حالياً؟' : 'What is draining your satisfaction?'
              }
              aria-label={isAr ? 'ما يجعلك غير سعيد' : 'What makes you unhappy'}
              className="flex-1 min-w-0 min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#060911] border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[var(--accent-primary)]"
            />
            <button
              type="submit"
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-xs font-semibold text-white whitespace-nowrap shrink-0"
            >
              {isAr ? 'إضافة' : 'Add'}
            </button>
          </form>

          <ul className="divide-y divide-slate-200 dark:divide-slate-800/70">
            {unhappinessItems.map((item) => (
              <li key={item.id} className="py-2.5 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onToggleUnhappiness(item.id)}
                  className="flex-1 min-h-[44px] flex items-center gap-3 text-start"
                >
                  <span
                    className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                      item.resolved
                        ? 'bg-[var(--accent-primary)] text-white'
                        : 'bg-slate-100 dark:bg-[#141D2F] border border-slate-300 dark:border-slate-700 text-transparent'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                  </span>
                  <span
                    className={`text-sm ${
                      item.resolved
                        ? 'line-through text-slate-400 dark:text-slate-500'
                        : 'text-slate-800 dark:text-slate-100'
                    }`}
                  >
                    {item.text}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteUnhappiness(item.id)}
                  aria-label={isAr ? 'حذف الملاحظة' : 'Delete item'}
                  className="min-h-[44px] min-w-[44px] rounded-xl text-slate-400 hover:text-rose-500 flex items-center justify-center shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* Stuck Habits */}
        <section className="bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-5 sm:p-6 space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white font-display">
              {isAr ? 'حدد العادات التي تبقيك عالقاً' : 'Identify Habits Keeping You Stuck'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {isAr
                ? 'العادات المتكررة التي تمنع تقدمك اليومي'
                : 'Repeating loops that hold back daily progress'}
            </p>
          </div>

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
              placeholder={isAr ? 'عادة سلبية تبقيك في مكانك...' : 'Negative habit keeping you stuck...'}
              aria-label={isAr ? 'عادة تبقيك عالقاً' : 'Stuck habit'}
              className="flex-1 min-w-0 min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#060911] border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[var(--accent-primary)]"
            />
            <button
              type="submit"
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-xs font-semibold text-white whitespace-nowrap shrink-0"
            >
              {isAr ? 'إضافة' : 'Add'}
            </button>
          </form>

          <ul className="divide-y divide-slate-200 dark:divide-slate-800/70">
            {stuckHabits.map((habit) => (
              <li key={habit.id} className="py-2.5 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onToggleStuckHabit(habit.id)}
                  className="flex-1 min-h-[44px] flex items-center gap-3 text-start"
                >
                  <span
                    className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                      habit.overcome
                        ? 'bg-[var(--accent-primary)] text-white'
                        : 'bg-slate-100 dark:bg-[#141D2F] border border-slate-300 dark:border-slate-700 text-transparent'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                  </span>
                  <span
                    className={`text-sm ${
                      habit.overcome
                        ? 'line-through text-slate-400 dark:text-slate-500'
                        : 'text-slate-800 dark:text-slate-100'
                    }`}
                  >
                    {habit.text}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteStuckHabit(habit.id)}
                  aria-label={isAr ? 'حذف العادة' : 'Delete habit'}
                  className="min-h-[44px] min-w-[44px] rounded-xl text-slate-400 hover:text-rose-500 flex items-center justify-center shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Row 2: Pick Max 3 Priority Areas + 90-Day Clear Goals */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Top 3 Priority Areas */}
        <section className="lg:col-span-5 bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-display flex items-center gap-2">
                <Compass className="w-4 h-4 text-[var(--accent-text)]" />
                <span>
                  {isAr
                    ? 'اختر المجالات الـ 3 الأكثر احتياجاً للانتباه'
                    : 'Pick the 3 Areas Needing Attention'}
                </span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                {isAr
                  ? `محدد حالياً: ${selectedAreaIds.length} / 3 مجالات (ألغِ مجالاً لتبديله)`
                  : `Selected: ${selectedAreaIds.length} / 3 areas (deselect one to swap)`}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            {FOCUS_AREA_OPTIONS.map((area) => {
              const selected = selectedAreaIds.includes(area.id);
              const disabled = !selected && selectedAreaIds.length >= 3;
              return (
                <button
                  key={area.id}
                  type="button"
                  disabled={disabled}
                  onClick={() => onToggleFocusArea(area.id)}
                  className={`w-full min-h-[56px] px-4 py-3 rounded-2xl border text-start flex items-center justify-between gap-3 transition-colors ${
                    selected
                      ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-slate-900 dark:text-white'
                      : disabled
                        ? 'bg-slate-50 dark:bg-[#080C15] border-slate-200 dark:border-slate-800/50 text-slate-400 dark:text-slate-500 opacity-55 cursor-not-allowed'
                        : 'bg-slate-100 dark:bg-[#141D2F] border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-[#1B263D]'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">
                      {isAr ? area.labelAr : area.labelEn}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {isAr ? area.summaryAr : area.summaryEn}
                    </p>
                  </div>
                  <span
                    className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                      selected
                        ? 'bg-[var(--accent-primary)] text-white'
                        : 'bg-slate-200 dark:bg-slate-800 text-transparent'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Clear 90-Day Goals */}
        <section className="lg:col-span-7 bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-5 sm:p-6 space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white font-display flex items-center gap-2">
              <Target className="w-4 h-4 text-[var(--accent-text)]" />
              <span>
                {isAr ? 'ضع أهدافاً واضحة للـ 90 يوماً القادمة' : 'Set Clear 90-Day Goals'}
              </span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {isAr
                ? 'اربط كل هدف بأحد المجالات الـ 3 وتابع تقدمه أسبوعياً'
                : 'Tie each goal to one of your 3 areas and track progress weekly'}
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!goalTitleDraft.trim()) return;
              onAddGoal90(goalAreaId, goalTitleDraft.trim());
              setGoalTitleDraft('');
            }}
            className="flex flex-col sm:flex-row gap-2"
          >
            <select
              value={goalAreaId}
              onChange={(e) => setGoalAreaId(e.target.value)}
              aria-label={isAr ? 'المجال المرتبط بالهدف' : 'Goal focus area'}
              className="min-h-[44px] px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#060911] border border-slate-200 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:border-[var(--accent-primary)]"
            >
              {FOCUS_AREA_OPTIONS.filter((a) => selectedAreaIds.includes(a.id)).map((a) => (
                <option key={a.id} value={a.id}>
                  {isAr ? a.labelAr : a.labelEn}
                </option>
              ))}
            </select>

            <input
              type="text"
              value={goalTitleDraft}
              onChange={(e) => setGoalTitleDraft(e.target.value)}
              placeholder={
                isAr
                  ? 'هدف محدد وقابل للقياس خلال 90 يوماً...'
                  : 'Specific measurable 90-day target...'
              }
              aria-label={isAr ? 'عنوان هدف الـ 90 يوماً' : '90-day goal title'}
              className="flex-1 min-w-0 min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#060911] border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[var(--accent-primary)]"
            />
            <button
              type="submit"
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>{isAr ? 'إضافة هدف' : 'Add Goal'}</span>
            </button>
          </form>

          <div className="space-y-3">
            {goals90.map((goal) => {
              const area = FOCUS_AREA_OPTIONS.find((a) => a.id === goal.areaId);
              const areaLabel = area
                ? isAr
                  ? area.labelAr
                  : area.labelEn
                : isAr
                  ? 'أولوية'
                  : 'Priority';
              return (
                <div
                  key={goal.id}
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-[#141D2F]/60 border border-slate-200 dark:border-slate-800/80 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs text-[var(--accent-text)] tabular-nums">
                        {areaLabel} · {goal.progress}% {isAr ? 'مكتمل' : 'complete'}
                      </p>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                        {goal.title}
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteGoal90(goal.id)}
                      aria-label={isAr ? `حذف الهدف ${goal.title}` : `Delete goal ${goal.title}`}
                      className="min-h-[40px] min-w-[40px] rounded-xl text-slate-400 hover:text-rose-500 flex items-center justify-center shrink-0"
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
                    className="w-full accent-[var(--accent-hex)] cursor-pointer"
                  />
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
