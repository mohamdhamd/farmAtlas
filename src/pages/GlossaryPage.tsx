import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { GLOSSARY_ENTRIES } from '../context/GlossaryContext';
import type { GlossaryCategory } from '../data/types';
import { normalizeSearchText } from '../utils/search';

const CATEGORIES: Array<'الكل' | GlossaryCategory> = [
  'الكل',
  'هضم وطاقة',
  'بروتين',
  'معادلات ومقاييس',
  'إدارة ورعاية',
];

export const GlossaryPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(() => searchParams.get('q') ?? '');
  const [category, setCategory] = useState<'الكل' | GlossaryCategory>('الكل');

  const filtered = useMemo(() => {
    const q = normalizeSearchText(query);
    return GLOSSARY_ENTRIES.filter((entry) => {
      if (category !== 'الكل' && entry.category !== category) return false;
      if (!q) return true;
      const haystack = normalizeSearchText(
        `${entry.term} ${entry.fullEn} ${entry.titleAr} ${entry.shortAr} ${entry.category}`
      );
      return haystack.includes(q);
    });
  }, [query, category]);

  const clearFilters = () => {
    setQuery('');
    setCategory('الكل');
    if (searchParams.has('q')) {
      setSearchParams({}, { replace: true });
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <header className="pb-5 border-b border-hairline space-y-2">
        <div className="text-xs font-semibold text-accent-ink">
          مرجع المصطلحات والاختصارات — يعمل أوفلاين
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-ink leading-[1.35]">
          القاموس الذكي لتغذية الألبان
        </h1>
        <p className="text-base text-muted leading-[1.8] max-w-[68ch]">
          أهم <span dir="ltr" className="inline-block font-mono tabular-nums">{GLOSSARY_ENTRIES.length}</span> اختصاراً علمياً وميدانياً مع شرح عملي مبسّط؛ يمكنك أيضاً النقر على أي اختصار داخل الدروس لعرض معناه فوراً.
        </p>
      </header>

      {/* Search + Category Pills */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 rounded-xl border border-hairline bg-surface px-3.5 focus-within:border-accent">
          <Search className="w-4 h-4 text-muted shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث بالاختصار (مثل DMI، DCAD، VFA) أو بالمعنى العربي..."
            className="flex-1 min-w-0 min-h-11 bg-transparent text-base text-ink placeholder:text-muted focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="مسح البحث"
              className="inline-flex items-center justify-center min-h-11 min-w-11 -me-2 rounded-xl text-muted hover:text-ink"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`min-h-11 px-3.5 rounded-xl text-xs sm:text-sm font-semibold border whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98] ${
                category === cat
                  ? 'bg-accent text-white border-transparent'
                  : 'bg-surface border-hairline text-muted hover:text-ink hover:border-accent'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Glossary Hairline List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-hairline bg-surface p-10 text-center space-y-3">
          <p className="text-base font-semibold text-ink">
            لا توجد مصطلحات مطابقة لبحثك
          </p>
          <p className="text-sm text-muted max-w-sm mx-auto leading-[1.7]">
            لم نعثر على نتائج لـ «{query}» ضمن التصنيف المحدد.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center justify-center min-h-11 px-4 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs sm:text-sm font-semibold whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98]"
          >
            مسح البحث وإظهار كل المصطلحات
          </button>
        </div>
      ) : (
        <div className="rounded-2xl border border-hairline bg-surface divide-y divide-hairline overflow-hidden">
          {filtered.map((entry) => (
            <article key={entry.term} className="p-4 sm:p-5 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    dir="ltr"
                    className="inline-block font-mono text-base font-bold px-2.5 py-0.5 rounded-lg bg-accent-soft text-accent-ink tabular-nums"
                  >
                    {entry.term}
                  </span>
                  <h2 className="text-base font-bold text-ink leading-[1.35]">
                    {entry.titleAr}
                  </h2>
                </div>
                <span className="text-xs font-medium text-muted">
                  {entry.category}
                </span>
              </div>

              <div dir="ltr" className="text-xs font-mono text-muted">
                {entry.fullEn}
              </div>

              <p className="text-sm text-ink/90 leading-[1.75] max-w-[68ch] pt-0.5">
                {entry.shortAr}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
