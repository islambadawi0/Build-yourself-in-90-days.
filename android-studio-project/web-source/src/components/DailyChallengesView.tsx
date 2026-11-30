import React, { useEffect, useState } from 'react';
import {
  BrainCircuit,
  Check,
  ChevronDown,
  ChevronUp,
  Play,
  Plus,
  RotateCcw,
  Square,
  Trash2,
} from 'lucide-react';
import { DailyChallengeItem, SCIENCE_DAILY_CHALLENGES } from '../data/dailyChallenges';
import { sharedSoundEngine } from '../moments/sound';
import { AppLanguage, CustomChallenge } from '../types/protocol';
import { calculateChallengeCompletionRate, formatTimerClock } from '../utils/protocol';
import {
  TactileBounceWrap,
  TactileCheckItem,
  TactileRippleButton,
  TactileSegmentedTabs,
  TactileTideGauge,
} from './TactilePrimitives';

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

  const [showCustomForm, setShowCustomForm] = useState(false);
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
  calculateChallengeCompletionRate(completedChallengeIds, totalChallenges);

  const visibleChallenges =
    filter === 'all'
      ? SCIENCE_DAILY_CHALLENGES
      : SCIENCE_DAILY_CHALLENGES.filter((c) => c.category === filter);

  const categoryLabels: Array<{ id: CategoryFilter; labelAr: string; labelEn: string }> = [
    { id: 'all', labelAr: 'الكل (10)', labelEn: 'All (10)' },
    { id: 'focus', labelAr: 'تركيز', labelEn: 'Focus' },
    { id: 'calm', labelAr: 'هدوء', labelEn: 'Calm' },
    { id: 'energy', labelAr: 'طاقة', labelEn: 'Energy' },
    { id: 'neuroplasticity', labelAr: 'مرونة', labelEn: 'Brain' },
  ];

  return (
    <div className="space-y-5 animate-ios-enter">
      {/* Compact Header Summary Card */}
      <section className="ios-card-hero rounded-[28px] p-5 sm:p-6 flex items-center justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <p className="text-xs font-semibold text-[var(--accent-text)] inline-flex items-center gap-1.5">
            <BrainCircuit className="w-4 h-4" />
            <span>{isAr ? 'عادات علمية يومية' : 'Science-Backed Habits'}</span>
          </p>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white font-display">
            {isAr ? '10 تحديات لتقوية التركيز والهدوء' : '10 Daily Neuro-Habits'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {isAr
              ? `أنجزت ${completedCount} من ${totalChallenges} اليوم`
              : `Completed ${completedCount} of ${totalChallenges} today`}
          </p>
        </div>

        <TactileTideGauge
          value={completedCount}
          max={totalChallenges}
          size={78}
          subLabel={`${completedCount}/${totalChallenges}`}
        />
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <TactileSegmentedTabs
          size="sm"
          variant="glass"
          ariaLabel={isAr ? 'تصنيف التحديات' : 'Challenge categories'}
          value={filter}
          onChange={(id) => setFilter(id as CategoryFilter)}
          options={categoryLabels.map((cat) => ({
            id: cat.id,
            label: isAr ? cat.labelAr : cat.labelEn,
          }))}
        />

        <button
          type="button"
          onClick={() => setShowCustomForm((v) => !v)}
          className="ios-pressable min-h-[38px] px-3.5 py-1.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent-text)] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{isAr ? 'تحدٍ مخصص' : 'Custom Habit'}</span>
          {showCustomForm ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {showCustomForm ? (
        <section className="ios-card rounded-[24px] p-5 space-y-3 animate-ios-enter">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!customTitle.trim()) return;
              const sec = Number(customDuration);
              onAddCustomChallenge(
                customTitle.trim(),
                customScience.trim() ||
                  (isAr ? 'عادة مخصصة لكسر الروتين.' : 'Custom habit to break autopilot.'),
                !Number.isNaN(sec) && sec > 0 ? Math.min(600, Math.round(sec)) : undefined
              );
              setCustomTitle('');
              setCustomScience('');
              setCustomDuration('');
              setShowCustomForm(false);
            }}
            className="grid grid-cols-1 sm:grid-cols-12 gap-2.5"
          >
            <input
              type="text"
              autoFocus
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              placeholder={isAr ? 'عنوان التحدي...' : 'Challenge title...'}
              aria-label={isAr ? 'عنوان التحدي المخصص' : 'Custom challenge title'}
              className="sm:col-span-5 min-w-0 min-h-[42px] px-4 rounded-full bg-black/[0.04] dark:bg-black/40 border border-black/[0.08] dark:border-white/[0.1] text-sm text-slate-900 dark:text-white"
            />
            <input
              type="text"
              value={customScience}
              onChange={(e) => setCustomScience(e.target.value)}
              placeholder={isAr ? 'الفائدة باختصار...' : 'Benefit note...'}
              aria-label={isAr ? 'الفائدة النفسية' : 'Science note'}
              className="sm:col-span-4 min-w-0 min-h-[42px] px-4 rounded-full bg-black/[0.04] dark:bg-black/40 border border-black/[0.08] dark:border-white/[0.1] text-sm text-slate-900 dark:text-white"
            />
            <input
              type="number"
              min={5}
              max={600}
              value={customDuration}
              onChange={(e) => setCustomDuration(e.target.value)}
              placeholder={isAr ? 'ثوانٍ' : 'Sec'}
              aria-label={isAr ? 'مدة المؤقت بالثواني' : 'Timer seconds'}
              className="sm:col-span-1 min-w-0 min-h-[42px] px-3 rounded-full bg-black/[0.04] dark:bg-black/40 border border-black/[0.08] dark:border-white/[0.1] text-xs font-mono text-slate-900 dark:text-white"
            />
            <button
              type="submit"
              className="ios-pressable sm:col-span-2 min-h-[42px] px-4 rounded-full bg-[var(--accent-primary)] text-xs font-semibold text-white whitespace-nowrap"
            >
              {isAr ? 'حفظ' : 'Save'}
            </button>
          </form>
        </section>
      ) : null}

      {/* Clean Grid of Challenges */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visibleChallenges.map((item) => {
          const done = completedChallengeIds.includes(item.id);
          const isRunning = activeTimerId === item.id;
          const currentReps = repCounts[item.id] ?? 0;

          return (
            <article
              key={item.id}
              className={`rounded-[24px] p-5 flex flex-col justify-between gap-3 transition-colors ${
                done
                  ? 'bg-[var(--accent-soft)] border border-[var(--accent-border)]'
                  : 'ios-card'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <p className="text-xs font-mono text-[var(--accent-text)] tabular-nums">
                    #{String(item.number).padStart(2, '0')}
                  </p>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white font-display">
                    {isAr ? item.titleAr : item.titleEn}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {isAr ? item.scienceAr : item.scienceEn}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    sharedSoundEngine.playSnap(!done);
                    onToggleChallenge(item.id);
                  }}
                  aria-label={isAr ? `إتمام ${item.titleAr}` : `Complete ${item.titleEn}`}
                  className={`ios-pressable min-h-[40px] min-w-[40px] rounded-full flex items-center justify-center shrink-0 transition-colors ${
                    done
                      ? 'bg-[var(--accent-primary)] text-white'
                      : 'bg-black/[0.05] dark:bg-white/[0.08] text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <TactileBounceWrap triggerKey={done}>
                    <Check className="w-4 h-4" />
                  </TactileBounceWrap>
                </button>
              </div>

              {(item.durationSec || item.targetReps) ? (
                <div className="pt-2.5 border-t border-black/[0.06] dark:border-white/[0.06] flex items-center justify-between gap-2">
                  {item.durationSec ? (
                    isRunning ? (
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-bold text-[var(--accent-text)] tabular-nums">
                          {formatTimerClock(timerSecondsLeft)}
                        </span>
                        <button
                          type="button"
                          onClick={() => setActiveTimerId(null)}
                          className="ios-pressable min-h-[36px] px-3 rounded-full bg-rose-600 text-xs font-semibold text-white inline-flex items-center gap-1"
                        >
                          <Square className="w-3 h-3" />
                          <span>{isAr ? 'إيقاف' : 'Stop'}</span>
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTimerId(item.id);
                          setTimerSecondsLeft(item.durationSec!);
                        }}
                        className="ios-pressable min-h-[36px] px-3.5 rounded-full bg-black/[0.05] dark:bg-white/[0.08] text-xs font-semibold text-slate-800 dark:text-slate-100 inline-flex items-center gap-1.5"
                      >
                        <Play className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                        <span>
                          {item.durationSec >= 60
                            ? `${item.durationSec / 60} ${isAr ? 'د' : 'm'}`
                            : `${item.durationSec} ${isAr ? 'ث' : 's'}`}
                        </span>
                      </button>
                    )
                  ) : item.targetReps ? (
                    <div className="flex items-center gap-2">
                      <TactileRippleButton
                        soundMode="bloop"
                        onClick={() => {
                          const next = Math.min(item.targetReps!, currentReps + 1);
                          setRepCounts((prev) => ({ ...prev, [item.id]: next }));
                          if (next >= item.targetReps! && !done) {
                            onCompleteChallenge(item.id);
                          }
                        }}
                        className="ios-pressable min-h-[36px] px-3.5 rounded-full bg-black/[0.05] dark:bg-white/[0.08] text-xs font-semibold text-slate-800 dark:text-slate-100 tabular-nums"
                      >
                        {currentReps}/{item.targetReps} (+1)
                      </TactileRippleButton>
                      {currentReps > 0 ? (
                        <button
                          type="button"
                          aria-label={isAr ? 'تصفير العدّاد' : 'Reset counter'}
                          onClick={() => setRepCounts((prev) => ({ ...prev, [item.id]: 0 }))}
                          className="ios-pressable min-h-[36px] min-w-[36px] rounded-full text-slate-400 flex items-center justify-center"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              ) : null}
            </article>
          );
        })}
      </div>

      {customChallenges.length > 0 ? (
        <section className="ios-card rounded-[24px] p-5 space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white font-display">
            {isAr ? 'تحدياتك الخاصة' : 'Your Custom Habits'}
          </h3>
          <ul className="ios-inset-group px-3 divide-y divide-black/[0.06] dark:divide-white/[0.06]">
            {customChallenges.map((c) => (
              <TactileCheckItem
                key={c.id}
                checked={completedChallengeIds.includes(c.id)}
                label={c.title}
                subLabel={c.scienceNote}
                onToggle={() => onToggleChallenge(c.id)}
                rightAction={
                  <button
                    type="button"
                    onClick={() => onDeleteCustomChallenge(c.id)}
                    aria-label={isAr ? `حذف التحدي ${c.title}` : `Delete ${c.title}`}
                    className="ios-pressable min-h-[38px] min-w-[38px] rounded-full text-slate-400 hover:text-rose-500 flex items-center justify-center shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                }
              />
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
};
