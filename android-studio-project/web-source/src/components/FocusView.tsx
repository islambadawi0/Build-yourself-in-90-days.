import React, { useEffect, useState } from 'react';
import {
  Brain,
  Check,
  FolderGit2,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SmartphoneNfc,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { AppLanguage, DailyLog, DetoxApp, RealProject } from '../types/protocol';
import { clampPercentage, formatTimerClock } from '../utils/protocol';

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

  // 60-90 min deep focus timer
  const [presetMinutes, setPresetMinutes] = useState<60 | 75 | 90>(60);
  const [secondsLeft, setSecondsLeft] = useState<number>(60 * 60);
  const [isRunning, setIsRunning] = useState(false);

  // 90-second urge surfing neurobiological wave timer
  const [urgeSeconds, setUrgeSeconds] = useState<number>(90);
  const [urgeActive, setUrgeActive] = useState(false);

  const [editingSkill, setEditingSkill] = useState(false);
  const [skillDraft, setSkillDraft] = useState(primarySkill);

  const [newAppName, setNewAppName] = useState('');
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

  return (
    <div className="space-y-6">
      {/* Top Row: Deep Focus 60-90 Min Timer + Primary High-Value Skill */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <section className="lg:col-span-7 bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs text-[var(--accent-text)] font-medium">
                {isAr
                  ? 'مارسها لمدة 60-90 دقيقة من التركيز يومياً'
                  : 'Practice 60–90 minutes of deep focus daily'}
              </p>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white font-display mt-0.5">
                {isAr ? 'جلسة التركيز العميق' : 'Deep Focus Session'}
              </h2>
            </div>

            <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#060911] border border-slate-200 dark:border-slate-800/80">
              {([60, 75, 90] as const).map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => handleSelectPreset(mins)}
                  className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-mono tabular-nums font-medium transition-colors whitespace-nowrap ${
                    presetMinutes === mins
                      ? 'bg-[var(--accent-primary)] text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {mins} {isAr ? 'د' : 'm'}
                </button>
              ))}
            </div>
          </div>

          <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-y border-slate-200 dark:border-slate-800/70">
            <div>
              <div
                data-testid="focus-timer-clock"
                dir="ltr"
                className="inline-block text-5xl sm:text-6xl font-bold font-mono tabular-nums tracking-tight text-slate-900 dark:text-white"
              >
                {formatTimerClock(secondsLeft)}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 tabular-nums">
                {isAr ? 'تركيز اليوم المسجل: ' : 'Logged today: '}
                <strong className="text-slate-900 dark:text-slate-200">
                  {log.focusMinutes} {isAr ? 'دقيقة' : 'min'}
                </strong>{' '}
                · {isAr ? 'الهدف 60–90 دقيقة' : 'Target 60–90 min'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setIsRunning((r) => !r)}
                className="min-h-[48px] px-5 py-2.5 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>{isAr ? (isRunning ? 'إيقاف مؤقت' : 'بدء الجلسة') : isRunning ? 'Pause' : 'Start'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsRunning(false);
                  setSecondsLeft(presetMinutes * 60);
                }}
                aria-label={isAr ? 'إعادة ضبط المؤقت' : 'Reset timer'}
                className="min-h-[48px] min-w-[48px] rounded-xl bg-slate-100 dark:bg-[#141D2F] hover:bg-slate-200 dark:hover:bg-[#1B263D] text-slate-700 dark:text-slate-300 flex items-center justify-center transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleCompleteNow}
                className="min-h-[48px] px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-[#141D2F] hover:bg-slate-200 dark:hover:bg-[#1B263D] border border-slate-200 dark:border-slate-700/80 text-xs font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Check className="w-4 h-4 text-[var(--accent-text)]" />
                <span>{isAr ? 'تسجيل الجلسة' : 'Log Session'}</span>
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              <span>{isAr ? 'تقدم هدف اليوم' : 'Daily Focus Goal'}</span>
              <span>
                {Math.min(100, Math.round((log.focusMinutes / 90) * 100))}%{' '}
                {isAr ? 'من 90 دقيقة' : 'of 90 min'}
              </span>
            </div>
            <div className="h-2 rounded-full bg-slate-200 dark:bg-[#060911] overflow-hidden">
              <div
                className="h-full bg-[var(--accent-primary)] transition-all duration-300"
                style={{ width: `${Math.min(100, (log.focusMinutes / 90) * 100)}%` }}
              />
            </div>
          </div>
        </section>

        {/* Single High-Value Skill + Urge Surfing 90s Reset */}
        <div className="lg:col-span-5 space-y-5">
          <section className="bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs text-slate-500 dark:text-slate-400 inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                <span>
                  {isAr ? 'اختر مهارة واحدة قيمة لتطويرها' : 'Choose one valuable skill to master'}
                </span>
              </p>
              {editingSkill ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (skillDraft.trim()) onUpdatePrimarySkill(skillDraft.trim());
                    setEditingSkill(false);
                  }}
                  className="space-y-2"
                >
                  <input
                    type="text"
                    value={skillDraft}
                    onChange={(e) => setSkillDraft(e.target.value)}
                    aria-label={isAr ? 'المهارة الأساسية' : 'Primary skill'}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#060911] border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[var(--accent-primary)]"
                  />
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-[var(--accent-primary)] text-xs font-semibold text-white"
                    >
                      {isAr ? 'حفظ المهارة' : 'Save Skill'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingSkill(false)}
                      className="min-h-[44px] px-3 py-2 rounded-xl bg-slate-100 dark:bg-[#141D2F] text-xs text-slate-700 dark:text-slate-300"
                    >
                      {isAr ? 'إلغاء' : 'Cancel'}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-snug font-display">
                    {primarySkill}
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      setSkillDraft(primarySkill);
                      setEditingSkill(true);
                    }}
                    className="min-h-[44px] px-3 py-2 rounded-xl bg-slate-100 dark:bg-[#141D2F] hover:bg-slate-200 dark:hover:bg-[#1B263D] text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap shrink-0"
                  >
                    {isAr ? 'تغيير' : 'Change'}
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 pt-4 border-t border-slate-200 dark:border-slate-800/80">
              <div className="rounded-2xl bg-slate-100 dark:bg-[#141D2F]/70 p-3.5">
                <span className="text-xs text-slate-500 dark:text-slate-400 block">
                  {isAr ? 'إجمالي التركيز' : 'Total Focus'}
                </span>
                <span className="text-xl font-bold text-slate-900 dark:text-white font-mono tabular-nums mt-1 block">
                  {(totalSkillMinutes / 60).toFixed(1)} {isAr ? 'ساعة' : 'hrs'}
                </span>
              </div>
              <div className="rounded-2xl bg-slate-100 dark:bg-[#141D2F]/70 p-3.5">
                <span className="text-xs text-slate-500 dark:text-slate-400 block">
                  {isAr ? 'وقت مسترد يومياً' : 'Time Reclaimed'}
                </span>
                <span className="text-xl font-bold text-[var(--accent-text)] font-mono tabular-nums mt-1 block">
                  {savedMinutesDaily} {isAr ? 'د' : 'm'}
                </span>
              </div>
            </div>
          </section>

          {/* Scientific 90-Second Urge Surfing Reset */}
          <section className="bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-5 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white font-display flex items-center gap-2">
                  <Brain className="w-4 h-4 text-[var(--accent-text)]" />
                  <span>
                    {isAr ? 'بروتوكول كسر موجة الرغبة (90 ثانية)' : '90-Second Urge Surfing Reset'}
                  </span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                  {urgeActive
                    ? breathCue
                    : isAr
                      ? `رغبات تم تجاوزها اليوم: ${log.urgesDefeated}`
                      : `Urges overcome today: ${log.urgesDefeated}`}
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
                className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-xs font-semibold text-white whitespace-nowrap"
              >
                {isAr
                  ? urgeActive
                    ? 'إيقاف التهدئة'
                    : 'تشتتت؟ ابدأ 90 ثانية'
                  : urgeActive
                    ? 'Pause Reset'
                    : 'Tempted? Start 90s Reset'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setUrgeActive(false);
                  setUrgeSeconds(90);
                  onLogUrgeDefeated();
                }}
                className="min-h-[44px] px-3 py-2 rounded-xl bg-slate-100 dark:bg-[#141D2F] text-xs font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap"
              >
                {isAr ? 'تجاوزتها' : 'Defeated'}
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* Bottom Row: Deleted Time-Wasting Apps + Real Projects */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <section className="lg:col-span-5 bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-5 sm:p-6 space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white font-display flex items-center gap-2">
              <SmartphoneNfc className="w-4 h-4 text-[var(--accent-text)]" />
              <span>
                {isAr ? 'التحرر من التطبيقات المستهلكة للوقت' : 'Delete Time-Wasting Apps'}
              </span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              {isAr ? 'محذوف أو مقيد:' : 'Removed / restricted:'} {deletedAppsCount}{' '}
              {isAr ? 'من' : 'of'} {detoxApps.length}
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newAppName.trim()) return;
              onAddDetoxApp(newAppName.trim());
              setNewAppName('');
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={newAppName}
              onChange={(e) => setNewAppName(e.target.value)}
              placeholder={isAr ? 'أضف تطبيقاً يستهلك وقتك...' : 'Add a distracting app...'}
              aria-label={isAr ? 'اسم التطبيق المشتت' : 'Distracting app name'}
              className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#060911] border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[var(--accent-primary)]"
            />
            <button
              type="submit"
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-xs font-semibold text-white whitespace-nowrap shrink-0"
            >
              {isAr ? 'إضافة' : 'Add'}
            </button>
          </form>

          <ul className="divide-y divide-slate-200 dark:divide-slate-800/70">
            {detoxApps.map((app) => (
              <li key={app.id} className="py-2.5 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onToggleDetoxApp(app.id)}
                  className="flex-1 min-h-[44px] flex items-center gap-3 text-start"
                >
                  <span
                    className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                      app.deletedOrRestricted
                        ? 'bg-[var(--accent-primary)] text-white'
                        : 'bg-slate-100 dark:bg-[#141D2F] border border-slate-300 dark:border-slate-700 text-transparent'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                  </span>
                  <div className="min-w-0">
                    <span
                      className={`text-sm block ${
                        app.deletedOrRestricted
                          ? 'line-through text-slate-400'
                          : 'text-slate-800 dark:text-slate-100'
                      }`}
                    >
                      {app.name}
                    </span>
                    <span className="text-xs text-slate-500 tabular-nums">
                      {isAr
                        ? app.deletedOrRestricted
                          ? 'محذوف / مقيد'
                          : 'ما زال يستهلك وقتك'
                        : app.deletedOrRestricted
                          ? 'Deleted / restricted'
                          : 'Still active'}{' '}
                      · {app.minutesSavedPerDay} {isAr ? 'د/يوم' : 'm/day'}
                    </span>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteDetoxApp(app.id)}
                  aria-label={`${isAr ? 'إزالة' : 'Remove'} ${app.name}`}
                  className="min-h-[44px] min-w-[44px] rounded-xl text-slate-400 hover:text-rose-500 flex items-center justify-center shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="lg:col-span-7 bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-5 sm:p-6 space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white font-display flex items-center gap-2">
              <FolderGit2 className="w-4 h-4 text-[var(--accent-text)]" />
              <span>
                {isAr
                  ? 'مشاريع حقيقية بدلاً من الدروس اللانهائية'
                  : 'Build Real Projects Instead of Endless Tutorials'}
              </span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {isAr
                ? 'أنشئ مخرجات ملموسة تثبت تطورك الفعلي في المهارة'
                : 'Ship real work that proves real progress'}
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newProjectTitle.trim()) {
                setProjectError(
                  isAr ? 'اكتب اسم المشروع الحقيقي أولاً' : 'Enter a project title first'
                );
                return;
              }
              setProjectError('');
              onAddProject(newProjectTitle.trim(), primarySkill.split(' ')[0] || 'Skill');
              setNewProjectTitle('');
            }}
            className="space-y-1.5"
          >
            <div className="flex gap-2">
              <input
                type="text"
                value={newProjectTitle}
                onChange={(e) => {
                  setNewProjectTitle(e.target.value);
                  if (projectError) setProjectError('');
                }}
                placeholder={
                  isAr ? 'أضف مشروعاً عملياً تنفذه الآن...' : 'Add a real project you are shipping...'
                }
                aria-label={isAr ? 'اسم المشروع الحقيقي' : 'Real project title'}
                className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#060911] border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[var(--accent-primary)]"
              />
              <button
                type="submit"
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-xs font-semibold text-white inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>{isAr ? 'مشروع' : 'Project'}</span>
              </button>
            </div>
            {projectError ? <p className="text-xs text-rose-500">{projectError}</p> : null}
          </form>

          <div className="space-y-3">
            {realProjects.map((project) => (
              <div
                key={project.id}
                className="p-4 rounded-2xl bg-slate-50 dark:bg-[#141D2F]/60 border border-slate-200 dark:border-slate-800/80 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {project.skillTag} ·{' '}
                      {isAr
                        ? project.status === 'shipped'
                          ? 'مكتمل ومنشور'
                          : 'قيد التنفيذ'
                        : project.status === 'shipped'
                          ? 'Shipped'
                          : 'In Progress'}{' '}
                      · {project.progress}%
                    </p>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                      {project.title}
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteProject(project.id)}
                    aria-label={`${isAr ? 'حذف المشروع' : 'Delete project'} ${project.title}`}
                    className="min-h-[40px] min-w-[40px] rounded-xl text-slate-400 hover:text-rose-500 flex items-center justify-center shrink-0"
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
                    style={{ accentColor: 'var(--accent-hex)' }}
                    className="flex-1 cursor-pointer"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateProjectProgress(project.id, project.progress === 100 ? 50 : 100)
                    }
                    className="min-h-[36px] px-3 rounded-xl bg-white dark:bg-[#060911] border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200 hover:border-[var(--accent-primary)] whitespace-nowrap shrink-0"
                  >
                    {isAr
                      ? project.progress === 100
                        ? 'إعادة فتح'
                        : 'إتمام 100%'
                      : project.progress === 100
                        ? 'Reopen'
                        : 'Complete'}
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
