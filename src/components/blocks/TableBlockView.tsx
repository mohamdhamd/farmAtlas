import React from 'react';
import type { TableBlock } from '../../data/types';
import { RichText } from './RichText';

interface Props {
  block: TableBlock;
  blockKey?: string;
  recallMode?: boolean;
  revealedKeys?: ReadonlySet<string>;
  onToggleReveal?: (key: string) => void;
}

const HAS_NUMERIC_OR_PERCENT = /[\d٠-٩]/;

export const TableBlockView: React.FC<Props> = ({
  block,
  blockKey = 'tbl',
  recallMode = false,
  revealedKeys,
  onToggleReveal,
}) => {
  return (
    <div className="my-6 rounded-2xl border border-hairline bg-surface overflow-hidden print:break-inside-avoid">
      {block.caption && (
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-hairline">
          <span className="text-sm font-semibold text-ink">
            <RichText text={block.caption} />
          </span>
          <span className="text-[11px] font-medium text-muted whitespace-nowrap sm:hidden print:hidden">
            اسحب أفقياً ←
          </span>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-start border-collapse min-w-[540px] tabular-nums">
          <thead>
            <tr className="bg-canvas border-b border-hairline">
              {block.headers.map((header, idx) => (
                <th
                  key={idx}
                  scope="col"
                  className={`px-4 py-3 text-xs sm:text-sm font-semibold text-ink whitespace-nowrap ${
                    idx === 0
                      ? 'sticky start-0 z-10 bg-canvas border-e border-hairline print:static'
                      : ''
                  }`}
                >
                  <RichText text={header} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {block.rows.map((row, rIdx) => (
              <tr
                key={rIdx}
                className="bg-surface hover:bg-canvas/70 transition-colors duration-150"
              >
                {row.map((cell, cIdx) => {
                  const isRecallCell =
                    recallMode && cIdx > 0 && HAS_NUMERIC_OR_PERCENT.test(cell);
                  const cellKey = `${blockKey}-r${rIdx}-c${cIdx}`;
                  const isHidden = isRecallCell && !revealedKeys?.has(cellKey);

                  return (
                    <td
                      key={cIdx}
                      className={`px-4 py-3 text-sm leading-[1.7] text-muted align-top whitespace-pre-line ${
                        cIdx === 0
                          ? 'sticky start-0 z-10 font-semibold text-ink bg-surface border-e border-hairline print:static'
                          : ''
                      }`}
                    >
                      {isRecallCell ? (
                        <button
                          type="button"
                          onClick={() => onToggleReveal?.(cellKey)}
                          aria-label={
                            isHidden ? 'اضغط لإظهار القيمة' : 'اضغط لإخفاء القيمة'
                          }
                          aria-pressed={!isHidden}
                          className="text-start w-full rounded-lg px-1.5 py-1 -mx-1.5 -my-1 cursor-pointer hover:bg-canvas transition-colors duration-150"
                        >
                          <span
                            className={`inline-block transition-[filter,opacity] duration-150 ease-out ${
                              isHidden
                                ? 'blur-sm select-none opacity-75'
                                : 'blur-0 opacity-100'
                            }`}
                          >
                            <RichText text={cell} />
                          </span>
                        </button>
                      ) : (
                        <RichText text={cell} />
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
