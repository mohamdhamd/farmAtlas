import React from 'react';
import {
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  Calculator,
  Lightbulb,
  type LucideIcon,
} from 'lucide-react';
import type { CalloutBlock, CalloutVariant } from '../../data/types';
import { RichText } from './RichText';

interface Props {
  block: CalloutBlock;
  bookmarked?: boolean;
  onToggleBookmark?: () => void;
}

const VARIANT_CONFIG: Record<
  CalloutVariant,
  {
    label: string;
    icon: LucideIcon;
    wrapper: string;
    iconColor: string;
    badge: string;
  }
> = {
  tip: {
    label: 'نصيحة عملية',
    icon: Lightbulb,
    wrapper:
      'border-s-emerald-700 dark:border-s-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/25',
    iconColor: 'text-emerald-800 dark:text-emerald-400',
    badge: 'text-emerald-900 dark:text-emerald-300',
  },
  warning: {
    label: 'تحذير مهم',
    icon: AlertTriangle,
    wrapper:
      'border-s-amber-600 dark:border-s-amber-400 bg-amber-50/70 dark:bg-amber-950/25',
    iconColor: 'text-amber-700 dark:text-amber-400',
    badge: 'text-amber-900 dark:text-amber-300',
  },
  rule: {
    label: 'قاعدة أساسية',
    icon: BookmarkCheck,
    wrapper:
      'border-s-slate-700 dark:border-s-emerald-400 bg-slate-100/70 dark:bg-slate-800/40',
    iconColor: 'text-slate-700 dark:text-emerald-400',
    badge: 'text-slate-800 dark:text-emerald-300',
  },
  example: {
    label: 'مثال تطبيقي',
    icon: Calculator,
    wrapper:
      'border-s-sky-700 dark:border-s-sky-400 bg-sky-50/70 dark:bg-sky-950/25',
    iconColor: 'text-sky-700 dark:text-sky-400',
    badge: 'text-sky-900 dark:text-sky-300',
  },
};

export const CalloutBlockView: React.FC<Props> = ({
  block,
  bookmarked = false,
  onToggleBookmark,
}) => {
  const cfg = VARIANT_CONFIG[block.variant];
  const Icon = cfg.icon;

  return (
    <aside
      className={`my-5 rounded-xl border border-hairline border-s-[3px] p-4 sm:p-5 print:break-inside-avoid ${cfg.wrapper}`}
    >
      <div className="flex items-start gap-3">
        <Icon className={`w-5 h-5 mt-0.5 shrink-0 ${cfg.iconColor}`} aria-hidden="true" />
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0">
              <span className={`text-xs font-semibold ${cfg.badge}`}>
                {cfg.label}
              </span>
              <span className="text-muted/40" aria-hidden="true">
                ·
              </span>
              <h4 className="text-base font-bold text-ink leading-[1.35]">
                {block.title}
              </h4>
            </div>

            {onToggleBookmark && (
              <button
                type="button"
                onClick={onToggleBookmark}
                aria-label={bookmarked ? 'إزالة من المفضلة' : 'حفظ في المفضلة'}
                aria-pressed={bookmarked}
                title={bookmarked ? 'محفوظ في المفضلة' : 'حفظ في المفضلة'}
                className={`print:hidden inline-flex items-center justify-center min-h-9 min-w-9 -mt-1 -me-1 rounded-lg transition-transform duration-150 ease-out active:scale-[0.98] shrink-0 ${
                  bookmarked
                    ? 'text-accent-ink bg-surface/80'
                    : 'text-muted hover:text-ink hover:bg-surface/60'
                }`}
              >
                <Bookmark
                  className={`w-4 h-4 ${bookmarked ? 'fill-current' : ''}`}
                />
              </button>
            )}
          </div>
          <p className="reading-prose-body text-ink/90">
            <RichText text={block.text} enableGlossary />
          </p>
        </div>
      </div>
    </aside>
  );
};
