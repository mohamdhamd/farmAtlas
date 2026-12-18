import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  BookOpenText,
  CheckCircle2,
  ChevronRight,
  Download,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  RefreshCw,
  Search,
  Settings2,
  Sun,
  Type,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { getCourseById, getLessonContext, getModuleById } from '../data/registry';
import { useStudy, type ThemeMode } from '../context/StudyContext';
import type { PwaController } from '../hooks/usePwaController';

interface HeaderProps {
  desktopSidebarOpen: boolean;
  onToggleDesktopSidebar: () => void;
  onOpenMobileSidebar: () => void;
  onOpenSearch: () => void;
  onOpenBackup: () => void;
  pwa: PwaController;
}

const THEME_META: Record<ThemeMode, { label: string; nextLabel: string }> = {
  light: { label: 'فاتح', nextLabel: 'الوضع الورقي (Sepia)' },
  sepia: { label: 'ورقي', nextLabel: 'الوضع الداكن' },
  dark: { label: 'داكن', nextLabel: 'الوضع الفاتح' },
};

export const Header: React.FC<HeaderProps> = ({
  desktopSidebarOpen,
  onToggleDesktopSidebar,
  onOpenMobileSidebar,
  onOpenSearch,
  onOpenBackup,
  pwa,
}) => {
  const location = useLocation();
  const { theme, cycleTheme, fontSize, toggleFontSize } = useStudy();

  const breadcrumbs = React.useMemo(() => {
    const parts = location.pathname.split('/').filter(Boolean);
    const items: Array<{ label: string; to?: string }> = [
      { label: 'الرئيسية', to: '/' },
    ];

    if (parts[0] === 'calculators') {
      items.push({ label: 'الحاسبات الميدانية' });
      return items;
    }
    if (parts[0] === 'glossary') {
      items.push({ label: 'القاموس الذكي' });
      return items;
    }
    if (parts[0] === 'cheat-sheet') {
      items.push({ label: 'لوحة المزرعة السريعة' });
      return items;
    }

    if (parts[0] === 'course' && parts[1]) {
      const course = getCourseById(parts[1]);
      if (course) {
        items.push({ label: course.titleAr, to: `/course/${course.id}` });
      }
      if (parts[2] === 'module' && parts[3]) {
        const modRes = getModuleById(parts[1], parts[3]);
        if (modRes) {
          items.push({
            label: `الوحدة ${modRes.module.number}`,
            to: `/course/${parts[1]}/module/${parts[3]}`,
          });
        }
        if (parts[4] === 'lesson' && parts[5]) {
          const ctx = getLessonContext(parts[1], parts[3], parts[5]);
          if (ctx) {
            items.push({ label: ctx.lesson.titleAr });
          }
        }
      }
    }
    return items;
  }, [location.pathname]);

  const themeMeta = THEME_META[theme];

  return (
    <header className="print:hidden sticky top-0 z-30 h-16 bg-surface border-b border-hairline px-3 sm:px-5 flex items-center justify-between gap-2">
      {/* Start: Sidebar Toggle + Breadcrumbs */}
      <div className="flex items-center gap-2 min-w-0 flex-1">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          aria-label="فتح فهرس الدورات"
          className="lg:hidden inline-flex items-center justify-center min-h-11 min-w-11 rounded-xl text-ink hover:bg-canvas shrink-0 transition-transform duration-150 ease-out active:scale-[0.98]"
        >
          <Menu className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={onToggleDesktopSidebar}
          title={desktopSidebarOpen ? 'طي القائمة الجانبية' : 'إظهار القائمة الجانبية'}
          aria-label={desktopSidebarOpen ? 'طي القائمة الجانبية' : 'إظهار القائمة الجانبية'}
          className="hidden lg:inline-flex items-center justify-center min-h-11 min-w-11 rounded-xl text-muted hover:text-ink hover:bg-canvas shrink-0 transition-transform duration-150 ease-out active:scale-[0.98]"
        >
          {desktopSidebarOpen ? (
            <PanelLeftClose className="w-5 h-5 rtl:rotate-180" />
          ) : (
            <PanelLeftOpen className="w-5 h-5 rtl:rotate-180" />
          )}
        </button>

        <nav
          aria-label="مسار التنقل"
          className="flex items-center gap-1 text-xs sm:text-sm min-w-0 overflow-hidden"
        >
          {breadcrumbs.map((crumb, idx) => {
            const isLast = idx === breadcrumbs.length - 1;
            return (
              <React.Fragment key={idx}>
                {idx > 0 && (
                  <ChevronRight className="w-3.5 h-3.5 text-muted/60 shrink-0 rtl:rotate-180" />
                )}
                {isLast || !crumb.to ? (
                  <span className="font-semibold text-ink truncate">
                    {crumb.label}
                  </span>
                ) : (
                  <Link
                    to={crumb.to}
                    className={`text-muted hover:text-accent-ink transition-colors duration-150 truncate ${
                      idx === 0 ? 'hidden sm:inline' : 'max-w-[110px] sm:max-w-[180px]'
                    }`}
                  >
                    {crumb.label}
                  </Link>
                )}
              </React.Fragment>
            );
          })}
        </nav>
      </div>

      {/* End: Status Pill + Actions */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Online / Offline Status Pill */}
        <span
          title={
            pwa.isOnline
              ? pwa.offlineReady
                ? 'متصل بالإنترنت — المحتوى جاهز للأوفلاين'
                : 'متصل بالإنترنت'
              : 'وضع الأوفلاين — الدروس متاحة محلياً'
          }
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-semibold border whitespace-nowrap ${
            pwa.isOnline
              ? 'bg-accent-soft text-accent-ink border-emerald-700/20 dark:border-emerald-400/20'
              : 'bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-700/40'
          }`}
        >
          {pwa.isOnline ? (
            <>
              <Wifi className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">متصل</span>
            </>
          ) : (
            <>
              <WifiOff className="w-3.5 h-3.5 shrink-0" />
              <span>أوفلاين</span>
            </>
          )}
        </span>

        {/* Install App Button or Installed Badge */}
        {pwa.isInstalled ? (
          <span
            title="التطبيق مثبّت على جهازك ويعمل أوفلاين"
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-semibold border border-emerald-700/20 dark:border-emerald-400/20 bg-accent-soft text-accent-ink whitespace-nowrap"
          >
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>مثبّت على جهازك</span>
          </span>
        ) : (
          <button
            type="button"
            onClick={pwa.handleInstallClick}
            title="تثبيت تطبيق أطلس المربي على جهازك"
            aria-label="تثبيت التطبيق"
            className={`inline-flex items-center justify-center gap-1.5 min-h-11 min-w-11 px-2.5 sm:px-3 rounded-xl text-xs font-semibold whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98] ${
              pwa.hasNativeInstallPrompt
                ? 'bg-accent hover:bg-accent-hover text-white'
                : 'border border-hairline bg-surface hover:border-accent text-ink'
            }`}
          >
            <Download className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">تثبيت التطبيق</span>
          </button>
        )}

        {/* Check for Updates */}
        <button
          type="button"
          onClick={pwa.checkForUpdates}
          disabled={pwa.isCheckingUpdate}
          title="تحديث المحتوى والتحقق من وجود نسخة جديدة"
          aria-label="تحديث المحتوى"
          className={`inline-flex items-center justify-center gap-1.5 min-h-11 min-w-11 px-2.5 rounded-xl text-xs font-semibold border whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98] ${
            pwa.needRefresh
              ? 'bg-accent text-white border-transparent hover:bg-accent-hover'
              : 'border-hairline text-ink hover:bg-canvas'
          }`}
        >
          <RefreshCw
            className={`w-4 h-4 shrink-0 ${pwa.isCheckingUpdate ? 'animate-spin' : ''}`}
          />
          <span className="hidden xl:inline">تحديث المحتوى</span>
        </button>

        {/* Search Trigger */}
        <button
          type="button"
          onClick={onOpenSearch}
          title="بحث فوري (Ctrl+K)"
          aria-label="بحث فوري"
          className="inline-flex items-center justify-center gap-2 min-h-11 min-w-11 px-2.5 rounded-xl border border-hairline bg-canvas text-muted hover:text-ink whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98]"
        >
          <Search className="w-4 h-4 shrink-0" />
          <span className="hidden xl:inline text-xs font-medium">بحث...</span>
          <kbd
            dir="ltr"
            className="hidden xl:inline-block text-[10px] font-mono px-1.5 py-0.5 rounded bg-surface border border-hairline text-muted"
          >
            Ctrl+K
          </kbd>
        </button>

        {/* Font Size Toggle */}
        <button
          type="button"
          onClick={toggleFontSize}
          title={fontSize === 'normal' ? 'تكبير خط القراءة' : 'العودة لحجم الخط العادي'}
          aria-label="تغيير حجم الخط"
          className={`hidden sm:inline-flex items-center justify-center gap-1.5 min-h-11 min-w-11 px-2.5 rounded-xl border text-xs font-semibold whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98] ${
            fontSize === 'large'
              ? 'bg-accent-soft border-emerald-700/25 dark:border-emerald-400/25 text-accent-ink'
              : 'border-hairline text-muted hover:text-ink hover:bg-canvas'
          }`}
        >
          <Type className="w-4 h-4 shrink-0" />
          <span className="hidden md:inline">
            {fontSize === 'large' ? 'كبير' : 'عادي'}
          </span>
        </button>

        {/* 3-Way Theme Toggle (Light -> Sepia -> Dark) */}
        <button
          type="button"
          onClick={cycleTheme}
          title={`المظهر الحالي: ${themeMeta.label} — اضغط للتبديل إلى ${themeMeta.nextLabel}`}
          aria-label={`تبديل مظهر القراءة (${themeMeta.label})`}
          className="inline-flex items-center justify-center gap-1.5 min-h-11 min-w-11 px-2.5 rounded-xl border border-hairline text-ink hover:bg-canvas whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98]"
        >
          {theme === 'dark' ? (
            <Moon className="w-4 h-4 text-accent shrink-0" />
          ) : theme === 'sepia' ? (
            <BookOpenText className="w-4 h-4 text-amber-800 shrink-0" />
          ) : (
            <Sun className="w-4 h-4 text-amber-600 shrink-0" />
          )}
          <span className="hidden md:inline text-xs font-semibold">
            {themeMeta.label}
          </span>
        </button>

        {/* Settings / Backup */}
        <button
          type="button"
          onClick={onOpenBackup}
          title="النسخ الاحتياطي وتفضيلات القراءة"
          aria-label="الإعدادات والنسخ الاحتياطي"
          className="hidden sm:inline-flex items-center justify-center min-h-11 min-w-11 rounded-xl border border-hairline text-muted hover:text-ink hover:bg-canvas transition-transform duration-150 ease-out active:scale-[0.98]"
        >
          <Settings2 className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
