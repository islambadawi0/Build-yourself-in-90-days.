import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { LESSON_SLIDES } from '../data/lessonSlides';
import {
  APPLE_SPRINGS,
  Spring,
  VelocityTracker,
  clamp,
  projectMomentum,
  rubberband,
} from '../moments/physics';
import { sharedSoundEngine } from '../moments/sound';
import { AppLanguage, BuildSubTab, PlanSubTab, TabId } from '../types/protocol';
import { TactileSlideDots } from './TactilePrimitives';
import { TactileSwipePager } from './TactileSwipePager';

interface LessonDeckModalProps {
  language: AppLanguage;
  isOpen: boolean;
  onClose: () => void;
  onNavigateTab: (tab: TabId, subTab?: BuildSubTab | PlanSubTab) => void;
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

  const sheetRef = useRef<HTMLDivElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const ySpring = useRef(new Spring({ value: 420, target: 0, ...APPLE_SPRINGS.sheet }));
  const trackerRef = useRef(new VelocityTracker());
  const draggingRef = useRef(false);
  const startYRef = useRef(0);
  const grabBaseYRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const closingRef = useRef(false);

  const stopAnim = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  const applyTransform = (y: number) => {
    if (sheetRef.current) {
      sheetRef.current.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
    }
    if (backdropRef.current) {
      const alpha = clamp(1 - Math.max(0, y) / 480, 0.15, 1);
      backdropRef.current.style.opacity = alpha.toFixed(3);
    }
  };

  const runSpringTo = (targetY: number, initialVelocity = 0, onRest?: () => void) => {
    stopAnim();
    ySpring.current.setTarget(targetY);
    if (initialVelocity !== 0) {
      ySpring.current.velocity = initialVelocity;
    }
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      ySpring.current.step(dt);
      applyTransform(ySpring.current.value);

      if (!ySpring.current.isSettled()) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
        applyTransform(targetY);
        onRest?.();
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    if (!isOpen) {
      stopAnim();
      return;
    }
    closingRef.current = false;
    ySpring.current.snap(360);
    applyTransform(360);
    runSpringTo(0, -180);

    return () => stopAnim();
  }, [isOpen]);

  const dismissWithSpring = (velocity = 240) => {
    if (closingRef.current) return;
    closingRef.current = true;
    sharedSoundEngine.playTick(0.86);
    runSpringTo(560, Math.max(240, velocity), () => {
      closingRef.current = false;
      onClose();
    });
  };

  if (!isOpen) return null;

  const slide = LESSON_SLIDES[activeIndex];
  const hasPrev = activeIndex > 0;
  const hasNext = activeIndex < LESSON_SLIDES.length - 1;
  const title = isAr ? slide.title : slide.titleEn;
  const subtitle = isAr ? slide.subtitle : slide.subtitleEn;
  const points = isAr ? slide.points : slide.pointsEn;
  const actionLabel = isAr ? slide.actionLabel : slide.actionLabelEn;

  const handleDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    stopAnim();
    closingRef.current = false;
    draggingRef.current = true;
    startYRef.current = e.clientY;
    grabBaseYRef.current = ySpring.current.value;
    trackerRef.current.reset(0, e.clientY, performance.now());
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleDragMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const raw = grabBaseYRef.current + (e.clientY - startYRef.current);
    const nextY = raw < 0 ? rubberband(raw, 240, 0.45) : raw;
    ySpring.current.snap(nextY);
    applyTransform(nextY);
    trackerRef.current.push(0, e.clientY, performance.now());
  };

  const handleDragEnd = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    const { vy } = trackerRef.current.velocity();
    const currentY = ySpring.current.value;
    const projectedY = currentY + projectMomentum(vy, 0.994);

    if (currentY > 130 || (vy > 320 && projectedY > 170)) {
      dismissWithSpring(vy);
    } else {
      runSpringTo(0, vy);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lesson-deck-title"
    >
      {/* Dimmed Scrim (tracks sheet displacement 1:1) */}
      <div
        ref={backdropRef}
        onClick={() => dismissWithSpring(260)}
        className="fixed inset-0 bg-black/55 backdrop-blur-md transition-opacity"
        aria-hidden="true"
      />

      {/* Interactive Spring Sheet Container */}
      <div
        ref={sheetRef}
        className="relative z-10 w-full max-w-2xl ios-glass rounded-t-[32px] sm:rounded-[32px] overflow-hidden max-h-[92vh] flex flex-col will-change-transform"
      >
        {/* Interactive Grab Handle + Header (1:1 Drag-to-Dismiss Zone) */}
        <div
          onPointerDown={handleDragStart}
          onPointerMove={handleDragMove}
          onPointerUp={handleDragEnd}
          onPointerCancel={handleDragEnd}
          className="cursor-grab active:cursor-grabbing touch-none select-none shrink-0"
        >
          <div className="pt-3 flex justify-center">
            <div className="w-10 h-1.5 rounded-full bg-slate-400/50 dark:bg-white/25" />
          </div>

          <div className="flex items-center justify-between gap-4 px-5 py-3">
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
              onClick={() => dismissWithSpring(260)}
              aria-label={isAr ? 'إغلاق عرض البطاقات' : 'Close lesson cards'}
              className="ios-pressable min-h-[40px] min-w-[40px] rounded-full bg-black/[0.06] dark:bg-white/[0.1] hover:bg-black/[0.1] dark:hover:bg-white/[0.16] text-slate-700 dark:text-slate-200 flex items-center justify-center transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Step Selector Pill Strip */}
        <div className="shrink-0 px-5 pb-3 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {LESSON_SLIDES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                sharedSoundEngine.playTick(0.98 + idx * 0.03);
                setActiveIndex(idx);
              }}
              className={`ios-pressable min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                idx === activeIndex
                  ? 'bg-[var(--accent-primary)] text-white shadow-sm'
                  : 'bg-black/[0.05] dark:bg-white/[0.08] text-slate-700 dark:text-slate-300 hover:bg-black/[0.09] dark:hover:bg-white/[0.14]'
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

        {/* Scrollable & Swipeable Sheet Body */}
        <TactileSwipePager
          isRtl={isAr}
          canGoPrev={hasPrev}
          canGoNext={hasNext}
          onGoPrev={() => setActiveIndex((i) => Math.max(0, i - 1))}
          onGoNext={() => setActiveIndex((i) => Math.min(LESSON_SLIDES.length - 1, i + 1))}
          className="overflow-y-auto flex-1 min-h-0 p-5"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
            {/* Original Slide Image (object-contain ensures 100% of text edges stay uncropped) */}
            <div className="relative rounded-[22px] overflow-hidden border border-black/[0.08] dark:border-white/[0.1] bg-[#060911] mx-auto w-full flex items-center justify-center">
              {!failedSlides[slide.id] ? (
                <img
                  src={slide.imageUrl}
                  alt={title}
                  draggable={false}
                  referrerPolicy="no-referrer"
                  onError={() => setFailedSlides((prev) => ({ ...prev, [slide.id]: true }))}
                  className="w-full h-auto max-h-[440px] object-contain select-none"
                />
              ) : (
                <div className="w-full min-h-[280px] flex flex-col items-center justify-center p-6 text-center bg-slate-100 dark:bg-[#2C2C2E]">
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
                <p className="text-xs text-[var(--accent-text)] font-semibold">{subtitle}</p>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-1 font-display">
                  {title}
                </h3>
              </div>

              <ul className="ios-inset-group divide-y divide-black/[0.06] dark:divide-white/[0.08] px-3.5">
                {points.map((pt, i) => (
                  <li
                    key={i}
                    className="py-2.5 flex items-start gap-2.5 text-sm text-slate-800 dark:text-slate-100 leading-relaxed"
                  >
                    <span className="font-mono text-xs text-[var(--accent-text)] pt-0.5 tabular-nums font-semibold">
                      0{i + 1}
                    </span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => {
                  sharedSoundEngine.playSnap(true);
                  onNavigateTab(slide.targetTab, slide.targetSubTab);
                  onClose();
                }}
                className="ios-pressable w-full min-h-[46px] px-5 py-2.5 rounded-full bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shadow-sm"
              >
                <span>{actionLabel}</span>
                {isAr ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </TactileSwipePager>

        {/* Footer Pill Navigation */}
        <div className="px-5 py-3.5 border-t border-black/[0.06] dark:border-white/[0.1] bg-white/40 dark:bg-black/25 backdrop-blur-md flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            disabled={!hasPrev}
            onClick={() => {
              sharedSoundEngine.playTick(0.95);
              setActiveIndex((i) => Math.max(0, i - 1));
            }}
            className="ios-pressable min-h-[40px] px-4 py-2 rounded-full bg-white dark:bg-[#2C2C2E] border border-black/[0.06] dark:border-white/[0.1] hover:bg-slate-100 dark:hover:bg-[#3A3A3C] disabled:opacity-35 disabled:pointer-events-none text-xs font-semibold text-slate-800 dark:text-slate-100 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            {isAr ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            <span>{isAr ? 'السابق' : 'Prev'}</span>
          </button>

          <TactileSlideDots
            count={LESSON_SLIDES.length}
            activeIndex={activeIndex}
            onSelect={setActiveIndex}
          />

          <button
            type="button"
            disabled={!hasNext}
            onClick={() => {
              sharedSoundEngine.playTick(1.05);
              setActiveIndex((i) => Math.min(LESSON_SLIDES.length - 1, i + 1));
            }}
            className="ios-pressable min-h-[40px] px-4 py-2 rounded-full bg-white dark:bg-[#2C2C2E] border border-black/[0.06] dark:border-white/[0.1] hover:bg-slate-100 dark:hover:bg-[#3A3A3C] disabled:opacity-35 disabled:pointer-events-none text-xs font-semibold text-slate-800 dark:text-slate-100 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <span>{isAr ? 'التالي' : 'Next'}</span>
            {isAr ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
};
