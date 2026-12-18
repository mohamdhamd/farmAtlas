import { useCallback, useEffect, useState } from 'react';

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt: () => Promise<void>;
}

export type InstallPlatform = 'ios' | 'android' | 'desktop';

interface InstallStoreState {
  deferredPrompt: BeforeInstallPromptEvent | null;
  isInstalled: boolean;
}

function checkStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    nav.standalone === true
  );
}

export function detectInstallPlatform(): InstallPlatform {
  if (typeof navigator === 'undefined') return 'desktop';
  const ua = navigator.userAgent || '';
  const isIOS =
    /iPad|iPhone|iPod/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (isIOS) return 'ios';
  if (/Android/i.test(ua)) return 'android';
  return 'desktop';
}

// Module-level early store so `beforeinstallprompt` is captured before React mounts
let storeState: InstallStoreState = {
  deferredPrompt: null,
  isInstalled: checkStandalone(),
};

const listeners = new Set<() => void>();
let initialized = false;

function emit() {
  for (const fn of listeners) fn();
}

export function initEarlyPwaInstallCapture(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    storeState = {
      ...storeState,
      deferredPrompt: e as BeforeInstallPromptEvent,
    };
    emit();
  });

  window.addEventListener('appinstalled', () => {
    storeState = {
      deferredPrompt: null,
      isInstalled: true,
    };
    emit();
  });

  try {
    const mq = window.matchMedia('(display-mode: standalone)');
    const onChange = (ev: MediaQueryListEvent) => {
      if (ev.matches) {
        storeState = { deferredPrompt: null, isInstalled: true };
        emit();
      }
    };
    mq.addEventListener?.('change', onChange);
  } catch {
    // ignore legacy browsers
  }
}

// Capture immediately on module evaluation
initEarlyPwaInstallCapture();

export interface PwaInstallHandle {
  isInstalled: boolean;
  hasNativePrompt: boolean;
  platform: InstallPlatform;
  triggerInstall: () => Promise<'accepted' | 'dismissed' | 'manual'>;
}

export function usePwaInstall(): PwaInstallHandle {
  const [state, setState] = useState<InstallStoreState>(() => storeState);

  useEffect(() => {
    initEarlyPwaInstallCapture();
    setState(storeState);
    const onUpdate = () => setState({ ...storeState });
    listeners.add(onUpdate);
    return () => {
      listeners.delete(onUpdate);
    };
  }, []);

  const triggerInstall = useCallback(async (): Promise<
    'accepted' | 'dismissed' | 'manual'
  > => {
    const promptEvt = storeState.deferredPrompt;
    if (!promptEvt) {
      return 'manual';
    }
    try {
      await promptEvt.prompt();
      const { outcome } = await promptEvt.userChoice;
      if (outcome === 'accepted') {
        storeState = { deferredPrompt: null, isInstalled: true };
      } else {
        storeState = { ...storeState, deferredPrompt: null };
      }
      emit();
      return outcome;
    } catch {
      return 'manual';
    }
  }, []);

  return {
    isInstalled: state.isInstalled,
    hasNativePrompt: state.deferredPrompt !== null,
    platform: detectInstallPlatform(),
    triggerInstall,
  };
}
