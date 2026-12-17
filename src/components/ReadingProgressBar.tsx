import React, { useEffect, useRef } from 'react';

interface ReadingProgressBarProps {
  active: boolean;
}

/**
 * Ultra-thin GPU-composited scroll progress indicator pinned directly below the sticky header.
 * Uses `transform: scaleX(...)` only (zero layout thrashing).
 */
export const ReadingProgressBar: React.FC<ReadingProgressBarProps> = ({ active }) => {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!active) return;
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const el = barRef.current;
      if (!el) return;
      const docEl = document.documentElement;
      const scrollable = docEl.scrollHeight - window.innerHeight;
      const ratio =
        scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      el.style.transform = `scaleX(${ratio})`;
    };

    const onScroll = () => {
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [active]);

  if (!active) return null;

  return (
    <div
      aria-hidden="true"
      className="print:hidden sticky top-16 z-20 h-0.5 w-full bg-transparent pointer-events-none overflow-hidden"
    >
      <div
        ref={barRef}
        style={{ transform: 'scaleX(0)', transformOrigin: '100% 50%' }}
        className="h-full w-full bg-accent will-change-transform"
      />
    </div>
  );
};
