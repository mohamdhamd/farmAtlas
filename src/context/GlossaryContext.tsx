import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookMarked, X } from 'lucide-react';
import rawGlossary from '../data/glossary.json';
import rawGlossaryM6 from '../data/glossary-m6.json';
import rawGlossaryM7 from '../data/glossary-m7.json';
import rawGlossaryM8 from '../data/glossary-m8.json';
import type { GlossaryEntry } from '../data/types';

const MERGED_GLOSSARY_MAP = new Map<string, GlossaryEntry>();
for (const entry of [
  ...(rawGlossary as GlossaryEntry[]),
  ...(rawGlossaryM6 as GlossaryEntry[]),
  ...(rawGlossaryM7 as GlossaryEntry[]),
  ...(rawGlossaryM8 as GlossaryEntry[]),
]) {
  const key = entry.term.toLowerCase();
  if (!MERGED_GLOSSARY_MAP.has(key)) {
    MERGED_GLOSSARY_MAP.set(key, entry);
  }
}

export const GLOSSARY_ENTRIES: GlossaryEntry[] = Array.from(
  MERGED_GLOSSARY_MAP.values()
);

const ALIAS_MAP: Record<string, string> = {
  vfas: 'VFA',
  vfa: 'VFA',
  ne_l: 'NEL',
  nel: 'NEL',
};

const ENTRY_BY_KEY: Record<string, GlossaryEntry> = {};
for (const entry of GLOSSARY_ENTRIES) {
  ENTRY_BY_KEY[entry.term.toLowerCase()] = entry;
}

export function findGlossaryEntry(token: string): GlossaryEntry | undefined {
  const lower = token.toLowerCase();
  const aliased = ALIAS_MAP[lower];
  if (aliased) return ENTRY_BY_KEY[aliased.toLowerCase()];
  return ENTRY_BY_KEY[lower];
}

// Pre-compiled whole-word matcher sorted longest-first
const MATCH_TOKENS = Array.from(
  new Set([
    ...GLOSSARY_ENTRIES.map((e) => e.term),
    'VFAs',
  ])
).sort((a, b) => b.length - a.length);

export const GLOSSARY_TERM_REGEX = new RegExp(
  `(?<![A-Za-z0-9_])(${MATCH_TOKENS.map((t) =>
    t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  ).join('|')})(?![A-Za-z0-9_])`,
  'g'
);

interface ActivePopoverState {
  entry: GlossaryEntry;
  rect: { top: number; bottom: number; left: number; width: number } | null;
}

interface GlossaryContextValue {
  openTerm: (term: string, anchor?: HTMLElement | null) => void;
  closeTerm: () => void;
}

const GlossaryContext = createContext<GlossaryContextValue | undefined>(undefined);

export const GlossaryProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [active, setActive] = useState<ActivePopoverState | null>(null);

  const closeTerm = useCallback(() => setActive(null), []);

  const openTerm = useCallback((term: string, anchor?: HTMLElement | null) => {
    const entry = findGlossaryEntry(term);
    if (!entry) return;
    if (anchor) {
      const r = anchor.getBoundingClientRect();
      setActive({
        entry,
        rect: { top: r.top, bottom: r.bottom, left: r.left, width: r.width },
      });
    } else {
      setActive({ entry, rect: null });
    }
  }, []);

  useEffect(() => {
    if (!active) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeTerm();
    };
    const onResize = () => closeTerm();
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [active, closeTerm]);

  const desktopStyle = useMemo<React.CSSProperties | undefined>(() => {
    if (!active?.rect || typeof window === 'undefined') return undefined;
    const popoverWidth = 340;
    const popoverEstHeight = 220;
    const margin = 12;

    let leftPos = active.rect.left + active.rect.width / 2 - popoverWidth / 2;
    leftPos = Math.max(
      margin,
      Math.min(window.innerWidth - popoverWidth - margin, leftPos)
    );

    const spaceBelow = window.innerHeight - active.rect.bottom;
    const topPos =
      spaceBelow >= popoverEstHeight + margin
        ? active.rect.bottom + 8
        : Math.max(margin, active.rect.top - popoverEstHeight - 8);

    return {
      top: `${topPos}px`,
      insetInlineStart: `${window.innerWidth - leftPos - popoverWidth}px`,
      width: `${popoverWidth}px`,
    };
  }, [active]);

  return (
    <GlossaryContext.Provider value={{ openTerm, closeTerm }}>
      {children}

      {active && (
        <div
          className="fixed inset-0 z-50 print:hidden"
          role="dialog"
          aria-modal="true"
          aria-label={`تعريف مصطلح ${active.entry.term}`}
        >
          {/* Backdrop (subtle on desktop, dimmed on mobile sheet) */}
          <div
            className="fixed inset-0 bg-black/45 sm:bg-black/15 backdrop-blur-[1px] sm:backdrop-blur-none animate-fade-in"
            onClick={closeTerm}
          />

          {/* Mobile Bottom Sheet (< 640px) */}
          <div
            className="sm:hidden fixed inset-x-0 bottom-0 z-10 rounded-t-2xl border-t border-hairline bg-elevated shadow-2xl p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] animate-sheet-in max-h-[85dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-hairline">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    dir="ltr"
                    className="inline-block font-mono text-base font-bold px-2 py-0.5 rounded-lg bg-accent-soft text-accent-ink tabular-nums"
                  >
                    {active.entry.term}
                  </span>
                  <span className="text-xs font-semibold text-muted">
                    {active.entry.category}
                  </span>
                </div>
                <div
                  dir="ltr"
                  className="text-xs font-mono text-muted leading-[1.4]"
                >
                  {active.entry.fullEn}
                </div>
              </div>

              <button
                type="button"
                onClick={closeTerm}
                aria-label="إغلاق"
                className="inline-flex items-center justify-center min-h-11 min-w-11 rounded-xl text-muted hover:text-ink hover:bg-canvas shrink-0 transition-transform duration-150 ease-out active:scale-[0.98]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="pt-3.5 space-y-2">
              <h3 className="text-base font-bold text-ink leading-[1.35]">
                {active.entry.titleAr}
              </h3>
              <p className="text-sm text-muted leading-[1.8]">
                {active.entry.shortAr}
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-hairline flex justify-end">
              <Link
                to={`/glossary?q=${encodeURIComponent(active.entry.term)}`}
                onClick={closeTerm}
                className="inline-flex items-center justify-center gap-1.5 min-h-11 px-4 rounded-xl bg-accent-soft text-accent-ink text-xs font-semibold whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98]"
              >
                <BookMarked className="w-4 h-4 shrink-0" />
                <span>فتح في القاموس الذكي</span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180 shrink-0" />
              </Link>
            </div>
          </div>

          {/* Desktop Accessible Popover (>= 640px) */}
          <div
            style={desktopStyle}
            className="hidden sm:block fixed z-10 rounded-2xl border border-hairline bg-elevated shadow-2xl p-4 animate-sheet-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-hairline">
              <div className="min-w-0 space-y-0.5">
                <div className="flex items-center gap-2">
                  <span
                    dir="ltr"
                    className="inline-block font-mono text-sm font-bold px-2 py-0.5 rounded-md bg-accent-soft text-accent-ink tabular-nums"
                  >
                    {active.entry.term}
                  </span>
                  <span className="text-[11px] font-semibold text-muted">
                    {active.entry.category}
                  </span>
                </div>
                <div dir="ltr" className="text-[11px] font-mono text-muted truncate">
                  {active.entry.fullEn}
                </div>
              </div>
              <button
                type="button"
                onClick={closeTerm}
                aria-label="إغلاق"
                className="inline-flex items-center justify-center min-h-9 min-w-9 rounded-lg text-muted hover:text-ink hover:bg-canvas shrink-0 transition-transform duration-150 ease-out active:scale-[0.98]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="pt-2.5 space-y-1.5">
              <h3 className="text-sm font-bold text-ink leading-[1.35]">
                {active.entry.titleAr}
              </h3>
              <p className="text-xs text-muted leading-[1.75]">
                {active.entry.shortAr}
              </p>
            </div>

            <div className="mt-3 pt-2.5 border-t border-hairline flex items-center justify-between">
              <span className="text-[11px] text-muted">القاموس الذكي أوفلاين</span>
              <Link
                to={`/glossary?q=${encodeURIComponent(active.entry.term)}`}
                onClick={closeTerm}
                className="inline-flex items-center gap-1 text-xs font-semibold text-accent-ink hover:underline whitespace-nowrap"
              >
                <span>عرض الكل</span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </GlossaryContext.Provider>
  );
};

export function useGlossaryOptional(): GlossaryContextValue | undefined {
  return useContext(GlossaryContext);
}
