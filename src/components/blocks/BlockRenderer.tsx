import React from 'react';
import type { ContentBlock } from '../../data/types';
import { RichText } from './RichText';
import { EquationBlockView } from './EquationBlockView';
import { TableBlockView } from './TableBlockView';
import { CalloutBlockView } from './CalloutBlockView';
import { ImageBlockView } from './ImageBlockView';
import { KeyNumbersBlockView } from './KeyNumbersBlockView';

export interface BlockBookmarkContext {
  courseId: string;
  moduleId: string;
  lessonId: string;
  lessonTitle: string;
  isBookmarked: (id: string) => boolean;
  onToggleBlockBookmark: (blockIndex: number, title: string) => void;
}

interface BlockRendererProps {
  block: ContentBlock;
  index: number;
  highlighted?: boolean;
  recallMode?: boolean;
  revealedKeys?: ReadonlySet<string>;
  onToggleReveal?: (key: string) => void;
  bookmarkCtx?: BlockBookmarkContext;
}

const WIDE_BLOCK_TYPES: ReadonlySet<ContentBlock['type']> = new Set([
  'table',
  'equation',
  'keyNumbers',
  'image',
]);

export const BlockRenderer: React.FC<BlockRendererProps> = ({
  block,
  index,
  highlighted = false,
  recallMode = false,
  revealedKeys,
  onToggleReveal,
  bookmarkCtx,
}) => {
  const isWide = WIDE_BLOCK_TYPES.has(block.type);
  const measureClass = isWide ? 'max-w-4xl' : 'max-w-[68ch]';
  const highlightClass = highlighted
    ? 'ring-2 ring-accent ring-offset-4 ring-offset-canvas rounded-xl transition-opacity duration-200'
    : '';

  const blockBookmarkId = bookmarkCtx
    ? `${bookmarkCtx.lessonId}::block::${index}`
    : undefined;

  const renderInner = () => {
    switch (block.type) {
      case 'heading':
        if (block.level === 2) {
          return (
            <h2 className="reading-prose-h2 mt-9 mb-3 pb-2 border-b border-hairline font-bold text-ink">
              <RichText text={block.text} />
            </h2>
          );
        }
        return (
          <h3 className="reading-prose-h3 mt-7 mb-2 font-semibold text-ink">
            <RichText text={block.text} />
          </h3>
        );

      case 'paragraph':
        return (
          <p className="reading-prose-body my-3.5 text-ink/90">
            <RichText text={block.text} enableGlossary />
          </p>
        );

      case 'bullets':
        return (
          <ul className="my-4 divide-y divide-hairline border-y border-hairline">
            {block.items.map((item, idx) => (
              <li key={idx} className="flex items-start gap-3 py-3">
                <span
                  aria-hidden="true"
                  className="mt-2.5 w-1.5 h-1.5 rounded-full bg-accent shrink-0"
                />
                <div className="reading-prose-body text-ink/90 min-w-0">
                  {item.title && (
                    <span className="font-semibold text-ink me-1.5">
                      <RichText text={item.title} enableGlossary />:
                    </span>
                  )}
                  <RichText text={item.text} enableGlossary />
                </div>
              </li>
            ))}
          </ul>
        );

      case 'table':
        return (
          <TableBlockView
            block={block}
            blockKey={`b${index}`}
            recallMode={recallMode}
            revealedKeys={revealedKeys}
            onToggleReveal={onToggleReveal}
          />
        );

      case 'equation':
        return (
          <EquationBlockView
            block={block}
            bookmarked={
              blockBookmarkId ? bookmarkCtx?.isBookmarked(blockBookmarkId) : false
            }
            onToggleBookmark={
              bookmarkCtx
                ? () =>
                    bookmarkCtx.onToggleBlockBookmark(
                      index,
                      block.title ?? 'معادلة حسابية'
                    )
                : undefined
            }
          />
        );

      case 'callout':
        return (
          <CalloutBlockView
            block={block}
            bookmarked={
              blockBookmarkId ? bookmarkCtx?.isBookmarked(blockBookmarkId) : false
            }
            onToggleBookmark={
              bookmarkCtx
                ? () => bookmarkCtx.onToggleBlockBookmark(index, block.title)
                : undefined
            }
          />
        );

      case 'image':
        return <ImageBlockView block={block} />;

      case 'keyNumbers':
        return (
          <KeyNumbersBlockView
            block={block}
            blockKey={`b${index}`}
            recallMode={recallMode}
            revealedKeys={revealedKeys}
            onToggleReveal={onToggleReveal}
          />
        );
    }
  };

  return (
    <div id={`block-${index}`} className={`scroll-mt-24 ${measureClass} ${highlightClass}`}>
      {renderInner()}
    </div>
  );
};
