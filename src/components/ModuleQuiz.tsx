import React, { useEffect, useState } from 'react';
import { CheckCircle2, RotateCcw, Trophy, XCircle } from 'lucide-react';
import type { QuizQuestion } from '../data/types';
import { useStudy } from '../context/StudyContext';

interface ModuleQuizProps {
  moduleKey: string;
  moduleTitle: string;
  questions: QuizQuestion[];
}

export const ModuleQuiz: React.FC<ModuleQuizProps> = ({
  moduleKey,
  moduleTitle,
  questions,
}) => {
  const { getQuizScore, saveQuizScore } = useStudy();
  const savedScore = getQuizScore(moduleKey);

  const [answers, setAnswers] = useState<Record<string, number>>({});

  // Reset local interactive selection when switching modules
  useEffect(() => {
    setAnswers({});
  }, [moduleKey]);

  const answeredCount = Object.keys(answers).length;
  const totalCount = questions.length;
  const correctCount = questions.reduce((sum, q) => {
    return answers[q.id] === q.correctIndex ? sum + 1 : sum;
  }, 0);
  const allAnswered = totalCount > 0 && answeredCount === totalCount;

  // Persist final score to localStorage once all questions are answered
  useEffect(() => {
    if (allAnswered) {
      saveQuizScore(moduleKey, correctCount, totalCount);
    }
  }, [allAnswered, correctCount, totalCount, moduleKey, saveQuizScore]);

  const handleSelect = (questionId: string, optionIdx: number) => {
    if (answers[questionId] !== undefined) return;
    setAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
  };

  const handleRestart = () => {
    setAnswers({});
  };

  if (questions.length === 0) return null;

  const percent = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

  return (
    <section
      aria-label={`اختبار نهاية ${moduleTitle}`}
      className="print:hidden mt-8 rounded-2xl border border-hairline bg-surface overflow-hidden"
    >
      {/* Quiz Header */}
      <div className="p-5 sm:p-6 border-b border-hairline flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-accent-ink">اختبار تفاعلي أوفلاين</span>
            {savedScore && (
              <>
                <span className="text-muted/50" aria-hidden="true">
                  ·
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-muted tabular-nums">
                  <Trophy className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  <span>
                    آخر نتيجة:{' '}
                    <span dir="ltr" className="inline-block font-mono text-ink">
                      {savedScore.score}/{savedScore.total}
                    </span>
                  </span>
                </span>
              </>
            )}
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-ink leading-[1.35]">
            اختبار نهاية الموديول
          </h2>
          <p className="text-xs sm:text-sm text-muted">
            اختر الإجابة الأدق لكل سيناريو ميداني لتحصل على التصحيح والشرح الفوري.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span
            dir="ltr"
            className="inline-block font-mono text-xs font-semibold px-3 py-1.5 rounded-lg bg-canvas border border-hairline text-ink tabular-nums"
          >
            {answeredCount}/{totalCount}
          </span>
          {answeredCount > 0 && (
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center justify-center gap-1.5 min-h-11 px-3.5 rounded-xl border border-hairline bg-canvas text-xs font-semibold text-ink hover:border-accent whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98]"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              <span>إعادة الاختبار</span>
            </button>
          )}
        </div>
      </div>

      {/* Questions List (flat hairline separators, zero nested cards) */}
      <div className="divide-y divide-hairline">
        {questions.map((q, qIdx) => {
          const selected = answers[q.id];
          const isAnswered = selected !== undefined;
          const isCorrect = selected === q.correctIndex;

          return (
            <div key={q.id} className="p-5 sm:p-6 space-y-3.5">
              <div className="flex items-start gap-2.5 max-w-[68ch]">
                <span
                  dir="ltr"
                  className="inline-block font-mono text-xs font-bold text-accent-ink tabular-nums mt-1 shrink-0"
                >
                  {qIdx + 1}.
                </span>
                <h3 className="text-base font-semibold text-ink leading-[1.6]">
                  {q.question}
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-2 max-w-[68ch]">
                {q.options.map((option, optIdx) => {
                  const isThisSelected = selected === optIdx;
                  const isThisCorrect = optIdx === q.correctIndex;

                  let optionClasses =
                    'border-hairline bg-canvas text-ink hover:border-accent';
                  if (isAnswered) {
                    if (isThisCorrect) {
                      optionClasses =
                        'border-emerald-700 dark:border-emerald-400 bg-emerald-50/75 dark:bg-emerald-950/35 text-ink font-semibold';
                    } else if (isThisSelected && !isThisCorrect) {
                      optionClasses =
                        'border-rose-600 dark:border-rose-400 bg-rose-50/75 dark:bg-rose-950/35 text-ink';
                    } else {
                      optionClasses =
                        'border-hairline bg-canvas/50 text-muted opacity-75';
                    }
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleSelect(q.id, optIdx)}
                      className={`w-full text-start min-h-11 px-4 py-2.5 rounded-xl border text-sm leading-[1.6] flex items-center justify-between gap-3 transition-transform duration-150 ease-out ${
                        !isAnswered ? 'cursor-pointer active:scale-[0.99]' : 'cursor-default'
                      } ${optionClasses}`}
                    >
                      <span>{option}</span>
                      {isAnswered && isThisCorrect && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                      )}
                      {isAnswered && isThisSelected && !isThisCorrect && (
                        <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <div
                  className={`max-w-[68ch] rounded-xl border border-hairline border-s-[3px] px-4 py-3 text-xs sm:text-sm leading-[1.7] ${
                    isCorrect
                      ? 'border-s-emerald-700 dark:border-s-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20 text-ink'
                      : 'border-s-amber-600 dark:border-s-amber-400 bg-amber-50/60 dark:bg-amber-950/20 text-ink'
                  }`}
                >
                  <span className="font-bold me-1.5">
                    {isCorrect ? 'إجابة صحيحة:' : 'التصحيح:'}
                  </span>
                  <span className="text-ink/90">{q.explanation}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Final Score Summary Bar */}
      {allAnswered && (
        <div className="p-5 sm:p-6 border-t border-hairline bg-accent-soft flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-semibold text-accent-ink">
              اكتمل اختبار الموديول وتم حفظ نتيجتك
            </div>
            <div className="text-lg font-bold text-ink">
              النتيجة:{' '}
              <span dir="ltr" className="inline-block font-mono text-accent-ink tabular-nums">
                {correctCount} / {totalCount} ({percent}%)
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex items-center justify-center gap-2 min-h-11 px-4 rounded-xl bg-accent hover:bg-accent-hover text-white text-sm font-semibold whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98]"
          >
            <RotateCcw className="w-4 h-4 shrink-0" />
            <span>إعادة الاختبار</span>
          </button>
        </div>
      )}
    </section>
  );
};
