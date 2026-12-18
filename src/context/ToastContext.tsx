import React, { createContext, useCallback, useContext, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

export type ToastVariant = 'info' | 'success' | 'warning' | 'error';

export interface ToastAction {
  label: string;
  onClick?: () => void;
  href?: string;
}

export interface ToastOptions {
  durationMs?: number;
  action?: ToastAction;
}

export interface ToastItem {
  id: string;
  message: string;
  variant: ToastVariant;
  action?: ToastAction;
}

interface ToastContextValue {
  showToast: (
    message: string,
    variant?: ToastVariant,
    durationOrOptions?: number | ToastOptions
  ) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (
      message: string,
      variant: ToastVariant = 'info',
      durationOrOptions: number | ToastOptions = 3800
    ) => {
      const opts: ToastOptions =
        typeof durationOrOptions === 'number'
          ? { durationMs: durationOrOptions }
          : durationOrOptions;
      const durationMs = opts.durationMs ?? (opts.action ? 5500 : 3800);

      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [
        ...prev.slice(-2),
        { id, message, variant, action: opts.action },
      ]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, durationMs);
    },
    []
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        className="print:hidden fixed bottom-20 md:bottom-6 inset-x-4 md:start-auto md:end-6 z-50 flex flex-col gap-2 pointer-events-none md:max-w-md"
      >
        {toasts.map((toast) => {
          const styles: Record<ToastVariant, string> = {
            info: 'bg-elevated text-ink border-hairline',
            success: 'bg-emerald-900 text-emerald-50 border-emerald-700',
            warning: 'bg-amber-900 text-amber-50 border-amber-700',
            error: 'bg-rose-900 text-rose-50 border-rose-700',
          };
          const Icon =
            toast.variant === 'success'
              ? CheckCircle2
              : toast.variant === 'warning' || toast.variant === 'error'
                ? AlertCircle
                : Info;

          return (
            <div
              key={toast.id}
              className={`pointer-events-auto animate-sheet-in flex items-center justify-between gap-2.5 px-4 py-3 rounded-xl border shadow-lg text-sm font-medium ${styles[toast.variant]}`}
            >
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="leading-[1.5]">{toast.message}</span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {toast.action &&
                  (toast.action.href ? (
                    <a
                      href={toast.action.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => dismiss(toast.id)}
                      className="inline-flex items-center justify-center min-h-9 px-2.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-semibold whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98]"
                    >
                      {toast.action.label}
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        toast.action?.onClick?.();
                        dismiss(toast.id);
                      }}
                      className="inline-flex items-center justify-center min-h-9 px-2.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-semibold whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98]"
                    >
                      {toast.action.label}
                    </button>
                  ))}

                <button
                  type="button"
                  onClick={() => dismiss(toast.id)}
                  aria-label="إغلاق الإشعار"
                  className="inline-flex items-center justify-center min-h-9 min-w-9 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 shrink-0 transition-transform duration-150 ease-out active:scale-[0.98]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
