import { useCallback, useEffect, useRef, useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { useToast } from '../context/ToastContext';
import { usePwaInstall, type InstallPlatform } from './usePwaInstall';

export interface PwaController {
  isOnline: boolean;
  offlineReady: boolean;
  needRefresh: boolean;
  isCheckingUpdate: boolean;
  isInstalled: boolean;
  hasNativeInstallPrompt: boolean;
  installPlatform: InstallPlatform;
  installGuideOpen: boolean;
  openInstallGuide: () => void;
  closeInstallGuide: () => void;
  checkForUpdates: () => Promise<void>;
  applyUpdate: () => Promise<void>;
  dismissUpdateBanner: () => void;
  handleInstallClick: () => Promise<void>;
}

export function usePwaController(): PwaController {
  const { showToast } = useToast();
  const install = usePwaInstall();

  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [isCheckingUpdate, setIsCheckingUpdate] = useState(false);
  const [installGuideOpen, setInstallGuideOpen] = useState(false);
  const registrationRef = useRef<ServiceWorkerRegistration | null>(null);

  const {
    offlineReady: [offlineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_swUrl, registration) {
      if (registration) {
        registrationRef.current = registration;
      }
    },
    onOfflineReady() {
      showToast('التطبيق وجميع الدروس جاهزة الآن للعمل أوفلاين.', 'success');
    },
    onRegisterError(error) {
      console.error('SW registration error:', error);
    },
  });

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const applyUpdate = useCallback(async () => {
    try {
      await updateServiceWorker(true);
    } catch {
      window.location.reload();
    }
  }, [updateServiceWorker]);

  const checkForUpdates = useCallback(async () => {
    if (!navigator.onLine) {
      showToast(
        'أنت تعمل أوفلاين حالياً — اتصل بالإنترنت للتحقق من وجود تحديثات.',
        'warning'
      );
      return;
    }

    if (needRefresh) {
      showToast('جارٍ تطبيق التحديث الجديد وإعادة التحميل...', 'info');
      await applyUpdate();
      return;
    }

    setIsCheckingUpdate(true);
    try {
      let reg = registrationRef.current;
      if (!reg && 'serviceWorker' in navigator) {
        reg = (await navigator.serviceWorker.getRegistration()) ?? null;
        registrationRef.current = reg;
      }

      if (!reg) {
        showToast('أنت على أحدث نسخة من البيانات', 'success');
        return;
      }

      let foundUpdate = false;
      const onUpdateFound = () => {
        foundUpdate = true;
      };
      reg.addEventListener('updatefound', onUpdateFound, { once: true });

      await reg.update();
      await new Promise((resolve) => setTimeout(resolve, 650));
      reg.removeEventListener('updatefound', onUpdateFound);

      if (foundUpdate || reg.installing || reg.waiting) {
        if (reg.waiting) {
          setNeedRefresh(true);
        }
        showToast(
          'تم العثور على تحديث جديد للمحتوى — اضغط تحديث للتطبيق الفوري.',
          'info',
          5000
        );
      } else {
        showToast('أنت على أحدث نسخة من البيانات', 'success');
      }
    } catch {
      showToast('تعذّر التحقق من التحديثات حالياً — حاول مرة أخرى لاحقاً.', 'warning');
    } finally {
      setIsCheckingUpdate(false);
    }
  }, [applyUpdate, needRefresh, setNeedRefresh, showToast]);

  const dismissUpdateBanner = useCallback(() => {
    setNeedRefresh(false);
  }, [setNeedRefresh]);

  const handleInstallClick = useCallback(async () => {
    if (install.isInstalled) return;
    const outcome = await install.triggerInstall();
    if (outcome === 'accepted') {
      showToast('تم تثبيت تطبيق أطلس المربي بنجاح!', 'success');
    } else if (outcome === 'manual') {
      setInstallGuideOpen(true);
    }
  }, [install, showToast]);

  return {
    isOnline,
    offlineReady,
    needRefresh,
    isCheckingUpdate,
    isInstalled: install.isInstalled,
    hasNativeInstallPrompt: install.hasNativePrompt,
    installPlatform: install.platform,
    installGuideOpen,
    openInstallGuide: () => setInstallGuideOpen(true),
    closeInstallGuide: () => setInstallGuideOpen(false),
    checkForUpdates,
    applyUpdate,
    dismissUpdateBanner,
    handleInstallClick,
  };
}
