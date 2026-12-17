import React, { useRef, useState } from 'react';
import { BookOpenText, Download, Moon, Sun, Type, Upload, X } from 'lucide-react';
import { useStudy, type ThemeMode } from '../context/StudyContext';
import { useToast } from '../context/ToastContext';

interface BackupModalProps {
  open: boolean;
  onClose: () => void;
}

const THEME_OPTIONS: Array<{
  id: ThemeMode;
  label: string;
  icon: typeof Sun;
}> = [
  { id: 'light', label: 'فاتح', icon: Sun },
  { id: 'sepia', label: 'ورقي', icon: BookOpenText },
  { id: 'dark', label: 'داكن', icon: Moon },
];

export const BackupModal: React.FC<BackupModalProps> = ({ open, onClose }) => {
  const {
    theme,
    setTheme,
    fontSize,
    setFontSize,
    getOverallProgress,
    exportBackup,
    importBackup,
  } = useStudy();
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');

  if (!open) return null;

  const progress = getOverallProgress();

  const handleExport = () => {
    exportBackup();
    showToast('تم تنزيل ملف النسخة الاحتياطية بنجاح (JSON).', 'success');
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const result = importBackup(text, importMode);
      showToast(result.message, result.ok ? 'success' : 'error');
      if (result.ok) onClose();
    } catch {
      showToast('حدث خطأ أثناء قراءة الملف.', 'error');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div
      className="print:hidden fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="الإعدادات والنسخ الاحتياطي"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[90dvh] overflow-y-auto rounded-t-2xl sm:rounded-2xl border border-hairline bg-elevated shadow-2xl animate-sheet-in pb-[env(safe-area-inset-bottom)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-hairline">
          <div className="min-w-0">
            <h2 className="text-base font-bold text-ink leading-[1.35]">
              تفضيلات القراءة والنسخ الاحتياطي
            </h2>
            <p className="text-xs text-muted mt-0.5">
              التقدم، الملاحظات، المفضلة، ونتائج الاختبارات محفوظة محلياً على جهازك
            </p>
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

        <div className="p-5 space-y-5 divide-y divide-hairline">
          {/* 3-Way Reading Theme + Font Size */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-muted">مظهر القراءة</h3>

            <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-hairline bg-canvas p-1.5">
              {THEME_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const active = theme === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTheme(opt.id)}
                    className={`inline-flex items-center justify-center gap-1.5 min-h-11 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98] ${
                      active
                        ? 'bg-accent text-white'
                        : 'text-muted hover:text-ink'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-2 p-1.5 rounded-2xl border border-hairline bg-canvas">
              <div className="flex items-center gap-2 ps-2.5">
                <Type className="w-4 h-4 text-muted" />
                <span className="text-xs font-semibold text-muted whitespace-nowrap">
                  حجم خط القراءة
                </span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setFontSize('normal')}
                  className={`min-h-10 px-3.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98] ${
                    fontSize === 'normal'
                      ? 'bg-accent text-white'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  عادي
                </button>
                <button
                  type="button"
                  onClick={() => setFontSize('large')}
                  className={`min-h-10 px-3.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98] ${
                    fontSize === 'large'
                      ? 'bg-accent text-white'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  كبير
                </button>
              </div>
            </div>
          </div>

          {/* Local Progress Summary */}
          <div className="pt-5 grid grid-cols-3 divide-x divide-x-reverse divide-hairline text-center">
            <div className="px-2">
              <div
                dir="ltr"
                className="text-lg font-bold font-mono text-accent-ink tabular-nums"
              >
                {progress.completed}/{progress.total}
              </div>
              <div className="text-[11px] text-muted mt-0.5">الدروس</div>
            </div>
            <div className="px-2">
              <div
                dir="ltr"
                className="text-lg font-bold font-mono text-accent-ink tabular-nums"
              >
                {progress.bookmarksCount}
              </div>
              <div className="text-[11px] text-muted mt-0.5">المفضلة</div>
            </div>
            <div className="px-2">
              <div
                dir="ltr"
                className="text-lg font-bold font-mono text-accent-ink tabular-nums"
              >
                {progress.notesCount}
              </div>
              <div className="text-[11px] text-muted mt-0.5">الملاحظات</div>
            </div>
          </div>

          {/* Export / Import */}
          <div className="pt-5 space-y-3">
            <h3 className="text-xs font-semibold text-muted">
              تصدير واستيراد النسخة الاحتياطية (JSON)
            </h3>

            <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
              <span>وضع الاستيراد:</span>
              <button
                type="button"
                onClick={() => setImportMode('merge')}
                className={`min-h-9 px-3 rounded-lg font-semibold border whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98] ${
                  importMode === 'merge'
                    ? 'bg-accent text-white border-transparent'
                    : 'border-hairline text-ink hover:bg-canvas'
                }`}
              >
                دمج مع الحالي
              </button>
              <button
                type="button"
                onClick={() => setImportMode('replace')}
                className={`min-h-9 px-3 rounded-lg font-semibold border whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98] ${
                  importMode === 'replace'
                    ? 'bg-amber-700 text-white border-transparent'
                    : 'border-hairline text-ink hover:bg-canvas'
                }`}
              >
                استبدال بالكامل
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleExport}
                className="inline-flex items-center justify-center gap-2 min-h-11 px-4 rounded-xl bg-accent hover:bg-accent-hover text-white text-sm font-semibold whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98]"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>تصدير نسخة احتياطية</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-2 min-h-11 px-4 rounded-xl border border-hairline bg-canvas hover:border-accent text-ink text-sm font-semibold whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98]"
              >
                <Upload className="w-4 h-4 shrink-0" />
                <span>استيراد ملف JSON</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
