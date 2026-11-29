import React, { useState } from 'react';
import {
  BookMarked,
  ChevronLeft,
  ChevronRight,
  Flame,
  Heart,
  Plus,
  RefreshCw,
  Shield,
  Trash2,
} from 'lucide-react';
import { GOGGINS_BOOKS, GOGGINS_PRINCIPLES, GOGGINS_QUOTES } from '../data/goggins';
import { AppLanguage, CookieJarEntry } from '../types/protocol';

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
  const [victoryDraft, setVictoryDraft] = useState('');
  const [pulledCookie, setPulledCookie] = useState<CookieJarEntry | null>(null);
  const [editingMirror, setEditingMirror] = useState(false);
  const [mirrorDraft, setMirrorDraft] = useState(accountabilityMirrorNote);

  const activeQuote = GOGGINS_QUOTES[quoteIdx] ?? GOGGINS_QUOTES[0];
  const isFav = favoriteQuoteIds.includes(activeQuote.id);

  const handlePullCookie = () => {
    if (cookieJar.length === 0) return;
    const randomIndex = Math.floor(Math.random() * cookieJar.length);
    setPulledCookie(cookieJar[randomIndex]);
  };

  return (
    <div className="space-y-6">
      {/* Hero Quote Deck + David Goggins Identity */}
      <section className="bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-5 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800/80 pb-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[var(--accent-text)] inline-flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5" />
              <span>
                {isAr
                  ? 'عقلية ديفيد غوغينز (David Goggins) · الصلابة الذهنية'
                  : 'David Goggins Mindset · Mental Callousing'}
              </span>
            </p>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white font-display">
              {isAr ? 'الوقود الذهني ومقولة اليوم' : 'Daily Mindset Fuel'}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleFavoriteQuote(activeQuote.id)}
              aria-label={isAr ? 'حفظ المقولة في المفضلة' : 'Favorite quote'}
              className={`min-h-[44px] min-w-[44px] rounded-xl border flex items-center justify-center transition-colors ${
                isFav
                  ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent-text)]'
                  : 'bg-slate-100 dark:bg-[#141D2F] border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400'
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
              className="min-h-[44px] min-w-[44px] rounded-xl bg-slate-100 dark:bg-[#141D2F] hover:bg-slate-200 dark:hover:bg-[#1B263D] text-slate-700 dark:text-slate-200 flex items-center justify-center"
            >
              {isAr ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setQuoteIdx((prev) => (prev + 1) % GOGGINS_QUOTES.length)}
              aria-label={isAr ? 'المقولة التالية' : 'Next quote'}
              className="min-h-[44px] min-w-[44px] rounded-xl bg-slate-100 dark:bg-[#141D2F] hover:bg-slate-200 dark:hover:bg-[#1B263D] text-slate-700 dark:text-slate-200 flex items-center justify-center"
            >
              {isAr ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <blockquote className="space-y-2.5">
          <p className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-relaxed font-display">
            «{isAr ? activeQuote.quoteAr : activeQuote.quoteEn}»
          </p>
          <footer className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2">
            <span>David Goggins</span>
            <span aria-hidden="true">·</span>
            <span>{activeQuote.sourceBook}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {quoteIdx + 1} / {GOGGINS_QUOTES.length}
            </span>
          </footer>
        </blockquote>
      </section>

      {/* 4 Core Mindset Principles */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {GOGGINS_PRINCIPLES.map((p, idx) => (
          <article
            key={p.id}
            className="bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-5 space-y-2"
          >
            <p className="text-xs font-mono font-semibold text-[var(--accent-text)] tabular-nums">
              0{idx + 1}
            </p>
            <h3 className="text-base font-bold text-slate-900 dark:text-white font-display">
              {isAr ? p.titleAr : p.titleEn}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {isAr ? p.summaryAr : p.summaryEn}
            </p>
          </article>
        ))}
      </section>

      {/* Interactive Accountability Mirror & Cookie Jar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Accountability Mirror */}
        <section className="lg:col-span-5 bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-display flex items-center gap-2">
                <Shield className="w-4 h-4 text-[var(--accent-text)]" />
                <span>{isAr ? 'مرآة المساءلة اليومية' : 'Accountability Mirror'}</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {isAr
                  ? 'الحقيقة الصريحة التي تواجه بها نفسك بدون أعذار'
                  : 'Unfiltered truth you commit to every morning'}
              </p>
            </div>
            {!editingMirror ? (
              <button
                type="button"
                onClick={() => {
                  setMirrorDraft(accountabilityMirrorNote);
                  setEditingMirror(true);
                }}
                className="min-h-[40px] px-3 rounded-xl bg-slate-100 dark:bg-[#141D2F] text-xs font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap"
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
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#060911] border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[var(--accent-primary)]"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-xs font-semibold text-white"
                >
                  {isAr ? 'حفظ' : 'Save'}
                </button>
                <button
                  type="button"
                  onClick={() => setEditingMirror(false)}
                  className="min-h-[44px] px-3 py-2 rounded-xl bg-slate-100 dark:bg-[#141D2F] text-xs text-slate-700 dark:text-slate-300"
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
              </div>
            </form>
          ) : (
            <p className="p-4 rounded-2xl bg-slate-50 dark:bg-[#141D2F]/70 border border-slate-200 dark:border-slate-800/80 text-sm font-medium text-slate-800 dark:text-slate-100 leading-relaxed">
              {accountabilityMirrorNote}
            </p>
          )}
        </section>

        {/* Cookie Jar */}
        <section className="lg:col-span-7 bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-display">
                {isAr ? 'جَرّة الانتصارات (The Cookie Jar)' : 'The Cookie Jar (Past Victories)'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {isAr
                  ? 'وثّق المواقف الصعبة التي انتصرت فيها واسحب منها تذكيراً وقت التعب'
                  : 'Store hard battles you conquered and pull one when doubt hits'}
              </p>
            </div>
            <button
              type="button"
              onClick={handlePullCookie}
              disabled={cookieJar.length === 0}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] disabled:opacity-40 text-xs font-semibold text-white inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{isAr ? 'اسحب انتصاراً الآن' : 'Pull Victory'}</span>
            </button>
          </div>

          {pulledCookie ? (
            <div className="p-4 rounded-2xl bg-[var(--accent-soft)] border border-[var(--accent-border)] space-y-1">
              <p className="text-xs font-mono text-[var(--accent-text)] tabular-nums">
                {pulledCookie.dateLabel}
              </p>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                {pulledCookie.victory}
              </p>
            </div>
          ) : null}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!victoryDraft.trim()) return;
              onAddCookieVictory(victoryDraft.trim());
              setVictoryDraft('');
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={victoryDraft}
              onChange={(e) => setVictoryDraft(e.target.value)}
              placeholder={
                isAr
                  ? 'أضف موقفاً صعباً تجاوزته بالانضباط...'
                  : 'Add a tough win you earned despite resistance...'
              }
              aria-label={isAr ? 'إضافة انتصار لجرّة الانتصارات' : 'Add victory to Cookie Jar'}
              className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#060911] border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[var(--accent-primary)]"
            />
            <button
              type="submit"
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-xs font-semibold text-white inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>{isAr ? 'حفظ' : 'Add'}</span>
            </button>
          </form>

          <ul className="divide-y divide-slate-200 dark:divide-slate-800/70">
            {cookieJar.map((item) => (
              <li key={item.id} className="py-2.5 flex items-center justify-between gap-3">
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
                  className="min-h-[44px] min-w-[44px] rounded-xl text-slate-400 hover:text-rose-500 flex items-center justify-center shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* David Goggins Books */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <BookMarked className="w-5 h-5 text-[var(--accent-text)]" />
          <h3 className="text-lg font-bold text-slate-900 dark:text-white font-display">
            {isAr ? 'كتب ديفيد غوغينز الأساسية' : "David Goggins' Essential Books"}
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {GOGGINS_BOOKS.map((book) => (
            <article
              key={book.id}
              className="bg-white dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800/80 rounded-3xl p-5 sm:p-6 space-y-4"
            >
              <div className="space-y-1">
                <p className="text-xs font-mono text-[var(--accent-text)] tabular-nums">
                  {book.titleEn} · {book.year}
                </p>
                <h4 className="text-lg font-bold text-slate-900 dark:text-white font-display">
                  {isAr ? book.titleAr : book.titleEn}
                </h4>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {isAr ? book.taglineAr : book.taglineEn}
                </p>
              </div>

              <ul className="space-y-2 border-t border-slate-200 dark:border-slate-800/80 pt-3">
                {(isAr ? book.keyLessonsAr : book.keyLessonsEn).map((lesson, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed"
                  >
                    <span className="font-mono text-xs text-[var(--accent-text)] pt-0.5 tabular-nums">
                      0{i + 1}
                    </span>
                    <span>{lesson}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
