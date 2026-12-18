import React, { useState } from 'react';
import katex from 'katex';
import { Bookmark, Check, Copy } from 'lucide-react';
import type { EquationBlock } from '../../data/types';
import { RichText } from './RichText';

interface Props {
  block: EquationBlock;
  bookmarked?: boolean;
  onToggleBookmark?: () => void;
}

export const EquationBlockView: React.FC<Props> = ({
  block,
  bookmarked = false,
  onToggleBookmark,
}) => {
  const [copied, setCopied] = useState(false);

  const html = React.useMemo(() => {
    try {
      return katex.renderToString(block.latex, {
        displayMode: true,
        throwOnError: false,
        strict: false,
        trust: false,
      });
    } catch {
      return block.latex;
    }
  }, [block.latex]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(block.latex);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div className="my-6 rounded-2xl border border-hairline bg-surface p-2 print:break-inside-avoid">
      <div className="flex items-center justify-between gap-2 px-3 py-1.5">
        <span className="text-sm font-semibold text-ink truncate">
          {block.title ?? 'معادلة حسابية'}
        </span>
        <div data-selection-ignore className="flex items-center gap-1 shrink-0 print:hidden">
          {onToggleBookmark && (
            <button
              type="button"
              onClick={onToggleBookmark}
              aria-label={bookmarked ? 'إزالة المعادلة من المفضلة' : 'حفظ المعادلة في المفضلة'}
              aria-pressed={bookmarked}
              title={bookmarked ? 'محفوظ في المفضلة' : 'حفظ في المفضلة'}
              className={`inline-flex items-center justify-center min-h-9 min-w-9 rounded-lg transition-transform duration-150 ease-out active:scale-[0.98] ${
                bookmarked
                  ? 'text-accent-ink bg-accent-soft'
                  : 'text-muted hover:text-ink hover:bg-canvas'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${bookmarked ? 'fill-current' : ''}`} />
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            title="نسخ صيغة LaTeX"
            className="inline-flex items-center justify-center gap-1.5 min-h-9 px-2.5 rounded-lg text-xs font-medium text-muted hover:text-ink hover:bg-canvas whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98]"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-accent" />
                <span className="text-accent">تم النسخ</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span dir="ltr" className="inline-block font-mono">
                  LaTeX
                </span>
              </>
            )}
          </button>
        </div>
      </div>

      <div
        dir="ltr"
        className="rounded-lg bg-canvas border border-hairline px-4 py-5 overflow-x-auto text-center text-ink tabular-nums"
        dangerouslySetInnerHTML={{ __html: html }}
      />

      {block.explanation && (
        <div className="px-3 pt-2.5 pb-1.5 text-sm leading-[1.75] text-muted max-w-[68ch]">
          <RichText text={block.explanation} enableGlossary />
        </div>
      )}
    </div>
  );
};
