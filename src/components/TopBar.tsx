import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Check,
  ChevronDown,
  Compass,
  MapPin,
  Menu,
  Package,
  QrCode,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Tag,
  UserCheck,
  X,
} from 'lucide-react';
import type { TranslationBundle } from '../data/i18n';
import { CITY_PROFILES, DEFAULT_PRODUCTS } from '../data/seedData';
import type { ActiveView, AuthUser, BazaarCategory, Language } from '../types/ring';
import { getProductAutofillSuggestions } from '../utils/merit';

interface TopBarProps {
  platformTitle: string;
  activeView: ActiveView;
  onNavigate: (view: ActiveView) => void;
  authUser: AuthUser | null;
  onOpenPortal: () => void;
  t: TranslationBundle;
  language: Language;
  accentBgClass: string;
  categories: BazaarCategory[];
  selectedCity: string;
  selectedLocalMarket: string;
  selectedCategory: string;
  search: string;
  onSelectCity: (city: string) => void;
  onSelectLocalMarket: (city: string, market: string) => void;
  onSelectCategory: (categoryId: string) => void;
  onSelectProduct: (productQuery: string, categoryId?: string) => void;
  onResetFilters: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  platformTitle,
  activeView,
  onNavigate,
  authUser,
  onOpenPortal,
  t,
  language,
  accentBgClass,
  categories,
  selectedCity,
  selectedLocalMarket,
  selectedCategory,
  search,
  onSelectCity,
  onSelectLocalMarket,
  onSelectCategory,
  onSelectProduct,
  onResetFilters,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [menuCityFocus, setMenuCityFocus] = useState<string>('Peshawar');
  const [menuSearch, setMenuSearch] = useState('');
  const [openSection, setOpenSection] = useState<'cities' | 'markets' | 'categories' | 'products' | null>('cities');

  const toggleSection = (section: 'cities' | 'markets' | 'categories' | 'products') => {
    setOpenSection((prev) => (prev === section ? null : section));
  };

  useEffect(() => {
    if (selectedCity !== 'all') {
      setMenuCityFocus(selectedCity);
    }
  }, [selectedCity]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [mobileMenuOpen]);

  const activeCityForMarkets = useMemo(() => {
    const targetId = selectedCity !== 'all' ? selectedCity : menuCityFocus;
    return CITY_PROFILES.find((c) => c.id === targetId) ?? CITY_PROFILES[0];
  }, [selectedCity, menuCityFocus]);

  const uniqueProducts = useMemo(() => {
    const map = new Map<
      string,
      {
        productKey: string;
        productName: string;
        productNameUr: string;
        categoryId: string;
        minPrice: number;
        maxPrice: number;
        count: number;
      }
    >();
    for (const p of DEFAULT_PRODUCTS) {
      const existing = map.get(p.productKey);
      if (!existing) {
        map.set(p.productKey, {
          productKey: p.productKey,
          productName: p.productName,
          productNameUr: p.productNameUr,
          categoryId: p.categoryId,
          minPrice: p.pricePkr,
          maxPrice: p.pricePkr,
          count: 1,
        });
      } else {
        existing.minPrice = Math.min(existing.minPrice, p.pricePkr);
        existing.maxPrice = Math.max(existing.maxPrice, p.pricePkr);
        existing.count += 1;
      }
    }
    return Array.from(map.values());
  }, []);

  const menuAutofill = useMemo(
    () => getProductAutofillSuggestions(DEFAULT_PRODUCTS, categories, menuSearch, language, 6),
    [categories, menuSearch, language],
  );

  const navItems: Array<{ id: ActiveView; label: string; icon: React.ReactNode }> = [
    { id: 'directory', label: t.nav.directory, icon: <Compass className="w-5 h-5" /> },
    { id: 'qr-sms', label: t.nav.qrSms, icon: <QrCode className="w-5 h-5" /> },
    { id: 'admin', label: t.nav.adminStudio, icon: <SlidersHorizontal className="w-5 h-5" /> },
    { id: 'kpis', label: t.nav.pilotKpis, icon: <BarChart3 className="w-5 h-5" /> },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 h-14 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4 sm:gap-8">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label={t.nav.openMenu}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-bazaar-drawer"
              className="md:hidden min-h-[40px] min-w-[40px] -ms-1 flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Menu className="w-5 h-5" />
            </button>

            <a
              href="#directory"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('directory');
              }}
              className="text-xl font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-md px-1"
            >
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-full border-2 border-emerald-600 dark:border-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-600 dark:bg-emerald-400" />
              </span>
              <span>{platformTitle || 'RING'}</span>
            </a>
          </div>

          <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-7">
            {navItems.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-t ${
                    isActive
                      ? 'border-emerald-600 dark:border-emerald-400 text-slate-950 dark:text-white'
                      : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onOpenPortal}
              className={`min-h-[40px] px-4 py-2 text-xs sm:text-sm font-medium text-white rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${accentBgClass}`}
            >
              {authUser ? (
                <>
                  {authUser.role === 'admin' ? (
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                  ) : (
                    <UserCheck className="w-4 h-4 shrink-0" />
                  )}
                  <span className="max-w-[120px] truncate">{authUser.name}</span>
                </>
              ) : (
                <span>{t.nav.signIn}</span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Hamburger Menu Drawer: Cities, Local Markets & Products */}
      {mobileMenuOpen && (
        <div
          id="mobile-bazaar-drawer"
          role="dialog"
          aria-modal="true"
          aria-label={t.nav.bazaarMenu}
          className="md:hidden fixed inset-0 z-50 flex"
        >
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />

          <aside className="relative z-10 w-[88%] max-w-sm h-full bg-white dark:bg-slate-950 border-e border-slate-200 dark:border-slate-800 flex flex-col shadow-2xl">
            <div className="px-4 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-sm font-bold text-slate-950 dark:text-white truncate">
                  {t.nav.bazaarMenu}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {selectedCity === 'all' ? t.directory.allCities : selectedCity}
                  {selectedLocalMarket !== 'all' ? ` · ${selectedLocalMarket}` : ''}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label={t.nav.closeMenu}
                className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
              {/* Quick Product Autofill Inside Mobile Menu */}
              <div className="space-y-2">
                <label htmlFor="mobile-menu-product-search" className="sr-only">
                  {t.directory.searchPlaceholder}
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="mobile-menu-product-search"
                    type="search"
                    value={menuSearch}
                    onChange={(e) => setMenuSearch(e.target.value)}
                    placeholder={t.directory.searchPlaceholder}
                    className="w-full min-h-[40px] ps-9 pe-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                </div>
                {menuSearch.trim().length > 0 && menuAutofill.length > 0 && (
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 divide-y divide-slate-200 dark:divide-slate-800">
                    {menuAutofill.map((item) => (
                      <button
                        key={item.productKey}
                        type="button"
                        onClick={() => {
                          const label = language === 'ur' ? item.productNameUr : item.productName;
                          onSelectProduct(label, item.categoryId);
                          setMenuSearch('');
                          setMobileMenuOpen(false);
                        }}
                        className="w-full text-start px-3 py-2 text-xs hover:bg-white dark:hover:bg-slate-800 flex items-center justify-between gap-2"
                      >
                        <span className="font-medium text-slate-900 dark:text-white truncate">
                          {language === 'ur' ? item.productNameUr : item.productName}
                        </span>
                        <span className="text-[10px] font-mono-tabular text-emerald-700 dark:text-emerald-400 shrink-0">
                          PKR {item.minPricePkr.toLocaleString()}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* 1. Cities Dropdown */}
              <section
                aria-label={t.nav.citiesHeading}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleSection('cities')}
                  aria-expanded={openSection === 'cities'}
                  className="w-full min-h-[44px] px-3.5 py-2.5 flex items-center justify-between gap-2 text-start hover:bg-slate-100/70 dark:hover:bg-slate-800/60 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>{t.nav.citiesHeading}</span>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {selectedCity === 'all'
                        ? t.directory.allCities
                        : language === 'ur'
                        ? activeCityForMarkets.nameUr
                        : activeCityForMarkets.name}
                    </div>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                      openSection === 'cities' ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {openSection === 'cities' && (
                  <div className="px-3 pb-3 pt-1 border-t border-slate-200/80 dark:border-slate-800 grid grid-cols-2 gap-1.5 bg-white dark:bg-slate-950">
                    <button
                      type="button"
                      onClick={() => onSelectCity('all')}
                      className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium text-start border transition-colors flex items-center justify-between ${
                        selectedCity === 'all'
                          ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-slate-900 dark:border-white'
                          : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <span>{t.directory.allCities}</span>
                      {selectedCity === 'all' && <Check className="w-3.5 h-3.5" />}
                    </button>
                    {CITY_PROFILES.map((city) => {
                      const active = selectedCity === city.id;
                      return (
                        <button
                          key={city.id}
                          type="button"
                          onClick={() => {
                            setMenuCityFocus(city.id);
                            onSelectCity(city.id);
                            setOpenSection('markets');
                          }}
                          className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium text-start border transition-colors flex items-center justify-between ${
                            active
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                          }`}
                        >
                          <span>{language === 'ur' ? city.nameUr : city.name}</span>
                          {active && <Check className="w-3.5 h-3.5" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* 2. Local Markets Dropdown */}
              <section
                aria-label={t.nav.localMarketsHeading}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleSection('markets')}
                  aria-expanded={openSection === 'markets'}
                  className="w-full min-h-[44px] px-3.5 py-2.5 flex items-center justify-between gap-2 text-start hover:bg-slate-100/70 dark:hover:bg-slate-800/60 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                      {t.nav.localMarketsHeading} —{' '}
                      {language === 'ur' ? activeCityForMarkets.nameUr : activeCityForMarkets.name}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {selectedLocalMarket === 'all' ? t.directory.allMarketsInCity : selectedLocalMarket}
                    </div>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                      openSection === 'markets' ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {openSection === 'markets' && (
                  <div className="px-3 pb-3 pt-1.5 border-t border-slate-200/80 dark:border-slate-800 space-y-1 bg-white dark:bg-slate-950">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectLocalMarket(activeCityForMarkets.id, 'all');
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium text-start border transition-colors flex items-center justify-between ${
                        selectedCity === activeCityForMarkets.id && selectedLocalMarket === 'all'
                          ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700'
                          : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <span>{t.directory.allMarketsInCity}</span>
                    </button>
                    {activeCityForMarkets.famousMarkets.map((marketEn, idx) => {
                      const marketLabel =
                        language === 'ur'
                          ? activeCityForMarkets.famousMarketsUr[idx] ?? marketEn
                          : marketEn;
                      const active =
                        selectedCity === activeCityForMarkets.id &&
                        selectedLocalMarket === marketEn;
                      return (
                        <button
                          key={marketEn}
                          type="button"
                          onClick={() => {
                            onSelectLocalMarket(activeCityForMarkets.id, marketEn);
                            setMobileMenuOpen(false);
                          }}
                          className={`w-full min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium text-start border transition-colors flex items-center justify-between ${
                            active
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                          }`}
                        >
                          <span>{marketLabel}</span>
                          {active && <Check className="w-3.5 h-3.5" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* 3. Business Categories Dropdown */}
              <section
                aria-label={t.nav.categoriesHeading}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleSection('categories')}
                  aria-expanded={openSection === 'categories'}
                  className="w-full min-h-[44px] px-3.5 py-2.5 flex items-center justify-between gap-2 text-start hover:bg-slate-100/70 dark:hover:bg-slate-800/60 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>{t.nav.categoriesHeading}</span>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {selectedCategory === 'all'
                        ? t.directory.allCategories
                        : (() => {
                            const found = categories.find((c) => c.id === selectedCategory);
                            return found ? (language === 'ur' ? found.labelUr : found.label) : selectedCategory;
                          })()}
                    </div>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                      openSection === 'categories' ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {openSection === 'categories' && (
                  <div className="px-3 pb-3 pt-1.5 border-t border-slate-200/80 dark:border-slate-800 grid grid-cols-1 gap-1 max-h-60 overflow-y-auto bg-white dark:bg-slate-950">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectCategory('all');
                        setMobileMenuOpen(false);
                      }}
                      className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium text-start border flex items-center justify-between ${
                        selectedCategory === 'all'
                          ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-slate-900 dark:border-white'
                          : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <span>{t.directory.allCategories}</span>
                      {selectedCategory === 'all' && <Check className="w-3.5 h-3.5" />}
                    </button>
                    {categories.map((cat) => {
                      const active = selectedCategory === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => {
                            onSelectCategory(cat.id);
                            setMobileMenuOpen(false);
                          }}
                          className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium text-start border flex items-center justify-between ${
                            active
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                          }`}
                        >
                          <span>{language === 'ur' ? cat.labelUr : cat.label}</span>
                          {active && <Check className="w-3.5 h-3.5" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* 4. Products Dropdown */}
              <section
                aria-label={t.nav.productsHeading}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleSection('products')}
                  aria-expanded={openSection === 'products'}
                  className="w-full min-h-[44px] px-3.5 py-2.5 flex items-center justify-between gap-2 text-start hover:bg-slate-100/70 dark:hover:bg-slate-800/60 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                      <Package className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>{t.nav.productsHeading}</span>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {search.trim() ? search.trim() : `${uniqueProducts.length} items`}
                    </div>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                      openSection === 'products' ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {openSection === 'products' && (
                  <div className="px-3 pb-3 pt-1.5 border-t border-slate-200/80 dark:border-slate-800 space-y-1 max-h-64 overflow-y-auto bg-white dark:bg-slate-950">
                    {uniqueProducts.map((prod) => {
                      const label = language === 'ur' ? prod.productNameUr : prod.productName;
                      const active =
                        search.trim().toLowerCase() === prod.productName.toLowerCase() ||
                        search.trim().toLowerCase() === prod.productNameUr.toLowerCase();
                      return (
                        <button
                          key={prod.productKey}
                          type="button"
                          onClick={() => {
                            onSelectProduct(label, 'all');
                            setMobileMenuOpen(false);
                          }}
                          className={`w-full px-3 py-2 rounded-lg text-xs text-start border transition-colors flex items-center justify-between gap-2 ${
                            active
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-800'
                          }`}
                        >
                          <span className="font-medium leading-snug">{label}</span>
                          <span
                            className={`text-[10px] font-mono-tabular shrink-0 ${
                              active ? 'text-emerald-100' : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            {prod.minPrice === prod.maxPrice
                              ? `PKR ${prod.minPrice.toLocaleString()}`
                              : `PKR ${prod.minPrice.toLocaleString()}–${prod.maxPrice.toLocaleString()}`}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>

            <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetFilters();
                  setMobileMenuOpen(false);
                }}
                className="min-h-[40px] px-3 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
              >
                {t.directory.clearFilters}
              </button>
              <button
                type="button"
                onClick={() => {
                  onNavigate('directory');
                  setMobileMenuOpen(false);
                }}
                className={`flex-1 min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold text-white ${accentBgClass}`}
              >
                {t.nav.viewDirectory}
              </button>
            </div>
          </aside>
        </div>
      )}

      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 grid grid-cols-4 items-center"
      >
        {navItems.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`h-full flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium whitespace-nowrap transition-colors ${
                isActive
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {item.icon}
              <span className="truncate max-w-[92px] px-0.5">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
