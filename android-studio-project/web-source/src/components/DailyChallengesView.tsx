import React, { useEffect, useState } from 'react';
import {
  BrainCircuit,
  Check,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Square,
  Trash2,
} from 'lucide-react';
import { DailyChallengeItem, SCIENCE_DAILY_CHALLENGES } from '../data/dailyChallenges';
import { AppLanguage, CustomChallenge } from '../types/protocol';
import { calculateChallengeCompletionRate, formatTimerClock } from '../utils/protocol';
import { RingProgress } from './RingProgress';

interface DailyChallengesViewProps {
  language: AppLanguage;
  completedChallengeIds: string[];
  customChallenges: CustomChallenge[];
  onToggleChallenge: (id: string) => void;
  onCompleteChallenge: (id: string) => void;
  onAddCustomChallenge: (title: string, scienceNote: string, durationSec?: number) => void;
  onDeleteCustomChallenge: (id: string) => void;
}

type CategoryFilter = 'all' | DailyChallengeItem['category'];

export const DailyChallengesView: React.FC<DailyChallengesViewProps> = ({
  language,
  completedChallengeIds,
  customChallenges,
  onToggleChallenge,
  onCompleteChallenge,
  onAddCustomChallenge,
  onDeleteCustomChallenge,
}) => {
  const isAr = language === 'ar';
  const [filter, setFilter] = useState<CategoryFilter>('all');
  const [activeTimerId, setActiveTimerId] = useState<string | null>(null);
  const [timerSecondsLeft, setTimerSecondsLeft] = useState<number>(0);
  const [repCounts, setRepCounts] = useState<Record<string, number>>({});

  const [customTitle, setCustomTitle] = useState('');
  const [customScience, setCustomScience] = useState('');
  const [customDuration, setCustomDuration] = useState('');

  useEffect(() => {
    if (!activeTimerId) return;
    const id = window.setInterval(() => {
      setTimerSecondsLeft((prev) => {
        if (prev <= 1) {
          onCompleteChallenge(activeTimerId);
          setActiveTimerId(null);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeTimerId, onCompleteChallenge]);

  const totalChallenges = SCIENCE_DAILY_CHALLENGES.length + customChallenges.length;
  const completedCount = completedChallengeIds.length;
  const completionPct = calculateChallengeCompletionRate(completedChallengeIds, totalChallenges);

  const visibleChallenges =
    filter === 'all'
      ? SCIENCE_DAILY_CHALLENGES
      : SCIENCE_DAILY_CHALLENGES.filter((c) => c.category === filter);

  const categoryLabels: Array<{ id: CategoryFilter; labelAr: string; labelEn: string }> = [
    { id: 'all', labelAr: 'الكل (10)', labelEn: 'All (10)' },
    { id: 'focus', labelAr: 'تركيز وكسر تسويف', labelEn: 'Focus' },
    { id: 'calm', labelAr: 'تهدئة الجهاز العصبي', labelEn: 'Calm' },
    { id: 'energy', labelAr: 'يقظة وطاقة', labelEn: 'Energy' },
    { id: 'neuroplasticity', labelAr: 'مرونة عصبية', labelEn: 'Neuroplasticity' },
  ];

  return (
    <div className="space-y-6">
      {/* Header Summary Card */}
      <section className="bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="space-y-1.5 min-w-0">
          <p className="text-xs font-medium text-[var(--accent-text)] inline-flex items-center gap-1.5">
            <BrainCircuit className="w-4 h-4" />
            <span>
              {isAr
                ? 'تحديات إعادة برمجة الدماغ · مدعومة بالعلم'
                : 'Science-Backed Brain Rewiring Challenges'}
            </span>
          </p>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white font-display">
            {isAr
              ? '10 تحديات عصبية يومية لتدريب الدماغ وكسر العادات الآلية'
              : '10 Daily Neuro-Habits to Break Autopilot'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            {isAr
              ? '7 عادات أساسية من بطاقاتك العلمية + 3 تحديات عصبية مضافة لضبط التركيز، النوم، والهدوء.'
              : '7 core habits from your cards + 3 added neuroscience protocols for focus, sleep, and calm.'}
          </p>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <RingProgress
            value={completedCount}
            max={totalChallenges}
            size={84}
            strokeWidth={7}
            centerLabel={`${completedCount}/${totalChallenges}`}
            subLabel={`${completionPct}%`}
          />
        </div>
      </section>

      {/* Category Filter Strip */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {categoryLabels.map((cat) => {
          const active = filter === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setFilter(cat.id)}
              className={`min-h-[42px] px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#141D2F]'
              }`}
            >
              {isAr ? cat.labelAr : cat.labelEn}
            </button>
          );
        })}
      </div>

      {/* Challenge Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visibleChallenges.map((item) => {
          const done = completedChallengeIds.includes(item.id);
          const isRunning = activeTimerId === item.id;
          const currentReps = repCounts[item.id] ?? 0;

          return (
            <article
              key={item.id}
              className={`rounded-3xl border p-5 flex flex-col justify-between gap-4 transition-colors ${
                done
                  ? 'bg-[var(--accent-soft)] border-[var(--accent-border)]'
                  : 'bg-white dark:bg-[#0D1320] border-slate-200 dark:border-slate-800/80'
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <p className="text-xs font-mono font-semibold text-[var(--accent-text)] tabular-nums">
                      #{String(item.number).padStart(2, '0')} ·{' '}
                      {item.fromUserDeck
                        ? isAr
                          ? 'من تحدياتك العلمية'
                          : 'Core Protocol'
                        : isAr
                          ? 'إضافة علمية متطورة'
                          : 'Neuro Addition'}
                    </p>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white font-display leading-snug">
                      {isAr ? item.titleAr : item.titleEn}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleChallenge(item.id)}
                    aria-label={
                      done
                        ? isAr
                          ? `إلغاء إتمام ${item.titleAr}`
                          : `Unmark ${item.titleEn}`
                        : isAr
                          ? `إتمام ${item.titleAr}`
                          : `Complete ${item.titleEn}`
                    }
                    className={`min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                      done
                        ? 'bg-[var(--accent-primary)] text-white'
                        : 'bg-slate-100 dark:bg-[#141D2F] border border-slate-300 dark:border-slate-700 text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Check className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {isAr ? item.scienceAr : item.scienceEn}
                </p>
              </div>

              {/* Interactive Micro-Timer or Rep Counter */}
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800/70 flex flex-wrap items-center justify-between gap-2">
                {item.durationSec ? (
                  <div className="flex items-center gap-2">
                    {isRunning ? (
                      <>
                        <span className="font-mono text-sm font-bold text-[var(--accent-text)] tabular-nums">
                          {formatTimerClock(timerSecondsLeft)}
                        </span>
                        <button
                          type="button"
                          onClick={() => setActiveTimerId(null)}
                          className="min-h-[40px] px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white inline-flex items-center gap-1.5 whitespace-nowrap"
                        >
                          <Square className="w-3.5 h-3.5" />
                          <span>{isAr ? 'إيقاف' : 'Stop'}</span>
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTimerId(item.id);
                          setTimerSecondsLeft(item.durationSec!);
                        }}
                        className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-slate-100 dark:bg-[#141D2F] hover:bg-slate-200 dark:hover:bg-[#1B263D] text-xs font-semibold text-slate-800 dark:text-slate-100 inline-flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <Play className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                        <span>
                          {isAr
                            ? `ابدأ مؤقت ${item.durationSec >= 60 ? `${item.durationSec / 60} د` : `${item.durationSec} ث`}`
                            : `Start ${item.durationSec >= 60 ? `${item.durationSec / 60}m` : `${item.durationSec}s`} Timer`}
                        </span>
                      </button>
                    )}
                  </div>
                ) : item.targetReps ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const next = Math.min(item.targetReps!, currentReps + 1);
                        setRepCounts((prev) => ({ ...prev, [item.id]: next }));
                        if (next >= item.targetReps! && !done) {
                          onCompleteChallenge(item.id);
                        }
                      }}
                      className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-slate-100 dark:bg-[#141D2F] hover:bg-slate-200 dark:hover:bg-[#1B263D] text-xs font-semibold text-slate-800 dark:text-slate-100 tabular-nums whitespace-nowrap"
                    >
                      {isAr
                        ? `عدّاد: ${currentReps}/${item.targetReps} (+1)`
                        : `Count: ${currentReps}/${item.targetReps} (+1)`}
                    </button>
                    {currentReps > 0 ? (
                      <button
                        type="button"
                        aria-label={isAr ? 'تصفير العدّاد' : 'Reset counter'}
                        onClick={() => setRepCounts((prev) => ({ ...prev, [item.id]: 0 }))}
                        className="min-h-[40px] min-w-[40px] rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white flex items-center justify-center"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                    ) : null}
                  </div>
                ) : (
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {isAr ? 'تنفيذ عملي خلال اليوم' : 'Execute during your routine'}
                  </span>
                )}

                <span
                  className={`text-xs font-semibold tabular-nums ${
                    done ? 'text-[var(--accent-text)]' : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {done ? (isAr ? 'مكتمل اليوم' : 'Done today') : isAr ? 'قيد الانتظار' : 'Pending'}
                </span>
              </div>
            </article>
          );
        })}
      </div>

      {/* Custom User Challenges Section */}
      <section className="bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-5 sm:p-6 space-y-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white font-display flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[var(--accent-text)]" />
            <span>
              {isAr ? 'أضف تحدياتك اليومية الخاصة' : 'Add Your Own Daily Challenges'}
            </span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {isAr
              ? 'صمّم عادات وتحديات عصبية جديدة تناسب يومك وتابعها يومياً'
              : 'Create custom neuro-habits and track them alongside the 10 core challenges'}
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!customTitle.trim()) return;
            const sec = Number(customDuration);
            onAddCustomChallenge(
              customTitle.trim(),
              customScience.trim() ||
                (isAr ? 'عادة يومية مخصصة لكسر الروتين الآلي.' : 'Custom habit to break autopilot.'),
              !Number.isNaN(sec) && sec > 0 ? Math.min(600, Math.round(sec)) : undefined
            );
            setCustomTitle('');
            setCustomScience('');
            setCustomDuration('');
          }}
          className="grid grid-cols-1 sm:grid-cols-12 gap-2.5"
        >
          <input
            type="text"
            value={customTitle}
            onChange={(e) => setCustomTitle(e.target.value)}
            placeholder={isAr ? 'عنوان التحدي اليومي...' : 'Daily challenge title...'}
            aria-label={isAr ? 'عنوان التحدي المخصص' : 'Custom challenge title'}
            className="sm:col-span-5 min-w-0 min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#060911] border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[var(--accent-primary)]"
          />
          <input
            type="text"
            value={customScience}
            onChange={(e) => setCustomScience(e.target.value)}
            placeholder={isAr ? 'السبب أو الفائدة النفسية...' : 'Why it works / science note...'}
            aria-label={isAr ? 'الفائدة النفسية' : 'Science note'}
            className="sm:col-span-4 min-w-0 min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#060911] border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[var(--accent-primary)]"
          />
          <input
            type="number"
            min={5}
            max={600}
            value={customDuration}
            onChange={(e) => setCustomDuration(e.target.value)}
            placeholder={isAr ? 'ثوانٍ (اختياري)' : 'Sec (opt)'}
            aria-label={isAr ? 'مدة المؤقت بالثواني' : 'Timer seconds'}
            className="sm:col-span-1 min-w-0 min-h-[44px] px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-[#060911] border border-slate-200 dark:border-slate-800 text-xs font-mono text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[var(--accent-primary)]"
          />
          <button
            type="submit"
            className="sm:col-span-2 min-h-[44px] px-4 py-2 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>{isAr ? 'إضافة تحدٍ' : 'Add'}</span>
          </button>
        </form>

        {customChallenges.length > 0 ? (
          <ul className="divide-y divide-slate-200 dark:divide-slate-800/70 pt-2">
            {customChallenges.map((c) => {
              const done = completedChallengeIds.includes(c.id);
              return (
                <li key={c.id} className="py-3 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleChallenge(c.id)}
                    className="flex-1 min-h-[44px] flex items-center gap-3 text-start"
                  >
                    <span
                      className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                        done
                          ? 'bg-[var(--accent-primary)] text-white'
                          : 'bg-slate-100 dark:bg-[#141D2F] border border-slate-300 dark:border-slate-700 text-transparent'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {c.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{c.scienceNote}</p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteCustomChallenge(c.id)}
                    aria-label={isAr ? `حذف التحدي ${c.title}` : `Delete ${c.title}`}
                    className="min-h-[44px] min-w-[44px] rounded-xl text-slate-400 hover:text-rose-500 flex items-center justify-center shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              );
            })}
          </ul>
        ) : null}
      </section>
    </div>
  );
};
