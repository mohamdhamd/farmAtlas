import React, { useCallback, useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { MobileBottomNav } from './MobileBottomNav';
import { SearchModal } from './SearchModal';
import { BackupModal } from './BackupModal';
import { UpdateBanner } from './UpdateBanner';
import { ReadingProgressBar } from './ReadingProgressBar';
import { InstallGuideModal } from './InstallGuideModal';
import { useStudy } from '../context/StudyContext';
import { GlossaryProvider } from '../context/GlossaryContext';
import { usePwaController } from '../hooks/usePwaController';

export const Layout: React.FC = () => {
  const { fontSize } = useStudy();
  const location = useLocation();
  const pwa = usePwaController();

  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [backupOpen, setBackupOpen] = useState(false);

  const isLessonRoute = location.pathname.includes('/lesson/');
  const closeMobileSidebar = useCallback(() => setMobileSidebarOpen(false), []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <GlossaryProvider>
      <div
        className={`min-h-[100dvh] w-full max-w-[1440px] mx-auto flex overflow-x-clip bg-canvas text-ink ${
          fontSize === 'large' ? 'reading-large' : 'reading-normal'
        }`}
      >
        <Sidebar
          desktopOpen={desktopSidebarOpen}
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={closeMobileSidebar}
          onOpenBackup={() => {
            setMobileSidebarOpen(false);
            setBackupOpen(true);
          }}
          isInstalled={pwa.isInstalled}
          hasNativeInstallPrompt={pwa.hasNativeInstallPrompt}
          onInstallClick={() => {
            setMobileSidebarOpen(false);
            void pwa.handleInstallClick();
          }}
        />

        <div className="flex-1 min-w-0 flex flex-col">
          <div className="print:hidden">
            <UpdateBanner
              visible={pwa.needRefresh}
              onApply={pwa.applyUpdate}
              onDismiss={pwa.dismissUpdateBanner}
            />
          </div>

          <Header
            desktopSidebarOpen={desktopSidebarOpen}
            onToggleDesktopSidebar={() => setDesktopSidebarOpen((v) => !v)}
            onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
            onOpenSearch={() => setSearchOpen(true)}
            onOpenBackup={() => setBackupOpen(true)}
            pwa={pwa}
          />

          <ReadingProgressBar active={isLessonRoute} />

          <main
            className={`flex-1 min-w-0 w-full mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-8 pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:pb-14 ${
              isLessonRoute ? 'max-w-5xl' : 'max-w-4xl'
            }`}
          >
            <Outlet />
          </main>
        </div>

        <MobileBottomNav
          onOpenCourses={() => setMobileSidebarOpen(true)}
          onOpenSearch={() => setSearchOpen(true)}
        />

        <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
        <BackupModal open={backupOpen} onClose={() => setBackupOpen(false)} />
        <InstallGuideModal
          open={pwa.installGuideOpen}
          platform={pwa.installPlatform}
          onClose={pwa.closeInstallGuide}
        />
      </div>
    </GlossaryProvider>
  );
};
