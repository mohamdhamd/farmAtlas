import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookMarked,
  Calculator,
  ClipboardList,
  PlayCircle,
  Zap,
} from 'lucide-react';
import { COURSES, getLessonContext, getTotalStats } from '../data/registry';
import { useStudy } from '../context/StudyContext';

export const HomePage: React.FC = () => {
  const { getCourseProgress, getOverallProgress, lastVisited } = useStudy();
  const stats = getTotalStats();
  const overall = getOverallProgress();

  const resumeContext = lastVisited
    ? getLessonContext(
        lastVisited.courseId,
        lastVisited.moduleId,
        lastVisited.lessonId
      )
    : undefined;

  return (
    <div className="space-y-8">
      {/* Disciplined Academic Header (90/10 Neutrality — zero gradients) */}
      <section className="pb-6 border-b border-hairline space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2 max-w-[68ch]">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-accent-ink">
              <span>مرجع دراسي وميداني أوفلاين</span>
              <span className="text-muted/50" aria-hidden="true">
                ·
              </span>
              <span dir="ltr" className="inline-block font-mono text-muted">
                PWA
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-ink leading-[1.35]">
              أطلس المربي{' '}
              <span
                dir="ltr"
                className="inline-block font-mono text-lg sm:text-xl font-medium text-muted ms-1.5"
              >
                FarmAtlas
              </span>
            </h1>
            <p className="text-base text-muted leading-[1.8]">
              منصة منظمة لدراسة ومراجعة دورات إنتاج الألبان وتغذية الحيوان وإدارة
              القطيع — بالمعادلات العلمية والجداول المرجعية ووضع المراجعة السريعة.
            </p>
          </div>

          {resumeContext && (
            <Link
              to={`/course/${resumeContext.course.id}/module/${resumeContext.module.id}/lesson/${resumeContext.lesson.id}`}
              className="group lg:w-80 shrink-0 rounded-xl border border-hairline bg-surface hover:border-accent p-3.5 transition-transform duration-150 ease-out active:scale-[0.98]"
            >
              <div className="flex items-center gap-1.5 text-xs font-semibold text-accent-ink mb-1">
                <PlayCircle className="w-4 h-4 shrink-0" />
                <span>متابعة من حيث توقفت</span>
              </div>
              <div className="text-sm font-semibold text-ink line-clamp-1">
                {resumeContext.lesson.titleAr}
              </div>
              <div className="mt-1 flex items-center justify-between gap-2 text-xs text-muted">
                <span className="truncate">
                  الوحدة {resumeContext.module.number}: {resumeContext.module.titleAr}
                </span>
                <ArrowRight className="w-4 h-4 shrink-0 rtl:rotate-180 text-accent-ink" />
              </div>
            </Link>
          )}
        </div>

        {/* Clean Hairline KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
          <div className="rounded-xl border border-hairline bg-surface px-4 py-3">
            <div className="text-xs text-muted">الدورات</div>
            <div
              dir="ltr"
              className="mt-0.5 text-xl font-bold font-mono text-ink tabular-nums"
            >
              {stats.totalCourses}
            </div>
          </div>
          <div className="rounded-xl border border-hairline bg-surface px-4 py-3">
            <div className="text-xs text-muted">الوحدات</div>
            <div
              dir="ltr"
              className="mt-0.5 text-xl font-bold font-mono text-ink tabular-nums"
            >
              {stats.totalModules}
            </div>
          </div>
          <div className="rounded-xl border border-hairline bg-surface px-4 py-3">
            <div className="text-xs text-muted">الدروس المكتملة</div>
            <div
              dir="ltr"
              className="mt-0.5 text-xl font-bold font-mono text-accent-ink tabular-nums"
            >
              {overall.completed}/{overall.total}
            </div>
          </div>
          <div className="rounded-xl border border-hairline bg-surface px-4 py-3">
            <div className="text-xs text-muted">ملاحظاتك</div>
            <div
              dir="ltr"
              className="mt-0.5 text-xl font-bold font-mono text-ink tabular-nums"
            >
              {overall.notesCount}
            </div>
          </div>
        </div>
      </section>

      {/* Quick Field Tools Bar */}
      <section aria-label="أدوات المزرعة والمذاكرة السريعة" className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
        <Link
          to="/calculators"
          className="rounded-xl border border-hairline bg-surface hover:border-accent p-4 flex items-center justify-between gap-3 transition-transform duration-150 ease-out active:scale-[0.98]"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-sm font-bold text-ink">
              <Calculator className="w-4 h-4 text-accent shrink-0" />
              <span className="truncate">الحاسبات الميدانية</span>
            </div>
            <p className="text-xs text-muted mt-1 line-clamp-1">
              الوحدات، DMI وNRC، السرسوب والفطام
            </p>
          </div>
          <ArrowRight className="w-4 h-4 text-muted shrink-0 rtl:rotate-180" />
        </Link>

        <Link
          to="/cheat-sheet"
          className="rounded-xl border border-hairline bg-surface hover:border-accent p-4 flex items-center justify-between gap-3 transition-transform duration-150 ease-out active:scale-[0.98]"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-sm font-bold text-ink">
              <ClipboardList className="w-4 h-4 text-accent shrink-0" />
              <span className="truncate">لوحة المزرعة السريعة</span>
            </div>
            <p className="text-xs text-muted mt-1 line-clamp-1">
              كل الأرقام والتحذيرات مصنّفة + طباعة PDF
            </p>
          </div>
          <ArrowRight className="w-4 h-4 text-muted shrink-0 rtl:rotate-180" />
        </Link>

        <Link
          to="/glossary"
          className="rounded-xl border border-hairline bg-surface hover:border-accent p-4 flex items-center justify-between gap-3 transition-transform duration-150 ease-out active:scale-[0.98]"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-sm font-bold text-ink">
              <BookMarked className="w-4 h-4 text-accent shrink-0" />
              <span className="truncate">القاموس الذكي</span>
            </div>
            <p className="text-xs text-muted mt-1 line-clamp-1">
              مصطلحات واختصارات علمية وميدانية أوفلاين
            </p>
          </div>
          <ArrowRight className="w-4 h-4 text-muted shrink-0 rtl:rotate-180" />
        </Link>
      </section>

      {/* Courses Catalog — Single-level surface + hairline rows (zero nested cards) */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-ink leading-[1.35]">
            الدورات الدراسية المتاحة
          </h2>
          <p className="text-sm text-muted mt-0.5">
            اختر الدورة أو انتقل مباشرةً إلى إحدى الوحدات أو ملخص المراجعة السريعة
          </p>
        </div>

        <div className="space-y-6">
          {COURSES.map((course) => {
            const progress = getCourseProgress(course);

            return (
              <article
                key={course.id}
                className="rounded-2xl border border-hairline bg-surface overflow-hidden"
              >
                {/* Course Top Block */}
                <div className="p-5 sm:p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="space-y-1.5 min-w-0 max-w-[68ch]">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-semibold text-accent-ink">
                          {course.category}
                        </span>
                        {course.institution && (
                          <>
                            <span className="text-muted/50" aria-hidden="true">
                              ·
                            </span>
                            <span
                              dir="ltr"
                              className="inline-block font-mono text-muted"
                            >
                              {course.institution}
                            </span>
                          </>
                        )}
                        <span className="text-muted/50" aria-hidden="true">
                          ·
                        </span>
                        <span
                          dir="ltr"
                          className="inline-block font-mono text-muted"
                        >
                          {course.titleEn}
                        </span>
                      </div>
                      <Link
                        to={`/course/${course.id}`}
                        className="block text-xl font-bold text-ink hover:text-accent-ink transition-colors duration-150 leading-[1.35]"
                      >
                        {course.titleAr}
                      </Link>
                      <p className="text-sm text-muted leading-[1.75]">
                        {course.description}
                      </p>
                    </div>

                    <Link
                      to={`/course/${course.id}`}
                      className="inline-flex items-center justify-center gap-2 min-h-11 px-4 rounded-xl bg-accent hover:bg-accent-hover text-white text-sm font-semibold whitespace-nowrap shrink-0 transition-transform duration-150 ease-out active:scale-[0.98]"
                    >
                      <span>فتح الدورة</span>
                      <ArrowRight className="w-4 h-4 rtl:rotate-180 shrink-0" />
                    </Link>
                  </div>

                  {/* Progress Hairline Bar */}
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-muted">
                        التقدم ({course.modules.length} وحدات · {progress.total} دروس)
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
                </div>

                {/* Modules as flat hairline-divided rows (NO nested cards) */}
                <div className="divide-y divide-hairline border-t border-hairline">
                  {course.modules.map((mod) => (
                    <div
                      key={mod.id}
                      className="px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-canvas/60 transition-colors duration-150"
                    >
                      <div className="min-w-0 space-y-0.5 max-w-[68ch]">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span
                            dir="ltr"
                            className="inline-block font-mono font-semibold text-accent-ink tabular-nums"
                          >
                            {mod.number}
                          </span>
                          <Link
                            to={`/course/${course.id}/module/${mod.id}`}
                            className="text-sm sm:text-base font-semibold text-ink hover:text-accent-ink transition-colors duration-150"
                          >
                            {mod.titleAr}
                          </Link>
                          <span className="text-xs text-muted tabular-nums">
                            ({mod.lessons.length} دروس)
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-muted line-clamp-1 leading-[1.6]">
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
                          className="inline-flex items-center justify-center gap-1.5 min-h-11 px-3.5 rounded-xl border border-hairline bg-surface hover:border-accent text-ink text-xs font-semibold whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98]"
                        >
                          <span>الدروس</span>
                          <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180 shrink-0" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
