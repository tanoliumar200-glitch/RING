import React, { useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Flag,
  Heart,
  MapPin,
  QrCode,
  ShieldAlert,
  ShieldCheck,
  Star,
  X,
} from 'lucide-react';
import type { TranslationBundle } from '../data/i18n';
import { DEFAULT_PRODUCTS } from '../data/seedData';
import type {
  AuthUser,
  Language,
  PriceBand,
  RankedShop,
  ReviewItem,
} from '../types/ring';

interface ShopDetailDrawerProps {
  shop: RankedShop | null;
  onClose: () => void;
  language: Language;
  t: TranslationBundle;
  reviews: ReviewItem[];
  onSubmitReview: (payload: {
    shopId: string;
    authorName: string;
    rating: number;
    comment: string;
    qrTokenUsed: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  onSubmitDispute: (payload: {
    shopId: string;
    reporterName: string;
    actualPriceBand: PriceBand;
    reason: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  authUser: AuthUser | null;
  isFavorite: boolean;
  onToggleFavorite?: (shopId: string) => void;
  accentBgClass: string;
}

export const ShopDetailDrawer: React.FC<ShopDetailDrawerProps> = ({
  shop,
  onClose,
  language,
  t,
  reviews,
  onSubmitReview,
  onSubmitDispute,
  authUser,
  isFavorite,
  onToggleFavorite,
  accentBgClass,
}) => {
  const [activeTab, setActiveTab] = useState<'review' | 'flag'>('review');
  const [copied, setCopied] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const [authorName, setAuthorName] = useState(authUser?.name ?? '');
  const [qrTokenUsed, setQrTokenUsed] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewMsg, setReviewMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [submittingReview, setSubmittingReview] = useState(false);

  const [reporterName, setReporterName] = useState(authUser?.name ?? '');
  const [actualBand, setActualBand] = useState<PriceBand>('$$');
  const [flagReason, setFlagReason] = useState('');
  const [flagMsg, setFlagMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [submittingFlag, setSubmittingFlag] = useState(false);

  if (!shop) return null;

  const displayName = language === 'ur' ? shop.nameUr : shop.name;
  const displayDirections = language === 'ur' ? shop.walkingDirectionsUr : shop.walkingDirections;
  const displayTradition = language === 'ur' ? shop.traditionUr : shop.tradition;
  const collage =
    shop.collageImages && shop.collageImages.length >= 3
      ? shop.collageImages
      : [shop.image, shop.image, shop.image];

  const shopReviews = reviews.filter((r) => r.shopId === shop.id && r.status !== 'removed');
  const shopProducts = DEFAULT_PRODUCTS.filter((p) => p.shopId === shop.id);

  const handleCopyDirections = async () => {
    try {
      await navigator.clipboard.writeText(
        `${displayName} (${shop.city} · ${shop.localArea}) — ${shop.lane}: ${displayDirections}`,
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewMsg(null);
    setSubmittingReview(true);
    const res = await onSubmitReview({
      shopId: shop.id,
      authorName: authorName.trim(),
      rating,
      comment: comment.trim(),
      qrTokenUsed: qrTokenUsed.trim(),
    });
    setSubmittingReview(false);
    if (res.ok) {
      setReviewMsg({ type: 'ok', text: 'QR-verified review published and merit score updated.' });
      setComment('');
      setQrTokenUsed('');
    } else {
      setReviewMsg({ type: 'err', text: res.error ?? 'Could not submit review.' });
    }
  };

  const handleFlagSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFlagMsg(null);
    setSubmittingFlag(true);
    const res = await onSubmitDispute({
      shopId: shop.id,
      reporterName: reporterName.trim() || 'Shopper',
      actualPriceBand: actualBand,
      reason: flagReason.trim(),
    });
    setSubmittingFlag(false);
    if (res.ok) {
      setFlagMsg({ type: 'ok', text: 'Report sent to the Moderation Queue for verification.' });
      setFlagReason('');
    } else {
      setFlagMsg({ type: 'err', text: res.error ?? 'Could not submit report.' });
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="shop-drawer-title"
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/60 backdrop-blur-sm"
    >
      <div className="w-full max-w-xl h-full bg-white dark:bg-slate-900 border-s border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden animate-ring-enter">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <div className="text-xs font-mono-tabular text-emerald-700 dark:text-emerald-400 font-semibold">
              {t.directory.rankPrefix} #{shop.rank} · {shop.city} · {t.directory.meritScore}{' '}
              {shop.merit.totalScore}/100
            </div>
            <h2 id="shop-drawer-title" className="text-lg font-bold text-slate-900 dark:text-white truncate">
              {displayName}
            </h2>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {authUser?.role === 'buyer' && onToggleFavorite && (
              <button
                type="button"
                onClick={() => onToggleFavorite(shop.id)}
                aria-label={isFavorite ? `Remove ${shop.name} from saved` : `Save ${shop.name}`}
                className={`min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg border transition-colors ${
                  isFavorite
                    ? 'border-rose-300 bg-rose-50 text-rose-600 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-400'
                    : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close shop detail drawer"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* 3-Photo Stall & Market Collage */}
          <div className="space-y-1.5">
            <div className="relative h-52 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 grid grid-cols-3 gap-0.5">
              {!imgFailed ? (
                <>
                  <div className="col-span-2 h-full overflow-hidden">
                    <img
                      src={collage[0]}
                      alt={displayName}
                      referrerPolicy="no-referrer"
                      onError={() => setImgFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="col-span-1 h-full grid grid-rows-2 gap-0.5">
                    <img
                      src={collage[1]}
                      alt={`${displayName} craft`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <img
                      src={collage[2]}
                      alt={`${shop.city} landmark`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </>
              ) : (
                <div className="col-span-3 w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-200 to-slate-100 dark:from-slate-800 dark:to-slate-900 text-slate-600 dark:text-slate-300">
                  <span className="text-3xl">{shop.emoji}</span>
                  <span className="text-sm font-medium">{displayName}</span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />
              <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between text-white">
                <div className="text-xs sm:text-sm">
                  <span className="font-semibold">{shop.localArea}</span>
                  <span aria-hidden="true"> · </span>
                  <span className="text-slate-200">{shop.lane}</span>
                </div>
                <span className="font-mono-tabular font-bold text-sm bg-black/60 px-2.5 py-1 rounded-md">
                  {shop.priceBand}
                </span>
              </div>
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {t.drawer.stallCollage}: {displayTradition}
            </div>
          </div>

          <section aria-label={t.drawer.walkingDirections} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>{t.drawer.walkingDirections}</span>
              </h3>
              <button
                type="button"
                onClick={handleCopyDirections}
                className="min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? t.drawer.copied : t.drawer.copyDirections}</span>
              </button>
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{displayDirections}</p>
            <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2 pt-1">
              <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
                <ShieldCheck className="w-3.5 h-3.5" />
                {shop.verified ? t.directory.verified : t.directory.unverified}
              </span>
              <span aria-hidden="true">·</span>
              <span>{t.directory.lastVerified}: {shop.lastVerifiedDate}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">QR: {shop.qrToken}</span>
            </div>
          </section>

          {shopProducts.length > 0 && (
            <section aria-label="Verified Product Prices & Quality" className="space-y-2.5">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Products & Verified Buyer Quality
              </h3>
              <div className="space-y-2">
                {shopProducts.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/60 space-y-1.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-900 dark:text-white">
                        {language === 'ur' ? item.productNameUr : item.productName}
                      </span>
                      <span className="font-mono-tabular text-sm font-bold text-emerald-700 dark:text-emerald-400 shrink-0">
                        PKR {item.pricePkr.toLocaleString()}
                      </span>
                    </div>
                    <div className="text-xs text-amber-600 dark:text-amber-400 font-mono-tabular font-medium">
                      ★ {item.qualityScore.toFixed(1)} / 5 · {item.experienceCount} buyer experiences
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      {language === 'ur' ? item.experienceSummaryUr : item.experienceSummary}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section aria-label={t.drawer.meritBreakdown} className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              {t.drawer.meritBreakdown}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                <div className="text-xs text-slate-500 dark:text-slate-400">Rating</div>
                <div className="text-base font-bold font-mono-tabular text-slate-900 dark:text-white mt-0.5">
                  {shop.merit.ratingComponent}
                </div>
              </div>
              <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                <div className="text-xs text-slate-500 dark:text-slate-400">Volume</div>
                <div className="text-base font-bold font-mono-tabular text-slate-900 dark:text-white mt-0.5">
                  {shop.merit.volumeComponent}
                </div>
              </div>
              <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                <div className="text-xs text-slate-500 dark:text-slate-400">Price Acc.</div>
                <div className="text-base font-bold font-mono-tabular text-slate-900 dark:text-white mt-0.5">
                  {shop.merit.priceAccuracyComponent}
                </div>
              </div>
              <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                <div className="text-xs text-slate-500 dark:text-slate-400">Dispute-Free</div>
                <div className="text-base font-bold font-mono-tabular text-slate-900 dark:text-white mt-0.5">
                  {shop.merit.disputeFreeComponent}
                </div>
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
              <button
                type="button"
                onClick={() => setActiveTab('review')}
                className={`flex-1 min-h-[40px] px-3 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap ${
                  activeTab === 'review'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <QrCode className="w-4 h-4" />
                <span>{t.drawer.qrReviewsTitle}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('flag')}
                className={`flex-1 min-h-[40px] px-3 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap ${
                  activeTab === 'flag'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Flag className="w-4 h-4" />
                <span>{t.drawer.flagDiscrepancyTitle}</span>
              </button>
            </div>

            {activeTab === 'review' ? (
              <form onSubmit={handleReviewSubmit} className="space-y-3 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                    Counter Standee Token Required
                  </span>
                  <button
                    type="button"
                    onClick={() => setQrTokenUsed(shop.qrToken)}
                    className="min-h-[34px] px-3 py-1 text-xs font-medium rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:opacity-90 whitespace-nowrap"
                  >
                    {t.drawer.autoScanToken} ({shop.qrToken})
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="rev-name" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      {t.drawer.yourName}
                    </label>
                    <input
                      id="rev-name"
                      type="text"
                      required
                      value={authorName}
                      onChange={(e) => setAuthorName(e.target.value)}
                      placeholder="e.g. Bilal Khan"
                      className="w-full min-h-[42px] px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label htmlFor="rev-token" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      {t.drawer.qrTokenLabel}
                    </label>
                    <input
                      id="rev-token"
                      type="text"
                      required
                      value={qrTokenUsed}
                      onChange={(e) => setQrTokenUsed(e.target.value)}
                      placeholder={shop.qrToken}
                      className="w-full min-h-[42px] px-3 py-2 text-sm font-mono-tabular rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="rev-rating" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    {t.drawer.ratingLabel}
                  </label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        aria-label={`Rate ${star} stars`}
                        className={`min-h-[40px] min-w-[40px] rounded-lg border flex items-center justify-center transition-colors ${
                          star <= rating
                            ? 'border-amber-300 bg-amber-50 dark:border-amber-700 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400'
                            : 'border-slate-200 dark:border-slate-700 text-slate-400'
                        }`}
                      >
                        <Star className={`w-4 h-4 ${star <= rating ? 'fill-current' : ''}`} />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="rev-comment" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    {t.drawer.commentLabel}
                  </label>
                  <textarea
                    id="rev-comment"
                    required
                    rows={3}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share how accurate the prices and product quality were..."
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  />
                </div>

                {reviewMsg && (
                  <p
                    className={`text-xs font-medium px-3 py-2 rounded-lg ${
                      reviewMsg.type === 'ok'
                        ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200'
                        : 'bg-rose-50 text-rose-800 dark:bg-rose-950/50 dark:text-rose-200'
                    }`}
                  >
                    {reviewMsg.text}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submittingReview}
                  className={`w-full min-h-[44px] px-4 py-2.5 text-sm font-medium text-white rounded-lg transition-colors disabled:opacity-50 ${accentBgClass}`}
                >
                  {submittingReview ? 'Submitting...' : t.drawer.submitReviewBtn}
                </button>
              </form>
            ) : (
              <form onSubmit={handleFlagSubmit} className="space-y-3 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                <div className="flex items-start gap-2.5 text-xs text-amber-800 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/40 p-3 rounded-lg">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    Posted price band is <strong>{shop.priceBand}</strong>. Flag discrepancies for human audit in the Moderation Queue.
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="flag-name" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      {t.drawer.yourName}
                    </label>
                    <input
                      id="flag-name"
                      type="text"
                      value={reporterName}
                      onChange={(e) => setReporterName(e.target.value)}
                      placeholder="Optional"
                      className="w-full min-h-[42px] px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label htmlFor="flag-band" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      {t.drawer.actualBandLabel}
                    </label>
                    <select
                      id="flag-band"
                      value={actualBand}
                      onChange={(e) => setActualBand(e.target.value as PriceBand)}
                      className="w-full min-h-[42px] px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                    >
                      <option value="$">$ Budget</option>
                      <option value="$$">$$ Fair Market</option>
                      <option value="$$$">$$$ Premium</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="flag-reason" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    {t.drawer.discrepancyReasonLabel}
                  </label>
                  <textarea
                    id="flag-reason"
                    required
                    rows={3}
                    value={flagReason}
                    onChange={(e) => setFlagReason(e.target.value)}
                    placeholder="Describe quoted PKR rate vs. posted price band..."
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  />
                </div>

                {flagMsg && (
                  <p
                    className={`text-xs font-medium px-3 py-2 rounded-lg ${
                      flagMsg.type === 'ok'
                        ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200'
                        : 'bg-rose-50 text-rose-800 dark:bg-rose-950/50 dark:text-rose-200'
                    }`}
                  >
                    {flagMsg.text}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submittingFlag}
                  className="w-full min-h-[44px] px-4 py-2.5 text-sm font-medium text-white rounded-lg bg-amber-600 hover:bg-amber-700 transition-colors disabled:opacity-50"
                >
                  {submittingFlag ? 'Sending...' : t.drawer.submitFlagBtn}
                </button>
              </form>
            )}
          </section>

          <section className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              {t.drawer.recentReviews} ({shopReviews.length})
            </h3>
            {shopReviews.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No written reviews logged yet. Be the first to verify with QR token {shop.qrToken}.
              </p>
            ) : (
              <div className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-b border-slate-200 dark:border-slate-800">
                {shopReviews.map((rev) => (
                  <div key={rev.id} className="py-3 space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {rev.authorName}
                      </span>
                      <span className={`font-mono-tabular ${rev.qrVerified ? 'text-amber-600 dark:text-amber-400' : 'text-rose-600 dark:text-rose-400'}`}>
                        {'★'.repeat(rev.rating)} · {rev.qrVerified ? 'QR Verified' : 'Flagged Conduct'}
                      </span>
                    </div>
                    {rev.issueReason && (
                      <div className="text-xs font-medium text-amber-700 dark:text-amber-400 flex items-center gap-1">
                        <ShieldAlert className="w-3.5 h-3.5" />
                        <span>{rev.issueReason}</span>
                      </div>
                    )}
                    <p className="text-sm text-slate-700 dark:text-slate-300">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
