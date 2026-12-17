import React from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  NotebookPen,
  Trophy,
  Zap,
} from 'lucide-react';
import { getModuleById } from '../data/registry';
import { CHEAT_SHEET_BLOCK_TYPES } from '../data/types';
import { useStudy } from '../context/StudyContext';
import { BlockRenderer } from '../components/blocks/BlockRenderer';
import { ModuleQuiz } from '../components/ModuleQuiz';

export const ModulePage: React.FC = () => {
  const { courseId, moduleId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const found = getModuleById(courseId, moduleId);
  const { isStudied, toggleStudied, getNote, getModuleProgress, getQuizScore } =
    useStudy();

  const isCheatSheet = searchParams.get('mode') === 'cheatsheet';

  const setCheatSheetMode = (enabled: boolean) => {
    const next = new URLSearchParams(searchParams);
    if (enabled) {
      next.set('mode', 'cheatsheet');
    } else {
      next.delete('mode');
    }
    setSearchParams(next, { replace: true });
  };

  if (!found) {
    return (
      <div className="rounded-2xl border border-hairline bg-surface p-10 text-center space-y-4">
        <h1 className="text-xl font-bold text-ink">الوحدة غير موجودة</h1>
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

  const { course, module: mod } = found;
  const progress = getModuleProgress(mod);
  const moduleKey = `${course.id}:${mod.id}`;
  const savedQuiz = getQuizScore(moduleKey);

  const totalCheatBlocks = mod.lessons.reduce(
    (sum, lesson) =>
      sum + lesson.blocks.filter((b) => CHEAT_SHEET_BLOCK_TYPES.has(b.type)).length,
    0
  );

  return (
    <div className="space-y-6">
      {/* Module Header */}
      <header className="pb-6 border-b border-hairline space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to={`/course/${course.id}`}
              className="font-semibold text-accent-ink hover:underline"
            >
              {course.titleAr}
            </Link>
            <span className="text-muted/50" aria-hidden="true">
              /
            </span>
            <span
              dir="ltr"
              className="inline-block font-mono font-semibold text-muted tabular-nums"
            >
              الوحدة {mod.number}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {savedQuiz && (
              <span className="inline-flex items-center gap-1 font-semibold text-muted tabular-nums">
                <Trophy className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span dir="ltr" className="inline-block font-mono text-ink">
                  {savedQuiz.score}/{savedQuiz.total}
                </span>
              </span>
            )}
            <span
              dir="ltr"
              className="inline-block font-mono font-semibold text-accent-ink tabular-nums"
            >
              {progress.completed}/{progress.total} ({progress.percent}%)
            </span>
          </div>
        </div>

        <div className="space-y-1.5 max-w-[68ch]">
          <h1 className="text-2xl sm:text-3xl font-bold text-ink leading-[1.35]">
            {mod.titleAr}
          </h1>
          {mod.titleEn && (
            <p dir="ltr" className="text-xs sm:text-sm font-mono text-muted">
              {mod.titleEn}
            </p>
          )}
          <p className="text-base text-muted leading-[1.8] pt-0.5">
            {mod.summary ?? mod.description}
          </p>
        </div>

        <div className="max-w-md h-1.5 rounded-full bg-black/[0.06] dark:bg-white/[0.08] overflow-hidden">
          <div
            className="h-full rounded-full bg-accent transition-all duration-200 ease-out"
            style={{ width: `${progress.percent}%` }}
          />
        </div>

        {/* Concentric Mode Switcher */}
        <div className="print:hidden pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="inline-flex rounded-2xl border border-hairline bg-surface p-1.5 gap-1 self-start">
            <button
              type="button"
              onClick={() => setCheatSheetMode(false)}
              className={`inline-flex items-center justify-center gap-1.5 min-h-10 px-3.5 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98] ${
                !isCheatSheet
                  ? 'bg-accent text-white'
                  : 'text-muted hover:text-ink'
              }`}
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span className="tabular-nums">دروس الوحدة ({mod.lessons.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setCheatSheetMode(true)}
              className={`inline-flex items-center justify-center gap-1.5 min-h-10 px-3.5 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98] ${
                isCheatSheet
                  ? 'bg-accent text-white'
                  : 'text-muted hover:text-ink'
              }`}
            >
              <Zap className="w-4 h-4 shrink-0" />
              <span className="tabular-nums">
                مراجعة سريعة ({totalCheatBlocks})
              </span>
            </button>
          </div>

          {isCheatSheet && (
            <span className="text-xs font-medium text-accent-ink">
              يعرض الأرقام المفتاحية، المعادلات، الجداول، والقواعد فقط
            </span>
          )}
        </div>
      </header>

      {/* Content Area */}
      {isCheatSheet ? (
        <div className="space-y-8 divide-y divide-hairline">
          {mod.lessons.map((lesson, lessonIdx) => {
            const cheatBlocks = lesson.blocks
              .map((block, originalIndex) => ({ block, originalIndex }))
              .filter(({ block }) => CHEAT_SHEET_BLOCK_TYPES.has(block.type));

            const studied = isStudied(lesson.id);

            return (
              <section key={lesson.id} className="pt-6 first:pt-0 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-accent-ink tabular-nums">
                      الدرس {lesson.order ?? lessonIdx + 1}
                    </div>
                    <h2 className="text-lg sm:text-xl font-bold text-ink leading-[1.35]">
                      {lesson.titleAr}
                    </h2>
                  </div>

                  <div className="print:hidden flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleStudied(lesson.id)}
                      className={`inline-flex items-center justify-center gap-1.5 min-h-11 px-3.5 rounded-xl text-xs font-semibold border whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98] ${
                        studied
                          ? 'bg-accent text-white border-transparent'
                          : 'border-hairline bg-surface text-ink hover:border-accent'
                      }`}
                    >
                      {studied ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 shrink-0 text-muted" />
                      )}
                      <span>{studied ? 'تمت المذاكرة' : 'تحديد كمكتمل'}</span>
                    </button>

                    <Link
                      to={`/course/${course.id}/module/${mod.id}/lesson/${lesson.id}`}
                      className="inline-flex items-center justify-center gap-1.5 min-h-11 px-3.5 rounded-xl border border-hairline bg-surface hover:border-accent text-ink text-xs font-semibold whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98]"
                    >
                      <span>الشرح الكامل</span>
                      <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180 shrink-0" />
                    </Link>
                  </div>
                </div>

                {cheatBlocks.length === 0 ? (
                  <p className="text-sm text-muted">
                    لا توجد جداول أو معادلات أو أرقام مفتاحية في هذا الدرس.
                  </p>
                ) : (
                  <div>
                    {cheatBlocks.map(({ block, originalIndex }) => (
                      <BlockRenderer
                        key={originalIndex}
                        block={block}
                        index={originalIndex}
                      />
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-hairline bg-surface divide-y divide-hairline overflow-hidden">
          {mod.lessons.map((lesson, lessonIdx) => {
            const studied = isStudied(lesson.id);
            const hasNote = Boolean(getNote(lesson.id)?.text.trim());
            const cheatCount = lesson.blocks.filter((b) =>
              CHEAT_SHEET_BLOCK_TYPES.has(b.type)
            ).length;

            return (
              <article
                key={lesson.id}
                className="p-5 sm:p-6 hover:bg-canvas/60 transition-colors duration-150"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-1.5 flex-1 min-w-0 max-w-[68ch]">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-semibold text-muted tabular-nums">
                        الدرس {lesson.order ?? lessonIdx + 1}
                      </span>
                      {studied && (
                        <span className="inline-flex items-center gap-1 font-semibold text-accent-ink">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>تمت المذاكرة</span>
                        </span>
                      )}
                      {hasNote && (
                        <span className="inline-flex items-center gap-1 font-semibold text-amber-700 dark:text-amber-400">
                          <NotebookPen className="w-3.5 h-3.5" />
                          <span>ملاحظات</span>
                        </span>
                      )}
                      {lesson.estimatedMinutes && (
                        <span className="inline-flex items-center gap-1 text-muted tabular-nums">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{lesson.estimatedMinutes} دقيقة</span>
                        </span>
                      )}
                    </div>

                    <Link
                      to={`/course/${course.id}/module/${mod.id}/lesson/${lesson.id}`}
                      className="block text-lg font-bold text-ink hover:text-accent-ink transition-colors duration-150 leading-[1.35]"
                    >
                      {lesson.titleAr}
                    </Link>

                    {lesson.titleEn && (
                      <div dir="ltr" className="text-xs font-mono text-muted">
                        {lesson.titleEn}
                      </div>
                    )}

                    {lesson.summary && (
                      <p className="text-sm text-muted leading-[1.75]">
                        {lesson.summary}
                      </p>
                    )}

                    {lesson.tags && lesson.tags.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        {lesson.tags.map((tag) => (
                          <span
                            key={tag}
                            className="text-[11px] font-medium px-2 py-0.5 rounded bg-canvas border border-hairline text-muted"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                    <Link
                      to={`/course/${course.id}/module/${mod.id}/lesson/${lesson.id}`}
                      className="inline-flex items-center justify-center gap-2 min-h-11 px-4 rounded-xl bg-accent hover:bg-accent-hover text-white text-sm font-semibold whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98]"
                    >
                      <span>ابدأ الدرس</span>
                      <ArrowRight className="w-4 h-4 rtl:rotate-180 shrink-0" />
                    </Link>
                    <span className="text-xs text-muted tabular-nums">
                      {cheatCount} عنصر مراجعة سريعة
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Optional End-of-Module Practical Quiz */}
      {mod.quiz && mod.quiz.length > 0 && (
        <ModuleQuiz
          moduleKey={moduleKey}
          moduleTitle={mod.titleAr}
          questions={mod.quiz}
        />
      )}
    </div>
  );
};
