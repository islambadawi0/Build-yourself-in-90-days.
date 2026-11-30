import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Download,
  Globe,
  Info,
  Moon,
  Sun,
  UserCheck,
} from 'lucide-react';
import { LESSON_SLIDES } from '../data/lessonSlides';
import { MATERIALS, Spring, squash } from '../moments/physics';
import { sharedSoundEngine } from '../moments/sound';
import { AppLanguage, ThemeMode } from '../types/protocol';
import { getUiStrings } from '../utils/i18n';
import { TactileBellButton, TactileRippleButton } from './TactilePrimitives';

interface CoverScreenProps {
  language: AppLanguage;
  isDark: boolean;
  soundEnabled: boolean;
  googleUserEmail?: string | null;
  googleSigningIn?: boolean;
  googleAuthError?: string | null;
  onToggleSound: () => void;
  onToggleLanguage: (lang: AppLanguage) => void;
  onToggleTheme: (mode: ThemeMode) => void;
  onStartAsGuest: () => void;
  onGoogleSignIn: () => Promise<void>;
  onOpenDeck: () => void;
}

export const GoogleSignInButton: React.FC<{
  label: string;
  disabled?: boolean;
  onClick: () => void;
  className?: string;
}> = ({ label, disabled = false, onClick, className = '' }) => (
  <button
    type="button"
    disabled={disabled}
    onClick={onClick}
    className={`gsi-material-button ${className}`}
  >
    <div className="gsi-material-button-state" />
    <div className="gsi-material-button-content-wrapper">
      <div className="gsi-material-button-icon">
        <svg
          version="1.1"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 48 48"
          style={{ display: 'block', width: '20px', height: '20px' }}
          aria-hidden="true"
        >
          <path
            fill="#EA4335"
            d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
          />
          <path
            fill="#4285F4"
            d="M46.98 24.55c0-.79-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
          />
          <path
            fill="#FBBC05"
            d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
          />
          <path
            fill="#34A853"
            d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
          />
          <path fill="none" d="M0 0h48v48H0z" />
        </svg>
      </div>
      <span className="gsi-material-button-contents">{label}</span>
    </div>
  </button>
);

export const CoverScreen: React.FC<CoverScreenProps> = ({
  language,
  isDark,
  soundEnabled,
  googleUserEmail,
  googleSigningIn = false,
  googleAuthError,
  onToggleSound,
  onToggleLanguage,
  onToggleTheme,
  onStartAsGuest,
  onGoogleSignIn,
  onOpenDeck,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const cover = LESSON_SLIDES[0];
  const isAr = language === 'ar';
  const t = getUiStrings(language);

  const crestRef = useRef<HTMLButtonElement | null>(null);
  const crestSpring = useRef(
    new Spring({ value: 0, target: 0, ...MATERIALS.rubber, omega: 20, zeta: 0.28 })
  );
  const rotSpring = useRef(
    new Spring({ value: 0, target: 0, ...MATERIALS.taut, omega: 28, zeta: 0.22 })
  );

  const pulseCrest = () => {
    sharedSoundEngine.playSquash(0.8);
    crestSpring.current.impulse(2.8);
    rotSpring.current.impulse(160);
  };

  useEffect(() => {
    let rafId: number | null = null;
    let last = performance.now();
    crestSpring.current.impulse(1.6);

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      crestSpring.current.step(dt);
      rotSpring.current.step(dt);

      if (crestRef.current) {
        const { sx, sy } = squash(crestSpring.current.value);
        crestRef.current.style.transform = `scale(${sx.toFixed(3)}, ${sy.toFixed(3)}) rotate(${(rotSpring.current.value * 0.08).toFixed(2)}deg)`;
      }
      if (!crestSpring.current.isSettled() || !rotSpring.current.isSettled()) {
        rafId = requestAnimationFrame(tick);
      } else {
        if (crestRef.current) crestRef.current.style.transform = '';
        rafId = null;
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  const essentials = isAr
    ? [
        'انضباط يومي واضح بدون انتظار الحافز',
        'الصلوات والقرآن والأذكار في مساحة هادئة',
        'تركيز عميق 60–90 دقيقة بلا تشتيت',
      ]
    : [
        'Clear daily discipline without chasing motivation',
        'Prayers, Quran, and Adhkar in one serene space',
        '60–90 minute deep focus free from distractions',
      ];

  return (
    <div className="min-h-screen ios-ambient-bg text-slate-900 dark:text-white flex flex-col justify-center px-4 py-6 sm:px-6 lg:px-10">
      <div className="w-full max-w-4xl mx-auto space-y-6">
        {/* Top Utility Strip */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              ref={crestRef}
              type="button"
              onClick={pulseCrest}
              aria-label={isAr ? 'نبض البروتوكول' : 'Pulse emblem'}
              className="ios-pressable w-11 h-11 rounded-[15px] bg-[var(--accent-primary)] text-white flex items-center justify-center shadow-sm cursor-pointer shrink-0"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 3v18" />
                <path d="M5 10l7-7 7 7" />
                <circle cx="12" cy="17" r="2.2" fill="currentColor" stroke="none" />
              </svg>
            </button>
            <span className="text-base font-extrabold text-slate-900 dark:text-white font-display truncate">
              {t.brand}
            </span>
          </div>

          <div className="ios-glass-pill rounded-full p-1 flex items-center gap-1 shrink-0">
            <TactileBellButton
              enabled={soundEnabled}
              onToggle={onToggleSound}
              ariaLabel={isAr ? 'تبديل الصوت الفيزيائي' : 'Toggle tactile audio'}
            />
            <button
              type="button"
              onClick={() => {
                sharedSoundEngine.playTick(1.0);
                onToggleTheme(isDark ? 'light' : 'dark');
              }}
              aria-label={isAr ? 'تبديل المظهر' : 'Toggle theme'}
              className="ios-pressable min-h-[40px] min-w-[40px] px-2.5 rounded-full bg-white/80 dark:bg-[#2C2C2E]/85 hover:bg-white dark:hover:bg-[#3A3A3C] text-slate-700 dark:text-slate-200 inline-flex items-center justify-center transition-colors"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => {
                sharedSoundEngine.playTick(1.08);
                onToggleLanguage(isAr ? 'en' : 'ar');
              }}
              className="ios-pressable min-h-[40px] px-3.5 py-1.5 rounded-full bg-white/80 dark:bg-[#2C2C2E]/85 hover:bg-white dark:hover:bg-[#3A3A3C] text-xs font-semibold text-slate-800 dark:text-slate-100 inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Globe className="w-4 h-4 text-[var(--accent-text)]" />
              <span>{isAr ? 'English' : 'العربية'}</span>
            </button>
          </div>
        </div>

        {/* Calm Hero Card */}
        <div className="ios-card-hero rounded-[32px] p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          <div className="lg:col-span-5 rounded-[22px] overflow-hidden bg-black/80 flex items-center justify-center">
            {!imgFailed ? (
              <img
                src={cover.imageUrl}
                alt={t.brand}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-auto max-h-[340px] object-contain"
              />
            ) : (
              <div className="w-full min-h-[240px] flex items-center justify-center p-8 bg-[#1C1C1E]">
                <p className="text-2xl font-extrabold text-white font-display">{t.brand}</p>
              </div>
            )}
          </div>

          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[var(--accent-text)]">{t.cover.badge}</p>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white leading-tight font-display">
                {t.cover.systemTitle}
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {t.cover.desc}
              </p>
            </div>

            <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-200">
              {essentials.map((line, i) => (
                <li key={i} className="flex items-center gap-3">
                  <span className="font-mono text-xs font-bold text-[var(--accent-text)] tabular-nums">
                    0{i + 1}
                  </span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>

            <div className="space-y-3 pt-1">
              <div className="flex flex-col gap-2.5">
                <TactileRippleButton
                  soundMode="snap"
                  onClick={onStartAsGuest}
                  className="ios-pressable w-full min-h-[48px] px-5 py-3 rounded-full bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shadow-sm"
                >
                  <UserCheck className="w-4 h-4 shrink-0" />
                  <span>{t.cover.startBtn}</span>
                  {isAr ? <ArrowLeft className="w-4 h-4 shrink-0" /> : <ArrowRight className="w-4 h-4 shrink-0" />}
                </TactileRippleButton>

                <GoogleSignInButton
                  disabled={googleSigningIn}
                  onClick={() => {
                    sharedSoundEngine.playTick(1.04);
                    void onGoogleSignIn();
                  }}
                  label={
                    googleSigningIn
                      ? t.cover.googleLoading
                      : googleUserEmail
                        ? isAr
                          ? `متابعة (${googleUserEmail.split('@')[0]})`
                          : `Continue (${googleUserEmail.split('@')[0]})`
                        : t.cover.googleBtn
                  }
                  className="w-full"
                />
              </div>

              {googleAuthError ? (
                <div className="p-3 rounded-[16px] bg-rose-500/10 border border-rose-500/30 flex items-start gap-2 text-xs text-rose-700 dark:text-rose-300">
                  <Info className="w-4 h-4 shrink-0 mt-0.5" />
                  <p>{googleAuthError}</p>
                </div>
              ) : (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t.cover.googleNotice}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-black/[0.06] dark:border-white/[0.08]">
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href="/how-to-fix-yourself-android-studio.zip"
                    download="how-to-fix-yourself-android-studio.zip"
                    className="ios-pressable min-h-[40px] px-4 py-2 rounded-full bg-black/[0.05] dark:bg-white/[0.08] hover:bg-black/[0.09] dark:hover:bg-white/[0.14] text-slate-800 dark:text-slate-200 font-semibold text-xs inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
                  >
                    <Download className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                    <span>{t.cover.downloadZip}</span>
                  </a>

                  <button
                    type="button"
                    onClick={onOpenDeck}
                    className="ios-pressable min-h-[40px] px-4 py-2 rounded-full bg-black/[0.05] dark:bg-white/[0.08] hover:bg-black/[0.09] dark:hover:bg-white/[0.14] text-slate-800 dark:text-slate-200 font-semibold text-xs inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                    <span>{t.cover.originalCards}</span>
                  </button>
                </div>

                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {t.cover.devCredit}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
