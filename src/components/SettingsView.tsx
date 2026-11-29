import React, { useRef, useState } from 'react';
import {
  Check,
  Code2,
  Download,
  Globe,
  Monitor,
  Moon,
  Palette,
  RotateCcw,
  Sun,
  Type,
  Upload,
} from 'lucide-react';
import {
  AccentColorId,
  AppLanguage,
  AppPreferences,
  CustomFontId,
  ThemeMode,
} from '../types/protocol';
import { getUiStrings } from '../utils/i18n';

interface SettingsViewProps {
  preferences: AppPreferences;
  protocolDay: number;
  onUpdatePreferences: (patch: Partial<AppPreferences>) => void;
  onExportJson: () => void;
  onImportJson: (raw: string) => boolean;
  onResetProtocol: () => void;
}

const ACCENT_OPTIONS: Array<{
  id: AccentColorId;
  labelAr: string;
  labelEn: string;
  swatchHex: string;
}> = [
  { id: 'cobalt', labelAr: 'أزرق ليلي', labelEn: 'Midnight Cobalt', swatchHex: '#2563EB' },
  { id: 'emerald', labelAr: 'زمردي', labelEn: 'Emerald', swatchHex: '#059669' },
  { id: 'amber', labelAr: 'عنبر ذهبي', labelEn: 'Amber', swatchHex: '#D97706' },
  { id: 'crimson', labelAr: 'قرمزي', labelEn: 'Crimson', swatchHex: '#DC2626' },
  { id: 'indigo', labelAr: 'نيلي عميق', labelEn: 'Indigo', swatchHex: '#4F46E5' },
  { id: 'steel', labelAr: 'سماوي فولاذي', labelEn: 'Steel Cyan', swatchHex: '#0284C7' },
];

const FONT_OPTIONS: Array<{
  id: CustomFontId;
  labelAr: string;
  labelEn: string;
  sampleStyle: string;
}> = [
  {
    id: 'cairo',
    labelAr: 'Cairo + IBM Plex (افتراضي حاد)',
    labelEn: 'Cairo + IBM Plex Sans',
    sampleStyle: '"Cairo", "IBM Plex Sans Arabic", sans-serif',
  },
  {
    id: 'tajawal',
    labelAr: 'Tajawal + DM Sans (عصري مرن)',
    labelEn: 'Tajawal + DM Sans',
    sampleStyle: '"Tajawal", "DM Sans", sans-serif',
  },
  {
    id: 'readex',
    labelAr: 'Readex Pro + Jakarta (هندسي)',
    labelEn: 'Readex Pro + Plus Jakarta',
    sampleStyle: '"Readex Pro", "Plus Jakarta Sans", sans-serif',
  },
];

export const SettingsView: React.FC<SettingsViewProps> = ({
  preferences,
  protocolDay,
  onUpdatePreferences,
  onExportJson,
  onImportJson,
  onResetProtocol,
}) => {
  const t = getUiStrings(preferences.language).settings;
  const isAr = preferences.language === 'ar';

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importStatus, setImportStatus] = useState<'idle' | 'ok' | 'err'>('idle');
  const [confirmReset, setConfirmReset] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = onImportJson(String(reader.result ?? ''));
      setImportStatus(ok ? 'ok' : 'err');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <section className="bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-5 sm:p-6 space-y-1">
        <p className="text-xs font-medium text-[var(--accent-text)] tabular-nums">
          {isAr ? `اليوم ${protocolDay} من 90` : `Day ${protocolDay} of 90`}
        </p>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white font-display">
          {t.title}
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">{t.subtitle}</p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Language & Appearance */}
        <div className="lg:col-span-6 space-y-5">
          {/* Language Switcher */}
          <section className="bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-5 sm:p-6 space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-display flex items-center gap-2">
                <Globe className="w-4 h-4 text-[var(--accent-text)]" />
                <span>{t.languageTitle}</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{t.languageDesc}</p>
            </div>

            <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-slate-100 dark:bg-[#060911] border border-slate-200 dark:border-slate-800/80">
              {(['ar', 'en'] as AppLanguage[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => onUpdatePreferences({ language: lang })}
                  className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap ${
                    preferences.language === lang
                      ? 'bg-[var(--accent-primary)] text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {lang === 'ar' ? 'العربية (RTL)' : 'English (LTR)'}
                </button>
              ))}
            </div>
          </section>

          {/* Appearance Mode */}
          <section className="bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-5 sm:p-6 space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-display flex items-center gap-2">
                <Sun className="w-4 h-4 text-[var(--accent-text)]" />
                <span>{t.appearanceTitle}</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {t.appearanceDesc}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 p-1 rounded-2xl bg-slate-100 dark:bg-[#060911] border border-slate-200 dark:border-slate-800/80">
              {(
                [
                  { id: 'dark', label: t.themes.dark, Icon: Moon },
                  { id: 'light', label: t.themes.light, Icon: Sun },
                  { id: 'system', label: t.themes.system, Icon: Monitor },
                ] as Array<{ id: ThemeMode; label: string; Icon: React.ComponentType<{ className?: string }> }>
              ).map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => onUpdatePreferences({ themeMode: id })}
                  className={`min-h-[44px] px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                    preferences.themeMode === id
                      ? 'bg-[var(--accent-primary)] text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </section>

          {/* Dynamic Color Picker */}
          <section className="bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-5 sm:p-6 space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-display flex items-center gap-2">
                <Palette className="w-4 h-4 text-[var(--accent-text)]" />
                <span>{t.dynamicColorTitle}</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {t.dynamicColorDesc}
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                onUpdatePreferences({ dynamicAutoColor: !preferences.dynamicAutoColor })
              }
              className="w-full min-h-[48px] px-4 py-3 rounded-2xl bg-slate-100 dark:bg-[#141D2F] hover:bg-slate-200 dark:hover:bg-[#1B263D] flex items-center justify-between gap-3 text-start transition-colors"
            >
              <div className="min-w-0">
                <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 block">
                  {t.autoDynamicLabel}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400 block mt-0.5">
                  {t.autoDynamicHint}
                </span>
              </div>
              <span
                className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                  preferences.dynamicAutoColor
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'bg-slate-300 dark:bg-slate-800 text-transparent'
                }`}
              >
                <Check className="w-4 h-4" />
              </span>
            </button>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {ACCENT_OPTIONS.map((opt) => {
                const selected = !preferences.dynamicAutoColor && preferences.accentColor === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      onUpdatePreferences({ accentColor: opt.id, dynamicAutoColor: false })
                    }
                    className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-medium flex items-center gap-2 transition-colors whitespace-nowrap ${
                      selected
                        ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-slate-900 dark:text-white'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#060911] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#141D2F]'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full shrink-0"
                      style={{ backgroundColor: opt.swatchHex }}
                      aria-hidden="true"
                    />
                    <span className="truncate">{isAr ? opt.labelAr : opt.labelEn}</span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Custom Font, Backup & Developer Credit */}
        <div className="lg:col-span-6 space-y-5">
          {/* Custom Font */}
          <section className="bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-5 sm:p-6 space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-display flex items-center gap-2">
                <Type className="w-4 h-4 text-[var(--accent-text)]" />
                <span>{t.fontTitle}</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{t.fontDesc}</p>
            </div>

            <div className="space-y-2">
              {FONT_OPTIONS.map((font) => {
                const selected = preferences.customFont === font.id;
                return (
                  <button
                    key={font.id}
                    type="button"
                    onClick={() => onUpdatePreferences({ customFont: font.id })}
                    style={{ fontFamily: font.sampleStyle }}
                    className={`w-full min-h-[52px] px-4 py-3 rounded-2xl border flex items-center justify-between gap-3 text-start transition-colors ${
                      selected
                        ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-slate-900 dark:text-white'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#060911] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#141D2F]'
                    }`}
                  >
                    <span className="text-sm font-semibold">
                      {isAr ? font.labelAr : font.labelEn}
                    </span>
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

            <p className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#060911] border border-slate-200 dark:border-slate-800/80 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed tabular-nums">
              {t.fontPreview}
            </p>
          </section>

          {/* Data Backup & Android Studio Export */}
          <section className="bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-5 sm:p-6 space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-display">
                {t.dataTitle}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{t.dataDesc}</p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={onExportJson}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-100 dark:bg-[#141D2F] hover:bg-slate-200 dark:hover:bg-[#1B263D] text-xs font-semibold text-slate-800 dark:text-slate-100 inline-flex items-center gap-2 whitespace-nowrap"
              >
                <Download className="w-4 h-4 text-[var(--accent-text)]" />
                <span>{t.exportJson}</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-100 dark:bg-[#141D2F] hover:bg-slate-200 dark:hover:bg-[#1B263D] text-xs font-semibold text-slate-800 dark:text-slate-100 inline-flex items-center gap-2 whitespace-nowrap"
              >
                <Upload className="w-4 h-4 text-[var(--accent-text)]" />
                <span>{t.importJson}</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={handleFileChange}
                className="hidden"
              />

              <a
                href="/how-to-fix-yourself-android-studio.zip"
                download="how-to-fix-yourself-android-studio.zip"
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-xs font-semibold text-white inline-flex items-center gap-2 whitespace-nowrap transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>{t.downloadZip}</span>
              </a>
            </div>

            {importStatus === 'ok' ? (
              <p className="text-xs text-emerald-600 dark:text-emerald-400">{t.importSuccess}</p>
            ) : importStatus === 'err' ? (
              <p className="text-xs text-rose-600 dark:text-rose-400">{t.importError}</p>
            ) : null}

            <div className="pt-2 border-t border-slate-200 dark:border-slate-800/80">
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t.resetBtn}</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetProtocol();
                      setConfirmReset(false);
                    }}
                    className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-rose-600 text-xs font-semibold text-white"
                  >
                    {t.resetConfirm}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="min-h-[40px] px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-[#141D2F] text-xs text-slate-700 dark:text-slate-300"
                  >
                    {t.cancel}
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* Developer Attribution Card: Eslam Badawy */}
          <section className="bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-5 sm:p-6 space-y-2">
            <p className="text-xs font-medium text-[var(--accent-text)] inline-flex items-center gap-1.5">
              <Code2 className="w-3.5 h-3.5" />
              <span>{t.developerTitle}</span>
            </p>
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white font-display">
              {t.developerName}
            </h3>
            <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.developerRole}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {t.developerNote}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};
