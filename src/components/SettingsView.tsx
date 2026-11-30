import React, { useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Cloud,
  CloudDownload,
  CloudUpload,
  Code2,
  Download,
  Globe,
  LogOut,
  Monitor,
  Moon,
  Palette,
  Sun,
  Trash2,
  Upload,
  Volume2,
} from 'lucide-react';
import {
  AccentColorId,
  AppLanguage,
  AppPreferences,
  CustomFontId,
  ThemeMode,
} from '../types/protocol';
import { getUiStrings } from '../utils/i18n';
import { GoogleSignInButton } from './CoverScreen';
import {
  IosPageHeader,
  TactileSegmentedTabs,
  TactileStretchToggle,
  TactileSwipeConfirm,
} from './TactilePrimitives';

interface SettingsViewProps {
  preferences: AppPreferences;
  protocolDay: number;
  googleUser?: { displayName: string | null; email: string | null; photoURL: string | null } | null;
  hasDriveToken?: boolean;
  cloudBackupModified?: string | null;
  cloudBusy?: boolean;
  cloudMessage?: { kind: 'ok' | 'err'; text: string } | null;
  onUpdatePreferences: (patch: Partial<AppPreferences>) => void;
  onExportJson: () => void;
  onImportJson: (raw: string) => boolean;
  onResetProtocol: () => void;
  onGoogleSignIn?: () => Promise<void>;
  onGoogleSignOut?: () => Promise<void>;
  onCloudSaveRequest?: () => void;
  onCloudRestoreRequest?: () => void;
  onCloudDeleteRequest?: () => void;
  onOpenSplash?: () => void;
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
    labelAr: 'Cairo + IBM Plex',
    labelEn: 'Cairo + IBM Plex Sans',
    sampleStyle: '"Cairo", "IBM Plex Sans Arabic", sans-serif',
  },
  {
    id: 'tajawal',
    labelAr: 'Tajawal + DM Sans',
    labelEn: 'Tajawal + DM Sans',
    sampleStyle: '"Tajawal", "DM Sans", sans-serif',
  },
  {
    id: 'readex',
    labelAr: 'Readex Pro + Jakarta',
    labelEn: 'Readex Pro + Plus Jakarta',
    sampleStyle: '"Readex Pro", "Plus Jakarta Sans", sans-serif',
  },
];

export const SettingsView: React.FC<SettingsViewProps> = ({
  preferences,
  protocolDay,
  googleUser,
  hasDriveToken = false,
  cloudBackupModified,
  cloudBusy = false,
  cloudMessage,
  onUpdatePreferences,
  onExportJson,
  onImportJson,
  onResetProtocol,
  onGoogleSignIn,
  onGoogleSignOut,
  onCloudSaveRequest,
  onCloudRestoreRequest,
  onCloudDeleteRequest,
  onOpenSplash,
}) => {
  const t = getUiStrings(preferences.language).settings;
  const isAr = preferences.language === 'ar';

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importStatus, setImportStatus] = useState<'idle' | 'ok' | 'err'>('idle');
  const [showStyleAdvanced, setShowStyleAdvanced] = useState(false);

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
    <div className="space-y-5">
      <IosPageHeader
        eyebrow={isAr ? `اليوم ${protocolDay} من 90` : `Day ${protocolDay} of 90`}
        title={t.title}
        subtitle={t.subtitle}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left: Unified Preferences & Appearance Card */}
        <section className="lg:col-span-6 ios-card rounded-[26px] p-5 sm:p-6 space-y-5">
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white font-display flex items-center gap-2">
              <Globe className="w-4 h-4 text-[var(--accent-text)]" />
              <span>{t.languageTitle}</span>
            </h3>
            <TactileSegmentedTabs
              fullWidth
              ariaLabel={t.languageTitle}
              value={preferences.language}
              onChange={(lang) => onUpdatePreferences({ language: lang as AppLanguage })}
              options={[
                { id: 'ar', label: 'العربية' },
                { id: 'en', label: 'English' },
              ]}
            />
          </div>

          <div className="space-y-3 pt-2 border-t border-black/[0.06] dark:border-white/[0.08]">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white font-display flex items-center gap-2">
              <Sun className="w-4 h-4 text-[var(--accent-text)]" />
              <span>{t.appearanceTitle}</span>
            </h3>
            <TactileSegmentedTabs
              fullWidth
              ariaLabel={t.appearanceTitle}
              value={preferences.themeMode}
              onChange={(mode) => onUpdatePreferences({ themeMode: mode as ThemeMode })}
              options={[
                { id: 'dark', label: t.themes.dark, icon: <Moon className="w-4 h-4" /> },
                { id: 'light', label: t.themes.light, icon: <Sun className="w-4 h-4" /> },
                { id: 'system', label: t.themes.system, icon: <Monitor className="w-4 h-4" /> },
              ]}
            />
          </div>

          <button
            type="button"
            onClick={() =>
              onUpdatePreferences({ soundEnabled: !(preferences.soundEnabled ?? false) })
            }
            className="ios-pressable w-full min-h-[50px] px-4 py-3 ios-inset-group flex items-center justify-between gap-3 text-start"
          >
            <span className="flex items-center gap-2.5 text-sm font-semibold text-slate-900 dark:text-white">
              <Volume2 className="w-4 h-4 text-[var(--accent-text)]" />
              <span>{t.soundLabel}</span>
            </span>
            <TactileStretchToggle checked={Boolean(preferences.soundEnabled)} size="sm" />
          </button>

          {/* Collapsible Color & Font Customization */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setShowStyleAdvanced((v) => !v)}
              className="ios-pressable w-full min-h-[46px] px-4 py-2.5 ios-inset-group flex items-center justify-between gap-3 text-start"
            >
              <span className="flex items-center gap-2.5 text-sm font-semibold text-slate-900 dark:text-white">
                <Palette className="w-4 h-4 text-[var(--accent-text)]" />
                <span>{t.dynamicColorTitle}</span>
              </span>
              {showStyleAdvanced ? (
                <ChevronUp className="w-4 h-4 text-slate-500" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-500" />
              )}
            </button>

            {showStyleAdvanced ? (
              <div className="mt-3 space-y-4 pt-3 border-t border-black/[0.06] dark:border-white/[0.08] animate-ios-enter">
                <button
                  type="button"
                  onClick={() =>
                    onUpdatePreferences({ dynamicAutoColor: !preferences.dynamicAutoColor })
                  }
                  className="ios-pressable w-full min-h-[46px] px-4 py-2.5 ios-inset-group flex items-center justify-between gap-3 text-start"
                >
                  <span className="text-xs font-semibold text-slate-900 dark:text-white">
                    {t.autoDynamicLabel}
                  </span>
                  <TactileStretchToggle checked={preferences.dynamicAutoColor} size="sm" />
                </button>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {ACCENT_OPTIONS.map((opt) => {
                    const selected =
                      !preferences.dynamicAutoColor && preferences.accentColor === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          onUpdatePreferences({ accentColor: opt.id, dynamicAutoColor: false })
                        }
                        className={`ios-pressable min-h-[40px] px-3 py-1.5 rounded-full border text-xs font-semibold flex items-center gap-2 whitespace-nowrap ${
                          selected
                            ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-slate-900 dark:text-white'
                            : 'border-black/[0.06] dark:border-white/[0.08] bg-black/[0.04] dark:bg-[#2C2C2E] text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        <span
                          className="w-3 h-3 rounded-full shrink-0"
                          style={{ backgroundColor: opt.swatchHex }}
                          aria-hidden="true"
                        />
                        <span className="truncate">{isAr ? opt.labelAr : opt.labelEn}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="ios-inset-group divide-y divide-black/[0.06] dark:divide-white/[0.08]">
                  {FONT_OPTIONS.map((font) => {
                    const selected = preferences.customFont === font.id;
                    return (
                      <button
                        key={font.id}
                        type="button"
                        onClick={() => onUpdatePreferences({ customFont: font.id })}
                        style={{ fontFamily: font.sampleStyle }}
                        className={`ios-pressable w-full min-h-[46px] px-4 py-2.5 flex items-center justify-between gap-3 text-start ${
                          selected
                            ? 'bg-[var(--accent-soft)] text-slate-900 dark:text-white'
                            : 'text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        <span className="text-sm font-semibold">
                          {isAr ? font.labelAr : font.labelEn}
                        </span>
                        <span
                          className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                            selected
                              ? 'bg-[var(--accent-primary)] text-white'
                              : 'bg-black/[0.08] dark:bg-white/[0.12] text-transparent'
                          }`}
                        >
                          <Check className="w-3 h-3" />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>
        </section>

        {/* Right: Google Sync + Android Studio Download & Data */}
        <div className="lg:col-span-6 space-y-4">
          {/* Google Sync */}
          <section className="ios-card rounded-[26px] p-5 sm:p-6 space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-display flex items-center gap-2">
                <Cloud className="w-4 h-4 text-[var(--accent-text)]" />
                <span>{t.cloudTitle}</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{t.cloudDesc}</p>
            </div>

            {googleUser ? (
              <div className="p-3.5 rounded-[18px] ios-inset-group flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {googleUser.photoURL ? (
                    <img
                      src={googleUser.photoURL}
                      alt={googleUser.displayName ?? 'Google'}
                      referrerPolicy="no-referrer"
                      className="w-9 h-9 rounded-full object-cover shrink-0"
                    />
                  ) : (
                    <span className="w-9 h-9 rounded-full bg-[var(--accent-soft)] text-[var(--accent-text)] font-bold text-sm flex items-center justify-center shrink-0">
                      {(googleUser.displayName ?? googleUser.email ?? 'G')[0].toUpperCase()}
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                      {googleUser.displayName ?? googleUser.email}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {googleUser.email}
                    </p>
                  </div>
                </div>
                {onGoogleSignOut ? (
                  <button
                    type="button"
                    disabled={cloudBusy}
                    onClick={() => void onGoogleSignOut()}
                    className="ios-pressable min-h-[36px] px-3 py-1 rounded-full bg-black/[0.06] dark:bg-white/[0.08] text-xs font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0"
                  >
                    {t.cloudSignOut}
                  </button>
                ) : null}
              </div>
            ) : null}

            {!hasDriveToken ? (
              onGoogleSignIn ? (
                <GoogleSignInButton
                  disabled={cloudBusy}
                  onClick={() => void onGoogleSignIn()}
                  label={googleUser ? t.cloudReauth : t.cloudSignIn}
                  className="w-full"
                />
              ) : null
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {cloudBackupModified
                    ? `${t.cloudLastBackup} ${new Date(cloudBackupModified).toLocaleString(isAr ? 'ar-EG' : 'en-US')}`
                    : t.cloudNoBackup}
                </p>

                <div className="flex flex-wrap gap-2">
                  {onCloudSaveRequest ? (
                    <button
                      type="button"
                      disabled={cloudBusy}
                      onClick={onCloudSaveRequest}
                      className="ios-pressable min-h-[40px] px-4 py-1.5 rounded-full bg-[var(--accent-primary)] text-xs font-semibold text-white inline-flex items-center gap-1.5 whitespace-nowrap shadow-sm"
                    >
                      <CloudUpload className="w-4 h-4" />
                      <span>{t.cloudBackupBtn}</span>
                    </button>
                  ) : null}

                  {cloudBackupModified && onCloudRestoreRequest ? (
                    <button
                      type="button"
                      disabled={cloudBusy}
                      onClick={onCloudRestoreRequest}
                      className="ios-pressable min-h-[40px] px-4 py-1.5 rounded-full bg-black/[0.05] dark:bg-[#2C2C2E] text-xs font-semibold text-slate-800 dark:text-white inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <CloudDownload className="w-4 h-4 text-[var(--accent-text)]" />
                      <span>{t.cloudRestoreBtn}</span>
                    </button>
                  ) : null}

                  {cloudBackupModified && onCloudDeleteRequest ? (
                    <button
                      type="button"
                      disabled={cloudBusy}
                      onClick={onCloudDeleteRequest}
                      className="ios-pressable min-h-[40px] px-3.5 py-1.5 rounded-full bg-rose-500/10 text-xs font-semibold text-rose-600 dark:text-rose-400 inline-flex items-center gap-1 whitespace-nowrap"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{t.cloudDeleteBtn}</span>
                    </button>
                  ) : null}
                </div>
              </div>
            )}

            {cloudMessage ? (
              <p
                className={`text-xs font-medium ${
                  cloudMessage.kind === 'ok'
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {cloudMessage.text}
              </p>
            ) : null}
          </section>

          {/* Android Studio Download & Data */}
          <section className="ios-card-hero rounded-[26px] p-5 sm:p-6 space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-display">
                {t.dataTitle}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{t.dataDesc}</p>
            </div>

            <a
              href="/how-to-fix-yourself-android-studio.zip"
              download="how-to-fix-yourself-android-studio.zip"
              className="ios-pressable w-full min-h-[48px] px-5 py-3 rounded-full bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-sm font-semibold text-white flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              <Download className="w-4 h-4" />
              <span>{t.downloadZip}</span>
            </a>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onExportJson}
                className="ios-pressable min-h-[40px] px-4 py-1.5 rounded-full bg-black/[0.05] dark:bg-[#2C2C2E] text-xs font-semibold text-slate-800 dark:text-white inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                <span>{t.exportJson}</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="ios-pressable min-h-[40px] px-4 py-1.5 rounded-full bg-black/[0.05] dark:bg-[#2C2C2E] text-xs font-semibold text-slate-800 dark:text-white inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Upload className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                <span>{t.importJson}</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>

            {importStatus === 'ok' ? (
              <p className="text-xs text-emerald-600 dark:text-emerald-400">{t.importSuccess}</p>
            ) : importStatus === 'err' ? (
              <p className="text-xs text-rose-600 dark:text-rose-400">{t.importError}</p>
            ) : null}

            <div className="pt-2 border-t border-black/[0.06] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-2">
              <TactileSwipeConfirm
                isAr={isAr}
                label={t.resetBtn}
                confirmLabel={isAr ? 'اسحب أو اضغط للتأكيد' : 'Slide or tap to reset'}
                onConfirm={onResetProtocol}
              />

              {onOpenSplash ? (
                <button
                  type="button"
                  onClick={onOpenSplash}
                  className="ios-pressable min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-black/[0.05] dark:hover:bg-white/[0.08] inline-flex items-center gap-1.5"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{isAr ? 'شاشة البداية' : 'Welcome Screen'}</span>
                </button>
              ) : null}
            </div>
          </section>

          {/* Compact Developer Credit */}
          <section className="ios-card rounded-[22px] px-5 py-4 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-900 dark:text-white font-display">
                {t.developerName}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {t.developerNote}
              </p>
            </div>
            <Code2 className="w-4 h-4 text-[var(--accent-text)] shrink-0" />
          </section>
        </div>
      </div>
    </div>
  );
};
