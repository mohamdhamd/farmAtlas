import React from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  Clock,
  NotebookPen,
  Zap,
} from 'lucide-react';
import { getCourseById } from '../data/registry';
import { useStudy } from '../context/StudyContext';

export const CoursePage: React.FC = () => {
  const { courseId } = useParams();
  const course = getCourseById(courseId);
  const { getCourseProgress, getModuleProgress, isStudied, getNote } = useStudy();

  if (!course) {
    return (
      <div className="rounded-2xl border border-hairline bg-surface p-10 text-center space-y-4">
        <h1 className="text-xl font-bold text-ink">الدورة غير موجودة</h1>
        <p className="text-sm text-muted">
          لم يتم العثور على الدورة المطلوبة في السجل.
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

  const progress = getCourseProgress(course);

  return (
    <div className="space-y-8">
      {/* Course Header */}
      <header className="pb-6 border-b border-hairline space-y-4">
        <div className="space-y-1.5 max-w-[68ch]">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-accent-ink">{course.category}</span>
            {course.institution && (
              <>
                <span className="text-muted/50" aria-hidden="true">
                  ·
                </span>
                <span dir="ltr" className="inline-block font-mono text-muted">
                  {course.institution}
                </span>
              </>
            )}
            <span className="text-muted/50" aria-hidden="true">
              ·
            </span>
            <span dir="ltr" className="inline-block font-mono text-muted">
              {course.titleEn}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-ink leading-[1.35]">
            {course.titleAr}
          </h1>
          <p className="text-base text-muted leading-[1.8]">{course.description}</p>
        </div>

        <div className="max-w-md">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-muted">
              نسبة إتمام الدورة ({progress.completed} من {progress.total} دروس)
            </span>
            <span
              dir="ltr"
              className="inline-block font-mono font-semibold text-accent-ink tabular-nums"
            >
              {progress.percent}%
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-black/[0.06] dark:bg-white/[0.08] overflow-hidden">
            <div
              className="h-full rounded-full bg-accent transition-all duration-200 ease-out"
              style={{ width: `${progress.percent}%` }}
            />
          </div>
        </div>
      </header>

      {/* Modules List */}
      <section className="space-y-5">
        <h2 className="text-lg font-bold text-ink leading-[1.35]">
          الوحدات الدراسية{' '}
          <span dir="ltr" className="inline-block font-mono text-muted text-base tabular-nums">
            ({course.modules.length})
          </span>
        </h2>

        <div className="space-y-5">
          {course.modules.map((mod) => {
            const modProg = getModuleProgress(mod);
            return (
              <div
                key={mod.id}
                className="rounded-2xl border border-hairline bg-surface overflow-hidden"
              >
                <div className="p-5 sm:p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1 max-w-[68ch]">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span
                          dir="ltr"
                          className="inline-block font-mono font-semibold text-accent-ink tabular-nums"
                        >
                          الوحدة {mod.number}
                        </span>
                        {mod.titleEn && (
                          <>
                            <span className="text-muted/50" aria-hidden="true">
                              ·
                            </span>
                            <span dir="ltr" className="inline-block font-mono text-muted">
                              {mod.titleEn}
                            </span>
                          </>
                        )}
                      </div>
                      <Link
                        to={`/course/${course.id}/module/${mod.id}`}
                        className="block text-lg font-bold text-ink hover:text-accent-ink transition-colors duration-150 leading-[1.35]"
                      >
                        {mod.titleAr}
                      </Link>
                      <p className="text-sm text-muted leading-[1.7]">
                        {mod.summary ?? mod.description}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <Link
                        to={`/course/${course.id}/module/${mod.id}?mode=cheatsheet`}
                        className="inline-flex items-center justify-center gap-1.5 min-h-11 px-3.5 rounded-xl bg-accent-soft text-accent-ink text-xs font-semibold whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98]"
                      >
                        <Zap className="w-3.5 h-3.5 shrink-0" />
                        <span>مراجعة سريعة</span>
                      </Link>
                      <Link
                        to={`/course/${course.id}/module/${mod.id}`}
                        className="inline-flex items-center justify-center gap-1.5 min-h-11 px-3.5 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs font-semibold whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98]"
                      >
                        <span>عرض الوحدة</span>
                        <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180 shrink-0" />
                      </Link>
                    </div>
                  </div>

                  {/* Module Progress */}
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1 text-muted">
                      <span>التقدم في الوحدة</span>
                      <span
                        dir="ltr"
                        className="inline-block font-mono font-semibold text-accent-ink tabular-nums"
                      >
                        {modProg.completed}/{modProg.total} ({modProg.percent}%)
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-black/[0.06] dark:bg-white/[0.08] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-accent transition-all duration-200 ease-out"
                        style={{ width: `${modProg.percent}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Flat Hairline Lessons List */}
                <ul className="divide-y divide-hairline border-t border-hairline">
                  {mod.lessons.map((lesson) => {
                    const studied = isStudied(lesson.id);
                    const hasNote = Boolean(getNote(lesson.id)?.text.trim());
                    return (
                      <li key={lesson.id}>
                        <Link
                          to={`/course/${course.id}/module/${mod.id}/lesson/${lesson.id}`}
                          className="flex items-center justify-between gap-3 px-5 sm:px-6 min-h-14 py-3 hover:bg-canvas/70 transition-colors duration-150"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {studied ? (
                              <CheckCircle2 className="w-5 h-5 text-accent shrink-0" />
                            ) : (
                              <Circle className="w-5 h-5 text-muted/40 shrink-0" />
                            )}
                            <div className="min-w-0">
                              <div className="text-sm font-semibold text-ink truncate">
                                {lesson.titleAr}
                              </div>
                              {lesson.summary && (
                                <p className="text-xs text-muted truncate mt-0.5">
                                  {lesson.summary}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-2.5 shrink-0 text-xs text-muted">
                            {hasNote && (
                              <NotebookPen
                                className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400"
                                aria-label="توجد ملاحظات"
                              />
                            )}
                            {lesson.estimatedMinutes && (
                              <span className="hidden sm:inline-flex items-center gap-1 tabular-nums">
                                <Clock className="w-3.5 h-3.5" />
                                <span>{lesson.estimatedMinutes} د</span>
                              </span>
                            )}
                            <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
