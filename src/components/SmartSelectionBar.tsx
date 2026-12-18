import React, { useCallback, useEffect, useState } from 'react';
import { Copy, NotebookPen, Sparkles, X } from 'lucide-react';
import {
  copyTextToClipboard,
  extractSelectionContent,
  type ExtractedSelection,
} from '../utils/selectionToMarkdown';
import { useToast } from '../context/ToastContext';

interface SmartSelectionBarProps {
  courseTitle: string;
  moduleTitle: string;
  lessonTitle: string;
  onAddToNotes: (formattedMarkdown: string) => void;
  onJumpToNotes: () => void;
}

const EXCLUDED_SELECTOR =
  'input, textarea, button, select, [role="dialog"], [data-no-selection-bar="true"]';

function getElement(node: Node | null): Element | null {
  if (!node) return null;
  return node.nodeType === Node.ELEMENT_NODE
    ? (node as Element)
    : node.parentElement;
}

function isSelectionValidInLesson(sel: Selection | null): Range | null {
  if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return null;

  const rawText = sel.toString().trim();
  if (rawText.length < 3) return null;

  const range = sel.getRangeAt(0);
  const startEl = getElement(range.startContainer);
  const endEl = getElement(range.endContainer);
  const commonEl = getElement(range.commonAncestorContainer);

  if (!startEl || !endEl || !commonEl) return null;

  // Must be inside a lesson reading container
  const lessonContainer =
    startEl.closest('[data-selectable-lesson="true"]') &&
    endEl.closest('[data-selectable-lesson="true"]');
  if (!lessonContainer) return null;

  // Ignore selections inside inputs, textareas, buttons, modals, or notes editor
  if (
    startEl.closest(EXCLUDED_SELECTOR) ||
    endEl.closest(EXCLUDED_SELECTOR) ||
    commonEl.closest(EXCLUDED_SELECTOR)
  ) {
    return null;
  }

  return range;
}

export const SmartSelectionBar: React.FC<SmartSelectionBarProps> = ({
  courseTitle,
  moduleTitle,
  lessonTitle,
  onAddToNotes,
  onJumpToNotes,
}) => {
  const { showToast } = useToast();
  const [selection, setSelection] = useState<ExtractedSelection | null>(null);

  const clearSelection = useCallback(() => {
    setSelection(null);
    try {
      window.getSelection()?.removeAllRanges();
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    let timerId: number | undefined;

    const evaluate = () => {
      const sel = window.getSelection();
      const range = isSelectionValidInLesson(sel);
      if (!range) {
        setSelection(null);
        return;
      }
      const extracted = extractSelectionContent(range);
      if (extracted.preview.length < 3) {
        setSelection(null);
        return;
      }
      setSelection(extracted);
    };

    const onSelectionChange = () => {
      if (timerId !== undefined) window.clearTimeout(timerId);
      timerId = window.setTimeout(evaluate, 150);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelection(null);
      }
    };

    document.addEventListener('selectionchange', onSelectionChange);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      if (timerId !== undefined) window.clearTimeout(timerId);
      document.removeEventListener('selectionchange', onSelectionChange);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const preventFocusLoss = (e: React.SyntheticEvent) => {
    e.preventDefault();
  };

  const handleAskAI = async () => {
    if (!selection) return;
    const prompt = [
      `بذاكر كورس "${courseTitle}" — ${moduleTitle} — درس "${lessonTitle}".`,
      'محتاجك تشرحلي الجزء ده بالتفصيل وبأسلوب مبسط كأنك دكتور مصري بيشرح لحد جديد في المجال، مع مثال عملي من المزرعة لو ينفع، ومن غير حشو أو تطويل:',
      '',
      '"""',
      selection.markdown,
      '"""',
    ].join('\n');

    const ok = await copyTextToClipboard(prompt);
    clearSelection();

    if (ok) {
      showToast('تم نسخ سؤالك للـ AI — الصقه في Gemini أو ChatGPT', 'success', {
        durationMs: 6000,
        action:
          typeof navigator !== 'undefined' && navigator.onLine
            ? {
                label: 'فتح Gemini ↗',
                href: 'https://gemini.google.com/app',
              }
            : undefined,
      });
    } else {
      showToast('تعذّر النسخ التلقائي — حاول مرة أخرى.', 'warning');
    }
  };

  const handleAddToNotes = () => {
    if (!selection) return;
    const snippet = selection.markdown;
    onAddToNotes(snippet);
    clearSelection();
    showToast('تمت الإضافة لملاحظات الدرس بالفورمات', 'success', {
      durationMs: 5500,
      action: {
        label: 'عرض الملاحظات',
        onClick: onJumpToNotes,
      },
    });
  };

  const handleCopy = async () => {
    if (!selection) return;
    const ok = await copyTextToClipboard(selection.plainText);
    clearSelection();
    if (ok) {
      showToast('تم نسخ النص', 'success');
    } else {
      showToast('تعذّر نسخ النص — حاول مرة أخرى.', 'warning');
    }
  };

  if (!selection) return null;

  return (
    <div
      data-no-selection-bar="true"
      role="region"
      aria-label="شريط إجراءات النص المحدد"
      className="print:hidden fixed inset-x-3 md:inset-x-0 md:mx-auto md:max-w-xl z-50 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] md:bottom-6 animate-sheet-in"
    >
      <div className="rounded-2xl border border-hairline bg-elevated shadow-2xl p-2 space-y-2">
        {/* Top Preview Strip + Dismiss */}
        <div className="flex items-center justify-between gap-2 ps-2.5 pe-1">
          <p className="text-xs text-muted truncate flex-1 min-w-0">
            «{selection.preview}»
          </p>
          <button
            type="button"
            onMouseDown={preventFocusLoss}
            onPointerDown={preventFocusLoss}
            onClick={clearSelection}
            aria-label="إغلاق شريط التحديد"
            className="inline-flex items-center justify-center min-h-11 min-w-11 -my-1.5 rounded-xl text-muted hover:text-ink hover:bg-canvas shrink-0 transition-transform duration-150 ease-out active:scale-[0.98]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 3 Thumb-Friendly Action Buttons (>= 44px height, proportional widths for 360px+) */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onMouseDown={preventFocusLoss}
            onPointerDown={preventFocusLoss}
            onClick={handleAskAI}
            className="flex-1 min-w-0 inline-flex items-center justify-center gap-1.5 min-h-11 px-2.5 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs sm:text-sm font-semibold whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98]"
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>اسأل AI</span>
          </button>

          <button
            type="button"
            onMouseDown={preventFocusLoss}
            onPointerDown={preventFocusLoss}
            onClick={handleAddToNotes}
            className="flex-[1.35] min-w-0 inline-flex items-center justify-center gap-1.5 min-h-11 px-2.5 rounded-lg border border-hairline bg-canvas hover:border-accent text-ink text-xs sm:text-sm font-semibold whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98]"
          >
            <NotebookPen className="w-4 h-4 text-accent shrink-0" />
            <span>أضف للملاحظات</span>
          </button>

          <button
            type="button"
            onMouseDown={preventFocusLoss}
            onPointerDown={preventFocusLoss}
            onClick={handleCopy}
            className="shrink-0 inline-flex items-center justify-center gap-1.5 min-h-11 px-3 sm:px-4 rounded-lg border border-hairline bg-canvas hover:border-accent text-ink text-xs sm:text-sm font-semibold whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98]"
          >
            <Copy className="w-4 h-4 text-muted shrink-0" />
            <span>نسخ</span>
          </button>
        </div>
      </div>
    </div>
  );
};
