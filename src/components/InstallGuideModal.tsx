import React, { useEffect } from 'react';
import { MoreVertical, PlusSquare, Share, Smartphone, X } from 'lucide-react';
import type { InstallPlatform } from '../hooks/usePwaInstall';

interface InstallGuideModalProps {
  open: boolean;
  platform: InstallPlatform;
  onClose: () => void;
}

export const InstallGuideModal: React.FC<InstallGuideModalProps> = ({
  open,
  platform,
  onClose,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const isIOS = platform === 'ios';

  return (
    <div
      className="print:hidden fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="تثبيت تطبيق أطلس المربي"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md max-h-[90dvh] overflow-y-auto rounded-t-2xl sm:rounded-2xl border border-hairline bg-elevated shadow-2xl animate-sheet-in pb-[env(safe-area-inset-bottom)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-hairline">
          <div className="flex items-center gap-2.5 min-w-0">
            <Smartphone className="w-5 h-5 text-accent shrink-0" />
            <div className="min-w-0">
              <h2 className="text-base font-bold text-ink leading-[1.35]">
                تثبيت «أطلس المربي» على جهازك
              </h2>
              <p className="text-xs text-muted mt-0.5">
                لفتح الدروس والحاسبات أوفلاين من الشاشة الرئيسية كأي تطبيق
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="inline-flex items-center justify-center min-h-11 min-w-11 rounded-xl text-muted hover:text-ink hover:bg-canvas shrink-0 transition-transform duration-150 ease-out active:scale-[0.98]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {isIOS ? (
            <div className="space-y-3">
              <div className="text-xs font-semibold text-accent-ink">
                خطوات التثبيت على iPhone / iPad (متصفح Safari)
              </div>
              <ol className="divide-y divide-hairline rounded-xl border border-hairline bg-canvas">
                <li className="p-3.5 flex items-start gap-3">
                  <span
                    dir="ltr"
                    className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-accent text-white text-xs font-mono font-bold shrink-0 mt-0.5"
                  >
                    1
                  </span>
                  <div className="text-sm text-ink leading-[1.7] min-w-0">
                    اضغط على زر <strong>المشاركة (Share)</strong>{' '}
                    <Share className="inline w-4 h-4 text-accent mx-0.5 align-text-bottom" />{' '}
                    في الشريط السفلي لمتصفح Safari.
                  </div>
                </li>
                <li className="p-3.5 flex items-start gap-3">
                  <span
                    dir="ltr"
                    className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-accent text-white text-xs font-mono font-bold shrink-0 mt-0.5"
                  >
                    2
                  </span>
                  <div className="text-sm text-ink leading-[1.7] min-w-0">
                    اختر <strong>«إضافة إلى الشاشة الرئيسية»</strong>{' '}
                    <PlusSquare className="inline w-4 h-4 text-accent mx-0.5 align-text-bottom" />{' '}
                    ثم اضغط <strong>إضافة (Add)</strong>.
                  </div>
                </li>
              </ol>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="text-xs font-semibold text-accent-ink">
                {platform === 'android'
                  ? 'خطوات التثبيت على Android (Chrome / Brave / Edge)'
                  : 'خطوات التثبيت من المتصفح'}
              </div>
              <ol className="divide-y divide-hairline rounded-xl border border-hairline bg-canvas">
                <li className="p-3.5 flex items-start gap-3">
                  <span
                    dir="ltr"
                    className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-accent text-white text-xs font-mono font-bold shrink-0 mt-0.5"
                  >
                    1
                  </span>
                  <div className="text-sm text-ink leading-[1.7] min-w-0">
                    اضغط على قائمة المتصفح{' '}
                    <MoreVertical className="inline w-4 h-4 text-accent mx-0.5 align-text-bottom" />{' '}
                    في أعلى الشاشة (أو أيقونة التثبيت في شريط العنوان).
                  </div>
                </li>
                <li className="p-3.5 flex items-start gap-3">
                  <span
                    dir="ltr"
                    className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-accent text-white text-xs font-mono font-bold shrink-0 mt-0.5"
                  >
                    2
                  </span>
                  <div className="text-sm text-ink leading-[1.7] min-w-0">
                    اختر <strong>«تثبيت التطبيق» (Install App)</strong> أو{' '}
                    <strong>«الإضافة إلى الشاشة الرئيسية»</strong> ثم أكّد التثبيت.
                  </div>
                </li>
              </ol>
              <p className="text-xs text-muted leading-[1.7]">
                ملاحظة: إذا كنت تستخدم متصفح Brave أو رفضت نافذة التثبيت سابقاً،
                فإن التثبيت اليدوي من قائمة المتصفح يعمل دائماً بشكل فوري.
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="w-full inline-flex items-center justify-center min-h-11 px-4 rounded-xl bg-accent hover:bg-accent-hover text-white text-sm font-semibold whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98]"
          >
            فهمت
          </button>
        </div>
      </div>
    </div>
  );
};
