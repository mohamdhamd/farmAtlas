import React, { useEffect, useMemo, useRef, useState } from 'react';
import katex from 'katex';
import {
  ChevronDown,
  ChevronUp,
  Eye,
  NotebookPen,
  PencilLine,
  Save,
  Trash2,
} from 'lucide-react';
import { useStudy } from '../context/StudyContext';
import { RichText } from './blocks/RichText';

export interface NotesFocusRequest {
  nonce: number;
  mode: 'preview' | 'edit';
}

interface LessonNotesPanelProps {
  lessonId: string;
  focusRequest?: NotesFocusRequest | null;
}

type NoteNode =
  | { type: 'hr' }
  | { type: 'heading'; text: string }
  | { type: 'math-block'; latex: string }
  | { type: 'quote'; lines: string[] }
  | { type: 'bullets'; items: string[] }
  | { type: 'table'; rows: string[][] }
  | { type: 'paragraph'; text: string };

function parseMarkdownNotes(raw: string): NoteNode[] {
  const nodes: NoteNode[] = [];
  const lines = raw.replace(/\r\n/g, '\n').split('\n');
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Horizontal rule
    if (/^-{3,}$/.test(trimmed)) {
      nodes.push({ type: 'hr' });
      i++;
      continue;
    }

    // Display math block ($$ ... $$)
    if (trimmed.startsWith('$$')) {
      if (trimmed.endsWith('$$') && trimmed.length > 4) {
        nodes.push({ type: 'math-block', latex: trimmed.slice(2, -2).trim() });
        i++;
        continue;
      }
      const mathLines: string[] = [];
      const firstAfter = trimmed.slice(2).trim();
      if (firstAfter) mathLines.push(firstAfter);
      i++;
      while (i < lines.length && !lines[i].trim().endsWith('$$')) {
        mathLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) {
        const lastBefore = lines[i].trim().slice(0, -2).trim();
        if (lastBefore) mathLines.push(lastBefore);
        i++;
      }
      nodes.push({ type: 'math-block', latex: mathLines.join('\n').trim() });
      continue;
    }

    // Heading (## or ###)
    const headingMatch = trimmed.match(/^#{1,4}\s+(.+)$/);
    if (headingMatch) {
      nodes.push({ type: 'heading', text: headingMatch[1] });
      i++;
      continue;
    }

    // Blockquote (> ...)
    if (trimmed.startsWith('>')) {
      const qLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        qLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      nodes.push({ type: 'quote', lines: qLines });
      continue;
    }

    // Bullet list (- ... or * ...)
    if (/^[-*•]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*•]\s+/, ''));
        i++;
      }
      nodes.push({ type: 'bullets', items });
      continue;
    }

    // Pipe table rows
    if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
      const rows: string[][] = [];
      while (
        i < lines.length &&
        lines[i].trim().startsWith('|') &&
        lines[i].trim().endsWith('|')
      ) {
        const cells = lines[i]
          .trim()
          .slice(1, -1)
          .split('|')
          .map((c) => c.trim());
        const isSeparator = cells.every((c) => /^:?-+:?$/.test(c));
        if (!isSeparator) {
          rows.push(cells);
        }
        i++;
      }
      if (rows.length > 0) {
        nodes.push({ type: 'table', rows });
      }
      continue;
    }

    // Regular paragraph (consume contiguous text lines)
    const pLines: string[] = [trimmed];
    i++;
    while (i < lines.length) {
      const next = lines[i].trim();
      if (
        !next ||
        /^-{3,}$/.test(next) ||
        next.startsWith('$$') ||
        /^#{1,4}\s+/.test(next) ||
        next.startsWith('>') ||
        /^[-*•]\s+/.test(next) ||
        (next.startsWith('|') && next.endsWith('|'))
      ) {
        break;
      }
      pLines.push(next);
      i++;
    }
    nodes.push({ type: 'paragraph', text: pLines.join(' ') });
  }

  return nodes;
}

const NotesMarkdownPreview: React.FC<{ content: string }> = ({ content }) => {
  const nodes = useMemo(() => parseMarkdownNotes(content), [content]);

  if (nodes.length === 0) {
    return (
      <p className="text-sm text-muted py-4 text-center">
        لا توجد ملاحظات بعد — انتقل إلى «تعديل» للكتابة أو حدد أي نص في الدرس واضغط «أضف للملاحظات».
      </p>
    );
  }

  return (
    <div className="space-y-3 py-2 text-ink/90">
      {nodes.map((node, idx) => {
        switch (node.type) {
          case 'hr':
            return <hr key={idx} className="border-hairline my-4" />;
          case 'heading':
            return (
              <h4 key={idx} className="text-base font-bold text-ink leading-[1.4] pt-1">
                <RichText text={node.text} />
              </h4>
            );
          case 'math-block': {
            let html = node.latex;
            try {
              html = katex.renderToString(node.latex, {
                displayMode: true,
                throwOnError: false,
                strict: false,
                trust: false,
              });
            } catch {
              // fallback
            }
            return (
              <div
                key={idx}
                dir="ltr"
                className="rounded-lg bg-canvas border border-hairline px-3 py-3 overflow-x-auto text-center tabular-nums"
                dangerouslySetInnerHTML={{ __html: html }}
              />
            );
          }
          case 'quote':
            return (
              <blockquote
                key={idx}
                className="rounded-lg border border-hairline border-s-[3px] border-s-accent bg-canvas px-3.5 py-2.5 text-sm leading-[1.75] space-y-1"
              >
                {node.lines.map((line, lIdx) => (
                  <p key={lIdx}>
                    <RichText text={line} />
                  </p>
                ))}
              </blockquote>
            );
          case 'bullets':
            return (
              <ul key={idx} className="space-y-1.5 ps-1">
                {node.items.map((item, bIdx) => (
                  <li key={bIdx} className="flex items-start gap-2.5 text-sm leading-[1.75]">
                    <span
                      aria-hidden="true"
                      className="mt-2.5 w-1.5 h-1.5 rounded-full bg-accent shrink-0"
                    />
                    <span className="min-w-0 flex-1">
                      <RichText text={item} />
                    </span>
                  </li>
                ))}
              </ul>
            );
          case 'table':
            return (
              <div
                key={idx}
                className="overflow-x-auto rounded-lg border border-hairline"
              >
                <table className="w-full text-start border-collapse text-xs sm:text-sm tabular-nums">
                  <tbody className="divide-y divide-hairline">
                    {node.rows.map((row, rIdx) => (
                      <tr
                        key={rIdx}
                        className={rIdx === 0 ? 'bg-canvas font-semibold text-ink' : 'bg-surface'}
                      >
                        {row.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            className="px-3 py-2 border-e last:border-e-0 border-hairline align-top"
                          >
                            <RichText text={cell} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case 'paragraph':
            return (
              <p key={idx} className="text-sm sm:text-base leading-[1.8]">
                <RichText text={node.text} />
              </p>
            );
        }
      })}
    </div>
  );
};

export const LessonNotesPanel: React.FC<LessonNotesPanelProps> = ({
  lessonId,
  focusRequest,
}) => {
  const { getNote, saveNote } = useStudy();
  const existingNote = getNote(lessonId);
  const sectionRef = useRef<HTMLElement>(null);

  const [isOpen, setIsOpen] = useState<boolean>(() =>
    Boolean(existingNote?.text.trim())
  );
  const [mode, setMode] = useState<'preview' | 'edit'>(() =>
    existingNote?.text.trim() ? 'preview' : 'edit'
  );
  const [draft, setDraft] = useState<string>(existingNote?.text ?? '');
  const [savedNotice, setSavedNotice] = useState(false);

  // Sync draft when switching lessons or when SmartSelectionBar appends externally
  useEffect(() => {
    const noteText = existingNote?.text ?? '';
    setDraft(noteText);
  }, [lessonId, existingNote?.text]);

  useEffect(() => {
    const hasContent = Boolean(existingNote?.text.trim());
    setIsOpen(hasContent);
    setMode(hasContent ? 'preview' : 'edit');
    setSavedNotice(false);
    // Only run on lessonId change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessonId]);

  // Respond to "عرض الملاحظات" jump signal from SmartSelectionBar toast
  useEffect(() => {
    if (!focusRequest) return;
    setIsOpen(true);
    setMode(focusRequest.mode);
    window.setTimeout(() => {
      sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  }, [focusRequest]);

  // Debounced auto-save when editing
  useEffect(() => {
    const currentSaved = existingNote?.text ?? '';
    if (draft === currentSaved) return;
    const timer = window.setTimeout(() => {
      saveNote(lessonId, draft);
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 1800);
    }, 450);
    return () => window.clearTimeout(timer);
  }, [draft, existingNote?.text, lessonId, saveNote]);

  const handleManualSave = () => {
    saveNote(lessonId, draft);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  const handleClear = () => {
    setDraft('');
    saveNote(lessonId, '');
    setMode('edit');
  };

  const formattedDate = existingNote?.updatedAt
    ? new Intl.DateTimeFormat('ar-EG', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(new Date(existingNote.updatedAt))
    : null;

  return (
    <section
      ref={sectionRef}
      data-no-selection-bar="true"
      className="mt-8 rounded-2xl border border-hairline bg-surface overflow-hidden scroll-mt-24"
    >
      <button
        type="button"
        onClick={() => setIsOpen((o) => !o)}
        className="w-full flex items-center justify-between gap-3 px-4 sm:px-5 min-h-14 py-3 text-start hover:bg-canvas/70 transition-colors duration-150"
      >
        <div className="flex items-center gap-3 min-w-0">
          <NotebookPen className="w-4 h-4 text-accent shrink-0" />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-ink">
                ملاحظاتي الشخصية على الدرس
              </span>
              {draft.trim().length > 0 && (
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-accent-soft text-accent-ink whitespace-nowrap">
                  محفوظة
                </span>
              )}
            </div>
            <p className="text-xs text-muted truncate mt-0.5">
              {formattedDate
                ? `آخر تعديل: ${formattedDate}`
                : 'سجّل ملخصاتك أو أضف اقتباسات من الدرس — تدعم التنسيق والمعادلات'}
            </p>
          </div>
        </div>
        {isOpen ? (
          <ChevronUp className="w-4 h-4 text-muted shrink-0" />
        ) : (
          <ChevronDown className="w-4 h-4 text-muted shrink-0" />
        )}
      </button>

      {isOpen && (
        <div className="px-4 sm:px-5 pb-4 pt-3 border-t border-hairline space-y-3">
          {/* Preview / Edit Concentric Pill Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div
              role="tablist"
              aria-label="وضع عرض الملاحظات"
              className="inline-flex rounded-xl border border-hairline bg-canvas p-1 gap-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'preview'}
                onClick={() => setMode('preview')}
                className={`inline-flex items-center justify-center gap-1.5 min-h-9 px-3 rounded-lg text-xs font-semibold whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98] ${
                  mode === 'preview'
                    ? 'bg-accent text-white'
                    : 'text-muted hover:text-ink'
                }`}
              >
                <Eye className="w-3.5 h-3.5 shrink-0" />
                <span>معاينة</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'edit'}
                onClick={() => setMode('edit')}
                className={`inline-flex items-center justify-center gap-1.5 min-h-9 px-3 rounded-lg text-xs font-semibold whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98] ${
                  mode === 'edit'
                    ? 'bg-accent text-white'
                    : 'text-muted hover:text-ink'
                }`}
              >
                <PencilLine className="w-3.5 h-3.5 shrink-0" />
                <span>تعديل</span>
              </button>
            </div>

            {draft.trim().length > 0 && (
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center justify-center gap-1.5 min-h-9 px-3 rounded-lg text-xs font-semibold text-rose-700 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/30 whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98]"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>مسح</span>
              </button>
            )}
          </div>

          {mode === 'preview' ? (
            <NotesMarkdownPreview content={draft} />
          ) : (
            <>
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                rows={5}
                placeholder="اكتب ملاحظاتك هنا... يدعم **الخط العريض**، القوائم (- نقطة)، الاقتباسات (>)، ومعادلات $LaTeX$."
                className="w-full rounded-xl border border-hairline bg-canvas p-3.5 text-base leading-[1.7] text-ink placeholder:text-muted focus:outline-none focus:border-accent resize-y"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-muted">
                  {savedNotice
                    ? '✓ تم الحفظ تلقائياً في المتصفح'
                    : 'الحفظ التلقائي مفعّل — يدعم التنسيق والمعادلات عند المعاينة'}
                </span>
                <button
                  type="button"
                  onClick={handleManualSave}
                  className="inline-flex items-center justify-center gap-1.5 min-h-11 px-4 rounded-xl text-xs font-semibold bg-accent hover:bg-accent-hover text-white whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98]"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>حفظ</span>
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </section>
  );
};
