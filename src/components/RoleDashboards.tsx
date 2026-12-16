import React, { useEffect, useState } from 'react';
import { CheckCircle2, Heart, LogOut, QrCode, RefreshCw, ShieldCheck, Store } from 'lucide-react';
import type { AuthSession, ModerationItem, PilotConfig, RankedShop, ReviewItem } from '../types/ring';
import { rankShops } from '../utils/merit';

interface RoleDashboardsProps {
  session: AuthSession;
  config: PilotConfig;
  reviews: ReviewItem[];
  moderation: ModerationItem[];
  favorites: string[];
  onSignOut: () => void;
  onGoToAdminStudio: () => void;
  onSelectShop: (shop: RankedShop) => void;
  onRefreshBootstrap: () => Promise<void>;
  accentBgClass: string;
}

export const RoleDashboards: React.FC<RoleDashboardsProps> = ({
  session,
  config,
  reviews,
  moderation,
  favorites,
  onSignOut,
  onGoToAdminStudio,
  onSelectShop,
  onRefreshBootstrap,
  accentBgClass,
}) => {
  const [reverifySent, setReverifySent] = useState(false);

  const ranked = rankShops(config.shops, config.weights);
  const sellerShop = session.user.role === 'seller' ? ranked.find((s) => s.id === session.user.shopId) : undefined;
  const sellerReviews = sellerShop ? reviews.filter((r) => r.shopId === sellerShop.id && r.status !== 'removed') : [];
  const sellerAlerts = sellerShop ? moderation.filter((m) => m.shopId === sellerShop.id) : [];

  const favoriteShops = ranked.filter((s) => favorites.includes(s.id));
  const buyerReviews = reviews.filter(
    (r) => r.authorName.toLowerCase() === session.user.name.toLowerCase(),
  );

  useEffect(() => {
    if (sellerShop?.reverifyRequested) {
      setReverifySent(true);
    }
  }, [sellerShop?.reverifyRequested]);

  const handleRequestReverify = async () => {
    try {
      const res = await fetch('/api/seller/request-reverify', {
        method: 'POST',
        headers: { Authorization: `Bearer ${session.token}` },
      });
      if (res.ok) {
        setReverifySent(true);
        await onRefreshBootstrap();
      }
    } catch {
      // handled gracefully
    }
  };

  return (
    <div className="space-y-6 animate-ring-enter">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="text-xs font-mono-tabular uppercase tracking-wider text-emerald-700 dark:text-emerald-400 font-semibold">
            {session.user.role} portal · {session.user.email}
          </div>
          <h1 className="text-2xl font-bold text-slate-950 dark:text-white mt-0.5">
            Welcome, {session.user.name}
          </h1>
        </div>

        <button
          type="button"
          onClick={onSignOut}
          className="min-h-[40px] px-4 py-2 text-xs sm:text-sm font-medium rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 self-start sm:self-auto"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>

      {session.user.role === 'admin' && (
        <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
          <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-semibold">
            <ShieldCheck className="w-5 h-5" />
            <span>Administrator Permissions Active</span>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            You have full governance access to adjust Merit Algorithm weights, verify bazaar shops, manage categories, and resolve Moderation Queue disputes.
          </p>
          <button
            type="button"
            onClick={onGoToAdminStudio}
            className={`min-h-[44px] px-5 py-2.5 text-sm font-medium text-white rounded-xl ${accentBgClass}`}
          >
            Open Customize & Admin Studio →
          </button>
        </div>
      )}

      {session.user.role === 'seller' && sellerShop && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-7 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Your Linked Bazaar Stall</div>
                <h2 className="text-xl font-bold text-slate-950 dark:text-white mt-0.5">
                  {sellerShop.emoji} {sellerShop.name}
                </h2>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {sellerShop.lane} · {sellerShop.landmark} · {sellerShop.priceBand}
                </div>
              </div>
              <div className="text-end">
                <div className="text-xs text-slate-500 dark:text-slate-400">Organic Rank</div>
                <div className="text-2xl font-bold font-mono-tabular text-emerald-700 dark:text-emerald-400">
                  #{sellerShop.rank} / {ranked.length}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                <div className="text-xs text-slate-500 dark:text-slate-400">Merit Score</div>
                <div className="text-lg font-bold font-mono-tabular text-slate-950 dark:text-white">
                  {sellerShop.merit.totalScore}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                <div className="text-xs text-slate-500 dark:text-slate-400">Price Acc.</div>
                <div className="text-lg font-bold font-mono-tabular text-slate-950 dark:text-white">
                  {sellerShop.priceAccuracyPct}%
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                <div className="text-xs text-slate-500 dark:text-slate-400">Reviews</div>
                <div className="text-lg font-bold font-mono-tabular text-slate-950 dark:text-white">
                  {sellerShop.reviewCount}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                <div className="text-xs text-slate-500 dark:text-slate-400">Disputes</div>
                <div className="text-lg font-bold font-mono-tabular text-slate-950 dark:text-white">
                  {sellerShop.disputeCount}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              <span className="text-xs text-slate-600 dark:text-slate-400">
                Last Field Audit: <strong className="font-mono-tabular">{sellerShop.lastVerifiedDate}</strong>
              </span>
              <button
                type="button"
                onClick={handleRequestReverify}
                disabled={reverifySent}
                className="min-h-[40px] px-4 py-2 text-xs font-medium rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-2 disabled:opacity-60"
              >
                {reverifySent ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Re-Verification Requested</span>
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-4 h-4" />
                    <span>Request Field Re-Verification</span>
                  </>
                )}
              </button>
            </div>
          </section>

          <section className="lg:col-span-5 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
            <h3 className="text-base font-bold text-slate-950 dark:text-white flex items-center gap-2">
              <QrCode className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <span>Your Counter QR Token</span>
            </h3>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-center space-y-2">
              <div className="text-2xl font-bold font-mono-tabular tracking-wider text-slate-950 dark:text-white">
                {sellerShop.qrToken}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Display this standee code at your counter so real buyers can leave QR-verified reviews.
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Shop Moderation Alerts ({sellerAlerts.length})
              </h4>
              {sellerAlerts.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">No open price or review flags.</p>
              ) : (
                <ul className="space-y-2 text-xs">
                  {sellerAlerts.map((a) => (
                    <li key={a.id} className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200">
                      <span className="font-semibold capitalize">{a.status}</span> · {a.reason}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Recent shopper reviews logged: <strong>{sellerReviews.length}</strong>
            </div>
          </section>
        </div>
      )}

      {session.user.role === 'buyer' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
            <h2 className="text-base font-bold text-slate-950 dark:text-white flex items-center gap-2">
              <Heart className="w-5 h-5 text-rose-500" />
              <span>Saved Honest Shops ({favoriteShops.length})</span>
            </h2>
            {favoriteShops.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Open any shop in the Directory and tap the heart button to bookmark stalls for your next bazaar visit.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {favoriteShops.map((shop) => (
                  <button
                    key={shop.id}
                    type="button"
                    onClick={() => onSelectShop(shop)}
                    className="w-full py-3 flex items-center justify-between text-start hover:opacity-80"
                  >
                    <div>
                      <div className="text-sm font-semibold text-slate-900 dark:text-white">
                        {shop.emoji} {shop.name}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {shop.lane} · {shop.priceBand}
                      </div>
                    </div>
                    <span className="font-mono-tabular text-xs font-bold text-emerald-700 dark:text-emerald-400">
                      #{shop.rank} ({shop.merit.totalScore})
                    </span>
                  </button>
                ))}
              </div>
            )}
          </section>

          <section className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
            <h2 className="text-base font-bold text-slate-950 dark:text-white flex items-center gap-2">
              <Store className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <span>Your QR-Verified Reviews ({buyerReviews.length})</span>
            </h2>
            {buyerReviews.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                You have not submitted a QR-verified review yet. Scan a counter code inside any shop drawer to contribute.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {buyerReviews.map((rev) => (
                  <div key={rev.id} className="py-3 space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-900 dark:text-white">{rev.shopName}</span>
                      <span className="font-mono-tabular text-amber-500">{'★'.repeat(rev.rating)}</span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
};
