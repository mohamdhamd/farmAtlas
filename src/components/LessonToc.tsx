import React, { useEffect, useState } from 'react';
import { List, X } from 'lucide-react';

export interface TocHeading {
  id: string;
  text: string;
}

interface LessonTocProps {
  headings: TocHeading[];
}

export const LessonToc: React.FC<LessonTocProps> = ({ headings }) => {
  const [activeId, setActiveId] = useState<string>(() => headings[0]?.id ?? '');
  const [sheetOpen, setSheetOpen] = useState(false);

  useEffect(() => {
    setActiveId(headings[0]?.id ?? '');
    if (headings.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: '-84px 0px -65% 0px',
        threshold: 0,
      }
    );

    const elements: Element[] = [];
    for (const h of headings) {
      const el = document.getElementById(h.id);
      if (el) {
        observer.observe(el);
        elements.push(el);
      }
    }

    return () => {
      for (const el of elements) observer.unobserve(el);
      observer.disconnect();
    };
  }, [headings]);

  useEffect(() => {
    if (!sheetOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSheetOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [sheetOpen]);

  const jumpTo = (id: string) => {
    setSheetOpen(false);
    setActiveId(id);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  if (headings.length < 2) return null;

  return (
    <>
      {/* Desktop xl+ Sticky End-Side TOC Rail */}
      <aside
        aria-label="محتويات الدرس"
        className="print:hidden hidden xl:block w-56 shrink-0"
      >
        <div className="sticky top-24 border-s border-hairline ps-4 space-y-2.5">
          <div className="text-xs font-semibold text-muted">في هذا الدرس</div>
          <ul className="space-y-1">
            {headings.map((h) => {
              const isActive = h.id === activeId;
              return (
                <li key={h.id}>
                  <button
                    type="button"
                    onClick={() => jumpTo(h.id)}
                    className={`w-full text-start py-1.5 text-xs leading-[1.5] transition-colors duration-150 ${
                      isActive
                        ? 'text-accent-ink font-semibold'
                        : 'text-muted hover:text-ink'
                    }`}
                  >
                    {h.text}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </aside>

      {/* Mobile & Tablet (< xl) Compact Floating TOC Pill */}
      <button
        type="button"
        onClick={() => setSheetOpen(true)}
        aria-label="فتح جدول محتويات الدرس"
        className="print:hidden xl:hidden fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] md:bottom-6 end-4 z-30 inline-flex items-center justify-center gap-2 min-h-11 px-4 rounded-full bg-elevated border border-hairline shadow-lg text-xs font-semibold text-ink hover:border-accent whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98]"
      >
        <List className="w-4 h-4 text-accent shrink-0" />
        <span>العناوين ({headings.length})</span>
      </button>

      {/* Mobile & Tablet TOC Bottom Sheet */}
      {sheetOpen && (
        <div
          className="print:hidden xl:hidden fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end justify-center animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-label="عناوين الدرس"
          onClick={() => setSheetOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-t-2xl border-t border-hairline bg-elevated shadow-2xl max-h-[80dvh] flex flex-col animate-sheet-in pb-[env(safe-area-inset-bottom)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 px-5 py-3.5 border-b border-hairline">
              <span className="text-sm font-bold text-ink">
                الانتقال السريع لعناوين الدرس
              </span>
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                aria-label="إغلاق"
                className="inline-flex items-center justify-center min-h-11 min-w-11 rounded-xl text-muted hover:text-ink hover:bg-canvas transition-transform duration-150 ease-out active:scale-[0.98]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <ul className="overflow-y-auto divide-y divide-hairline px-3 py-2">
              {headings.map((h, idx) => {
                const isActive = h.id === activeId;
                return (
                  <li key={h.id}>
                    <button
                      type="button"
                      onClick={() => jumpTo(h.id)}
                      className={`w-full text-start min-h-12 px-3 py-2.5 rounded-xl text-sm flex items-center gap-2.5 transition-colors duration-150 ${
                        isActive
                          ? 'bg-accent-soft text-accent-ink font-semibold'
                          : 'text-ink hover:bg-canvas'
                      }`}
                    >
                      <span
                        dir="ltr"
                        className="inline-block font-mono text-xs text-muted tabular-nums shrink-0"
                      >
                        {idx + 1}.
                      </span>
                      <span className="leading-[1.5]">{h.text}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}
    </>
  );
};
