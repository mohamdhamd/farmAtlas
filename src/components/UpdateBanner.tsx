import React from 'react';
import { RefreshCw, X } from 'lucide-react';

interface UpdateBannerProps {
  visible: boolean;
  onApply: () => void;
  onDismiss: () => void;
}

export const UpdateBanner: React.FC<UpdateBannerProps> = ({
  visible,
  onApply,
  onDismiss,
}) => {
  if (!visible) return null;

  return (
    <div
      role="status"
      className="bg-accent text-white border-b border-hairline px-4 py-2"
    >
      <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs sm:text-sm font-medium leading-[1.5]">
          تتوفر نسخة محدثة من محتوى «أطلس المربي» — أعد التحميل لتطبيق التحديثات الجديدة.
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onApply}
            className="inline-flex items-center justify-center gap-1.5 min-h-9 px-3.5 rounded-lg bg-white text-emerald-950 hover:bg-emerald-50 text-xs font-bold whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98]"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>تحديث الآن</span>
          </button>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="تأجيل التحديث"
            className="inline-flex items-center justify-center min-h-9 min-w-9 rounded-lg text-white/85 hover:bg-white/15 transition-transform duration-150 ease-out active:scale-[0.98]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
