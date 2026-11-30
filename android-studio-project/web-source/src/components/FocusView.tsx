import React, { useEffect, useState } from 'react';
import {
  Brain,
  Check,
  FolderGit2,
  Plus,
  RotateCcw,
  SmartphoneNfc,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { AppLanguage, DailyLog, DetoxApp, RealProject } from '../types/protocol';
import { clampPercentage, formatTimerClock } from '../utils/protocol';
import {
  TactileCheckItem,
  TactileSegmentedTabs,
  TactileSquashPlayButton,
} from './TactilePrimitives';

interface FocusViewProps {
  language: AppLanguage;
  log: DailyLog;
  primarySkill: string;
  totalSkillMinutes: number;
  detoxApps: DetoxApp[];
  realProjects: RealProject[];
  onUpdatePrimarySkill: (skill: string) => void;
  onLogFocusMinutes: (minutes: number) => void;
  onLogUrgeDefeated: () => void;
  onToggleDetoxApp: (id: string) => void;
  onAddDetoxApp: (name: string) => void;
  onDeleteDetoxApp: (id: string) => void;
  onAddProject: (title: string, skillTag: string) => void;
  onUpdateProjectProgress: (id: string, progress: number) => void;
  onDeleteProject: (id: string) => void;
}

export const FocusView: React.FC<FocusViewProps> = ({
  language,
  log,
  primarySkill,
  totalSkillMinutes,
  detoxApps,
  realProjects,
  onUpdatePrimarySkill,
  onLogFocusMinutes,
  onLogUrgeDefeated,
  onToggleDetoxApp,
  onAddDetoxApp,
  onDeleteDetoxApp,
  onAddProject,
  onUpdateProjectProgress,
  onDeleteProject,
}) => {
  const isAr = language === 'ar';

  const [presetMinutes, setPresetMinutes] = useState<60 | 75 | 90>(60);
  const [secondsLeft, setSecondsLeft] = useState<number>(60 * 60);
  const [isRunning, setIsRunning] = useState(false);

  const [urgeSeconds, setUrgeSeconds] = useState<number>(90);
  const [urgeActive, setUrgeActive] = useState(false);

  const [editingSkill, setEditingSkill] = useState(false);
  const [skillDraft, setSkillDraft] = useState(primarySkill);

  const [showAddApp, setShowAddApp] = useState(false);
  const [newAppName, setNewAppName] = useState('');

  const [showAddProject, setShowAddProject] = useState(false);
  const [newProjectTitle, setNewProjectTitle] = useState('');
  const [projectError, setProjectError] = useState('');

  useEffect(() => {
    if (!isRunning) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          setIsRunning(false);
          onLogFocusMinutes(presetMinutes);
          return presetMinutes * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isRunning, presetMinutes, onLogFocusMinutes]);

  useEffect(() => {
    if (!urgeActive) return;
    const interval = window.setInterval(() => {
      setUrgeSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          setUrgeActive(false);
          onLogUrgeDefeated();
          return 90;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [urgeActive, onLogUrgeDefeated]);

  const handleSelectPreset = (mins: 60 | 75 | 90) => {
    setIsRunning(false);
    setPresetMinutes(mins);
    setSecondsLeft(mins * 60);
  };

  const handleCompleteNow = () => {
    const elapsedMinutes = Math.max(
      15,
      Math.round((presetMinutes * 60 - secondsLeft) / 60) || presetMinutes
    );
    setIsRunning(false);
    setSecondsLeft(presetMinutes * 60);
    onLogFocusMinutes(elapsedMinutes);
  };

  const deletedAppsCount = detoxApps.filter((a) => a.deletedOrRestricted).length;
  const savedMinutesDaily = detoxApps
    .filter((a) => a.deletedOrRestricted)
    .reduce((sum, a) => sum + a.minutesSavedPerDay, 0);

  const breathPhaseIndex = (90 - urgeSeconds) % 14;
  const breathCue = isAr
    ? breathPhaseIndex < 4
      ? 'شهيق عميق (4 ثوانٍ)'
      : breathPhaseIndex < 8
        ? 'ثبّت النفس (4 ثوانٍ)'
        : 'زفير بطيء (6 ثوانٍ)'
    : breathPhaseIndex < 4
      ? 'Inhale steadily (4s)'
      : breathPhaseIndex < 8
        ? 'Hold softly (4s)'
        : 'Slow exhale (6s)';

  const totalPresetSeconds = presetMinutes * 60;
  const elapsedFraction = clampPercentage(
    ((totalPresetSeconds - secondsLeft) / Math.max(1, totalPresetSeconds)) * 100
  );
  const ringRadius = 44;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - elapsedFraction / 100);

  return (
    <div className="space-y-5 animate-ios-enter">
      {/* Top Row: Clean Focus Session + Skill & 90s Urge Reset */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <section className="lg:col-span-7 ios-card-hero rounded-[28px] p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white font-display">
                {isAr ? 'جلسة التركيز العميق' : 'Deep Focus Session'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                {isAr
                  ? `اليوم: ${log.focusMinutes} دقيقة من 90`
                  : `Logged today: ${log.focusMinutes} / 90 min`}
              </p>
            </div>

            <TactileSegmentedTabs
              size="sm"
              variant="glass"
              ariaLabel={isAr ? 'مدة التركيز' : 'Focus duration'}
              value={String(presetMinutes)}
              onChange={(val) => handleSelectPreset(Number(val) as 60 | 75 | 90)}
              options={[60, 75, 90].map((mins) => ({
                id: String(mins),
                label: `${mins} ${isAr ? 'د' : 'm'}`,
              }))}
            />
          </div>

          <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-y border-black/[0.06] dark:border-white/[0.08]">
            <div className="flex items-center gap-4">
              <div className="relative w-[100px] h-[100px] shrink-0 flex items-center justify-center">
                <svg width="100" height="100" viewBox="0 0 100 100" className="-rotate-90" aria-hidden="true">
                  <circle
                    cx="50"
                    cy="50"
                    r={ringRadius}
                    fill="none"
                    className="stroke-black/[0.07] dark:stroke-white/[0.1]"
                    strokeWidth="6"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r={ringRadius}
                    fill="none"
                    stroke="var(--accent-primary)"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                    className="transition-all duration-300"
                  />
                </svg>
                <span className="absolute text-xs font-mono font-bold text-[var(--accent-text)] tabular-nums">
                  {elapsedFraction}%
                </span>
              </div>

              <div
                data-testid="focus-timer-clock"
                dir="ltr"
                className="text-4xl sm:text-5xl font-bold font-mono tabular-nums tracking-tight text-slate-900 dark:text-white"
              >
                {formatTimerClock(secondsLeft)}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <TactileSquashPlayButton
                isPlaying={isRunning}
                onToggle={() => setIsRunning((r) => !r)}
                playLabel={isAr ? 'ابدأ' : 'Start'}
                pauseLabel={isAr ? 'إيقاف' : 'Pause'}
                className="ios-pressable min-h-[44px] px-5 py-2 rounded-full bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shadow-sm"
              />

              <button
                type="button"
                onClick={() => {
                  setIsRunning(false);
                  setSecondsLeft(presetMinutes * 60);
                }}
                aria-label={isAr ? 'إعادة ضبط المؤقت' : 'Reset timer'}
                className="ios-pressable min-h-[44px] min-w-[44px] rounded-full bg-black/[0.05] dark:bg-white/[0.08] text-slate-700 dark:text-slate-200 flex items-center justify-center"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleCompleteNow}
                className="ios-pressable min-h-[44px] px-4 py-2 rounded-full bg-black/[0.05] dark:bg-white/[0.08] text-xs font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Check className="w-4 h-4 text-[var(--accent-text)]" />
                <span>{isAr ? 'تسجيل' : 'Log'}</span>
              </button>
            </div>
          </div>

          <div className="h-1.5 rounded-full bg-black/[0.06] dark:bg-white/[0.08] overflow-hidden">
            <div
              className="h-full rounded-full bg-[var(--accent-primary)] transition-all duration-300"
              style={{ width: `${Math.min(100, (log.focusMinutes / 90) * 100)}%` }}
            />
          </div>
        </section>

        <div className="lg:col-span-5 space-y-4">
          {/* Primary Skill Card */}
          <section className="ios-card rounded-[26px] p-5 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs text-slate-500 dark:text-slate-400 inline-flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                  <span>{isAr ? 'المهارة الأساسية' : 'Core Skill'}</span>
                </p>
                {!editingSkill ? (
                  <h3 className="text-base font-bold text-slate-900 dark:text-white mt-0.5 font-display truncate">
                    {primarySkill}
                  </h3>
                ) : null}
              </div>

              {!editingSkill ? (
                <button
                  type="button"
                  onClick={() => {
                    setSkillDraft(primarySkill);
                    setEditingSkill(true);
                  }}
                  className="ios-pressable min-h-[36px] px-3 py-1 rounded-full bg-black/[0.05] dark:bg-white/[0.08] text-xs font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0"
                >
                  {isAr ? 'تغيير' : 'Edit'}
                </button>
              ) : null}
            </div>

            {editingSkill ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (skillDraft.trim()) onUpdatePrimarySkill(skillDraft.trim());
                  setEditingSkill(false);
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={skillDraft}
                  onChange={(e) => setSkillDraft(e.target.value)}
                  aria-label={isAr ? 'المهارة الأساسية' : 'Primary skill'}
                  className="flex-1 min-w-0 min-h-[40px] px-3.5 py-1.5 rounded-full bg-black/[0.04] dark:bg-black/40 border border-black/[0.08] dark:border-white/[0.12] text-sm text-slate-900 dark:text-white"
                />
                <button
                  type="submit"
                  className="ios-pressable min-h-[40px] px-4 rounded-full bg-[var(--accent-primary)] text-xs font-semibold text-white"
                >
                  {isAr ? 'حفظ' : 'Save'}
                </button>
              </form>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {isAr
                  ? `الإجمالي: ${(totalSkillMinutes / 60).toFixed(1)} س · وقت مسترد: ${savedMinutesDaily} د/يوم`
                  : `Total: ${(totalSkillMinutes / 60).toFixed(1)}h · Reclaimed: ${savedMinutesDaily}m/day`}
              </p>
            )}
          </section>

          {/* 90-Second Urge Reset */}
          <section className="ios-card rounded-[26px] p-5 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white font-display flex items-center gap-1.5">
                  <Brain className="w-4 h-4 text-[var(--accent-text)]" />
                  <span>{isAr ? 'تهدئة التشتت (90 ثانية)' : '90s Urge Reset'}</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                  {urgeActive
                    ? breathCue
                    : isAr
                      ? `تجاوزت اليوم: ${log.urgesDefeated}`
                      : `Overcome today: ${log.urgesDefeated}`}
                </p>
              </div>
              <span dir="ltr" className="text-lg font-bold font-mono tabular-nums text-[var(--accent-text)]">
                {formatTimerClock(urgeSeconds)}
              </span>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setUrgeActive((v) => !v)}
                className="ios-pressable flex-1 min-h-[40px] px-4 py-1.5 rounded-full bg-[var(--accent-primary)] text-xs font-semibold text-white whitespace-nowrap"
              >
                {isAr ? (urgeActive ? 'إيقاف' : 'تهدئة 90ث') : urgeActive ? 'Pause' : 'Start 90s'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setUrgeActive(false);
                  setUrgeSeconds(90);
                  onLogUrgeDefeated();
                }}
                className="ios-pressable min-h-[40px] px-3.5 py-1.5 rounded-full bg-black/[0.05] dark:bg-white/[0.08] text-xs font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap"
              >
                {isAr ? 'تم' : 'Done'}
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* Bottom Row: Distracting Apps & Real Projects with Collapsible + Add */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <section className="lg:col-span-5 ios-card rounded-[26px] p-5 sm:p-6 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-display flex items-center gap-2">
                <SmartphoneNfc className="w-4 h-4 text-[var(--accent-text)]" />
                <span>{isAr ? 'التطبيقات المشتتة' : 'Distracting Apps'}</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                {deletedAppsCount} / {detoxApps.length} {isAr ? 'مقيد' : 'restricted'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowAddApp((v) => !v)}
              className="ios-pressable min-h-[36px] px-3 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--accent-text)] text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isAr ? 'إضافة' : 'Add'}</span>
            </button>
          </div>

          {showAddApp ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newAppName.trim()) return;
                onAddDetoxApp(newAppName.trim());
                setNewAppName('');
                setShowAddApp(false);
              }}
              className="flex gap-2 animate-ios-enter"
            >
              <input
                type="text"
                autoFocus
                value={newAppName}
                onChange={(e) => setNewAppName(e.target.value)}
                placeholder={isAr ? 'اسم التطبيق المشتت...' : 'App name...'}
                aria-label={isAr ? 'اسم التطبيق المشتت' : 'Distracting app name'}
                className="flex-1 min-w-0 min-h-[42px] px-3.5 py-1.5 rounded-full bg-black/[0.04] dark:bg-black/40 border border-black/[0.08] dark:border-white/[0.1] text-sm text-slate-900 dark:text-white"
              />
              <button
                type="submit"
                className="ios-pressable min-h-[42px] px-4 rounded-full bg-[var(--accent-primary)] text-xs font-semibold text-white whitespace-nowrap"
              >
                {isAr ? 'حفظ' : 'Save'}
              </button>
            </form>
          ) : null}

          <ul className="ios-inset-group px-3 divide-y divide-black/[0.06] dark:divide-white/[0.06]">
            {detoxApps.map((app) => (
              <TactileCheckItem
                key={app.id}
                checked={app.deletedOrRestricted}
                label={app.name}
                onToggle={() => onToggleDetoxApp(app.id)}
                rightAction={
                  <button
                    type="button"
                    onClick={() => onDeleteDetoxApp(app.id)}
                    aria-label={`${isAr ? 'إزالة' : 'Remove'} ${app.name}`}
                    className="ios-pressable min-h-[38px] min-w-[38px] rounded-full text-slate-400 hover:text-rose-500 flex items-center justify-center shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                }
              />
            ))}
          </ul>
        </section>

        <section className="lg:col-span-7 ios-card rounded-[26px] p-5 sm:p-6 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-display flex items-center gap-2">
                <FolderGit2 className="w-4 h-4 text-[var(--accent-text)]" />
                <span>{isAr ? 'مشاريع حقيقية' : 'Real Projects'}</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {isAr ? 'اصنع مخرجات ملموسة بدلاً من الدروس العابرة' : 'Build tangible output'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowAddProject((v) => !v)}
              className="ios-pressable min-h-[36px] px-3 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--accent-text)] text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isAr ? 'مشروع' : 'Project'}</span>
            </button>
          </div>

          {showAddProject ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newProjectTitle.trim()) {
                  setProjectError(isAr ? 'اكتب اسم المشروع أولاً' : 'Enter a project title');
                  return;
                }
                setProjectError('');
                onAddProject(newProjectTitle.trim(), primarySkill.split(' ')[0] || 'Skill');
                setNewProjectTitle('');
                setShowAddProject(false);
              }}
              className="space-y-1.5 animate-ios-enter"
            >
              <div className="flex gap-2">
                <input
                  type="text"
                  autoFocus
                  value={newProjectTitle}
                  onChange={(e) => {
                    setNewProjectTitle(e.target.value);
                    if (projectError) setProjectError('');
                  }}
                  placeholder={isAr ? 'اسم المشروع العملي...' : 'Project title...'}
                  aria-label={isAr ? 'اسم المشروع الحقيقي' : 'Real project title'}
                  className="flex-1 min-w-0 min-h-[42px] px-3.5 py-1.5 rounded-full bg-black/[0.04] dark:bg-black/40 border border-black/[0.08] dark:border-white/[0.1] text-sm text-slate-900 dark:text-white"
                />
                <button
                  type="submit"
                  className="ios-pressable min-h-[42px] px-4 rounded-full bg-[var(--accent-primary)] text-xs font-semibold text-white whitespace-nowrap"
                >
                  {isAr ? 'حفظ' : 'Save'}
                </button>
              </div>
              {projectError ? <p className="text-xs text-rose-500">{projectError}</p> : null}
            </form>
          ) : null}

          <div className="space-y-2.5">
            {realProjects.map((project) => (
              <div key={project.id} className="p-4 rounded-[20px] ios-inset-group space-y-2.5">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                      {project.title}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {project.progress}%
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteProject(project.id)}
                    aria-label={`${isAr ? 'حذف المشروع' : 'Delete project'} ${project.title}`}
                    className="ios-pressable min-h-[36px] min-w-[36px] rounded-full text-slate-400 hover:text-rose-500 flex items-center justify-center shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={project.progress}
                    aria-label={project.title}
                    onChange={(e) =>
                      onUpdateProjectProgress(project.id, clampPercentage(Number(e.target.value)))
                    }
                    className="ios-slider flex-1"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateProjectProgress(project.id, project.progress === 100 ? 50 : 100)
                    }
                    className="ios-pressable min-h-[34px] px-3 rounded-full bg-white dark:bg-white/[0.08] text-xs font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0"
                  >
                    {project.progress === 100 ? (isAr ? 'إعادة' : 'Reopen') : isAr ? 'تم' : 'Done'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
