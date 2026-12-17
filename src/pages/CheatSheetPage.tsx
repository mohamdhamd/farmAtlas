import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BookmarkCheck,
  Printer,
} from 'lucide-react';
import { COURSES } from '../data/registry';
import {
  LIFE_STAGE_LABELS,
  resolveLessonLifeStage,
  type CalloutBlock,
  type KeyNumberItem,
  type LifeStage,
} from '../data/types';
import { RichText } from '../components/blocks/RichText';

type StageFilter = 'all' | 'calf' | 'heifer' | 'dry' | 'lactating' | 'general';

const STAGE_FILTERS: Array<{ id: StageFilter; label: string }> = [
  { id: 'all', label: 'الكل' },
  { id: 'calf', label: 'عجل رضيع' },
  { id: 'heifer', label: 'عجلة' },
  { id: 'dry', label: 'بقرة جافة' },
  { id: 'lactating', label: 'بقرة حلابة' },
  { id: 'general', label: 'عام / إدارة' },
];

interface AggregatedKeyNumber {
  id: string;
  item: KeyNumberItem;
  stage: LifeStage;
  lessonTitle: string;
  moduleNumber: string | number;
  route: string;
}

interface AggregatedCallout {
  id: string;
  block: CalloutBlock;
  stage: LifeStage;
  lessonTitle: string;
  moduleNumber: string | number;
  route: string;
}

export const CheatSheetPage: React.FC = () => {
  const [stageFilter, setStageFilter] = useState<StageFilter>('all');

  const aggregated = useMemo(() => {
    const keyNumbers: AggregatedKeyNumber[] = [];
    const callouts: AggregatedCallout[] = [];

    for (const course of COURSES) {
      for (const mod of course.modules) {
        for (const lesson of mod.lessons) {
          const stage = resolveLessonLifeStage(lesson, mod);
          const baseRoute = `/course/${course.id}/module/${mod.id}/lesson/${lesson.id}`;

          lesson.blocks.forEach((block, blockIndex) => {
            if (block.type === 'keyNumbers') {
              block.items.forEach((item, itemIdx) => {
                keyNumbers.push({
                  id: `${lesson.id}-kn-${blockIndex}-${itemIdx}`,
                  item,
                  stage,
                  lessonTitle: lesson.titleAr,
                  moduleNumber: mod.number,
                  route: `${baseRoute}?block=${blockIndex}`,
                });
              });
            } else if (
              block.type === 'callout' &&
              (block.variant === 'warning' || block.variant === 'rule')
            ) {
              callouts.push({
                id: `${lesson.id}-co-${blockIndex}`,
                block,
                stage,
                lessonTitle: lesson.titleAr,
                moduleNumber: mod.number,
                route: `${baseRoute}?block=${blockIndex}`,
              });
            }
          });
        }
      }
    }

    return { keyNumbers, callouts };
  }, []);

  const filteredNumbers = useMemo(
    () =>
      stageFilter === 'all'
        ? aggregated.keyNumbers
        : aggregated.keyNumbers.filter((entry) => entry.stage === stageFilter),
    [aggregated.keyNumbers, stageFilter]
  );

  const filteredCallouts = useMemo(
    () =>
      stageFilter === 'all'
        ? aggregated.callouts
        : aggregated.callouts.filter((entry) => entry.stage === stageFilter),
    [aggregated.callouts, stageFilter]
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <header className="pb-5 border-b border-hairline flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2 max-w-[68ch]">
          <div className="text-xs font-semibold text-accent-ink">
            تجميع تلقائي من جميع الموديولات
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-ink leading-[1.35]">
            لوحة المزرعة السريعة (Master Cheat Sheet)
          </h1>
          <p className="text-base text-muted leading-[1.8]">
            كل الأرقام الحرجة، القواعد الذهبية، والتحذيرات الميدانية مصنّفة حسب
            مرحلة الحيوان للمراجعة الفورية أو الطباعة كدليل جيب في المزرعة.
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="print:hidden inline-flex items-center justify-center gap-2 min-h-11 px-4 rounded-xl bg-accent hover:bg-accent-hover text-white text-sm font-semibold whitespace-nowrap shrink-0 transition-transform duration-150 ease-out active:scale-[0.98]"
        >
          <Printer className="w-4 h-4 shrink-0" />
          <span>طباعة / حفظ PDF</span>
        </button>
      </header>

      {/* Life Stage Filter Pills */}
      <div
        role="group"
        aria-label="تصفية حسب المرحلة العمرية والإنتاجية"
        className="print:hidden flex flex-wrap items-center gap-2"
      >
        {STAGE_FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setStageFilter(f.id)}
            className={`min-h-11 px-4 rounded-xl text-xs sm:text-sm font-semibold border whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98] ${
              stageFilter === f.id
                ? 'bg-accent text-white border-transparent'
                : 'bg-surface border-hairline text-muted hover:text-ink hover:border-accent'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Section 1: Critical Farm Numbers Grid */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-ink leading-[1.35]">
            الأرقام والمؤشرات الحرجة{' '}
            <span
              dir="ltr"
              className="inline-block font-mono text-sm text-muted tabular-nums"
            >
              ({filteredNumbers.length})
            </span>
          </h2>
        </div>

        {filteredNumbers.length === 0 ? (
          <div className="rounded-2xl border border-hairline bg-surface p-8 text-center space-y-2">
            <p className="text-sm font-semibold text-ink">
              لا توجد أرقام مسجلة لهذه المرحلة حالياً
            </p>
            <button
              type="button"
              onClick={() => setStageFilter('all')}
              className="inline-flex items-center justify-center min-h-11 px-4 rounded-xl border border-hairline bg-canvas text-xs font-semibold text-ink hover:border-accent"
            >
              عرض كل المراحل
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
            {filteredNumbers.map((entry) => (
              <Link
                key={entry.id}
                to={entry.route}
                className="group rounded-xl border border-hairline bg-surface hover:border-accent p-3.5 sm:p-4 flex flex-col justify-between gap-2 min-w-0 print:break-inside-avoid transition-colors duration-150"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-1 text-[11px] text-muted">
                    <span className="font-semibold text-accent-ink">
                      {LIFE_STAGE_LABELS[entry.stage]}
                    </span>
                    <span dir="ltr" className="inline-block font-mono tabular-nums">
                      M{entry.moduleNumber}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-ink leading-[1.45]">
                    <RichText text={entry.item.label} />
                  </div>
                </div>

                <div className="text-base sm:text-lg font-bold text-accent-ink tabular-nums leading-[1.3]">
                  <span dir="auto" className="inline-block tabular-nums">
                    {entry.item.value}
                  </span>
                </div>

                {entry.item.note && (
                  <p className="text-xs text-muted leading-[1.55] border-t border-hairline pt-2">
                    <RichText text={entry.item.note} />
                  </p>
                )}
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Section 2: Golden Rules & Critical Warnings */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-ink leading-[1.35]">
          القواعد الذهبية والتحذيرات الميدانية{' '}
          <span
            dir="ltr"
            className="inline-block font-mono text-sm text-muted tabular-nums"
          >
            ({filteredCallouts.length})
          </span>
        </h2>

        {filteredCallouts.length === 0 ? (
          <p className="text-sm text-muted">
            لا توجد قواعد أو تحذيرات لهذه المرحلة حالياً.
          </p>
        ) : (
          <div className="space-y-3">
            {filteredCallouts.map((entry) => {
              const isWarning = entry.block.variant === 'warning';
              const Icon = isWarning ? AlertTriangle : BookmarkCheck;

              return (
                <article
                  key={entry.id}
                  className={`rounded-xl border border-hairline border-s-[3px] p-4 sm:p-5 print:break-inside-avoid ${
                    isWarning
                      ? 'border-s-amber-600 dark:border-s-amber-400 bg-amber-50/70 dark:bg-amber-950/25'
                      : 'border-s-slate-700 dark:border-s-emerald-400 bg-surface'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <Icon
                      className={`w-5 h-5 mt-0.5 shrink-0 ${
                        isWarning
                          ? 'text-amber-700 dark:text-amber-400'
                          : 'text-accent-ink'
                      }`}
                    />
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span className="text-xs font-semibold text-accent-ink">
                            {LIFE_STAGE_LABELS[entry.stage]}
                          </span>
                          <span className="text-muted/40" aria-hidden="true">
                            ·
                          </span>
                          <h3 className="text-base font-bold text-ink leading-[1.35]">
                            {entry.block.title}
                          </h3>
                        </div>

                        <Link
                          to={entry.route}
                          className="print:hidden inline-flex items-center gap-1 text-xs font-semibold text-accent-ink hover:underline whitespace-nowrap"
                        >
                          <span>المصدر</span>
                          <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                        </Link>
                      </div>

                      <p className="text-sm text-ink/90 leading-[1.8] max-w-[68ch]">
                        <RichText text={entry.block.text} enableGlossary />
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
