import React, { useRef, useState } from 'react';
import {
  Check,
  Download,
  Lock,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sliders,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { TranslationBundle } from '../data/i18n';
import { CITY_PROFILES } from '../data/seedData';
import type {
  AccentTheme,
  AuthSession,
  BazaarCategory,
  ModerationItem,
  PilotConfig,
  PriceBand,
  Shop,
} from '../types/ring';
import { normalizeWeights, rankShops, validateImportedConfig } from '../utils/merit';

interface AdminStudioProps {
  config: PilotConfig;
  moderation: ModerationItem[];
  session: AuthSession | null;
  onOpenPortal: () => void;
  onUpdateConfig: (next: PilotConfig) => Promise<void>;
  onResolveModeration: (id: string, decision: 'approved' | 'rejected') => Promise<void>;
  onResetDemo: () => Promise<void>;
  t: TranslationBundle;
  accentClasses: {
    bg: string;
    text: string;
  };
}

export const AdminStudio: React.FC<AdminStudioProps> = ({
  config,
  moderation,
  session,
  onOpenPortal,
  onUpdateConfig,
  onResolveModeration,
  onResetDemo,
  t,
  accentClasses,
}) => {
  const [tab, setTab] = useState<'branding' | 'shops' | 'algorithm' | 'moderation'>('branding');
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Add Shop Form state
  const [newShopName, setNewShopName] = useState('');
  const [newShopCity, setNewShopCity] = useState<string>(CITY_PROFILES[0].id);
  const [newShopArea, setNewShopArea] = useState('');
  const [newShopCategory, setNewShopCategory] = useState(config.categories[0]?.id ?? 'fabrics');
  const [newShopLane, setNewShopLane] = useState('');
  const [newShopLandmark, setNewShopLandmark] = useState('');
  const [newShopBand, setNewShopBand] = useState<PriceBand>('$$');
  const [newShopEmoji, setNewShopEmoji] = useState('🏪');

  // Add Category Form state
  const [newCatLabel, setNewCatLabel] = useState('');
  const [newCatUr, setNewCatUr] = useState('');
  const [newCatEmoji, setNewCatEmoji] = useState('🛍️');

  const isAdmin = session?.user.role === 'admin';

  const notify = (msg: string) => {
    setStatusNotice(msg);
    setTimeout(() => setStatusNotice(null), 3500);
  };

  if (!isAdmin) {
    return (
      <div className="max-w-xl mx-auto my-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center space-y-4 animate-ring-enter">
        <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 mx-auto flex items-center justify-center text-slate-700 dark:text-slate-300">
          <Lock className="w-6 h-6" />
        </div>
        <h1 className="text-xl font-bold text-slate-950 dark:text-white">
          Admin Access Required
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          The Customize & Admin Studio is restricted to Administrators to protect merit rankings and moderation integrity. Sign in or claim first-run Admin access via the Role Portals.
        </p>
        <button
          type="button"
          onClick={onOpenPortal}
          className={`min-h-[44px] px-6 py-2.5 text-sm font-medium text-white rounded-xl transition-colors ${accentClasses.bg}`}
        >
          Open Admin Login Portal
        </button>
      </div>
    );
  }

  const ranked = rankShops(config.shops, config.weights);
  const norm = normalizeWeights(config.weights);

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ring-${config.city.toLowerCase().replace(/\s+/g, '-')}-config.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Exported JSON configuration.');
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const res = validateImportedConfig(parsed);
      if (!res.ok) {
        notify(res.error);
        return;
      }
      await onUpdateConfig(res.config);
      notify('Imported configuration saved to localStorage and server.');
    } catch {
      notify('Invalid JSON file selected.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAddShop = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newShopName.trim() || !newShopLane.trim()) return;
    const cat = config.categories.find((c) => c.id === newShopCategory);
    const cityProfile = CITY_PROFILES.find((c) => c.id === newShopCity) ?? CITY_PROFILES[0];
    const id = `shop-${Date.now().toString(36)}`;
    const nextShop: Shop = {
      id,
      name: newShopName.trim(),
      nameUr: newShopName.trim(),
      city: newShopCity,
      localArea: newShopArea.trim() || cityProfile.famousMarkets[0],
      tradition: cityProfile.traditionTitle,
      traditionUr: cityProfile.traditionTitleUr,
      categoryId: newShopCategory,
      lane: newShopLane.trim(),
      landmark: newShopLandmark.trim() || cityProfile.roundaboutName,
      walkingDirections: `Walk down ${newShopLane.trim()} toward ${newShopLandmark.trim() || cityProfile.roundaboutName}.`,
      walkingDirectionsUr: `${newShopLane.trim()} میں جائیں۔`,
      priceBand: newShopBand,
      rating: 4.5,
      reviewCount: 12,
      priceAccuracyPct: 95,
      disputeCount: 0,
      verified: true,
      lastVerifiedDate: new Date().toISOString().slice(0, 10),
      qrToken: `RING-PK-${109 + config.shops.length}`,
      tags: [cat?.label ?? 'Bazaar', newShopCity, 'Verified Stall'],
      image: '/src/assets/images/shop_electronics_peshawar_1797419729223.jpg',
      collageImages: [
        '/src/assets/images/shop_electronics_peshawar_1797419729223.jpg',
        cityProfile.heroImage,
        '/src/assets/images/shop_fabrics_peshawar_1797419728067.jpg',
      ],
      emoji: newShopEmoji || cat?.emoji || '🏪',
      phone: '+92 300 0000000',
      isEmergingSpotlight: false,
    };
    await onUpdateConfig({ ...config, shops: [...config.shops, nextShop] });
    setNewShopName('');
    setNewShopArea('');
    setNewShopLane('');
    setNewShopLandmark('');
    notify(`Added "${nextShop.name}" (${nextShop.city}) to the directory.`);
  };

  const handleDeleteShop = async (shopId: string) => {
    await onUpdateConfig({
      ...config,
      shops: config.shops.filter((s) => s.id !== shopId),
    });
    notify('Shop removed from directory.');
  };

  const handleReverifyShop = async (shopId: string) => {
    const today = new Date().toISOString().slice(0, 10);
    await onUpdateConfig({
      ...config,
      shops: config.shops.map((s) =>
        s.id === shopId
          ? { ...s, verified: true, lastVerifiedDate: today, reverifyRequested: false }
          : s,
      ),
    });
    notify('Shop verification timestamp refreshed.');
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatLabel.trim()) return;
    const id = newCatLabel.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
    if (config.categories.some((c) => c.id === id)) {
      notify('Category already exists.');
      return;
    }
    const nextCat: BazaarCategory = {
      id,
      label: newCatLabel.trim(),
      labelUr: newCatUr.trim() || newCatLabel.trim(),
      emoji: newCatEmoji || '🛍️',
    };
    await onUpdateConfig({
      ...config,
      categories: [...config.categories, nextCat],
    });
    setNewCatLabel('');
    setNewCatUr('');
    notify(`Added category "${nextCat.label}".`);
  };

  const handleDeleteCategory = async (catId: string) => {
    if (config.categories.length <= 1) {
      notify('At least one category must remain.');
      return;
    }
    await onUpdateConfig({
      ...config,
      categories: config.categories.filter((c) => c.id !== catId),
    });
    notify('Category removed.');
  };

  return (
    <div className="space-y-6 animate-ring-enter">
      {/* Header + JSON Config Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-950 dark:text-white">
            {t.admin.title}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">{t.admin.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportJson}
            className="min-h-[40px] px-3.5 py-2 text-xs font-medium rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-1.5 whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>{t.admin.exportJson}</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportJson}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[40px] px-3.5 py-2 text-xs font-medium rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-1.5 whitespace-nowrap"
          >
            <Upload className="w-4 h-4" />
            <span>{t.admin.importJson}</span>
          </button>

          <button
            type="button"
            onClick={async () => {
              await onResetDemo();
              notify('Reset to Pakistan 5-city bazaar demo defaults.');
            }}
            className="min-h-[40px] px-3.5 py-2 text-xs font-medium rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 hover:opacity-90 flex items-center gap-1.5 whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{t.admin.resetDemo}</span>
          </button>
        </div>
      </div>

      {statusNotice && (
        <div role="status" className="px-4 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs sm:text-sm font-medium text-emerald-800 dark:text-emerald-200">
          {statusNotice}
        </div>
      )}

      {/* Sub-tabs */}
      <div role="tablist" className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-x-auto">
        {(
          [
            { id: 'branding', label: t.admin.brandingTab },
            { id: 'shops', label: t.admin.shopsTab },
            { id: 'algorithm', label: t.admin.algorithmTab },
            {
              id: 'moderation',
              label: `${t.admin.moderationTab} (${moderation.filter((m) => m.status === 'pending').length})`,
            },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            onClick={() => setTab(item.id)}
            className={`min-h-[40px] px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              tab === item.id
                ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Branding & Market Settings */}
      {tab === 'branding' && (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="cfg-title" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Platform Title
              </label>
              <input
                id="cfg-title"
                type="text"
                value={config.platformTitle}
                onChange={(e) => onUpdateConfig({ ...config, platformTitle: e.target.value })}
                className="w-full min-h-[42px] px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label htmlFor="cfg-market" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Market Network Name
              </label>
              <input
                id="cfg-market"
                type="text"
                value={config.marketName}
                onChange={(e) => onUpdateConfig({ ...config, marketName: e.target.value })}
                className="w-full min-h-[42px] px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label htmlFor="cfg-city" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Primary City Focus
              </label>
              <select
                id="cfg-city"
                value={config.city}
                onChange={(e) => onUpdateConfig({ ...config, city: e.target.value })}
                className="w-full min-h-[42px] px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
              >
                <option value="All Cities">All Cities (Pakistan)</option>
                {CITY_PROFILES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.emoji} {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div>
              <label htmlFor="cfg-accent" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Accent Color Theme
              </label>
              <select
                id="cfg-accent"
                value={config.accentTheme}
                onChange={(e) => onUpdateConfig({ ...config, accentTheme: e.target.value as AccentTheme })}
                className="w-full min-h-[42px] px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
              >
                <option value="emerald">Emerald Civic</option>
                <option value="teal">Indus Teal</option>
                <option value="amber">Saffron Amber</option>
                <option value="cobalt">Royal Cobalt</option>
              </select>
            </div>

            <div className="flex items-end">
              <label className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 flex items-center justify-between cursor-pointer">
                <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                  Show Emerging Seller Spotlight
                </span>
                <input
                  type="checkbox"
                  checked={config.showEmergingSpotlight}
                  onChange={(e) =>
                    onUpdateConfig({ ...config, showEmergingSpotlight: e.target.checked })
                  }
                  className="w-4 h-4 accent-emerald-600"
                />
              </label>
            </div>
          </div>
        </section>
      )}

      {/* Tab 2: Shop & Category Manager */}
      {tab === 'shops' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
            <h2 className="text-base font-bold text-slate-950 dark:text-white">
              Add New Bazaar Shop
            </h2>
            <form onSubmit={handleAddShop} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={newShopName}
                onChange={(e) => setNewShopName(e.target.value)}
                placeholder="Shop name (e.g. Liberty Silk Emporium)"
                aria-label="New shop name"
                className="min-h-[42px] px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
              />
              <select
                value={newShopCity}
                onChange={(e) => setNewShopCity(e.target.value)}
                aria-label="New shop city"
                className="min-h-[42px] px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
              >
                {CITY_PROFILES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.emoji} {c.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={newShopArea}
                onChange={(e) => setNewShopArea(e.target.value)}
                placeholder="Local Bazaar (e.g. Anarkali Bazaar)"
                aria-label="New shop local area"
                className="min-h-[42px] px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
              />
              <select
                value={newShopCategory}
                onChange={(e) => setNewShopCategory(e.target.value)}
                aria-label="New shop category"
                className="min-h-[42px] px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
              >
                {config.categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.emoji} {c.label}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                value={newShopLane}
                onChange={(e) => setNewShopLane(e.target.value)}
                placeholder="Bazaar Lane (e.g. Dupatta Gali 2)"
                aria-label="New shop lane"
                className="min-h-[42px] px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
              />
              <input
                type="text"
                value={newShopLandmark}
                onChange={(e) => setNewShopLandmark(e.target.value)}
                placeholder="Landmark (e.g. Near Clock Tower)"
                aria-label="New shop landmark"
                className="min-h-[42px] px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
              />
              <div className="flex gap-2">
                <select
                  value={newShopBand}
                  onChange={(e) => setNewShopBand(e.target.value as PriceBand)}
                  aria-label="New shop price band"
                  className="flex-1 min-h-[42px] px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                >
                  <option value="$">$ Budget</option>
                  <option value="$$">$$ Fair Market</option>
                  <option value="$$$">$$$ Premium</option>
                </select>
                <input
                  type="text"
                  value={newShopEmoji}
                  onChange={(e) => setNewShopEmoji(e.target.value)}
                  aria-label="New shop emoji"
                  className="w-16 text-center min-h-[42px] px-2 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
              <button
                type="submit"
                className={`min-h-[42px] px-4 py-2 text-sm font-medium text-white rounded-lg flex items-center justify-center gap-1.5 ${accentClasses.bg}`}
              >
                <Plus className="w-4 h-4" />
                <span>{t.admin.addShop}</span>
              </button>
            </form>

            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2 max-h-[380px] overflow-y-auto">
              {ranked.map((shop) => (
                <div
                  key={shop.id}
                  className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      #{shop.rank} {shop.emoji} {shop.name}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {shop.city} · {shop.localArea} · {shop.lastVerifiedDate} · Merit {shop.merit.totalScore}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleReverifyShop(shop.id)}
                      aria-label={`Re-verify ${shop.name}`}
                      className="min-h-[36px] px-2.5 py-1 text-xs font-medium rounded-lg border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                    >
                      Re-verify
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteShop(shop.id)}
                      aria-label={`Delete ${shop.name}`}
                      className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
            <h2 className="text-base font-bold text-slate-950 dark:text-white">
              Bazaar Category Manager
            </h2>
            <form onSubmit={handleAddCategory} className="space-y-3">
              <div className="grid grid-cols-4 gap-2">
                <input
                  type="text"
                  required
                  value={newCatLabel}
                  onChange={(e) => setNewCatLabel(e.target.value)}
                  placeholder="English label"
                  aria-label="Category English label"
                  className="col-span-3 min-h-[42px] px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                />
                <input
                  type="text"
                  value={newCatEmoji}
                  onChange={(e) => setNewCatEmoji(e.target.value)}
                  aria-label="Category emoji"
                  className="min-h-[42px] text-center px-2 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
              <input
                type="text"
                value={newCatUr}
                onChange={(e) => setNewCatUr(e.target.value)}
                placeholder="Urdu label (اردو)"
                aria-label="Category Urdu label"
                className="w-full min-h-[42px] px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
              />
              <button
                type="submit"
                className={`w-full min-h-[42px] px-4 py-2 text-sm font-medium text-white rounded-lg flex items-center justify-center gap-1.5 ${accentClasses.bg}`}
              >
                <Plus className="w-4 h-4" />
                <span>{t.admin.addCategory}</span>
              </button>
            </form>

            <div className="divide-y divide-slate-100 dark:divide-slate-800 border-t border-slate-200 dark:border-slate-800">
              {config.categories.map((cat) => (
                <div key={cat.id} className="py-2.5 flex items-center justify-between gap-2 text-sm">
                  <div>
                    <span className="font-medium text-slate-900 dark:text-white">
                      {cat.emoji} {cat.label}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 ms-2">
                      {cat.labelUr}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(cat.id)}
                    aria-label={`Remove category ${cat.label}`}
                    className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Tab 3: Live Merit Algorithm Tuner */}
      {tab === 'algorithm' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
            <div className="flex items-center gap-2">
              <Sliders className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <h2 className="text-base font-bold text-slate-950 dark:text-white">
                Live Merit Algorithm Weights
              </h2>
            </div>

            {(
              [
                {
                  key: 'verifiedRating' as const,
                  label: 'Verified QR Rating Weight',
                  pct: Math.round(norm.verifiedRating * 100),
                },
                {
                  key: 'reviewVolume' as const,
                  label: 'Review Volume Weight',
                  pct: Math.round(norm.reviewVolume * 100),
                },
                {
                  key: 'priceAccuracy' as const,
                  label: 'Price-Band Accuracy Weight',
                  pct: Math.round(norm.priceAccuracy * 100),
                },
                {
                  key: 'disputeFreeBonus' as const,
                  label: 'Dispute-Free Bonus Weight',
                  pct: Math.round(norm.disputeFreeBonus * 100),
                },
              ]
            ).map((slider) => (
              <div key={slider.key} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <label htmlFor={`slider-${slider.key}`} className="font-medium text-slate-800 dark:text-slate-200">
                    {slider.label}
                  </label>
                  <span className="font-mono-tabular font-bold text-emerald-700 dark:text-emerald-400">
                    {slider.pct}% (raw: {config.weights[slider.key]})
                  </span>
                </div>
                <input
                  id={`slider-${slider.key}`}
                  type="range"
                  min={0}
                  max={100}
                  value={config.weights[slider.key]}
                  onChange={(e) =>
                    onUpdateConfig({
                      ...config,
                      weights: {
                        ...config.weights,
                        [slider.key]: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full accent-emerald-600"
                />
              </div>
            ))}
          </section>

          <section className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
            <h2 className="text-base font-bold text-slate-950 dark:text-white">
              Live Rank Recalculation Preview
            </h2>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[380px] overflow-y-auto">
              {ranked.map((shop) => (
                <div key={shop.id} className="py-2.5 flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="font-mono-tabular font-bold text-slate-500 w-7">#{shop.rank}</span>
                    <span className="font-medium text-slate-900 dark:text-white truncate">
                      {shop.emoji} {shop.name} <span className="text-xs text-slate-400">({shop.city})</span>
                    </span>
                  </div>
                  <span className="font-mono-tabular font-bold text-emerald-700 dark:text-emerald-400 shrink-0">
                    {shop.merit.totalScore} / 100
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Tab 4: Moderation Queue */}
      {tab === 'moderation' && (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h2 className="text-base font-bold text-slate-950 dark:text-white">
              Moderation & Price Integrity Queue
            </h2>
          </div>

          {moderation.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">No items in the moderation queue.</p>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {moderation.map((item) => (
                <div key={item.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
                      {item.type === 'price_discrepancy' ? 'PRICE DISCREPANCY' : 'FLAGGED REVIEW / BAD BUYER'} ·{' '}
                      <span className="uppercase font-semibold">{item.status}</span> · Reporter: {item.reporterName}
                    </div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white">
                      {item.shopName}
                      {item.actualPriceBand && (
                        <span className="font-mono-tabular text-xs font-normal text-amber-700 dark:text-amber-400 ms-2">
                          (Posted {item.reportedPriceBand} → Observed {item.actualPriceBand})
                        </span>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">{item.reason}</p>
                  </div>

                  {item.status === 'pending' && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={async () => {
                          await onResolveModeration(item.id, 'approved');
                          notify(`Approved moderation action for ${item.shopName}.`);
                        }}
                        className="min-h-[38px] px-3.5 py-1.5 text-xs font-medium rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{t.admin.approve}</span>
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await onResolveModeration(item.id, 'rejected');
                          notify(`Dismissed report for ${item.shopName}.`);
                        }}
                        className="min-h-[38px] px-3.5 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>{t.admin.reject}</span>
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
