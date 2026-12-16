import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  MapPin,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import type { TranslationBundle } from '../data/i18n';

interface FirstVisitTourModalProps {
  open: boolean;
  onClose: () => void;
  t: TranslationBundle;
  accentBgClass: string;
}

const STEP_ICONS = [MapPin, Search, SlidersHorizontal, Compass];

export const FirstVisitTourModal: React.FC<FirstVisitTourModalProps> = ({
  open,
  onClose,
  t,
  accentBgClass,
}) => {
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    if (open) {
      setStepIndex(0);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const steps = t.tour.steps;
  const total = steps.length;
  const activeStep = steps[stepIndex] ?? steps[0];
  const StepIcon = STEP_ICONS[stepIndex] ?? Sparkles;
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === total - 1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="first-visit-tour-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm animate-ring-enter"
    >
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            <Sparkles className="w-4 h-4" />
            <span>{t.tour.badge}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.tour.skip}
            className="min-h-[36px] px-2.5 text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1"
          >
            <span>{t.tour.skip}</span>
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Step Body */}
        <div className="p-6 space-y-5">
          {/* Progress indicator */}
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-mono-tabular font-semibold text-slate-500 dark:text-slate-400">
              {t.tour.stepPrefix} {stepIndex + 1} {t.tour.ofLabel} {total}
            </span>
            <div className="flex items-center gap-1.5" aria-hidden="true">
              {steps.map((s, idx) => (
                <span
                  key={s.title}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === stepIndex
                      ? 'w-6 bg-emerald-600 dark:bg-emerald-400'
                      : idx < stepIndex
                      ? 'w-3 bg-emerald-300 dark:bg-emerald-700'
                      : 'w-3 bg-slate-200 dark:bg-slate-700'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center shrink-0 text-emerald-700 dark:text-emerald-400">
              <StepIcon className="w-5 h-5" />
            </div>
            <div className="space-y-2 min-w-0">
              <h2
                id="first-visit-tour-title"
                className="text-lg font-bold text-slate-950 dark:text-white leading-snug"
              >
                {activeStep.title}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {activeStep.description}
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 text-xs text-slate-600 dark:text-slate-300 flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <span>{activeStep.tip}</span>
          </div>

          {/* Footer Navigation */}
          <div className="pt-1 flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={isFirst}
              onClick={() => setStepIndex((prev) => Math.max(0, prev - 1))}
              className={`min-h-[42px] px-4 py-2 rounded-xl text-sm font-medium border transition-colors flex items-center gap-1.5 ${
                isFirst
                  ? 'border-slate-100 dark:border-slate-800 text-slate-300 dark:text-slate-700 cursor-not-allowed'
                  : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
              <span>{t.tour.back}</span>
            </button>

            {!isLast ? (
              <button
                type="button"
                onClick={() => setStepIndex((prev) => Math.min(total - 1, prev + 1))}
                className={`min-h-[42px] px-5 py-2 rounded-xl text-sm font-semibold text-white transition-colors flex items-center gap-1.5 ${accentBgClass}`}
              >
                <span>{t.tour.next}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className={`min-h-[42px] px-5 py-2 rounded-xl text-sm font-semibold text-white transition-colors flex items-center gap-1.5 ${accentBgClass}`}
              >
                <span>{t.tour.finish}</span>
                <CheckCircle2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
