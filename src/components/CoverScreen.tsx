import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Download, Globe } from 'lucide-react';
import { LESSON_SLIDES } from '../data/lessonSlides';
import { AppLanguage } from '../types/protocol';
import { getUiStrings } from '../utils/i18n';

interface CoverScreenProps {
  language: AppLanguage;
  onToggleLanguage: (lang: AppLanguage) => void;
  onStartProtocol: () => void;
  onOpenDeck: () => void;
}

export const CoverScreen: React.FC<CoverScreenProps> = ({
  language,
  onToggleLanguage,
  onStartProtocol,
  onOpenDeck,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const cover = LESSON_SLIDES[0];
  const isAr = language === 'ar';
  const t = getUiStrings(language);

  const pillars = isAr
    ? [
        { num: '01', title: 'ألقِ نظرة صادقة على حياتك', desc: 'تحديد ما يبقيك عالقاً وأهداف 90 يوماً' },
        { num: '02', title: 'أعد بناء انضباطك اليومي', desc: 'النوم، التخطيط الليلي، وإنجاز الأصعب أولاً' },
        { num: '03', title: 'سيطر على جسدك', desc: 'خطة تدريب، بروتين، خطوات، واستشفاء' },
        { num: '04', title: 'ابنِ مستقبلاً يتجاوز التصفح', desc: 'حذف المشتتات، مهارة واحدة، ومشاريع حقيقية' },
        { num: '05', title: 'غيّر بيئتك وعقليتك', desc: 'عقلية David Goggins، الحدود، ومراجعة كل أحد' },
      ]
    : [
        { num: '01', title: 'Take an Honest Look at Your Life', desc: 'Identify stuck habits and clear 90-day goals' },
        { num: '02', title: 'Rebuild Daily Discipline', desc: 'Sleep schedule, night-before planning, hardest task first' },
        { num: '03', title: 'Master Your Body', desc: 'Structured workouts, protein, steps, and recovery' },
        { num: '04', title: 'Build a Future Beyond Scrolling', desc: 'App detox, one valuable skill, and real projects' },
        { num: '05', title: 'Upgrade Environment & Mindset', desc: 'David Goggins toughness, boundaries, and Sunday reviews' },
      ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#060911] text-slate-900 dark:text-slate-100 flex flex-col justify-center px-4 py-8 sm:px-6 lg:px-10">
      <div className="w-full max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Visual Hero Card */}
        <div className="lg:col-span-5 rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#0D1320] flex flex-col">
          <div className="relative flex-1 min-h-[280px] lg:min-h-[380px] bg-[#060911]">
            {!imgFailed ? (
              <img
                src={cover.imageUrl}
                alt="كيف تصلح نفسك — درس حقيقي"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover object-center"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center p-8 bg-gradient-to-br from-[#0F172A] via-[#0B1120] to-[#060911]">
                <p className="text-2xl font-extrabold text-white font-display">{t.brand}</p>
              </div>
            )}
            <div className="hidden dark:block absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0D1320] to-transparent" />
          </div>

          <div className="p-6 space-y-1.5 bg-white dark:bg-[#0D1320]">
            <p className="text-xs font-medium text-[var(--accent-text)]">{t.cover.badge}</p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white leading-tight font-display">
              {t.brand}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {t.cover.desc}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-1">{t.cover.devCredit}</p>
          </div>
        </div>

        {/* Pillars Overview & Primary Actions */}
        <div className="lg:col-span-7 flex flex-col justify-between bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-6 sm:p-8 gap-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800/80 pb-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white font-display">
                  {t.cover.systemTitle}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {t.cover.systemMeta}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleLanguage(isAr ? 'en' : 'ar')}
                  className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-100 dark:bg-[#141D2F] hover:bg-slate-200 dark:hover:bg-[#1B263D] text-xs font-medium text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <Globe className="w-4 h-4 text-[var(--accent-text)]" />
                  <span>{isAr ? 'English' : 'العربية'}</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenDeck}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-100 dark:bg-[#141D2F] hover:bg-slate-200 dark:hover:bg-[#1B263D] text-xs font-medium text-slate-800 dark:text-slate-200 inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
                >
                  <BookOpen className="w-4 h-4 text-[var(--accent-text)]" />
                  <span>{t.cover.originalCards}</span>
                </button>
              </div>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-slate-800/70">
              {pillars.map((item) => (
                <div key={item.num} className="py-3.5 flex items-start gap-4">
                  <span className="font-mono text-xs font-semibold text-[var(--accent-text)] tabular-nums pt-0.5">
                    {item.num}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{item.desc}</p>
                  </div>
                  <CheckCircle2
                    className="w-4 h-4 text-slate-400 dark:text-slate-600 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={onStartProtocol}
              className="flex-1 min-h-[48px] px-6 py-3 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] active:scale-[0.99] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-all whitespace-nowrap shrink-0"
            >
              <span>{t.cover.startBtn}</span>
              {isAr ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
            </button>

            <a
              href="/how-to-fix-yourself-android-studio.zip"
              download="how-to-fix-yourself-android-studio.zip"
              className="min-h-[48px] px-5 py-3 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-100 dark:bg-[#141D2F] hover:bg-slate-200 dark:hover:bg-[#1B263D] text-slate-900 dark:text-slate-100 font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4 text-[var(--accent-text)]" />
              <span>{t.cover.downloadZip}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
