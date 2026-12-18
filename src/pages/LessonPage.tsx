import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  Eye,
  EyeOff,
  Printer,
  Zap,
} from 'lucide-react';
import { getLessonContext } from '../data/registry';
import { CHEAT_SHEET_BLOCK_TYPES } from '../data/types';
import { useStudy } from '../context/StudyContext';
import { useToast } from '../context/ToastContext';
import {
  BlockRenderer,
  type BlockBookmarkContext,
} from '../components/blocks/BlockRenderer';
import {
  LessonNotesPanel,
  type NotesFocusRequest,
} from '../components/LessonNotesPanel';
import { LessonToc, type TocHeading } from '../components/LessonToc';
import { SmartSelectionBar } from '../components/SmartSelectionBar';

const HAS_NUMERIC = /[\d٠-٩]/;

export const LessonPage: React.FC = () => {
  const { courseId, moduleId, lessonId } = useParams();
  const [searchParams] = useSearchParams();
  const ctx = getLessonContext(courseId, moduleId, lessonId);

  const {
    isStudied,
    toggleStudied,
    isBookmarked,
    toggleBookmark,
    getNote,
    saveNote,
    recordVisit,
  } = useStudy();
  const { showToast } = useToast();

  const [cheatSheetOnly, setCheatSheetOnly] = useState(false);
  const [recallMode, setRecallMode] = useState(false);
  const [revealedKeys, setRevealedKeys] = useState<Set<string>>(() => new Set());
  const [highlightedBlock, setHighlightedBlock] = useState<number | null>(null);
  const [notesFocusReq, setNotesFocusReq] = useState<NotesFocusRequest | null>(null);

  const targetBlockParam = searchParams.get('block');

  useEffect(() => {
    if (!ctx) return;
    recordVisit(ctx.course.id, ctx.module.id, ctx.lesson.id);
    setCheatSheetOnly(false);
    setRecallMode(false);
    setRevealedKeys(new Set());

    if (targetBlockParam !== null) {
      const idx = Number(targetBlockParam);
      if (!Number.isNaN(idx)) {
        setHighlightedBlock(idx);
        const scrollTimer = window.setTimeout(() => {
          document
            .getElementById(`block-${idx}`)
            ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 80);
        const clearTimer = window.setTimeout(() => setHighlightedBlock(null), 2600);
        return () => {
          window.clearTimeout(scrollTimer);
          window.clearTimeout(clearTimer);
        };
      }
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, [ctx?.course.id, ctx?.module.id, ctx?.lesson.id, targetBlockParam, recordVisit]);

  const allRecallKeys = useMemo(() => {
    if (!ctx) return [];
    const keys: string[] = [];
    ctx.lesson.blocks.forEach((block, index) => {
      if (block.type === 'keyNumbers') {
        block.items.forEach((_item, itemIdx) => {
          keys.push(`b${index}-item-${itemIdx}`);
        });
      } else if (block.type === 'table') {
        block.rows.forEach((row, rIdx) => {
          row.forEach((cell, cIdx) => {
            if (cIdx > 0 && HAS_NUMERIC.test(cell)) {
              keys.push(`b${index}-r${rIdx}-c${cIdx}`);
            }
          });
        });
      }
    });
    return keys;
  }, [ctx]);

  const tocHeadings = useMemo<TocHeading[]>(() => {
    if (!ctx || cheatSheetOnly) return [];
    const list: TocHeading[] = [];
    ctx.lesson.blocks.forEach((block, index) => {
      if (block.type === 'heading' && block.level === 2) {
        list.push({ id: `block-${index}`, text: block.text });
      }
    });
    return list;
  }, [ctx, cheatSheetOnly]);

  const handleToggleReveal = useCallback((key: string) => {
    setRevealedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, []);

  const allRevealed =
    allRecallKeys.length > 0 && allRecallKeys.every((k) => revealedKeys.has(k));

  const handleRevealOrHideAll = () => {
    if (allRevealed) {
      setRevealedKeys(new Set());
    } else {
      setRevealedKeys(new Set(allRecallKeys));
    }
  };

  const handleAppendSelectedNote = useCallback(
    (formattedMarkdown: string) => {
      if (!ctx) return;
      const current = getNote(ctx.lesson.id)?.text.trim() ?? '';
      const trimmedSnippet = formattedMarkdown.trim();
      if (!trimmedSnippet) return;
      const nextText = current
        ? `${current}\n\n---\n\n${trimmedSnippet}`
        : trimmedSnippet;
      saveNote(ctx.lesson.id, nextText);
    },
    [ctx, getNote, saveNote]
  );

  const handleJumpToNotes = useCallback(() => {
    setNotesFocusReq({ nonce: Date.now(), mode: 'preview' });
  }, []);

  if (!ctx) {
    return (
      <div className="rounded-2xl border border-hairline bg-surface p-10 text-center space-y-4">
        <h1 className="text-xl font-bold text-ink">الدرس غير موجود</h1>
        <p className="text-sm text-muted">
          تأكد من رابط الدرس أو عد إلى الصفحة الرئيسية.
        </p>
        <Link
          to="/"
          className="inline-flex items-center justify-center gap-2 min-h-11 px-4 rounded-xl bg-accent text-white text-sm font-semibold whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
          <span>العودة للرئيسية</span>
        </Link>
      </div>
    );
  }

  const { course, module: mod, lesson, prevLesson, nextLesson } = ctx;
  const studied = isStudied(lesson.id);
  const lessonBookmarked = isBookmarked(lesson.id);

  const visibleBlocks = lesson.blocks
    .map((block, index) => ({ block, index }))
    .filter(({ block }) =>
      cheatSheetOnly ? CHEAT_SHEET_BLOCK_TYPES.has(block.type) : true
    );

  const cheatCount = lesson.blocks.filter((b) =>
    CHEAT_SHEET_BLOCK_TYPES.has(b.type)
  ).length;

  const handleToggleStudied = () => {
    const nowStudied = toggleStudied(lesson.id);
    showToast(
      nowStudied
        ? 'أحسنت! تم تسجيل الدرس ضمن الدروس المكتملة.'
        : 'تمت إزالة علامة الإتمام عن هذا الدرس.',
      nowStudied ? 'success' : 'info'
    );
  };

  const handleToggleLessonBookmark = () => {
    const added = toggleBookmark({
      id: lesson.id,
      kind: 'lesson',
      courseId: course.id,
      moduleId: mod.id,
      lessonId: lesson.id,
      title: lesson.titleAr,
      subtitle: `الوحدة ${mod.number}: ${mod.titleAr}`,
    });
    showToast(
      added ? 'تم حفظ الدرس في المفضلة.' : 'تمت إزالة الدرس من المفضلة.',
      added ? 'success' : 'info'
    );
  };

  const bookmarkCtx: BlockBookmarkContext = {
    courseId: course.id,
    moduleId: mod.id,
    lessonId: lesson.id,
    lessonTitle: lesson.titleAr,
    isBookmarked,
    onToggleBlockBookmark: (blockIndex, title) => {
      const added = toggleBookmark({
        id: `${lesson.id}::block::${blockIndex}`,
        kind: 'block',
        courseId: course.id,
        moduleId: mod.id,
        lessonId: lesson.id,
        blockIndex,
        title,
        subtitle: lesson.titleAr,
      });
      showToast(
        added ? 'تم حفظ العنصر في المفضلة.' : 'تمت إزالة العنصر من المفضلة.',
        added ? 'success' : 'info'
      );
    },
  };

  return (
    <div className="xl:flex xl:items-start xl:gap-10">
      <article className="flex-1 min-w-0 space-y-6">
        {/* Lesson Header */}
        <header className="pb-6 border-b border-hairline space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <Link
                to={`/course/${course.id}/module/${mod.id}`}
                className="font-semibold text-accent-ink hover:underline"
              >
                الوحدة {mod.number}: {mod.titleAr}
              </Link>
              {lesson.estimatedMinutes && (
                <>
                  <span className="text-muted/50" aria-hidden="true">
                    ·
                  </span>
                  <span className="inline-flex items-center gap-1 text-muted tabular-nums">
                    <Clock className="w-3.5 h-3.5" />
                    <span>قراءة ~{lesson.estimatedMinutes} دقيقة</span>
                  </span>
                </>
              )}
            </div>

            <div className="print:hidden flex items-center gap-2">
              <button
                type="button"
                onClick={handleToggleLessonBookmark}
                aria-label={
                  lessonBookmarked ? 'إزالة الدرس من المفضلة' : 'حفظ الدرس في المفضلة'
                }
                aria-pressed={lessonBookmarked}
                title={lessonBookmarked ? 'محفوظ في المفضلة' : 'حفظ في المفضلة'}
                className={`inline-flex items-center justify-center min-h-11 min-w-11 rounded-xl border transition-transform duration-150 ease-out active:scale-[0.98] ${
                  lessonBookmarked
                    ? 'bg-accent-soft border-emerald-700/25 dark:border-emerald-400/25 text-accent-ink'
                    : 'bg-surface border-hairline text-muted hover:text-ink hover:border-accent'
                }`}
              >
                <Bookmark
                  className={`w-4 h-4 ${lessonBookmarked ? 'fill-current' : ''}`}
                />
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                aria-label="طباعة الدرس"
                title="طباعة الدرس أو حفظ PDF"
                className="hidden sm:inline-flex items-center justify-center min-h-11 min-w-11 rounded-xl border border-hairline bg-surface text-muted hover:text-ink hover:border-accent transition-transform duration-150 ease-out active:scale-[0.98]"
              >
                <Printer className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleToggleStudied}
                className={`inline-flex items-center justify-center gap-2 min-h-11 px-4 rounded-xl text-xs sm:text-sm font-semibold border whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98] ${
                  studied
                    ? 'bg-accent text-white border-transparent hover:bg-accent-hover'
                    : 'bg-surface text-ink border-hairline hover:border-accent'
                }`}
              >
                {studied ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>تمت المذاكرة</span>
                  </>
                ) : (
                  <>
                    <Circle className="w-4 h-4 text-muted shrink-0" />
                    <span>تحديد «تمت المذاكرة»</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="space-y-1.5 max-w-[68ch]">
            <h1 className="text-2xl sm:text-3xl font-bold text-ink leading-[1.35]">
              {lesson.titleAr}
            </h1>
            {lesson.titleEn && (
              <p dir="ltr" className="text-xs sm:text-sm font-mono text-muted">
                {lesson.titleEn}
              </p>
            )}
            {lesson.summary && (
              <p className="text-base text-muted leading-[1.8] pt-0.5">
                {lesson.summary}
              </p>
            )}
          </div>

          {/* Study Toolbar: Active Recall + Quick Revision + Tags */}
          <div className="print:hidden pt-2 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              {allRecallKeys.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setRecallMode((v) => !v);
                    setRevealedKeys(new Set());
                  }}
                  aria-pressed={recallMode}
                  className={`inline-flex items-center justify-center gap-1.5 min-h-11 px-3.5 rounded-xl text-xs font-semibold border whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98] ${
                    recallMode
                      ? 'bg-accent text-white border-transparent'
                      : 'bg-surface border-hairline text-ink hover:border-accent'
                  }`}
                >
                  {recallMode ? (
                    <EyeOff className="w-4 h-4 shrink-0" />
                  ) : (
                    <Eye className="w-4 h-4 shrink-0 text-accent" />
                  )}
                  <span>اختبر نفسك (إخفاء الأرقام)</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setCheatSheetOnly((v) => !v)}
                className={`inline-flex items-center justify-center gap-1.5 min-h-11 px-3.5 rounded-xl text-xs font-semibold border whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98] ${
                  cheatSheetOnly
                    ? 'bg-accent text-white border-transparent'
                    : 'bg-accent-soft border-emerald-700/20 dark:border-emerald-400/20 text-accent-ink hover:border-accent'
                }`}
              >
                {cheatSheetOnly ? (
                  <>
                    <BookOpen className="w-4 h-4 shrink-0" />
                    <span className="tabular-nums">
                      عرض الشرح الكامل ({lesson.blocks.length})
                    </span>
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4 shrink-0" />
                    <span className="tabular-nums">
                      مراجعة سريعة فقط ({cheatCount})
                    </span>
                  </>
                )}
              </button>
            </div>

            {lesson.tags && lesson.tags.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                {lesson.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-xs font-medium px-2.5 py-1 rounded-lg bg-surface border border-hairline text-muted"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </header>

        {/* Active Recall Mode Bar */}
        {recallMode && (
          <div className="print:hidden rounded-xl border border-hairline border-s-[3px] border-s-accent bg-surface px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <span className="font-semibold text-ink">
              وضع «اختبر نفسك» مفعّل — اضغط على أي رقم مخفي للتأكد من حفظك.
            </span>
            <button
              type="button"
              onClick={handleRevealOrHideAll}
              className="inline-flex items-center justify-center gap-1.5 min-h-9 px-3 rounded-lg bg-accent-soft text-accent-ink text-xs font-semibold whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98]"
            >
              {allRevealed ? (
                <>
                  <EyeOff className="w-3.5 h-3.5" />
                  <span>إخفاء الكل</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" />
                  <span>إظهار الكل</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* Cheat Sheet Filter Banner */}
        {cheatSheetOnly && (
          <div className="print:hidden rounded-xl border border-hairline border-s-[3px] border-s-accent bg-accent-soft px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <span className="font-semibold text-ink tabular-nums">
              وضع المراجعة السريعة مفعّل — يعرض الأرقام المفتاحية والمعادلات والجداول والقواعد فقط ({visibleBlocks.length} عناصر).
            </span>
            <Link
              to={`/course/${course.id}/module/${mod.id}?mode=cheatsheet`}
              className="font-semibold text-accent-ink underline underline-offset-4 whitespace-nowrap"
            >
              عرض مراجعة الوحدة بالكامل
            </Link>
          </div>
        )}

        {/* Lesson Blocks (selectable container for SmartSelectionBar) */}
        <div data-selectable-lesson="true" className="pt-1">
          {visibleBlocks.length === 0 ? (
            <div className="rounded-2xl border border-hairline bg-surface p-8 text-center space-y-3">
              <p className="text-sm text-muted">
                لا توجد عناصر مطابقة للفلتر الحالي في هذا الدرس.
              </p>
              <button
                type="button"
                onClick={() => setCheatSheetOnly(false)}
                className="inline-flex items-center justify-center min-h-11 px-4 rounded-xl border border-hairline bg-canvas text-xs font-semibold text-ink hover:border-accent whitespace-nowrap"
              >
                إظهار الشرح الكامل
              </button>
            </div>
          ) : (
            visibleBlocks.map(({ block, index }) => (
              <BlockRenderer
                key={index}
                block={block}
                index={index}
                highlighted={highlightedBlock === index}
                recallMode={recallMode}
                revealedKeys={revealedKeys}
                onToggleReveal={handleToggleReveal}
                bookmarkCtx={bookmarkCtx}
              />
            ))
          )}

          {/* Bottom Studied Completion Bar */}
          <div
            data-no-selection-bar="true"
            className="print:hidden mt-10 pt-6 border-t border-hairline flex flex-wrap items-center justify-between gap-3"
          >
            <p className="text-sm text-muted max-w-[60ch]">
              {studied
                ? 'أنجزت هذا الدرس — يمكنك تدوين ملاحظاتك أدناه أو الانتقال للدرس التالي.'
                : 'أنهيت قراءة الدرس؟ سجّله كمكتمل لمتابعة تقدمك في الوحدة.'}
            </p>
            <button
              type="button"
              onClick={handleToggleStudied}
              className={`inline-flex items-center justify-center gap-2 min-h-11 px-4 rounded-xl text-sm font-semibold whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98] ${
                studied
                  ? 'bg-accent-soft text-accent-ink border border-emerald-700/25 dark:border-emerald-400/25'
                  : 'bg-accent text-white hover:bg-accent-hover'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{studied ? 'تمت المذاكرة ✓' : 'تمت المذاكرة'}</span>
            </button>
          </div>
        </div>

        {/* Personal Notes Panel */}
        <div className="print:hidden">
          <LessonNotesPanel
            lessonId={lesson.id}
            focusRequest={notesFocusReq}
          />
        </div>

        {/* Prev / Next Lesson Navigation */}
        <nav
          aria-label="التنقل بين الدروس"
          className="print:hidden grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2"
        >
          {prevLesson ? (
            <Link
              to={`/course/${prevLesson.courseId}/module/${prevLesson.moduleId}/lesson/${prevLesson.lesson.id}`}
              className="rounded-xl border border-hairline bg-surface hover:border-accent p-4 transition-transform duration-150 ease-out active:scale-[0.98] flex items-center gap-3 min-w-0"
            >
              <ArrowLeft className="w-5 h-5 text-accent-ink shrink-0 rtl:rotate-180" />
              <div className="min-w-0">
                <div className="text-xs text-muted">الدرس السابق</div>
                <div className="text-sm font-semibold text-ink truncate">
                  {prevLesson.lesson.titleAr}
                </div>
              </div>
            </Link>
          ) : (
            <Link
              to={`/course/${course.id}/module/${mod.id}`}
              className="rounded-xl border border-hairline bg-surface hover:border-accent p-4 transition-transform duration-150 ease-out active:scale-[0.98] flex items-center gap-3 min-w-0"
            >
              <ArrowLeft className="w-5 h-5 text-muted shrink-0 rtl:rotate-180" />
              <div className="min-w-0">
                <div className="text-xs text-muted">العودة إلى</div>
                <div className="text-sm font-semibold text-ink truncate">
                  الوحدة {mod.number}: {mod.titleAr}
                </div>
              </div>
            </Link>
          )}

          {nextLesson ? (
            <Link
              to={`/course/${nextLesson.courseId}/module/${nextLesson.moduleId}/lesson/${nextLesson.lesson.id}`}
              className="rounded-xl border border-hairline bg-surface hover:border-accent p-4 transition-transform duration-150 ease-out active:scale-[0.98] flex items-center justify-between gap-3 min-w-0"
            >
              <div className="min-w-0 flex-1 text-start">
                <div className="text-xs text-muted">الدرس التالي</div>
                <div className="text-sm font-semibold text-ink truncate">
                  {nextLesson.lesson.titleAr}
                </div>
              </div>
              <ArrowRight className="w-5 h-5 text-accent-ink shrink-0 rtl:rotate-180" />
            </Link>
          ) : (
            <Link
              to={`/course/${course.id}/module/${mod.id}`}
              className="rounded-xl border border-hairline bg-accent-soft hover:border-accent p-4 transition-transform duration-150 ease-out active:scale-[0.98] flex items-center justify-between gap-3 min-w-0"
            >
              <div className="min-w-0">
                <div className="text-xs font-semibold text-accent-ink">نهاية الموديول</div>
                <div className="text-sm font-semibold text-ink truncate">
                  اختبر نفسك في اختبار الوحدة {mod.number}
                </div>
              </div>
              <Zap className="w-5 h-5 text-accent-ink shrink-0" />
            </Link>
          )}
        </nav>
      </article>

      {/* Sticky Desktop TOC Rail / Mobile Floating TOC Pill */}
      <LessonToc headings={tocHeadings} />

      {/* Conflict-Free Smart Text Selection Bar */}
      <SmartSelectionBar
        courseTitle={course.titleAr}
        moduleTitle={mod.titleAr}
        lessonTitle={lesson.titleAr}
        onAddToNotes={handleAppendSelectedNote}
        onJumpToNotes={handleJumpToNotes}
      />
    </div>
  );
};
