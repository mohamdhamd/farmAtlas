import React, { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, NotebookPen, Save, Trash2 } from 'lucide-react';
import { useStudy } from '../context/StudyContext';

interface LessonNotesPanelProps {
  lessonId: string;
}

export const LessonNotesPanel: React.FC<LessonNotesPanelProps> = ({ lessonId }) => {
  const { getNote, saveNote } = useStudy();
  const existingNote = getNote(lessonId);

  const [isOpen, setIsOpen] = useState<boolean>(() =>
    Boolean(existingNote?.text.trim())
  );
  const [draft, setDraft] = useState<string>(existingNote?.text ?? '');
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    const note = getNote(lessonId);
    setDraft(note?.text ?? '');
    setIsOpen(Boolean(note?.text.trim()));
    setSavedNotice(false);
  }, [lessonId, getNote]);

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
  };

  const formattedDate = existingNote?.updatedAt
    ? new Intl.DateTimeFormat('ar-EG', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(new Date(existingNote.updatedAt))
    : null;

  return (
    <section className="mt-8 rounded-2xl border border-hairline bg-surface overflow-hidden">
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
                : 'سجّل ملخصاتك أو ملاحظاتك الميدانية — تُحفظ تلقائياً على جهازك'}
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
        <div className="px-4 sm:px-5 pb-4 pt-3 border-t border-hairline">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={4}
            placeholder="اكتب ملاحظاتك هنا... مثل: نسب خلط المزرعة، أسئلة للمراجعة، أو أرقام مهمة للامتحان."
            className="w-full rounded-xl border border-hairline bg-canvas p-3.5 text-base leading-[1.7] text-ink placeholder:text-muted focus:outline-none focus:border-accent resize-y"
          />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-muted">
              {savedNotice
                ? '✓ تم الحفظ تلقائياً في المتصفح'
                : 'الحفظ التلقائي مفعّل — يمكنك التصدير من النسخ الاحتياطي'}
            </span>
            <div className="flex items-center gap-2">
              {draft.trim().length > 0 && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="inline-flex items-center justify-center gap-1.5 min-h-11 px-3.5 rounded-xl text-xs font-semibold text-rose-700 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/30 whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98]"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>مسح</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleManualSave}
                className="inline-flex items-center justify-center gap-1.5 min-h-11 px-4 rounded-xl text-xs font-semibold bg-accent hover:bg-accent-hover text-white whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98]"
              >
                <Save className="w-3.5 h-3.5" />
                <span>حفظ</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
