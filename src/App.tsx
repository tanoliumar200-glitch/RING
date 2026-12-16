import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { HelpCircle } from 'lucide-react';
import { AdminStudio } from './components/AdminStudio';
import { FirstVisitTourModal } from './components/FirstVisitTourModal';
import { PilotKpiDashboard } from './components/PilotKpiDashboard';
import { QrSmsSimulator } from './components/QrSmsSimulator';
import { RankingFormulaModal } from './components/RankingFormulaModal';
import { RoleDashboards } from './components/RoleDashboards';
import { RolePortalModal } from './components/RolePortalModal';
import { ShopDetailDrawer } from './components/ShopDetailDrawer';
import { ShopperDirectory } from './components/ShopperDirectory';
import { TopBar } from './components/TopBar';
import { getAccentClasses, TRANSLATIONS } from './data/i18n';
import { DEFAULT_CONFIG, DEFAULT_MODERATION, DEFAULT_REVIEWS } from './data/seedData';
import type {
  ActiveView,
  AuthSession,
  Language,
  ModerationItem,
  PilotConfig,
  PilotKpis,
  PriceBand,
  RankedShop,
  ReviewItem,
} from './types/ring';
import { computePilotKpis, generateSmsReply, rankShops, validateImportedConfig } from './utils/merit';

const CONFIG_STORAGE_KEY = 'ring_bazaar_config_v3';
const TOUR_SEEN_KEY = 'ring_onboarding_tour_seen_v1';

export default function App() {
  const [config, setConfig] = useState<PilotConfig>(() => {
    try {
      const saved = localStorage.getItem(CONFIG_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        const validated = validateImportedConfig(parsed);
        if (validated.ok) return validated.config;
      }
    } catch {
      // fallback to seed defaults
    }
    return DEFAULT_CONFIG;
  });

  const [reviews, setReviews] = useState<ReviewItem[]>(DEFAULT_REVIEWS);
  const [moderation, setModeration] = useState<ModerationItem[]>(DEFAULT_MODERATION);
  const [qrWebSessions, setQrWebSessions] = useState(48);
  const [smsQueriesCount, setSmsQueriesCount] = useState(14);
  const [authStatus, setAuthStatus] = useState({ adminClaimed: false, usesEnvPasscode: false });

  const [activeView, setActiveView] = useState<ActiveView>('directory');
  const [language, setLanguage] = useState<Language>('en');
  const [darkMode, setDarkMode] = useState(false);

  const [selectedShopId, setSelectedShopId] = useState<string | null>(null);
  const [rankingModalOpen, setRankingModalOpen] = useState(false);
  const [portalModalOpen, setPortalModalOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState<boolean>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') return false;
      return localStorage.getItem(TOUR_SEEN_KEY) !== '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (tourOpen) {
      try {
        localStorage.setItem(TOUR_SEEN_KEY, '1');
      } catch {
        // ignore storage restrictions
      }
    }
  }, [tourOpen]);

  const handleCloseTour = useCallback(() => {
    try {
      localStorage.setItem(TOUR_SEEN_KEY, '1');
    } catch {
      // ignore storage restrictions
    }
    setTourOpen(false);
  }, []);

  // Auth Bearer token held strictly in React memory (never persisted to localStorage)
  const [authSession, setAuthSession] = useState<AuthSession | null>(null);
  const [buyerFavorites, setBuyerFavorites] = useState<string[]>([]);

  // Shared Directory Filters (synced between Mobile Hamburger Menu & ShopperDirectory)
  const [search, setSearch] = useState('');
  const [selectedCity, setSelectedCity] = useState<string>('all');
  const [selectedLocalMarket, setSelectedLocalMarket] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedPrice, setSelectedPrice] = useState<'all' | PriceBand>('all');
  const [minRating, setMinRating] = useState<number>(1.0);
  const [minBudgetPkr, setMinBudgetPkr] = useState<string>('');
  const [maxBudgetPkr, setMaxBudgetPkr] = useState<string>('');

  const handleSelectCity = useCallback((city: string) => {
    setSelectedCity(city);
    setSelectedLocalMarket('all');
  }, []);

  const handleResetFilters = useCallback(() => {
    setSearch('');
    setSelectedCity('all');
    setSelectedLocalMarket('all');
    setSelectedCategory('all');
    setSelectedPrice('all');
    setMinRating(1.0);
    setMinBudgetPkr('');
    setMaxBudgetPkr('');
  }, []);

  const t = TRANSLATIONS[language];
  const accentClasses = getAccentClasses(config.accentTheme);

  const rankedShops = useMemo(
    () => rankShops(config.shops, config.weights),
    [config.shops, config.weights],
  );

  const selectedShop: RankedShop | null = useMemo(
    () => (selectedShopId ? rankedShops.find((s) => s.id === selectedShopId) ?? null : null),
    [rankedShops, selectedShopId],
  );

  const kpis: PilotKpis = useMemo(
    () =>
      computePilotKpis(
        config.shops,
        reviews,
        config.weights,
        qrWebSessions,
        smsQueriesCount,
      ),
    [config.shops, reviews, config.weights, qrWebSessions, smsQueriesCount],
  );

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'en' ? 'ltr' : 'rtl';
  }, [language]);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const fetchBootstrap = useCallback(async () => {
    try {
      const res = await fetch('/api/bootstrap');
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.reviews)) setReviews(data.reviews);
      if (Array.isArray(data.moderation)) setModeration(data.moderation);
      if (data.kpis) {
        setQrWebSessions(data.kpis.qrWebSessions ?? 48);
        setSmsQueriesCount(data.kpis.smsQueriesCount ?? 14);
      }
      if (data.authStatus) setAuthStatus(data.authStatus);

      const hasLocal = Boolean(localStorage.getItem(CONFIG_STORAGE_KEY));
      if (!hasLocal && data.config) {
        setConfig(data.config);
      }
    } catch {
      // offline fallback continues smoothly with local state
    }
  }, []);

  useEffect(() => {
    fetchBootstrap();
  }, [fetchBootstrap]);

  useEffect(() => {
    if (authSession?.user.role === 'buyer') {
      fetch('/api/buyer/dashboard', {
        headers: { Authorization: `Bearer ${authSession.token}` },
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data && Array.isArray(data.favorites)) {
            setBuyerFavorites(data.favorites);
          }
        })
        .catch(() => {});
    } else {
      setBuyerFavorites([]);
    }
  }, [authSession]);

  const persistConfigLocally = (next: PilotConfig) => {
    setConfig(next);
    try {
      localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // storage full fallback
    }
  };

  const handleUpdateConfig = async (next: PilotConfig) => {
    persistConfigLocally(next);
    if (authSession?.user.role === 'admin') {
      try {
        await fetch('/api/admin/config', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authSession.token}`,
          },
          body: JSON.stringify({ config: next }),
        });
      } catch {
        // localStorage already persisted
      }
    }
  };

  const handleSimulateScan = async () => {
    try {
      const res = await fetch('/api/analytics/scan', { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setQrWebSessions(data.qrWebSessions);
        return;
      }
    } catch {
      // fallback below
    }
    setQrWebSessions((prev) => prev + 1);
  };

  const handleSendSms = async (message: string): Promise<string> => {
    try {
      const res = await fetch('/api/sms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
      });
      if (res.ok) {
        const data = await res.json();
        if (typeof data.smsQueriesCount === 'number') {
          setSmsQueriesCount(data.smsQueriesCount);
        }
        return data.reply;
      }
    } catch {
      // fallback to deterministic pure generator
    }
    setSmsQueriesCount((prev) => prev + 1);
    return generateSmsReply(message, config.shops, config.categories, config.weights, config.marketName);
  };

  const handleSubmitReview = async (payload: {
    shopId: string;
    authorName: string;
    rating: number;
    comment: string;
    qrTokenUsed: string;
  }) => {
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data.error ?? 'Failed to publish review.' };
      }
      setReviews((prev) => [data.review, ...prev]);
      const updatedShops = config.shops.map((s) =>
        s.id === data.shop.id ? { ...s, rating: data.shop.rating, reviewCount: data.shop.reviewCount } : s,
      );
      persistConfigLocally({ ...config, shops: updatedShops });
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error submitting review.' };
    }
  };

  const handleSubmitDispute = async (payload: {
    shopId: string;
    reporterName: string;
    actualPriceBand: PriceBand;
    reason: string;
  }) => {
    try {
      const res = await fetch('/api/disputes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, type: 'price_discrepancy' }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data.error ?? 'Could not submit flag.' };
      }
      setModeration((prev) => [data.item, ...prev]);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error submitting report.' };
    }
  };

  const handleResolveModeration = async (id: string, decision: 'approved' | 'rejected') => {
    if (!authSession || authSession.user.role !== 'admin') return;
    try {
      const res = await fetch(`/api/admin/moderation/${encodeURIComponent(id)}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authSession.token}`,
        },
        body: JSON.stringify({ decision }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.config) persistConfigLocally(data.config);
        if (Array.isArray(data.moderation)) setModeration(data.moderation);
        if (Array.isArray(data.reviews)) setReviews(data.reviews);
      }
    } catch {
      // ignore network error
    }
  };

  const handleResetDemo = async () => {
    localStorage.removeItem(CONFIG_STORAGE_KEY);
    if (authSession?.user.role === 'admin') {
      try {
        const res = await fetch('/api/admin/reset', {
          method: 'POST',
          headers: { Authorization: `Bearer ${authSession.token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setConfig(data.config);
          setReviews(data.reviews);
          setModeration(data.moderation);
          if (data.kpis) {
            setQrWebSessions(data.kpis.qrWebSessions);
            setSmsQueriesCount(data.kpis.smsQueriesCount);
          }
          return;
        }
      } catch {
        // fallback below
      }
    }
    setConfig(DEFAULT_CONFIG);
  };

  const handleToggleFavorite = async (shopId: string) => {
    if (!authSession || authSession.user.role !== 'buyer') return;
    try {
      const res = await fetch('/api/buyer/favorites', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authSession.token}`,
        },
        body: JSON.stringify({ shopId }),
      });
      if (res.ok) {
        const data = await res.json();
        setBuyerFavorites(data.favorites);
      }
    } catch {
      // ignore
    }
  };

  const handleOpenPortalOrDashboard = () => {
    if (authSession) {
      setActiveView('portal');
    } else {
      setPortalModalOpen(true);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-20 md:pb-8 transition-colors">
      <TopBar
        platformTitle={config.platformTitle}
        activeView={activeView}
        onNavigate={setActiveView}
        authUser={authSession?.user ?? null}
        onOpenPortal={handleOpenPortalOrDashboard}
        t={t}
        language={language}
        accentBgClass={accentClasses.bg}
        categories={config.categories}
        selectedCity={selectedCity}
        selectedLocalMarket={selectedLocalMarket}
        selectedCategory={selectedCategory}
        search={search}
        onSelectCity={(city) => {
          handleSelectCity(city);
          setActiveView('directory');
        }}
        onSelectLocalMarket={(city, market) => {
          setSelectedCity(city);
          setSelectedLocalMarket(market);
          setActiveView('directory');
        }}
        onSelectCategory={(categoryId) => {
          setSelectedCategory(categoryId);
          setActiveView('directory');
        }}
        onSelectProduct={(productQuery, categoryId) => {
          setSearch(productQuery);
          if (categoryId) setSelectedCategory(categoryId);
          setActiveView('directory');
        }}
        onResetFilters={() => {
          handleResetFilters();
          setActiveView('directory');
        }}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {activeView === 'directory' && (
          <ShopperDirectory
            config={config}
            language={language}
            onChangeLanguage={setLanguage}
            darkMode={darkMode}
            onToggleDarkMode={() => setDarkMode((d) => !d)}
            onSelectShop={(shop) => setSelectedShopId(shop.id)}
            onJumpToQrSimulator={() => setActiveView('qr-sms')}
            search={search}
            onChangeSearch={setSearch}
            selectedCity={selectedCity}
            onChangeCity={handleSelectCity}
            selectedLocalMarket={selectedLocalMarket}
            onChangeLocalMarket={setSelectedLocalMarket}
            selectedCategory={selectedCategory}
            onChangeCategory={setSelectedCategory}
            selectedPrice={selectedPrice}
            onChangePrice={setSelectedPrice}
            minRating={minRating}
            onChangeMinRating={setMinRating}
            minBudgetPkr={minBudgetPkr}
            onChangeMinBudgetPkr={setMinBudgetPkr}
            maxBudgetPkr={maxBudgetPkr}
            onChangeMaxBudgetPkr={setMaxBudgetPkr}
            onResetFilters={handleResetFilters}
            t={t}
            accentClasses={accentClasses}
          />
        )}

        {activeView === 'qr-sms' && (
          <QrSmsSimulator
            config={config}
            kpis={kpis}
            onSimulateScan={handleSimulateScan}
            onSendSms={handleSendSms}
            t={t}
            accentClasses={accentClasses}
          />
        )}

        {activeView === 'admin' && (
          <AdminStudio
            config={config}
            moderation={moderation}
            session={authSession}
            onOpenPortal={() => setPortalModalOpen(true)}
            onUpdateConfig={handleUpdateConfig}
            onResolveModeration={handleResolveModeration}
            onResetDemo={handleResetDemo}
            t={t}
            accentClasses={accentClasses}
          />
        )}

        {activeView === 'kpis' && (
          <PilotKpiDashboard config={config} kpis={kpis} t={t} />
        )}

        {activeView === 'portal' && authSession && (
          <RoleDashboards
            session={authSession}
            config={config}
            reviews={reviews}
            moderation={moderation}
            favorites={buyerFavorites}
            onSignOut={() => {
              setAuthSession(null);
              setActiveView('directory');
            }}
            onGoToAdminStudio={() => setActiveView('admin')}
            onSelectShop={(shop) => setSelectedShopId(shop.id)}
            onRefreshBootstrap={fetchBootstrap}
            accentBgClass={accentClasses.bg}
          />
        )}
      </main>

      <footer className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 flex flex-col sm:flex-row items-center justify-between gap-2">
        <span>
          {config.platformTitle} · {config.marketName} (Lahore · Peshawar · Faisalabad · Islamabad · Abbottabad)
        </span>
        <span>Save time, pick verified quality · Honest sellers deserve loyal customers</span>
      </footer>

      {/* Fixed Screen-Corner "How it works" Button with Question Mark Icon */}
      <button
        type="button"
        onClick={() => setRankingModalOpen(true)}
        aria-label={t.governance.howRankingWorks}
        className="fixed bottom-[66px] end-3 md:bottom-6 md:end-6 z-30 min-h-[38px] md:min-h-[42px] px-3 md:px-3.5 py-1.5 md:py-2 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-950 shadow-lg border border-slate-700/60 dark:border-slate-200 hover:scale-[1.03] active:scale-[0.98] transition-transform flex items-center gap-1.5 text-xs md:text-sm font-semibold"
      >
        <HelpCircle className="w-4 h-4 text-emerald-400 dark:text-emerald-600 shrink-0" />
        <span>{t.governance.howRankingWorks}</span>
      </button>

      <RankingFormulaModal
        open={rankingModalOpen}
        onClose={() => setRankingModalOpen(false)}
        onReplayTour={() => setTourOpen(true)}
        weights={config.weights}
        t={t}
      />

      <FirstVisitTourModal
        open={tourOpen}
        onClose={handleCloseTour}
        t={t}
        accentBgClass={accentClasses.bg}
      />

      <ShopDetailDrawer
        shop={selectedShop}
        onClose={() => setSelectedShopId(null)}
        language={language}
        t={t}
        reviews={reviews}
        onSubmitReview={handleSubmitReview}
        onSubmitDispute={handleSubmitDispute}
        authUser={authSession?.user ?? null}
        isFavorite={selectedShop ? buyerFavorites.includes(selectedShop.id) : false}
        onToggleFavorite={handleToggleFavorite}
        accentBgClass={accentClasses.bg}
      />

      <RolePortalModal
        open={portalModalOpen}
        onClose={() => setPortalModalOpen(false)}
        shops={config.shops}
        authStatus={authStatus}
        onAuthSuccess={(session) => {
          setAuthSession(session);
          setAuthStatus((prev) =>
            session.user.role === 'admin' ? { ...prev, adminClaimed: true } : prev,
          );
          if (session.user.role === 'admin') {
            setActiveView('admin');
          } else {
            setActiveView('portal');
          }
        }}
        t={t}
        accentBgClass={accentClasses.bg}
      />
    </div>
  );
}
