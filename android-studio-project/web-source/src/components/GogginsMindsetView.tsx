import React, { useState } from 'react';
import {
  BookMarked,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Flame,
  Heart,
  Plus,
  RefreshCw,
  Shield,
  Trash2,
} from 'lucide-react';
import { GOGGINS_BOOKS, GOGGINS_PRINCIPLES, GOGGINS_QUOTES } from '../data/goggins';
import { AppLanguage, CookieJarEntry } from '../types/protocol';
import { TactileSwipePager } from './TactileSwipePager';

interface GogginsMindsetViewProps {
  language: AppLanguage;
  cookieJar: CookieJarEntry[];
  accountabilityMirrorNote: string;
  favoriteQuoteIds: string[];
  onAddCookieVictory: (victory: string) => void;
  onDeleteCookieVictory: (id: string) => void;
  onUpdateMirrorNote: (note: string) => void;
  onToggleFavoriteQuote: (quoteId: string) => void;
}

export const GogginsMindsetView: React.FC<GogginsMindsetViewProps> = ({
  language,
  cookieJar,
  accountabilityMirrorNote,
  favoriteQuoteIds,
  onAddCookieVictory,
  onDeleteCookieVictory,
  onUpdateMirrorNote,
  onToggleFavoriteQuote,
}) => {
  const isAr = language === 'ar';
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [showAddVictory, setShowAddVictory] = useState(false);
  const [victoryDraft, setVictoryDraft] = useState('');
  const [pulledCookie, setPulledCookie] = useState<CookieJarEntry | null>(null);
  const [editingMirror, setEditingMirror] = useState(false);
  const [mirrorDraft, setMirrorDraft] = useState(accountabilityMirrorNote);
  const [showBooksAndPrinciples, setShowBooksAndPrinciples] = useState(false);

  const activeQuote = GOGGINS_QUOTES[quoteIdx] ?? GOGGINS_QUOTES[0];
  const isFav = favoriteQuoteIds.includes(activeQuote.id);

  const handlePullCookie = () => {
    if (cookieJar.length === 0) return;
    const randomIndex = Math.floor(Math.random() * cookieJar.length);
    setPulledCookie(cookieJar[randomIndex]);
  };

  return (
    <div className="space-y-5 animate-ios-enter">
      {/* Calm Quote Hero (Swipeable Left/Right Across Quotes) */}
      <TactileSwipePager
        isRtl={isAr}
        canGoPrev={GOGGINS_QUOTES.length > 1}
        canGoNext={GOGGINS_QUOTES.length > 1}
        onGoPrev={() =>
          setQuoteIdx((prev) => (prev - 1 + GOGGINS_QUOTES.length) % GOGGINS_QUOTES.length)
        }
        onGoNext={() => setQuoteIdx((prev) => (prev + 1) % GOGGINS_QUOTES.length)}
      >
      <section className="ios-card-hero rounded-[28px] p-5 sm:p-7 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-semibold text-[var(--accent-text)] inline-flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5" />
            <span>David Goggins · {activeQuote.sourceBook}</span>
          </p>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onToggleFavoriteQuote(activeQuote.id)}
              aria-label={isAr ? 'حفظ المقولة' : 'Favorite quote'}
              className={`ios-pressable min-h-[38px] min-w-[38px] rounded-full flex items-center justify-center transition-colors ${
                isFav
                  ? 'bg-[var(--accent-soft)] text-[var(--accent-text)]'
                  : 'bg-black/[0.05] dark:bg-white/[0.08] text-slate-500'
              }`}
            >
              <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() =>
                setQuoteIdx((prev) => (prev - 1 + GOGGINS_QUOTES.length) % GOGGINS_QUOTES.length)
              }
              aria-label={isAr ? 'المقولة السابقة' : 'Previous quote'}
              className="ios-pressable min-h-[38px] min-w-[38px] rounded-full bg-black/[0.05] dark:bg-white/[0.08] text-slate-700 dark:text-slate-200 flex items-center justify-center"
            >
              {isAr ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setQuoteIdx((prev) => (prev + 1) % GOGGINS_QUOTES.length)}
              aria-label={isAr ? 'المقولة التالية' : 'Next quote'}
              className="ios-pressable min-h-[38px] min-w-[38px] rounded-full bg-black/[0.05] dark:bg-white/[0.08] text-slate-700 dark:text-slate-200 flex items-center justify-center"
            >
              {isAr ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <blockquote className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-relaxed font-display">
          «{isAr ? activeQuote.quoteAr : activeQuote.quoteEn}»
        </blockquote>
      </section>
      </TactileSwipePager>

      {/* Accountability Mirror & Cookie Jar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <section className="lg:col-span-5 ios-card rounded-[26px] p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-display flex items-center gap-2">
                <Shield className="w-4 h-4 text-[var(--accent-text)]" />
                <span>{isAr ? 'مرآة المساءلة' : 'Accountability Mirror'}</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {isAr ? 'حقيقتك الصريحة أمام نفسك' : 'Your unfiltered truth'}
              </p>
            </div>
            {!editingMirror ? (
              <button
                type="button"
                onClick={() => {
                  setMirrorDraft(accountabilityMirrorNote);
                  setEditingMirror(true);
                }}
                className="ios-pressable min-h-[36px] px-3.5 rounded-full bg-black/[0.05] dark:bg-white/[0.08] text-xs font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap"
              >
                {isAr ? 'تعديل' : 'Edit'}
              </button>
            ) : null}
          </div>

          {editingMirror ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (mirrorDraft.trim()) onUpdateMirrorNote(mirrorDraft.trim());
                setEditingMirror(false);
              }}
              className="space-y-2.5"
            >
              <textarea
                rows={3}
                value={mirrorDraft}
                onChange={(e) => setMirrorDraft(e.target.value)}
                aria-label={isAr ? 'عهد مرآة المساءلة' : 'Accountability mirror truth'}
                className="w-full px-4 py-3 rounded-[18px] bg-black/[0.04] dark:bg-black/40 border border-black/[0.08] dark:border-white/[0.12] text-sm text-slate-900 dark:text-white"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="ios-pressable min-h-[40px] px-4 rounded-full bg-[var(--accent-primary)] text-xs font-semibold text-white"
                >
                  {isAr ? 'حفظ' : 'Save'}
                </button>
                <button
                  type="button"
                  onClick={() => setEditingMirror(false)}
                  className="ios-pressable min-h-[40px] px-3.5 rounded-full bg-black/[0.05] dark:bg-white/[0.08] text-xs text-slate-700 dark:text-slate-300"
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
              </div>
            </form>
          ) : (
            <p className="p-4 rounded-[18px] ios-inset-group text-sm font-medium text-slate-800 dark:text-slate-100 leading-relaxed">
              {accountabilityMirrorNote}
            </p>
          )}
        </section>

        <section className="lg:col-span-7 ios-card rounded-[26px] p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-display">
                {isAr ? 'جَرّة الانتصارات' : 'The Cookie Jar'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {isAr ? 'اسحب تذكيراً وقت التعب' : 'Pull a win when doubt hits'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePullCookie}
                disabled={cookieJar.length === 0}
                className="ios-pressable min-h-[38px] px-3.5 rounded-full bg-[var(--accent-primary)] disabled:opacity-40 text-xs font-semibold text-white inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{isAr ? 'اسحب انتصاراً' : 'Pull'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowAddVictory((v) => !v)}
                className="ios-pressable min-h-[38px] px-3.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent-text)] text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isAr ? 'إضافة' : 'Add'}</span>
              </button>
            </div>
          </div>

          {pulledCookie ? (
            <div className="p-3.5 rounded-[18px] bg-[var(--accent-soft)] border border-[var(--accent-border)]">
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                {pulledCookie.victory}
              </p>
              <p className="text-xs font-mono text-[var(--accent-text)] mt-0.5">
                {pulledCookie.dateLabel}
              </p>
            </div>
          ) : null}

          {showAddVictory ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!victoryDraft.trim()) return;
                onAddCookieVictory(victoryDraft.trim());
                setVictoryDraft('');
                setShowAddVictory(false);
              }}
              className="flex gap-2 animate-ios-enter"
            >
              <input
                type="text"
                autoFocus
                value={victoryDraft}
                onChange={(e) => setVictoryDraft(e.target.value)}
                placeholder={isAr ? 'أضف موقفاً صعباً تجاوزته...' : 'Add a victory...'}
                aria-label={isAr ? 'إضافة انتصار لجرّة الانتصارات' : 'Add victory to Cookie Jar'}
                className="flex-1 min-w-0 min-h-[42px] px-4 rounded-full bg-black/[0.04] dark:bg-black/40 border border-black/[0.08] dark:border-white/[0.1] text-sm text-slate-900 dark:text-white"
              />
              <button
                type="submit"
                className="ios-pressable min-h-[42px] px-4 rounded-full bg-[var(--accent-primary)] text-xs font-semibold text-white"
              >
                {isAr ? 'حفظ' : 'Save'}
              </button>
            </form>
          ) : null}

          <ul className="ios-inset-group divide-y divide-black/[0.06] dark:divide-white/[0.06]">
            {cookieJar.map((item) => (
              <li key={item.id} className="px-4 py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm text-slate-800 dark:text-slate-100">{item.victory}</p>
                  <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                    {item.dateLabel}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteCookieVictory(item.id)}
                  aria-label={isAr ? 'حذف الانتصار' : 'Delete victory'}
                  className="ios-pressable min-h-[38px] min-w-[38px] rounded-full text-slate-400 hover:text-rose-500 flex items-center justify-center shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Collapsible Principles & Books */}
      <section className="ios-card rounded-[26px] p-5 sm:p-6 space-y-4">
        <button
          type="button"
          onClick={() => setShowBooksAndPrinciples((v) => !v)}
          className="w-full flex items-center justify-between gap-3 text-start"
        >
          <div className="flex items-center gap-2">
            <BookMarked className="w-4 h-4 text-[var(--accent-text)]" />
            <span className="text-base font-bold text-slate-900 dark:text-white font-display">
              {isAr ? 'المبادئ الأساسية وملخص الكتب' : 'Core Principles & Book Notes'}
            </span>
          </div>
          <span className="min-h-[36px] min-w-[36px] rounded-full bg-black/[0.05] dark:bg-white/[0.08] flex items-center justify-center text-slate-700 dark:text-slate-200">
            {showBooksAndPrinciples ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </span>
        </button>

        {showBooksAndPrinciples ? (
          <div className="space-y-4 pt-2 animate-ios-enter">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {GOGGINS_PRINCIPLES.map((p, idx) => (
                <article key={p.id} className="p-4 rounded-[20px] ios-inset-group space-y-1.5">
                  <p className="text-xs font-mono font-semibold text-[var(--accent-text)] tabular-nums">
                    0{idx + 1}
                  </p>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white font-display">
                    {isAr ? p.titleAr : p.titleEn}
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {isAr ? p.summaryAr : p.summaryEn}
                  </p>
                </article>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {GOGGINS_BOOKS.map((book) => (
                <article key={book.id} className="p-4 rounded-[20px] ios-inset-group space-y-2.5">
                  <div>
                    <p className="text-xs font-mono text-[var(--accent-text)]">
                      {book.titleEn} · {book.year}
                    </p>
                    <h4 className="text-base font-bold text-slate-900 dark:text-white font-display">
                      {isAr ? book.titleAr : book.titleEn}
                    </h4>
                  </div>
                  <ul className="space-y-1.5 border-t border-black/[0.06] dark:border-white/[0.06] pt-2">
                    {(isAr ? book.keyLessonsAr : book.keyLessonsEn).map((lesson, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-200 leading-relaxed"
                      >
                        <span className="font-mono text-[var(--accent-text)] tabular-nums">0{i + 1}</span>
                        <span>{lesson}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
};
