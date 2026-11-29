import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { LESSON_SLIDES } from '../data/lessonSlides';
import { AppLanguage, MindsetSubTab, TabId } from '../types/protocol';

interface LessonDeckModalProps {
  language: AppLanguage;
  isOpen: boolean;
  onClose: () => void;
  onNavigateTab: (tab: TabId, subTab?: MindsetSubTab) => void;
}

export const LessonDeckModal: React.FC<LessonDeckModalProps> = ({
  language,
  isOpen,
  onClose,
  onNavigateTab,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedSlides, setFailedSlides] = useState<Record<string, boolean>>({});
  const isAr = language === 'ar';

  if (!isOpen) return null;

  const slide = LESSON_SLIDES[activeIndex];
  const hasPrev = activeIndex > 0;
  const hasNext = activeIndex < LESSON_SLIDES.length - 1;
  const title = isAr ? slide.title : slide.titleEn;
  const subtitle = isAr ? slide.subtitle : slide.subtitleEn;
  const points = isAr ? slide.points : slide.pointsEn;
  const actionLabel = isAr ? slide.actionLabel : slide.actionLabelEn;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lesson-deck-title"
    >
      <div className="w-full max-w-2xl bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800 rounded-t-3xl sm:rounded-3xl overflow-hidden max-h-[92vh] flex flex-col">
        {/* Grab handle on mobile + Header */}
        <div className="sm:hidden pt-2.5 flex justify-center">
          <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700" />
        </div>

        <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-slate-200 dark:border-slate-800/80">
          <div className="min-w-0">
            <h2
              id="lesson-deck-title"
              className="text-base font-bold text-slate-900 dark:text-white truncate font-display"
            >
              {isAr ? 'البطاقات الأصلية للدرس' : 'Original Lesson Cards'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {isAr
                ? `بطاقة ${activeIndex + 1} من ${LESSON_SLIDES.length}`
                : `Card ${activeIndex + 1} of ${LESSON_SLIDES.length}`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isAr ? 'إغلاق عرض البطاقات' : 'Close lesson cards'}
            className="min-h-[44px] min-w-[44px] rounded-xl bg-slate-100 dark:bg-[#141D2F] hover:bg-slate-200 dark:hover:bg-[#1B263D] text-slate-700 dark:text-slate-300 flex items-center justify-center transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="overflow-y-auto p-5 space-y-5">
          {/* Step Selector Strip */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {LESSON_SLIDES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  idx === activeIndex
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'bg-slate-100 dark:bg-[#141D2F] text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-[#1B263D]'
                }`}
              >
                {s.stepNumber === 0
                  ? isAr
                    ? 'الغلاف'
                    : 'Cover'
                  : isAr
                    ? `الخطوة ${s.stepNumber}`
                    : `Step ${s.stepNumber}`}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
            {/* Original Slide Image */}
            <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-[#060911] aspect-[3/4] max-h-[380px] mx-auto w-full">
              {!failedSlides[slide.id] ? (
                <img
                  src={slide.imageUrl}
                  alt={title}
                  referrerPolicy="no-referrer"
                  onError={() => setFailedSlides((prev) => ({ ...prev, [slide.id]: true }))}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-slate-100 dark:bg-[#0E1628]">
                  <p className="text-base font-bold text-slate-900 dark:text-white font-display">
                    {title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">{subtitle}</p>
                </div>
              )}
            </div>

            {/* Actionable Breakdown */}
            <div className="space-y-4">
              <div>
                <p className="text-xs text-[var(--accent-text)] font-medium">{subtitle}</p>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-1 font-display">
                  {title}
                </h3>
              </div>

              <ul className="space-y-2.5 border-t border-slate-200 dark:border-slate-800/80 pt-3">
                {points.map((pt, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200 leading-relaxed"
                  >
                    <span className="font-mono text-xs text-[var(--accent-text)] pt-1 tabular-nums">
                      0{i + 1}
                    </span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => {
                  onNavigateTab(slide.targetTab, slide.targetSubTab);
                  onClose();
                }}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                <span>{actionLabel}</span>
                {isAr ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        {/* Footer Controls */}
        <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800/80 bg-slate-50 dark:bg-[#0A0F1A] flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={!hasPrev}
            onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-white dark:bg-[#141D2F] border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-[#1B263D] disabled:opacity-40 disabled:pointer-events-none text-xs font-medium text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            {isAr ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            <span>{isAr ? 'السابق' : 'Prev'}</span>
          </button>

          <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            {activeIndex + 1} / {LESSON_SLIDES.length}
          </span>

          <button
            type="button"
            disabled={!hasNext}
            onClick={() => setActiveIndex((i) => Math.min(LESSON_SLIDES.length - 1, i + 1))}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-white dark:bg-[#141D2F] border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-[#1B263D] disabled:opacity-40 disabled:pointer-events-none text-xs font-medium text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <span>{isAr ? 'التالي' : 'Next'}</span>
            {isAr ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
};
