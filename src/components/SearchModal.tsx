import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  ChevronRight,
  FileText,
  Gauge,
  Search,
  Sigma,
  Table2,
  X,
} from 'lucide-react';
import {
  MATCH_KIND_LABELS,
  searchOffline,
  type SearchMatchKind,
  type SearchResult,
} from '../utils/search';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
}

const SUGGESTED_QUERIES = ['DMI', 'DCAD', 'السرسوب', 'MUN', 'SARA', 'PSPS', 'Brix'];

function getKindIcon(kind: SearchMatchKind) {
  switch (kind) {
    case 'equation':
      return Sigma;
    case 'table':
      return Table2;
    case 'keyNumbers':
      return Gauge;
    case 'course':
    case 'module':
      return BookOpen;
    default:
      return FileText;
  }
}

export const SearchModal: React.FC<SearchModalProps> = ({ open, onClose }) => {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const results = useMemo(() => searchOffline(query, 24), [query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 20);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const handleSelect = React.useCallback(
    (item: SearchResult) => {
      onClose();
      setQuery('');
      navigate(item.route);
    },
    [navigate, onClose]
  );

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) =>
          results.length > 0 ? (prev + 1) % results.length : 0
        );
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          results.length > 0 ? (prev - 1 + results.length) % results.length : 0
        );
      } else if (e.key === 'Enter' && results[activeIndex]) {
        e.preventDefault();
        handleSelect(results[activeIndex]);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, results, activeIndex, onClose, handleSelect]);

  if (!open) return null;

  return (
    <div
      className="print:hidden fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="البحث الفوري في المحتوى"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-2xl rounded-t-2xl sm:rounded-2xl border border-hairline bg-elevated shadow-2xl overflow-hidden flex flex-col max-h-[90dvh] sm:max-h-[80dvh] animate-sheet-in pb-[env(safe-area-inset-bottom)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Header (>= 16px text-base prevents iOS auto-zoom) */}
        <div className="flex items-center gap-2 px-4 py-2.5 border-b border-hairline">
          <Search className="w-5 h-5 text-accent shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث في الدورات، العناوين، الجداول، المعادلات..."
            className="flex-1 min-w-0 min-h-11 bg-transparent text-base text-ink placeholder:text-muted focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label="مسح البحث"
              className="inline-flex items-center justify-center min-h-11 min-w-11 rounded-xl text-muted hover:text-ink hover:bg-canvas transition-transform duration-150 ease-out active:scale-[0.98]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة البحث"
            className="inline-flex items-center justify-center min-h-11 px-3 rounded-xl text-xs font-mono border border-hairline text-muted hover:text-ink hover:bg-canvas whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98]"
          >
            <span className="hidden sm:inline" dir="ltr">
              ESC
            </span>
            <X className="w-4 h-4 sm:hidden" />
          </button>
        </div>

        {/* Results / Empty States */}
        <div className="overflow-y-auto flex-1 p-2">
          {!query.trim() ? (
            <div className="py-8 px-4 text-center space-y-4">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-ink">
                  بحث فوري شامل يعمل بدون إنترنت
                </p>
                <p className="text-xs text-muted">
                  ابحث بالعربية أو بالاختصارات العلمية والمعادلات:
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {SUGGESTED_QUERIES.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setQuery(tag)}
                    className="min-h-11 px-3.5 rounded-xl text-xs font-semibold border border-hairline bg-canvas text-ink hover:border-accent hover:text-accent-ink whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98]"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          ) : results.length === 0 ? (
            <div className="py-10 px-4 text-center space-y-3">
              <p className="text-sm font-semibold text-ink">
                لا توجد نتائج مطابقة لـ «{query}»
              </p>
              <p className="text-xs text-muted leading-[1.7] max-w-sm mx-auto">
                جرّب كلمة مفتاحية أقصر أو مصطلحاً علمياً مثل DMI أو Brix أو DCAD.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  inputRef.current?.focus();
                }}
                className="inline-flex items-center justify-center min-h-11 px-4 rounded-xl text-xs font-semibold border border-hairline bg-canvas text-ink hover:border-accent whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98]"
              >
                مسح عبارة البحث
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-hairline">
              {results.map((item, idx) => {
                const Icon = getKindIcon(item.kind);
                const isActive = idx === activeIndex;
                return (
                  <li key={item.id} className="py-1">
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => handleSelect(item)}
                      className={`w-full text-start p-3 rounded-lg transition-colors duration-150 flex items-start gap-3 ${
                        isActive ? 'bg-accent-soft' : 'hover:bg-canvas'
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 mt-1 shrink-0 ${
                          isActive ? 'text-accent-ink' : 'text-muted'
                        }`}
                      />
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-canvas border border-hairline text-muted">
                            {MATCH_KIND_LABELS[item.kind]}
                          </span>
                          <span className="text-sm font-semibold text-ink truncate">
                            {item.title}
                          </span>
                        </div>
                        <p className="text-xs text-muted line-clamp-2 leading-[1.6]">
                          {item.snippet}
                        </p>
                        <div className="pt-0.5 flex items-center gap-1.5 text-[11px] text-accent-ink font-medium truncate">
                          <span>{item.courseTitle}</span>
                          {item.moduleTitle && (
                            <>
                              <span>·</span>
                              <span className="truncate">{item.moduleTitle}</span>
                            </>
                          )}
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-muted shrink-0 mt-1 rtl:rotate-180" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer Hints */}
        <div className="px-4 py-2.5 bg-canvas border-t border-hairline flex items-center justify-between text-[11px] text-muted">
          <span className="tabular-nums">
            {query.trim()
              ? `${results.length} نتيجة مطابقة`
              : 'بحث محلي 100% — يعمل أوفلاين'}
          </span>
          <div className="hidden sm:flex items-center gap-3 font-mono">
            <span>↑↓ للتنقل</span>
            <span>Enter للفتح</span>
          </div>
        </div>
      </div>
    </div>
  );
};
