import React, { useEffect, useState } from 'react';
import {
  ExternalLink,
  ImageOff,
  Maximize2,
  RefreshCw,
  WifiOff,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { ImageBlock } from '../../data/types';

interface Props {
  block: ImageBlock;
}

export const ImageBlockView: React.FC<Props> = ({ block }) => {
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>('loading');
  const [retryCount, setRetryCount] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoomed, setZoomed] = useState(false);

  const imgSrc = React.useMemo(() => {
    if (retryCount === 0) return block.url;
    const sep = block.url.includes('?') ? '&' : '?';
    return `${block.url}${sep}_retry=${retryCount}`;
  }, [block.url, retryCount]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxOpen(false);
        setZoomed(false);
      }
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxOpen]);

  const handleRetry = () => {
    setStatus('loading');
    setRetryCount((c) => c + 1);
  };

  return (
    <>
      <figure className="my-6 rounded-2xl border border-hairline bg-surface p-2 overflow-hidden print:break-inside-avoid">
        {status === 'error' ? (
          <div className="rounded-lg bg-canvas border border-hairline p-6 sm:p-8 flex flex-col items-center text-center">
            <div className="w-11 h-11 rounded-xl bg-surface border border-hairline text-muted flex items-center justify-center mb-3">
              {typeof navigator !== 'undefined' && !navigator.onLine ? (
                <WifiOff className="w-5 h-5" />
              ) : (
                <ImageOff className="w-5 h-5" />
              )}
            </div>
            <p className="text-sm font-semibold text-ink mb-1">
              الصورة غير متوفرة حالياً في وضع الأوفلاين
            </p>
            <p className="text-xs sm:text-sm text-muted max-w-md leading-[1.7] mb-4">
              {block.caption}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={handleRetry}
                className="inline-flex items-center justify-center gap-1.5 min-h-11 px-4 rounded-xl text-xs font-semibold bg-accent text-white hover:bg-accent-hover whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98]"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>إعادة المحاولة</span>
              </button>
              <a
                href={block.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 min-h-11 px-4 rounded-xl text-xs font-semibold border border-hairline bg-surface text-ink hover:bg-canvas whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98]"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>فتح الرابط</span>
              </a>
            </div>
          </div>
        ) : (
          <div
            onClick={() => {
              if (status === 'loaded') setLightboxOpen(true);
            }}
            role="button"
            tabIndex={status === 'loaded' ? 0 : -1}
            onKeyDown={(e) => {
              if ((e.key === 'Enter' || e.key === ' ') && status === 'loaded') {
                e.preventDefault();
                setLightboxOpen(true);
              }
            }}
            aria-label={`تكبير الصورة: ${block.caption}`}
            className="relative group cursor-zoom-in rounded-lg bg-canvas overflow-hidden"
          >
            {status === 'loading' && (
              <div className="aspect-[16/9] max-h-[380px] w-full animate-pulse bg-black/[0.04] dark:bg-white/[0.05] flex items-center justify-center text-xs text-muted">
                جارٍ تحميل الصورة...
              </div>
            )}
            <img
              key={imgSrc}
              src={imgSrc}
              alt={block.caption}
              loading="lazy"
              onLoad={() => setStatus('loaded')}
              onError={() => setStatus('error')}
              className={`w-full max-h-[420px] object-cover transition-transform duration-200 ease-out group-hover:scale-[1.01] ${
                status === 'loaded' ? 'block' : 'hidden'
              }`}
            />
            {status === 'loaded' && (
              <span className="absolute bottom-3 end-3 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-black/70 text-white text-xs font-medium backdrop-blur-sm opacity-90 group-hover:opacity-100 transition-opacity duration-150">
                <Maximize2 className="w-3.5 h-3.5" />
                <span className="whitespace-nowrap">تكبير</span>
              </span>
            )}
          </div>
        )}

        <figcaption className="px-2.5 pt-2.5 pb-1 text-xs sm:text-sm text-muted flex flex-wrap items-center justify-between gap-2">
          <span className="leading-[1.65]">{block.caption}</span>
          {block.sourceLabel && (
            <span
              dir="ltr"
              className="inline-block text-[11px] font-mono text-muted shrink-0"
            >
              {block.sourceLabel}
            </span>
          )}
        </figcaption>
      </figure>

      {/* Lightbox: Bottom Sheet on Mobile, Centered Dialog on Desktop */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-6 animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-label={block.caption}
          onClick={() => {
            setLightboxOpen(false);
            setZoomed(false);
          }}
        >
          <div
            className="w-full sm:max-w-4xl max-h-[90dvh] rounded-t-2xl sm:rounded-2xl bg-elevated border border-hairline flex flex-col overflow-hidden animate-sheet-in pb-[env(safe-area-inset-bottom)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-hairline">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setZoomed((z) => !z)}
                  className="inline-flex items-center justify-center gap-1.5 min-h-11 px-3.5 rounded-xl bg-canvas border border-hairline text-ink text-xs font-semibold whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98]"
                >
                  {zoomed ? (
                    <>
                      <ZoomOut className="w-4 h-4" />
                      <span>تصغير</span>
                    </>
                  ) : (
                    <>
                      <ZoomIn className="w-4 h-4" />
                      <span>تكبير</span>
                    </>
                  )}
                </button>
                <a
                  href={block.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 min-h-11 px-3.5 rounded-xl bg-canvas border border-hairline text-ink text-xs font-semibold whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98]"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span className="hidden sm:inline">فتح الأصل</span>
                </a>
              </div>

              <button
                type="button"
                onClick={() => {
                  setLightboxOpen(false);
                  setZoomed(false);
                }}
                aria-label="إغلاق"
                className="inline-flex items-center justify-center min-h-11 min-w-11 rounded-xl text-muted hover:text-ink hover:bg-canvas transition-transform duration-150 ease-out active:scale-[0.98]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-auto p-3 sm:p-5 bg-canvas flex items-center justify-center">
              <img
                src={imgSrc}
                alt={block.caption}
                onClick={() => setZoomed((z) => !z)}
                className={`rounded-lg transition-transform duration-200 ease-out cursor-pointer ${
                  zoomed
                    ? 'max-w-none w-[160%] sm:w-[130%]'
                    : 'max-h-[65dvh] max-w-full object-contain'
                }`}
              />
            </div>

            <p className="px-4 py-3 text-xs sm:text-sm text-muted border-t border-hairline leading-[1.65]">
              {block.caption}
            </p>
          </div>
        </div>
      )}
    </>
  );
};
