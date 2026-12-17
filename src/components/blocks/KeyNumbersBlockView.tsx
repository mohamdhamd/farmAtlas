import React from 'react';
import type { KeyNumbersBlock } from '../../data/types';
import { RichText } from './RichText';

interface Props {
  block: KeyNumbersBlock;
  blockKey?: string;
  recallMode?: boolean;
  revealedKeys?: ReadonlySet<string>;
  onToggleReveal?: (key: string) => void;
}

export const KeyNumbersBlockView: React.FC<Props> = ({
  block,
  blockKey = 'kn',
  recallMode = false,
  revealedKeys,
  onToggleReveal,
}) => {
  return (
    <section className="my-6 print:break-inside-avoid" aria-label="أرقام ومؤشرات سريعة">
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <span className="text-xs font-semibold text-muted">
          أرقام ومؤشرات للمراجعة السريعة
        </span>
        {recallMode && (
          <span className="text-[11px] font-medium text-accent-ink print:hidden">
            اضغط على الرقم لإظهاره أو إخفائه
          </span>
        )}
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
        {block.items.map((item, idx) => {
          const itemKey = `${blockKey}-item-${idx}`;
          const isHidden = recallMode && !revealedKeys?.has(itemKey);

          return (
            <div
              key={idx}
              className="rounded-xl border border-hairline bg-surface p-3.5 sm:p-4 flex flex-col justify-between gap-2 min-w-0"
            >
              <span className="text-xs font-medium text-muted leading-[1.5]">
                <RichText text={item.label} />
              </span>

              {recallMode ? (
                <button
                  type="button"
                  onClick={() => onToggleReveal?.(itemKey)}
                  aria-label={isHidden ? 'اضغط لإظهار القيمة' : 'اضغط لإخفاء القيمة'}
                  aria-pressed={!isHidden}
                  className="text-start min-h-11 rounded-lg px-1.5 -mx-1.5 flex items-center cursor-pointer hover:bg-canvas transition-colors duration-150"
                >
                  <span
                    dir="auto"
                    className={`inline-block text-base sm:text-lg font-bold text-accent-ink tabular-nums leading-[1.3] transition-[filter,opacity] duration-150 ease-out ${
                      isHidden ? 'blur-sm select-none opacity-75' : 'blur-0 opacity-100'
                    }`}
                  >
                    {item.value}
                  </span>
                </button>
              ) : (
                <div className="text-base sm:text-lg font-bold text-accent-ink tabular-nums leading-[1.3]">
                  <span dir="auto" className="inline-block tabular-nums">
                    {item.value}
                  </span>
                </div>
              )}

              {item.note && (
                <p className="text-xs text-muted leading-[1.55] border-t border-hairline pt-2">
                  <RichText text={item.note} />
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
