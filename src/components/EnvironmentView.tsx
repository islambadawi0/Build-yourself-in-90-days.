import React, { useState } from 'react';
import {
  CalendarCheck,
  Check,
  Home,
  Plus,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  AppLanguage,
  DailyLog,
  PromiseItem,
  SocialBoundaryItem,
  SundayReview,
} from '../types/protocol';
import { calculatePromiseIntegrity, isSunday } from '../utils/protocol';

interface EnvironmentViewProps {
  language: AppLanguage;
  selectedDate: string;
  log: DailyLog;
  socialBoundaries: SocialBoundaryItem[];
  promises: PromiseItem[];
  sundayReviews: SundayReview[];
  onUpdateLog: (updater: (prev: DailyLog) => DailyLog) => void;
  onToggleSocialBoundary: (id: string) => void;
  onAddSocialBoundary: (description: string) => void;
  onDeleteSocialBoundary: (id: string) => void;
  onAddPromise: (promise: string) => void;
  onSetPromiseStatus: (id: string, kept: boolean) => void;
  onDeletePromise: (id: string) => void;
  onAddSundayReview: (wins: string, adjustment: string) => void;
}

export const EnvironmentView: React.FC<EnvironmentViewProps> = ({
  language,
  selectedDate,
  log,
  socialBoundaries,
  promises,
  sundayReviews,
  onUpdateLog,
  onToggleSocialBoundary,
  onAddSocialBoundary,
  onDeleteSocialBoundary,
  onAddPromise,
  onSetPromiseStatus,
  onDeletePromise,
  onAddSundayReview,
}) => {
  const isAr = language === 'ar';
  const [newBoundary, setNewBoundary] = useState('');
  const [newPromise, setNewPromise] = useState('');
  const [winsDraft, setWinsDraft] = useState('');
  const [adjustmentDraft, setAdjustmentDraft] = useState('');
  const [reviewError, setReviewError] = useState('');

  const integrity = calculatePromiseIntegrity(promises);
  const sundayToday = isSunday(selectedDate);

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!winsDraft.trim() || !adjustmentDraft.trim()) {
      setReviewError(
        isAr
          ? 'اكتب ما أنجزته وما ستعدله للأسبوع القادم'
          : 'Write your wins and next week adjustment'
      );
      return;
    }
    setReviewError('');
    onAddSundayReview(winsDraft.trim(), adjustmentDraft.trim());
    setWinsDraft('');
    setAdjustmentDraft('');
  };

  return (
    <div className="space-y-6">
      {/* Row 1: Room/Workspace + Social Environment */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Room & Workspace Organization */}
        <section className="lg:col-span-5 bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-5 sm:p-6 space-y-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white font-display flex items-center gap-2">
              <Home className="w-4 h-4 text-[var(--accent-text)]" />
              <span>
                {isAr ? 'تنظيم غرفتك ومساحة عملك' : 'Keep Room & Workspace Organized'}
              </span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {isAr
                ? 'الفوضى البصرية تشتت الانتباه وترفع التسويف'
                : 'Visual clutter fractures attention and fuels procrastination'}
            </p>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() =>
                onUpdateLog((prev) => ({ ...prev, roomOrganized: !prev.roomOrganized }))
              }
              className="w-full min-h-[48px] px-4 py-3 rounded-2xl bg-slate-100 dark:bg-[#141D2F] hover:bg-slate-200 dark:hover:bg-[#1A253B] flex items-center justify-between gap-3 text-start transition-colors"
            >
              <span className="text-sm text-slate-800 dark:text-slate-100">
                {isAr ? 'الغرفة مرتبة والسرير منظم' : 'Room tidy & bed made'}
              </span>
              <span
                className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                  log.roomOrganized
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500'
                }`}
              >
                <Check className="w-4 h-4" />
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                onUpdateLog((prev) => ({ ...prev, workspaceClean: !prev.workspaceClean }))
              }
              className="w-full min-h-[48px] px-4 py-3 rounded-2xl bg-slate-100 dark:bg-[#141D2F] hover:bg-slate-200 dark:hover:bg-[#1A253B] flex items-center justify-between gap-3 text-start transition-colors"
            >
              <span className="text-sm text-slate-800 dark:text-slate-100">
                {isAr ? 'مكتب العمل خالٍ من المشتتات' : 'Workspace clear of distractions'}
              </span>
              <span
                className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                  log.workspaceClean
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500'
                }`}
              >
                <Check className="w-4 h-4" />
              </span>
            </button>
          </div>
        </section>

        {/* Social Circle Boundaries */}
        <section className="lg:col-span-7 bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-5 sm:p-6 space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white font-display flex items-center gap-2">
              <Users className="w-4 h-4 text-[var(--accent-text)]" />
              <span>
                {isAr
                  ? 'حدود مع الأشخاص الذين يعيقون تقدمك'
                  : 'Less Time With People Holding You Back'}
              </span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {isAr
                ? 'اقضِ وقتاً أقل في المجالس والبيئات التي تشدك للخلف'
                : 'Protect your standards from draining circles and habits'}
            </p>
          </div>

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
              placeholder={
                isAr
                  ? 'حد واضح تضعه لحماية وقتك وطاقتك...'
                  : 'A clear boundary to protect time and focus...'
              }
              aria-label={isAr ? 'إضافة حد اجتماعي' : 'Add social boundary'}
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
            {socialBoundaries.map((item) => (
              <li key={item.id} className="py-2.5 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onToggleSocialBoundary(item.id)}
                  className="flex-1 min-h-[44px] flex items-center gap-3 text-start"
                >
                  <span
                    className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                      item.actionTaken
                        ? 'bg-[var(--accent-primary)] text-white'
                        : 'bg-slate-100 dark:bg-[#141D2F] border border-slate-300 dark:border-slate-700 text-transparent'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                  </span>
                  <span
                    className={`text-sm leading-snug ${
                      item.actionTaken
                        ? 'text-slate-500 dark:text-slate-300'
                        : 'text-slate-800 dark:text-slate-100'
                    }`}
                  >
                    {item.description}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteSocialBoundary(item.id)}
                  aria-label={isAr ? 'حذف الحد الاجتماعي' : 'Delete social boundary'}
                  className="min-h-[44px] min-w-[44px] rounded-xl text-slate-400 hover:text-rose-500 flex items-center justify-center shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Row 2: Kept Promises + Sunday Weekly Review */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Promises Tracker */}
        <section className="lg:col-span-5 bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-display flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[var(--accent-text)]" />
                <span>
                  {isAr ? 'توقف عن تقديم وعود لا تفي بها' : 'Stop Making Unkept Promises'}
                </span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                {isAr ? (
                  <>
                    نسبة الوفاء بالوعود:{' '}
                    <strong className="text-slate-800 dark:text-slate-200">{integrity.rate}%</strong>{' '}
                    · {integrity.kept} منجز
                  </>
                ) : (
                  <>
                    Promise integrity:{' '}
                    <strong className="text-slate-800 dark:text-slate-200">{integrity.rate}%</strong>{' '}
                    · {integrity.kept} kept
                  </>
                )}
              </p>
            </div>
          </div>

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
              placeholder={
                isAr ? 'وعد حقيقي تلتزم بتنفيذه لنفسك...' : 'A promise to yourself you will keep...'
              }
              aria-label={isAr ? 'إضافة وعد' : 'Add promise'}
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
            {promises.map((p) => (
              <li key={p.id} className="py-3 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm text-slate-800 dark:text-slate-100 leading-snug">
                    {p.promise}
                  </p>
                  <button
                    type="button"
                    onClick={() => onDeletePromise(p.id)}
                    aria-label={isAr ? 'حذف الوعد' : 'Delete promise'}
                    className="min-h-[36px] min-w-[36px] rounded-lg text-slate-400 hover:text-rose-500 flex items-center justify-center shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSetPromiseStatus(p.id, true)}
                    className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap ${
                      p.kept === true
                        ? 'bg-[var(--accent-primary)] text-white'
                        : 'bg-slate-100 dark:bg-[#141D2F] text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-[#1B263D]'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{isAr ? 'وفيت بالوعد' : 'Kept'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSetPromiseStatus(p.id, false)}
                    className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap ${
                      p.kept === false
                        ? 'bg-rose-600 text-white'
                        : 'bg-slate-100 dark:bg-[#141D2F] text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-[#1B263D]'
                    }`}
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>{isAr ? 'لم أفِ به' : 'Broken'}</span>
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* Sunday Weekly Review */}
        <section className="lg:col-span-7 bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-display flex items-center gap-2">
                <CalendarCheck className="w-4 h-4 text-[var(--accent-text)]" />
                <span>
                  {isAr ? 'راجع تقدمك كل يوم أحد وقم بالتعديل' : 'Review & Adjust Every Sunday'}
                </span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {sundayToday
                  ? isAr
                    ? 'اليوم هو الأحد — حان وقت المراجعة الأسبوعية وتعديل المسار'
                    : 'Today is Sunday — review your week and course-correct'
                  : isAr
                    ? 'سجّل ملاحظاتك الأسبوعية كل يوم أحد لضبط الخطة'
                    : 'Log your weekly notes every Sunday to refine your system'}
              </p>
            </div>
          </div>

          <form onSubmit={handleReviewSubmit} className="space-y-3">
            <textarea
              rows={2}
              value={winsDraft}
              onChange={(e) => {
                setWinsDraft(e.target.value);
                if (reviewError) setReviewError('');
              }}
              placeholder={
                isAr
                  ? 'ما الذي نجحت في الالتزام به هذا الأسبوع؟'
                  : 'What wins did you lock in this week?'
              }
              aria-label={isAr ? 'إنجازات الأسبوع' : 'Weekly wins'}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#060911] border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[var(--accent-primary)]"
            />
            <textarea
              rows={2}
              value={adjustmentDraft}
              onChange={(e) => {
                setAdjustmentDraft(e.target.value);
                if (reviewError) setReviewError('');
              }}
              placeholder={
                isAr ? 'ما التعديل المطلوب للأسبوع القادم؟' : 'What adjustment for next week?'
              }
              aria-label={isAr ? 'التعديل المطلوب للأسبوع القادم' : 'Next week adjustment'}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#060911] border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[var(--accent-primary)]"
            />
            {reviewError ? (
              <p className="text-xs text-rose-600 dark:text-rose-400">{reviewError}</p>
            ) : null}
            <button
              type="submit"
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-xs font-semibold text-white inline-flex items-center gap-2 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>{isAr ? 'حفظ مراجعة الأسبوع' : 'Save Weekly Review'}</span>
            </button>
          </form>

          <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800/80">
            {sundayReviews.map((rev) => (
              <article
                key={rev.id}
                className="p-4 rounded-2xl bg-slate-50 dark:bg-[#141D2F]/60 border border-slate-200 dark:border-slate-800/70 space-y-1.5"
              >
                <p className="text-xs text-[var(--accent-text)] font-mono tabular-nums">{rev.date}</p>
                <p className="text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
                  <strong className="text-slate-600 dark:text-slate-300">
                    {isAr ? 'التقدم:' : 'Wins:'}
                  </strong>{' '}
                  {rev.wins}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  <strong className="text-slate-800 dark:text-slate-200">
                    {isAr ? 'التعديل:' : 'Adjustment:'}
                  </strong>{' '}
                  {rev.adjustment}
                </p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
