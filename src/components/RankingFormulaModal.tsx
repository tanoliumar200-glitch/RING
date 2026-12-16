import React from 'react';
import { Compass, HelpCircle, ShieldCheck, X } from 'lucide-react';
import type { TranslationBundle } from '../data/i18n';
import type { MeritWeights } from '../types/ring';
import { normalizeWeights } from '../utils/merit';

interface RankingFormulaModalProps {
  open: boolean;
  onClose: () => void;
  onReplayTour?: () => void;
  weights: MeritWeights;
  t: TranslationBundle;
}

export const RankingFormulaModal: React.FC<RankingFormulaModalProps> = ({
  open,
  onClose,
  onReplayTour,
  weights,
  t,
}) => {
  if (!open) return null;

  const norm = normalizeWeights(weights);
  const rows = [
    {
      label: 'Verified QR Rating',
      pct: Math.round(norm.verifiedRating * 100),
      desc: 'Weighted average star score from QR-verified shopper reviews (unverified stalls receive a 15% trust damper).',
    },
    {
      label: 'Review Volume (Log Scale)',
      pct: Math.round(norm.reviewVolume * 100),
      desc: 'Logarithmic saturation curve rewards consistent customer proof without letting mega-shops lock out smaller honest artisans.',
    },
    {
      label: 'Price-Band Accuracy',
      pct: Math.round(norm.priceAccuracy * 100),
      desc: 'Percentage of mystery checks and shopper reports confirming quoted PKR rates match the posted $, $$, or $$$ band.',
    },
    {
      label: 'Dispute-Free Bonus',
      pct: Math.round(norm.disputeFreeBonus * 100),
      desc: 'Full credit for 0 confirmed price or quality disputes; drops 25% per confirmed moderation violation.',
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ranking-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-ring-enter"
    >
      <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <HelpCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h2 id="ranking-modal-title" className="text-lg font-bold text-slate-900 dark:text-white">
              {t.governance.howRankingWorks}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close how it works dialog"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
            <div className="text-sm text-emerald-950 dark:text-emerald-100">
              <p className="font-semibold">Fair-Price & Buyer Time-Saving Principle</p>
              <p className="mt-1 text-emerald-800 dark:text-emerald-200">
                {t.governance.zeroPayToRank}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {rows.map((row) => (
              <div key={row.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-slate-900 dark:text-slate-100">{row.label}</span>
                  <span className="font-mono-tabular font-semibold text-emerald-700 dark:text-emerald-400">
                    {row.pct}%
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 dark:bg-emerald-400 rounded-full transition-all duration-300"
                    style={{ width: `${row.pct}%` }}
                  />
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{row.desc}</p>
              </div>
            ))}
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
            {onReplayTour ? (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onReplayTour();
                }}
                className="min-h-[40px] px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5"
              >
                <Compass className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>{t.tour.replayTour}</span>
              </button>
            ) : (
              <span />
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 text-sm font-medium rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-950 hover:opacity-90 transition-opacity"
            >
              Got it
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
