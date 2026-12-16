import React from 'react';
import { Activity, CheckCircle2, MessageSquare, QrCode, ShieldCheck, Store } from 'lucide-react';
import type { TranslationBundle } from '../data/i18n';
import { CITY_PROFILES } from '../data/seedData';
import type { PilotConfig, PilotKpis } from '../types/ring';
import { rankShops } from '../utils/merit';

interface PilotKpiDashboardProps {
  config: PilotConfig;
  kpis: PilotKpis;
  t: TranslationBundle;
}

export const PilotKpiDashboard: React.FC<PilotKpiDashboardProps> = ({
  config,
  kpis,
  t,
}) => {
  const ranked = rankShops(config.shops, config.weights);
  const shopPct = Math.min(100, Math.round((kpis.verifiedShops / kpis.targetShops) * 100));
  const sessionPct = Math.min(100, Math.round((kpis.qrWebSessions / kpis.targetSessions) * 100));

  const cityBreakdown = CITY_PROFILES.map((city) => {
    const cityShops = ranked.filter((s) => s.city.toLowerCase() === city.id.toLowerCase());
    const avgScore =
      cityShops.length > 0
        ? Math.round((cityShops.reduce((acc, s) => acc + s.merit.totalScore, 0) / cityShops.length) * 10) / 10
        : 0;
    return {
      ...city,
      count: cityShops.length,
      verifiedCount: cityShops.filter((s) => s.verified).length,
      avgScore,
    };
  });

  const categoryBreakdown = config.categories.map((cat) => {
    const catShops = ranked.filter((s) => s.categoryId === cat.id);
    const avgScore =
      catShops.length > 0
        ? Math.round((catShops.reduce((acc, s) => acc + s.merit.totalScore, 0) / catShops.length) * 10) / 10
        : 0;
    return {
      ...cat,
      count: catShops.length,
      verifiedCount: catShops.filter((s) => s.verified).length,
      avgScore,
    };
  });

  return (
    <div className="space-y-6 animate-ring-enter">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-950 dark:text-white [text-wrap:balance]">
          {t.kpis.title}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-3xl">
          {t.kpis.subtitle}
        </p>
      </div>

      {/* Top Charter Goal Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>{t.kpis.verifiedShops}</span>
            <Store className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono-tabular text-slate-950 dark:text-white">
              {kpis.verifiedShops}
            </span>
            <span className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
              / {kpis.targetShops}+ {t.kpis.charterTarget}
            </span>
          </div>
          <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-emerald-600 dark:bg-emerald-400 rounded-full transition-all duration-300"
              style={{ width: `${shopPct}%` }}
            />
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>{t.kpis.qrSessions}</span>
            <QrCode className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono-tabular text-slate-950 dark:text-white">
              {kpis.qrWebSessions}
            </span>
            <span className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
              / {kpis.targetSessions}+ {t.kpis.charterTarget}
            </span>
          </div>
          <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-blue-600 dark:bg-blue-400 rounded-full transition-all duration-300"
              style={{ width: `${sessionPct}%` }}
            />
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>{t.kpis.manipulationIncidents}</span>
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono-tabular text-emerald-700 dark:text-emerald-400">
              {kpis.manipulationIncidents}
            </span>
            <span className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
              Fair-Price Trust Verified
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Rankings reward honest quality and fair pricing so buyers save time.
          </p>
        </div>

        <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>{t.kpis.verifiedReviews}</span>
            <CheckCircle2 className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold font-mono-tabular text-slate-950 dark:text-white">
            {kpis.verifiedReviews}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">Counter QR-authenticated reviews</p>
        </div>

        <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>{t.kpis.avgMerit}</span>
            <Activity className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono-tabular text-slate-950 dark:text-white">
            {kpis.avgMeritScore} / 100
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">Across {kpis.totalShops} stalls in 5 Pakistani cities</p>
        </div>

        <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>{t.kpis.smsQueries}</span>
            <MessageSquare className="w-4 h-4 text-teal-600 dark:text-teal-400" />
          </div>
          <div className="text-2xl font-bold font-mono-tabular text-slate-950 dark:text-white">
            {kpis.smsQueriesCount}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">Feature-phone inclusion via 8390</p>
        </div>
      </div>

      {/* City & Category Coverage Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <h2 className="text-base font-bold text-slate-950 dark:text-white">
            5-City Bazaar Network Coverage
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                  <th className="py-2 text-start font-medium">City</th>
                  <th className="py-2 text-start font-medium">Hub Roundabout</th>
                  <th className="py-2 text-end font-medium">Stalls</th>
                  <th className="py-2 text-end font-medium">Avg Merit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {cityBreakdown.map((city) => (
                  <tr key={city.id} className="h-10">
                    <td className="py-2 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {city.name}
                    </td>
                    <td className="py-2 text-xs text-slate-500 dark:text-slate-400 truncate max-w-[180px]">
                      {city.roundaboutName}
                    </td>
                    <td className="py-2 text-end font-mono-tabular text-slate-600 dark:text-slate-300">
                      {city.verifiedCount}/{city.count}
                    </td>
                    <td className="py-2 text-end font-mono-tabular font-semibold text-emerald-700 dark:text-emerald-400">
                      {city.avgScore}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <h2 className="text-base font-bold text-slate-950 dark:text-white">
            Category Merit Coverage
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                  <th className="py-2 text-start font-medium">Category</th>
                  <th className="py-2 text-end font-medium">Verified</th>
                  <th className="py-2 text-end font-medium">Avg Merit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {categoryBreakdown.map((cat) => (
                  <tr key={cat.id} className="h-10">
                    <td className="py-2 font-medium text-slate-900 dark:text-slate-100">
                      {cat.emoji} {cat.label}
                    </td>
                    <td className="py-2 text-end font-mono-tabular text-slate-600 dark:text-slate-300">
                      {cat.verifiedCount}/{cat.count}
                    </td>
                    <td className="py-2 text-end font-mono-tabular font-semibold text-emerald-700 dark:text-emerald-400">
                      {cat.avgScore}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Leaderboard Audit */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <h2 className="text-base font-bold text-slate-950 dark:text-white">
          Live National Merit Leaderboard Audit
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                <th className="py-2 text-start font-medium">#</th>
                <th className="py-2 text-start font-medium">Shop</th>
                <th className="py-2 text-start font-medium">City & Area</th>
                <th className="py-2 text-end font-medium">Price Acc.</th>
                <th className="py-2 text-end font-medium">Disputes</th>
                <th className="py-2 text-end font-medium">Merit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {ranked.map((shop) => (
                <tr key={shop.id} className="h-10">
                  <td className="py-2 font-mono-tabular font-bold text-slate-500 dark:text-slate-400">
                    {shop.rank}
                  </td>
                  <td className="py-2 font-medium text-slate-900 dark:text-white truncate max-w-[220px]">
                    {shop.name}
                  </td>
                  <td className="py-2 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    {shop.city} · {shop.localArea}
                  </td>
                  <td className="py-2 text-end font-mono-tabular text-slate-600 dark:text-slate-300">
                    {shop.priceAccuracyPct}%
                  </td>
                  <td className="py-2 text-end font-mono-tabular text-slate-600 dark:text-slate-300">
                    {shop.disputeCount}
                  </td>
                  <td className="py-2 text-end font-mono-tabular font-bold text-emerald-700 dark:text-emerald-400">
                    {shop.merit.totalScore}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
