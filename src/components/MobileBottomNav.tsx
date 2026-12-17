import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BookOpen, Calculator, ClipboardList, Home, Search } from 'lucide-react';

interface MobileBottomNavProps {
  onOpenCourses: () => void;
  onOpenSearch: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  onOpenCourses,
  onOpenSearch,
}) => {
  const location = useLocation();
  const isHome = location.pathname === '/';
  const isCalc = location.pathname === '/calculators';
  const isCheat = location.pathname === '/cheat-sheet';

  return (
    <nav
      aria-label="شريط التنقل السريع للجوال"
      className="print:hidden md:hidden fixed bottom-0 inset-x-0 z-30 bg-surface/95 backdrop-blur-md border-t border-hairline pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-5 gap-2 px-2 py-1">
        <Link
          to="/"
          className={`flex flex-col items-center justify-center min-h-11 gap-0.5 rounded-xl text-[11px] font-semibold whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98] ${
            isHome ? 'text-accent-ink bg-accent-soft' : 'text-muted'
          }`}
        >
          <Home className="w-5 h-5" />
          <span>الرئيسية</span>
        </Link>

        <button
          type="button"
          onClick={onOpenCourses}
          className="flex flex-col items-center justify-center min-h-11 gap-0.5 rounded-xl text-[11px] font-semibold text-muted active:text-accent-ink whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98]"
        >
          <BookOpen className="w-5 h-5" />
          <span>الفهرس</span>
        </button>

        <Link
          to="/calculators"
          className={`flex flex-col items-center justify-center min-h-11 gap-0.5 rounded-xl text-[11px] font-semibold whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98] ${
            isCalc ? 'text-accent-ink bg-accent-soft' : 'text-muted'
          }`}
        >
          <Calculator className="w-5 h-5" />
          <span>الحاسبات</span>
        </Link>

        <Link
          to="/cheat-sheet"
          className={`flex flex-col items-center justify-center min-h-11 gap-0.5 rounded-xl text-[11px] font-semibold whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98] ${
            isCheat ? 'text-accent-ink bg-accent-soft' : 'text-muted'
          }`}
        >
          <ClipboardList className="w-5 h-5" />
          <span>المزرعة</span>
        </Link>

        <button
          type="button"
          onClick={onOpenSearch}
          className="flex flex-col items-center justify-center min-h-11 gap-0.5 rounded-xl text-[11px] font-semibold text-muted active:text-accent-ink whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98]"
        >
          <Search className="w-5 h-5" />
          <span>بحث</span>
        </button>
      </div>
    </nav>
  );
};
