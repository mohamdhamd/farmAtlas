import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Bookmark,
  BookMarked,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  ClipboardList,
  Database,
  Download,
  Home,
  NotebookPen,
  Sprout,
  Trash2,
  X,
} from 'lucide-react';
import { COURSES } from '../data/registry';
import { useStudy } from '../context/StudyContext';

interface SidebarProps {
  desktopOpen: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenBackup: () => void;
  isInstalled: boolean;
  hasNativeInstallPrompt: boolean;
  onInstallClick: () => void;
}

type SidebarTab = 'index' | 'bookmarks';

export const Sidebar: React.FC<SidebarProps> = ({
  desktopOpen,
  mobileOpen,
  onCloseMobile,
  onOpenBackup,
  isInstalled,
  hasNativeInstallPrompt,
  onInstallClick,
}) => {
  const location = useLocation();
  const {
    isStudied,
    getNote,
    getModuleProgress,
    getOverallProgress,
    bookmarks,
    removeBookmark,
  } = useStudy();

  const [activeTab, setActiveTab] = useState<SidebarTab>('index');
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const c of COURSES) {
      for (const m of c.modules) {
        initial[`${c.id}:${m.id}`] = true;
      }
    }
    return initial;
  });

  useEffect(() => {
    onCloseMobile();
  }, [location.pathname, onCloseMobile]);

  const toggleModule = (key: string) => {
    setExpandedModules((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const overall = getOverallProgress();
  const bookmarkList = useMemo(
    () =>
      Object.values(bookmarks).sort((a, b) =>
        b.createdAt.localeCompare(a.createdAt)
      ),
    [bookmarks]
  );

  const renderTree = () => (
    <div className="flex flex-col h-full bg-surface border-e border-hairline">
      {/* Brand Header */}
      <div className="h-16 px-4 flex items-center justify-between gap-2 border-b border-hairline shrink-0">
        <Link
          to="/"
          className="flex items-center gap-2.5 min-w-0 py-1 rounded-lg transition-opacity duration-150 hover:opacity-85"
        >
          <span className="w-8 h-8 rounded-lg bg-accent text-white flex items-center justify-center shrink-0">
            <Sprout className="w-4 h-4" />
          </span>
          <div className="leading-[1.25] min-w-0">
            <div className="text-sm font-bold text-ink truncate">أطلس المربي</div>
            <div dir="ltr" className="text-[11px] font-mono text-muted truncate">
              FarmAtlas
            </div>
          </div>
        </Link>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="إغلاق القائمة الجانبية"
          className="lg:hidden inline-flex items-center justify-center min-h-11 min-w-11 rounded-xl text-muted hover:text-ink hover:bg-canvas transition-transform duration-150 ease-out active:scale-[0.98]"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Overall Progress */}
      <div className="px-4 py-3 border-b border-hairline shrink-0">
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="font-medium text-muted">تقدم المذاكرة</span>
          <span
            dir="ltr"
            className="inline-block font-mono font-semibold text-accent-ink tabular-nums"
          >
            {overall.completed}/{overall.total} ({overall.percent}%)
          </span>
        </div>
        <div className="h-1.5 rounded-full bg-black/[0.06] dark:bg-white/[0.08] overflow-hidden">
          <div
            className="h-full rounded-full bg-accent transition-all duration-200 ease-out"
            style={{ width: `${overall.percent}%` }}
          />
        </div>
      </div>

      {/* Sidebar Tab Switcher: Index vs Bookmarks */}
      <div className="px-2.5 pt-2.5 shrink-0">
        <div className="grid grid-cols-2 gap-1 rounded-xl border border-hairline bg-canvas p-1">
          <button
            type="button"
            onClick={() => setActiveTab('index')}
            className={`min-h-9 rounded-lg text-xs font-semibold whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98] ${
              activeTab === 'index'
                ? 'bg-accent text-white'
                : 'text-muted hover:text-ink'
            }`}
          >
            الفهرس والأدوات
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('bookmarks')}
            className={`min-h-9 rounded-lg text-xs font-semibold whitespace-nowrap inline-flex items-center justify-center gap-1.5 transition-transform duration-150 ease-out active:scale-[0.98] ${
              activeTab === 'bookmarks'
                ? 'bg-accent text-white'
                : 'text-muted hover:text-ink'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5 shrink-0" />
            <span className="tabular-nums">المفضلة ({bookmarkList.length})</span>
          </button>
        </div>
      </div>

      {/* Tab Body */}
      {activeTab === 'bookmarks' ? (
        <div className="flex-1 overflow-y-auto px-2.5 py-3">
          {bookmarkList.length === 0 ? (
            <div className="py-10 px-3 text-center space-y-2">
              <Bookmark className="w-6 h-6 text-muted/60 mx-auto" />
              <p className="text-sm font-semibold text-ink">
                لا توجد عناصر محفوظة بالمفضلة
              </p>
              <p className="text-xs text-muted leading-[1.7]">
                اضغط على أيقونة الحفظ داخل أي درس أو قاعدة أو معادلة للرجوع إليها
                سريعاً قبل الامتحان.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('index')}
                className="mt-1 inline-flex items-center justify-center min-h-10 px-3.5 rounded-xl border border-hairline bg-canvas text-xs font-semibold text-ink hover:border-accent"
              >
                تصفح الدروس
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-hairline">
              {bookmarkList.map((bm) => {
                const targetUrl =
                  bm.kind === 'block' && bm.blockIndex !== undefined
                    ? `/course/${bm.courseId}/module/${bm.moduleId}/lesson/${bm.lessonId}?block=${bm.blockIndex}`
                    : `/course/${bm.courseId}/module/${bm.moduleId}/lesson/${bm.lessonId}`;

                return (
                  <li key={bm.id} className="py-1.5 flex items-start gap-1">
                    <Link
                      to={targetUrl}
                      className="flex-1 min-w-0 p-2 rounded-lg hover:bg-canvas transition-colors duration-150 space-y-0.5"
                    >
                      <div className="text-[11px] font-semibold text-accent-ink">
                        {bm.kind === 'block' ? 'قاعدة / معادلة' : 'درس محفوظ'}
                      </div>
                      <div className="text-xs font-semibold text-ink line-clamp-2 leading-[1.45]">
                        {bm.title}
                      </div>
                      {bm.subtitle && (
                        <div className="text-[11px] text-muted truncate">
                          {bm.subtitle}
                        </div>
                      )}
                    </Link>
                    <button
                      type="button"
                      onClick={() => removeBookmark(bm.id)}
                      aria-label={`إزالة ${bm.title} من المفضلة`}
                      className="inline-flex items-center justify-center min-h-9 min-w-9 rounded-lg text-muted hover:text-rose-600 hover:bg-canvas shrink-0 mt-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      ) : (
        <nav
          aria-label="فهرس الدورات والأدوات الميدانية"
          className="flex-1 overflow-y-auto px-2.5 py-3 space-y-4"
        >
          {/* Primary Workspace Links */}
          <div className="space-y-1">
            <Link
              to="/"
              className={`flex items-center gap-2.5 min-h-11 px-3 rounded-xl text-sm font-semibold whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98] ${
                location.pathname === '/'
                  ? 'bg-accent text-white'
                  : 'text-ink hover:bg-canvas'
              }`}
            >
              <Home className="w-4 h-4 shrink-0" />
              <span>الرئيسية للدورات</span>
            </Link>

            <Link
              to="/calculators"
              className={`flex items-center gap-2.5 min-h-11 px-3 rounded-xl text-sm font-semibold whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98] ${
                location.pathname === '/calculators'
                  ? 'bg-accent text-white'
                  : 'text-ink hover:bg-canvas'
              }`}
            >
              <Calculator className="w-4 h-4 shrink-0" />
              <span>الحاسبات الميدانية</span>
            </Link>

            <Link
              to="/cheat-sheet"
              className={`flex items-center gap-2.5 min-h-11 px-3 rounded-xl text-sm font-semibold whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98] ${
                location.pathname === '/cheat-sheet'
                  ? 'bg-accent text-white'
                  : 'text-ink hover:bg-canvas'
              }`}
            >
              <ClipboardList className="w-4 h-4 shrink-0" />
              <span>لوحة المزرعة السريعة</span>
            </Link>

            <Link
              to="/glossary"
              className={`flex items-center gap-2.5 min-h-11 px-3 rounded-xl text-sm font-semibold whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98] ${
                location.pathname === '/glossary'
                  ? 'bg-accent text-white'
                  : 'text-ink hover:bg-canvas'
              }`}
            >
              <BookMarked className="w-4 h-4 shrink-0" />
              <span>القاموس الذكي</span>
            </Link>
          </div>

          {/* Courses & Modules Tree */}
          <div className="pt-2 border-t border-hairline space-y-2">
            {COURSES.map((course) => {
              const courseUrl = `/course/${course.id}`;
              const isCourseActive = location.pathname === courseUrl;

              return (
                <div key={course.id} className="space-y-1">
                  <Link
                    to={courseUrl}
                    className={`flex items-center justify-between gap-2 min-h-11 px-3 rounded-xl transition-colors duration-150 ${
                      isCourseActive
                        ? 'bg-accent-soft text-accent-ink font-semibold'
                        : 'text-ink hover:bg-canvas font-semibold'
                    }`}
                  >
                    <span className="text-xs leading-[1.4] truncate">
                      {course.titleAr}
                    </span>
                    <span className="text-[11px] text-muted shrink-0 tabular-nums">
                      {course.modules.length}
                    </span>
                  </Link>

                  <div className="divide-y divide-hairline border-t border-hairline">
                    {course.modules.map((mod) => {
                      const modKey = `${course.id}:${mod.id}`;
                      const isExpanded = expandedModules[modKey] ?? true;
                      const modProgress = getModuleProgress(mod);
                      const modUrl = `/course/${course.id}/module/${mod.id}`;
                      const isModActive = location.pathname === modUrl;

                      return (
                        <div key={mod.id} className="py-1.5">
                          <div
                            className={`flex items-center gap-1 rounded-lg ${
                              isModActive ? 'bg-accent-soft' : ''
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => toggleModule(modKey)}
                              aria-label={isExpanded ? 'طي الوحدة' : 'توسيع الوحدة'}
                              className="inline-flex items-center justify-center min-h-10 min-w-10 rounded-lg text-muted hover:text-ink hover:bg-canvas shrink-0 transition-transform duration-150 ease-out active:scale-[0.98]"
                            >
                              {isExpanded ? (
                                <ChevronDown className="w-4 h-4" />
                              ) : (
                                <ChevronRight className="w-4 h-4 rtl:rotate-180" />
                              )}
                            </button>
                            <Link
                              to={modUrl}
                              className="flex-1 min-w-0 min-h-10 pe-2 flex items-center justify-between gap-2 text-start"
                            >
                              <span className="text-xs font-semibold text-ink truncate">
                                <span
                                  dir="ltr"
                                  className="inline-block font-mono text-accent-ink tabular-nums me-1.5"
                                >
                                  {mod.number}
                                </span>
                                {mod.titleAr}
                              </span>
                              <span
                                dir="ltr"
                                className="inline-block text-[11px] font-mono text-muted tabular-nums shrink-0"
                              >
                                {modProgress.completed}/{modProgress.total}
                              </span>
                            </Link>
                          </div>

                          {isExpanded && (
                            <ul className="mt-1 ps-3 space-y-0.5">
                              {mod.lessons.map((lesson) => {
                                const lessonUrl = `/course/${course.id}/module/${mod.id}/lesson/${lesson.id}`;
                                const isActive = location.pathname === lessonUrl;
                                const studied = isStudied(lesson.id);
                                const hasNote = Boolean(getNote(lesson.id)?.text.trim());

                                return (
                                  <li key={lesson.id}>
                                    <Link
                                      to={lessonUrl}
                                      className={`flex items-start gap-2 min-h-10 px-2.5 py-2 rounded-lg text-xs leading-[1.45] transition-colors duration-150 ${
                                        isActive
                                          ? 'bg-accent text-white font-semibold'
                                          : 'text-muted hover:text-ink hover:bg-canvas font-medium'
                                      }`}
                                    >
                                      {studied ? (
                                        <CheckCircle2
                                          className={`w-4 h-4 mt-0.5 shrink-0 ${
                                            isActive ? 'text-white' : 'text-accent'
                                          }`}
                                        />
                                      ) : (
                                        <Circle
                                          className={`w-4 h-4 mt-0.5 shrink-0 ${
                                            isActive
                                              ? 'text-white/70'
                                              : 'text-muted/40'
                                          }`}
                                        />
                                      )}
                                      <span className="flex-1 line-clamp-2">
                                        {lesson.titleAr}
                                      </span>
                                      {hasNote && (
                                        <NotebookPen
                                          className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${
                                            isActive
                                              ? 'text-white/90'
                                              : 'text-amber-600 dark:text-amber-400'
                                          }`}
                                          aria-label="يوجد ملاحظات"
                                        />
                                      )}
                                    </Link>
                                  </li>
                                );
                              })}
                            </ul>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </nav>
      )}

      {/* Sidebar Footer */}
      <div className="p-2.5 border-t border-hairline shrink-0 space-y-2 pb-[calc(0.625rem+env(safe-area-inset-bottom))]">
        {isInstalled ? (
          <div className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-accent-soft text-accent-ink text-xs font-semibold">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>مثبّت على جهازك</span>
          </div>
        ) : (
          <button
            type="button"
            onClick={onInstallClick}
            className={`w-full flex items-center justify-center gap-2 min-h-11 px-3 rounded-xl text-xs font-semibold whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98] ${
              hasNativeInstallPrompt
                ? 'bg-accent hover:bg-accent-hover text-white'
                : 'bg-accent-soft text-accent-ink hover:border-accent border border-emerald-700/20 dark:border-emerald-400/20'
            }`}
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>تثبيت التطبيق على جهازك</span>
          </button>
        )}

        <button
          type="button"
          onClick={onOpenBackup}
          className="w-full flex items-center justify-center gap-2 min-h-11 px-3 rounded-xl text-xs font-semibold border border-hairline text-ink hover:bg-canvas whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98]"
        >
          <Database className="w-4 h-4 text-accent shrink-0" />
          <span>النسخ الاحتياطي وتفضيلات القراءة</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={`print:hidden hidden lg:block shrink-0 transition-[width] duration-200 ease-sheet overflow-hidden sticky top-0 h-[100dvh] ${
          desktopOpen ? 'w-72' : 'w-0'
        }`}
        aria-hidden={!desktopOpen}
      >
        <div className="w-72 h-full">{renderTree()}</div>
      </aside>

      {mobileOpen && (
        <div
          className="print:hidden fixed inset-0 z-50 lg:hidden flex animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-label="فهرس الدورات"
        >
          <div className="w-[84vw] max-w-xs h-full shadow-2xl z-10 transition-transform duration-200 ease-sheet">
            {renderTree()}
          </div>
          <div
            className="flex-1 bg-black/50 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
        </div>
      )}
    </>
  );
};
