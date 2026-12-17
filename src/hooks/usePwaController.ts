import { useCallback, useEffect, useRef, useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { useToast } from '../context/ToastContext';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt: () => Promise<void>;
}

export interface PwaController {
  isOnline: boolean;
  offlineReady: boolean;
  needRefresh: boolean;
  isCheckingUpdate: boolean;
  canInstall: boolean;
  checkForUpdates: () => Promise<void>;
  applyUpdate: () => Promise<void>;
  dismissUpdateBanner: () => void;
  triggerInstall: () => Promise<void>;
}

export function usePwaController(): PwaController {
  const { showToast } = useToast();
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [isCheckingUpdate, setIsCheckingUpdate] = useState(false);
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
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

  useEffect(() => {
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const handleInstalled = () => {
      setDeferredPrompt(null);
      showToast('تم تثبيت تطبيق أطلس المربي بنجاح!', 'success');
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, [showToast]);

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

      // Allow a brief moment for updatefound / installing worker state to settle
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

  const triggerInstall = useCallback(async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setDeferredPrompt(null);
    }
  }, [deferredPrompt]);

  return {
    isOnline,
    offlineReady,
    needRefresh,
    isCheckingUpdate,
    canInstall: deferredPrompt !== null,
    checkForUpdates,
    applyUpdate,
    dismissUpdateBanner,
    triggerInstall,
  };
}
