import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Globe,
  MapPin,
  Moon,
  RotateCcw,
  Search,
  Star,
  Sun,
  Tag,
  X,
} from 'lucide-react';
import type { TranslationBundle } from '../data/i18n';
import { CITY_PROFILES, DEFAULT_PRODUCTS, HUB_SLIDES } from '../data/seedData';
import type {
  Language,
  PilotConfig,
  PriceBand,
  RankedShop,
} from '../types/ring';
import {
  compareProductOffers,
  getProductAutofillSuggestions,
  rankShops,
} from '../utils/merit';

interface ShopperDirectoryProps {
  config: PilotConfig;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onSelectShop: (shop: RankedShop) => void;
  onJumpToQrSimulator: () => void;
  search: string;
  onChangeSearch: (value: string) => void;
  selectedCity: string;
  onChangeCity: (city: string) => void;
  selectedLocalMarket: string;
  onChangeLocalMarket: (market: string) => void;
  selectedCategory: string;
  onChangeCategory: (categoryId: string) => void;
  selectedPrice: 'all' | PriceBand;
  onChangePrice: (price: 'all' | PriceBand) => void;
  minRating: number;
  onChangeMinRating: (rating: number) => void;
  minBudgetPkr: string;
  onChangeMinBudgetPkr: (value: string) => void;
  maxBudgetPkr: string;
  onChangeMaxBudgetPkr: (value: string) => void;
  onResetFilters: () => void;
  t: TranslationBundle;
  accentClasses: {
    bg: string;
    bgSoft: string;
    text: string;
    border: string;
    ring: string;
    bar: string;
  };
}

export const ShopperDirectory: React.FC<ShopperDirectoryProps> = ({
  config,
  language,
  onChangeLanguage,
  darkMode,
  onToggleDarkMode,
  onSelectShop,
  onJumpToQrSimulator,
  search,
  onChangeSearch,
  selectedCity,
  onChangeCity,
  selectedLocalMarket,
  onChangeLocalMarket,
  selectedCategory,
  onChangeCategory,
  selectedPrice,
  onChangePrice,
  minRating,
  onChangeMinRating,
  minBudgetPkr,
  onChangeMinBudgetPkr,
  maxBudgetPkr,
  onChangeMaxBudgetPkr,
  onResetFilters,
  t,
  accentClasses,
}) => {
  const [productMode, setProductMode] = useState<'all' | 'competing' | 'unique'>('competing');

  const [searchFocused, setSearchFocused] = useState(false);
  const [autofillIndex, setAutofillIndex] = useState(-1);

  const [slideIndex, setSlideIndex] = useState(0);
  const [carouselPaused, setCarouselPaused] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (carouselPaused) return;
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % HUB_SLIDES.length);
    }, 5200);
    return () => clearInterval(timer);
  }, [carouselPaused]);

  const handleCitySelect = (city: string) => {
    onChangeCity(city);
    if (city !== 'all') {
      const idx = HUB_SLIDES.findIndex((s) => s.city === city);
      if (idx !== -1) setSlideIndex(idx);
    }
  };

  useEffect(() => {
    if (selectedCity !== 'all') {
      const idx = HUB_SLIDES.findIndex((s) => s.city === selectedCity);
      if (idx !== -1) setSlideIndex(idx);
    }
  }, [selectedCity]);

  const parsedMinBudget = useMemo(() => {
    const trimmed = minBudgetPkr.trim();
    if (!trimmed) return null;
    const n = Number(trimmed);
    return Number.isFinite(n) && n >= 0 ? n : null;
  }, [minBudgetPkr]);

  const parsedMaxBudget = useMemo(() => {
    const trimmed = maxBudgetPkr.trim();
    if (!trimmed) return null;
    const n = Number(trimmed);
    return Number.isFinite(n) && n >= 0 ? n : null;
  }, [maxBudgetPkr]);

  const rankedShops = useMemo(
    () => rankShops(config.shops, config.weights),
    [config.shops, config.weights],
  );

  const activeCityProfile = useMemo(
    () => (selectedCity === 'all' ? null : CITY_PROFILES.find((c) => c.id === selectedCity) ?? null),
    [selectedCity],
  );

  const autofillSuggestions = useMemo(
    () => getProductAutofillSuggestions(DEFAULT_PRODUCTS, config.categories, search, language, 6),
    [config.categories, search, language],
  );

  useEffect(() => {
    setAutofillIndex(-1);
  }, [search]);

  const demoCornerShops = useMemo(() => {
    const cityPool =
      selectedCity === 'all'
        ? rankedShops
        : rankedShops.filter((s) => s.city.toLowerCase() === selectedCity.toLowerCase());
    const pool = cityPool.length >= 4 ? cityPool : rankedShops;
    return pool.slice(0, 4);
  }, [rankedShops, selectedCity]);

  const hasActiveNarrowFilter =
    Boolean(search.trim()) ||
    selectedCity !== 'all' ||
    selectedLocalMarket !== 'all' ||
    selectedCategory !== 'all' ||
    selectedPrice !== 'all' ||
    minRating > 1.0 ||
    parsedMinBudget !== null ||
    parsedMaxBudget !== null;

  const productGroups = useMemo(
    () =>
      compareProductOffers(DEFAULT_PRODUCTS, rankedShops, {
        query: search,
        city: selectedCity,
        localMarket: selectedLocalMarket,
        categoryId: selectedCategory,
        priceBand: selectedPrice,
        minRating,
        minBudgetPkr: parsedMinBudget,
        maxBudgetPkr: parsedMaxBudget,
        mode: hasActiveNarrowFilter ? 'all' : productMode,
      }),
    [
      rankedShops,
      search,
      selectedCity,
      selectedLocalMarket,
      selectedCategory,
      selectedPrice,
      minRating,
      parsedMinBudget,
      parsedMaxBudget,
      hasActiveNarrowFilter,
      productMode,
    ],
  );

  const visibleProductGroups = useMemo(() => {
    if (hasActiveNarrowFilter) {
      return productGroups;
    }
    return productGroups.slice(0, 6);
  }, [productGroups, hasActiveNarrowFilter]);

  const categoryCounts = useMemo(() => {
    const pool =
      selectedCity === 'all'
        ? rankedShops
        : rankedShops.filter((s) => s.city.toLowerCase() === selectedCity.toLowerCase());
    const map: Record<string, number> = { all: pool.length };
    for (const s of pool) {
      map[s.categoryId] = (map[s.categoryId] ?? 0) + 1;
    }
    return map;
  }, [rankedShops, selectedCity]);

  const getCategoryLabel = (catId: string) => {
    const cat = config.categories.find((c) => c.id === catId);
    if (!cat) return catId;
    return language === 'ur' ? cat.labelUr : cat.label;
  };

  const getShopName = (shop: RankedShop) => (language === 'ur' ? shop.nameUr : shop.name);
  const activeSlide = HUB_SLIDES[slideIndex] ?? HUB_SLIDES[0];

  const handleSelectSuggestion = (productName: string) => {
    onChangeSearch(productName);
    setSearchFocused(false);
    setAutofillIndex(-1);
  };

  return (
    <div className="space-y-7 animate-ring-enter">
      {/* Top Controls Bar: Market Hub Subtitle, Language & Theme */}
      <div className="flex flex-wrap items-center justify-between gap-3 py-1.5 border-b border-slate-200 dark:border-slate-800">
        <div className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300">
          {t.governance.hubSubtitle}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Language selector"
            className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
          >
            <Globe className="w-3.5 h-3.5 text-slate-500 mx-1.5 hidden sm:block" />
            {(
              [
                { code: 'en', label: 'EN' },
                { code: 'ur', label: 'اردو' },
              ] as const
            ).map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => onChangeLanguage(lang.code)}
                className={`min-h-[34px] px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  language === lang.code
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Borderless Background Slideshow Hero Above Cities & Categories */}
      <section
        className="relative rounded-2xl overflow-hidden bg-slate-900 min-h-[300px] sm:min-h-[350px] flex flex-col justify-between"
        onMouseEnter={() => setCarouselPaused(true)}
        onMouseLeave={() => setCarouselPaused(false)}
        aria-roledescription="carousel"
        aria-label="Pakistani Bazaar Roundabout Background Slideshow"
      >
        {!failedImages[activeSlide.id] ? (
          <img
            key={activeSlide.id}
            src={activeSlide.image}
            alt={activeSlide.title}
            referrerPolicy="no-referrer"
            onError={() => setFailedImages((p) => ({ ...p, [activeSlide.id]: true }))}
            className="absolute inset-0 w-full h-full object-cover transition-opacity duration-500"
          />
        ) : (
          <div className="absolute inset-0 bg-slate-900" />
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/55 to-slate-950/40 pointer-events-none" />

        {/* Top Slide Bar */}
        <div className="relative z-10 p-5 sm:px-8 sm:pt-6 flex items-center justify-between gap-3">
          <div className="text-xs font-mono-tabular font-semibold text-amber-300 tracking-wide">
            {slideIndex + 1} / {HUB_SLIDES.length} ·{' '}
            {language === 'ur' ? activeSlide.titleUr : activeSlide.title}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label="Previous bazaar landmark slide"
              onClick={() =>
                setSlideIndex((prev) => (prev - 1 + HUB_SLIDES.length) % HUB_SLIDES.length)
              }
              className="min-h-[36px] min-w-[36px] rounded-lg bg-slate-950/65 hover:bg-slate-950 text-white flex items-center justify-center"
            >
              <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
            </button>
            <button
              type="button"
              aria-label="Next bazaar landmark slide"
              onClick={() => setSlideIndex((prev) => (prev + 1) % HUB_SLIDES.length)}
              className="min-h-[36px] min-w-[36px] rounded-lg bg-slate-950/65 hover:bg-slate-950 text-white flex items-center justify-center"
            >
              <ChevronRight className="w-4 h-4 rtl:rotate-180" />
            </button>
          </div>
        </div>

        {/* Hero Copy Overlay + Corner Demo Pictures Box (Mobile & Desktop) */}
        <div className="relative z-10 p-4 sm:px-8 sm:pb-7 flex flex-col gap-4 text-white">
          <div className="max-w-2xl space-y-2">
            <div className="text-xs sm:text-sm font-medium text-emerald-300">
              {language === 'ur' ? activeSlide.landmarkUr : activeSlide.landmark}
            </div>
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight leading-tight rtl:leading-[1.85] [text-wrap:balance]">
              {config.platformTitle} —{' '}
              {activeCityProfile
                ? language === 'ur'
                  ? activeCityProfile.nameUr
                  : activeCityProfile.name
                : 'Pakistan'}{' '}
              {t.directory.heroTitleSuffix}
            </h1>
            <p className="text-xs sm:text-base text-slate-200 leading-relaxed">
              {t.directory.heroSubtitle}
            </p>
          </div>

          <div className="flex items-end justify-between gap-3">
            <div className="flex flex-col items-start gap-2.5 min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Select landmark slide">
                {HUB_SLIDES.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === slideIndex}
                    aria-label={`View ${s.title}`}
                    onClick={() => {
                      setSlideIndex(idx);
                      if (s.city !== 'Pakistan') {
                        handleCitySelect(s.city);
                      }
                    }}
                    className={`px-2 py-1 rounded text-[11px] font-medium transition-colors ${
                      idx === slideIndex
                        ? 'bg-emerald-500 text-white'
                        : 'bg-slate-950/60 text-slate-200 hover:bg-slate-800/85'
                    }`}
                  >
                    {s.city}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={onJumpToQrSimulator}
                className={`min-h-[40px] px-3.5 py-2 text-xs sm:text-sm font-medium text-white rounded-xl transition-colors flex items-center gap-2 whitespace-nowrap ${accentClasses.bg}`}
              >
                <span>{t.directory.openQrSmsCta}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </button>
            </div>

            {/* Small Corner Demo Pictures Area (visible on both Mobile & PC) */}
            {demoCornerShops.length > 0 && (
              <div
                aria-label={t.directory.demoPicturesLabel}
                className="w-[106px] sm:w-[152px] shrink-0 rounded-xl bg-slate-950/75 backdrop-blur-md p-1.5 border border-white/15 shadow-lg"
              >
                <div className="grid grid-cols-2 gap-1">
                  {demoCornerShops.map((shop) => (
                    <button
                      key={`demo-corner-${shop.id}`}
                      type="button"
                      onClick={() => onSelectShop(shop)}
                      aria-label={`Preview ${getShopName(shop)}`}
                      title={getShopName(shop)}
                      className="group relative aspect-square rounded-md overflow-hidden bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                    >
                      <img
                        src={shop.image}
                        alt={getShopName(shop)}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                    </button>
                  ))}
                </div>
                <div className="mt-1 text-[10px] font-medium text-center text-slate-200 truncate">
                  {t.directory.demoPicturesLabel}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Editorial Statement Below Pic Slides with Bold Emphasis */}
      <section aria-label="RING Bazaar Promise" className="px-1 py-1 text-center">
        <p className="font-editorial text-xl sm:text-2xl md:text-[26px] text-slate-800 dark:text-slate-200 leading-snug max-w-4xl mx-auto">
          {language === 'ur' ? (
            <>
              <strong className="font-bold text-slate-950 dark:text-white">وقت بچائیں</strong>،{' '}
              <strong className="font-bold text-emerald-700 dark:text-emerald-400">بہترین معیار</strong>{' '}
              پائیں —{' '}
              <strong className="font-bold text-emerald-700 dark:text-emerald-400">مناسب قیمت</strong>{' '}
              والے{' '}
              <strong className="font-bold text-slate-950 dark:text-white">دیانتدار دکاندار</strong>{' '}
              گاہکوں کے حقدار ہیں
            </>
          ) : (
            <>
              <strong className="font-bold text-slate-950 dark:text-white">Save time</strong>, find the{' '}
              <strong className="font-bold text-emerald-700 dark:text-emerald-400">best</strong> —{' '}
              <strong className="font-bold text-slate-950 dark:text-white">honest sellers</strong> at{' '}
              <strong className="font-bold text-emerald-700 dark:text-emerald-400">fair prices</strong>{' '}
              deserve your business
            </>
          )}
        </p>
      </section>

      {/* Cities Dropdown, Categories Dropdown, Autofill Search, Decimal Seller Rating & PKR Budget Range */}
      <section
        aria-label="Cities and Categories Filters"
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3.5"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search Input with Live Product Autofill */}
          <div className="md:col-span-4 relative">
            <Search className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <label htmlFor="directory-search" className="sr-only">
              {t.directory.searchPlaceholder}
            </label>
            <input
              id="directory-search"
              type="search"
              role="combobox"
              aria-expanded={searchFocused && autofillSuggestions.length > 0}
              aria-controls="product-autofill-listbox"
              aria-autocomplete="list"
              value={search}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              onChange={(e) => {
                onChangeSearch(e.target.value);
                setSearchFocused(true);
              }}
              onKeyDown={(e) => {
                if (!autofillSuggestions.length) return;
                if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  setAutofillIndex((prev) => (prev + 1) % autofillSuggestions.length);
                } else if (e.key === 'ArrowUp') {
                  e.preventDefault();
                  setAutofillIndex((prev) =>
                    prev <= 0 ? autofillSuggestions.length - 1 : prev - 1,
                  );
                } else if (e.key === 'Enter' && autofillIndex >= 0) {
                  e.preventDefault();
                  const chosen = autofillSuggestions[autofillIndex];
                  if (chosen) {
                    handleSelectSuggestion(
                      language === 'ur' ? chosen.productNameUr : chosen.productName,
                    );
                  }
                } else if (e.key === 'Escape') {
                  setSearchFocused(false);
                }
              }}
              placeholder={t.directory.searchPlaceholder}
              className="w-full min-h-[44px] ps-10 pe-4 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />

            {searchFocused && search.trim().length > 0 && autofillSuggestions.length > 0 && (
              <div
                id="product-autofill-listbox"
                role="listbox"
                aria-label={t.directory.autofillHeading}
                className="absolute left-0 right-0 top-full mt-1.5 z-30 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl overflow-hidden"
              >
                <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
                  {t.directory.autofillHeading}
                </div>
                {autofillSuggestions.map((item, idx) => {
                  const label = language === 'ur' ? item.productNameUr : item.productName;
                  const active = idx === autofillIndex;
                  return (
                    <button
                      key={item.productKey}
                      type="button"
                      role="option"
                      aria-selected={active}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        handleSelectSuggestion(label);
                      }}
                      className={`w-full text-start px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs border-b last:border-b-0 border-slate-100 dark:border-slate-800 transition-colors ${
                        active
                          ? 'bg-emerald-50 dark:bg-emerald-950/50'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/70'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="font-semibold text-slate-950 dark:text-white truncate">
                          {label}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {item.categoryLabel} · {item.offerCount}{' '}
                          {language === 'en' && item.offerCount === 1 ? 'seller' : t.directory.sellersLabel}
                        </div>
                      </div>
                      <span className="text-[11px] font-mono-tabular font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
                        {item.minPricePkr === item.maxPricePkr
                          ? `PKR ${item.minPricePkr.toLocaleString()}`
                          : `PKR ${item.minPricePkr.toLocaleString()}–${item.maxPricePkr.toLocaleString()}`}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Cities Dropdown */}
          <div className="md:col-span-3">
            <label htmlFor="filter-city-select" className="sr-only">
              {t.directory.citySelectLabel}
            </label>
            <select
              id="filter-city-select"
              value={selectedCity}
              onChange={(e) => handleCitySelect(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 text-sm font-medium rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="all">{t.directory.allCities}</option>
              {CITY_PROFILES.map((city) => (
                <option key={city.id} value={city.id}>
                  {language === 'ur' ? city.nameUr : city.name}
                </option>
              ))}
            </select>
          </div>

          {/* Categories Dropdown */}
          <div className="md:col-span-3">
            <label htmlFor="filter-category-select" className="sr-only">
              {t.directory.categorySelectLabel}
            </label>
            <select
              id="filter-category-select"
              value={selectedCategory}
              onChange={(e) => onChangeCategory(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 text-sm font-medium rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="all">
                {t.directory.allCategories} ({categoryCounts.all ?? 0})
              </option>
              {config.categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {language === 'ur' ? cat.labelUr : cat.label} ({categoryCounts[cat.id] ?? 0})
                </option>
              ))}
            </select>
          </div>

          {/* Price Band Dropdown */}
          <div className="md:col-span-2">
            <label htmlFor="filter-price-select" className="sr-only">
              {t.directory.priceSelectLabel}
            </label>
            <select
              id="filter-price-select"
              value={selectedPrice}
              onChange={(e) => onChangePrice(e.target.value as 'all' | PriceBand)}
              className="w-full min-h-[44px] px-3 py-2 text-sm font-medium rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="all">{t.directory.allPrices}</option>
              <option value="$">{t.directory.budgetPrice}</option>
              <option value="$$">{t.directory.fairPrice}</option>
              <option value="$$$">{t.directory.premiumPrice}</option>
            </select>
          </div>
        </div>

        {/* Decimal Seller Rating (1.0 - 5.0) & PKR Budget Range Row */}
        <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-center">
          {/* Seller Rating Selector (1.0 - 5.0 with .1 decimal steps) */}
          <div className="lg:col-span-6 flex flex-wrap items-center gap-3">
            <label
              htmlFor="filter-min-rating"
              className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 whitespace-nowrap"
            >
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              <span>{t.directory.minRatingLabel}:</span>
              <span className="font-mono-tabular font-bold text-slate-950 dark:text-white min-w-[54px]">
                {minRating <= 1 ? t.directory.anyRating : `${minRating.toFixed(1)}★+`}
              </span>
            </label>

            <input
              id="filter-min-rating"
              type="range"
              min="1"
              max="5"
              step="0.1"
              value={minRating}
              onChange={(e) => onChangeMinRating(Number(e.target.value))}
              aria-label={`${t.directory.minRatingLabel} (1.0 to 5.0)`}
              className="flex-1 min-w-[110px] accent-emerald-600 cursor-pointer"
            />

            <div className="flex items-center gap-1">
              {[1.0, 4.0, 4.5, 4.7, 4.9].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => onChangeMinRating(val)}
                  className={`min-h-[30px] px-2 py-0.5 rounded-md text-[11px] font-mono-tabular font-medium border transition-colors ${
                    Math.abs(minRating - val) < 0.05
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {val === 1.0 ? 'All' : `${val.toFixed(1)}+`}
                </button>
              ))}
            </div>
          </div>

          {/* Budget Range in PKR */}
          <div className="lg:col-span-6 flex flex-wrap items-center gap-2 lg:justify-end">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 whitespace-nowrap">
              {t.directory.budgetRangeLabel}:
            </span>
            <div className="flex items-center gap-1.5">
              <label htmlFor="filter-budget-min" className="sr-only">
                {t.directory.minPkrPlaceholder}
              </label>
              <input
                id="filter-budget-min"
                type="number"
                min="0"
                step="100"
                value={minBudgetPkr}
                onChange={(e) => onChangeMinBudgetPkr(e.target.value)}
                placeholder={t.directory.minPkrPlaceholder}
                className="w-28 min-h-[36px] px-2.5 py-1 text-xs font-mono-tabular rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <span aria-hidden="true" className="text-slate-400 text-xs">
                –
              </span>
              <label htmlFor="filter-budget-max" className="sr-only">
                {t.directory.maxPkrPlaceholder}
              </label>
              <input
                id="filter-budget-max"
                type="number"
                min="0"
                step="100"
                value={maxBudgetPkr}
                onChange={(e) => onChangeMaxBudgetPkr(e.target.value)}
                placeholder={t.directory.maxPkrPlaceholder}
                className="w-28 min-h-[36px] px-2.5 py-1 text-xs font-mono-tabular rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {hasActiveNarrowFilter && (
              <button
                type="button"
                onClick={onResetFilters}
                className="min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{t.directory.clearFilters}</span>
              </button>
            )}
          </div>
        </div>

        {/* Compact City Markets & Tradition Selector (only when a specific city is selected) */}
        {activeCityProfile && (
          <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs text-slate-600 dark:text-slate-300">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                <MapPin className="w-3.5 h-3.5" />
                {language === 'ur' ? activeCityProfile.roundaboutNameUr : activeCityProfile.roundaboutName}
              </span>
              <span>
                <strong>{t.directory.traditionLabel}:</strong>{' '}
                {language === 'ur' ? activeCityProfile.traditionTitleUr : activeCityProfile.traditionTitle}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-semibold text-slate-700 dark:text-slate-200 me-1">
                {t.directory.localMarkets}:
              </span>
              <button
                type="button"
                onClick={() => onChangeLocalMarket('all')}
                className={`min-h-[28px] px-2.5 py-0.5 rounded-md border text-[11px] font-medium transition-colors ${
                  selectedLocalMarket === 'all'
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-slate-900 dark:border-white'
                    : 'bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                {t.directory.allMarketsInCity}
              </button>
              {activeCityProfile.famousMarkets.map((marketEn, idx) => {
                const label =
                  language === 'ur' ? activeCityProfile.famousMarketsUr[idx] ?? marketEn : marketEn;
                const active = selectedLocalMarket === marketEn;
                return (
                  <button
                    key={marketEn}
                    type="button"
                    onClick={() => onChangeLocalMarket(active ? 'all' : marketEn)}
                    className={`min-h-[28px] px-2.5 py-0.5 rounded-md border text-[11px] font-medium transition-colors ${
                      active
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {!activeCityProfile && selectedLocalMarket !== 'all' && (
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 text-xs">
            <span className="font-medium text-slate-700 dark:text-slate-300">
              {t.directory.localMarketSelectLabel}: {selectedLocalMarket}
            </span>
            <button
              type="button"
              onClick={() => onChangeLocalMarket('all')}
              className="p-0.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
              aria-label="Clear local market filter"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </section>

      {/* Product Price & Customer Quality Comparison (5 Competing Niches + 7 Unique Products) */}
      <section
        aria-label={t.directory.compareTitle}
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-950 dark:text-white flex items-center gap-2">
              <Tag className={`w-4 h-4 ${accentClasses.text}`} />
              <span>{t.directory.compareTitle}</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              {t.directory.compareSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 max-w-full">
            {!hasActiveNarrowFilter && (
              <div
                role="tablist"
                aria-label="Product comparison filter"
                className="flex flex-wrap gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 p-1 max-w-full"
              >
                {(
                  [
                    { id: 'competing', label: t.directory.compareCompetingTab },
                    { id: 'unique', label: t.directory.compareUniqueTab },
                    { id: 'all', label: t.directory.compareAllTab },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={productMode === tab.id}
                    onClick={() => setProductMode(tab.id)}
                    className={`min-h-[34px] px-2.5 sm:px-3 py-1 text-[11px] sm:text-xs font-medium rounded-md transition-colors ${
                      productMode === tab.id
                        ? 'bg-white dark:bg-slate-900 text-slate-950 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Quick Niche Lookup Links */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-slate-500 dark:text-slate-400 font-medium me-1">Quick compare:</span>
          {[
            { label: 'Watch', query: 'watch' },
            { label: 'Chappal', query: 'chappal' },
            { label: 'Winter Khaddar', query: 'khaddar' },
            { label: 'Wild Honey', query: 'honey' },
            { label: 'Earbuds & Charger', query: 'earbuds' },
          ].map((item) => (
            <button
              key={item.query}
              type="button"
              onClick={() => onChangeSearch(search.toLowerCase() === item.query ? '' : item.query)}
              className={`min-h-[30px] px-2.5 py-1 rounded-md border transition-colors ${
                search.trim().toLowerCase() === item.query
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-slate-900 dark:border-white'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              {item.label}
            </button>
          ))}
          {search.trim() && (
            <button
              type="button"
              onClick={() => onChangeSearch('')}
              className="min-h-[30px] px-2.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-400 underline"
            >
              {t.directory.clearFilters}
            </button>
          )}
        </div>

        {visibleProductGroups.length === 0 ? (
          <div className="py-8 text-center space-y-3">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {t.directory.noResults}
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="min-h-[40px] px-4 py-2 text-xs sm:text-sm font-medium rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-950"
            >
              {t.directory.clearFilters}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {visibleProductGroups.map((group) => (
              <div
                key={group.productKey}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm sm:text-base font-bold text-slate-950 dark:text-white">
                        {language === 'ur' ? group.productNameUr : group.productName}
                      </h3>
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {group.isUnique
                          ? t.directory.uniqueItem
                          : `${group.offers.length} Competing Sellers`}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {getCategoryLabel(group.categoryId)}
                    </div>
                  </div>

                  <div className="text-xs sm:text-sm font-mono-tabular font-bold text-slate-900 dark:text-white">
                    {group.minPricePkr === group.maxPricePkr
                      ? `PKR ${group.minPricePkr.toLocaleString()}`
                      : `PKR ${group.minPricePkr.toLocaleString()} – ${group.maxPricePkr.toLocaleString()}`}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {group.offers.map((offer) => (
                    <button
                      key={offer.id}
                      type="button"
                      onClick={() => onSelectShop(offer.shop)}
                      className="text-start p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-emerald-400 dark:hover:border-emerald-600 transition-colors flex flex-col justify-between gap-2"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-slate-950 dark:text-white truncate">
                            {getShopName(offer.shop)}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            {offer.shop.city} · {offer.shop.localArea}
                          </div>
                        </div>
                        <div className="text-end shrink-0">
                          <div className="text-sm font-bold font-mono-tabular text-emerald-700 dark:text-emerald-400">
                            PKR {offer.pricePkr.toLocaleString()}
                          </div>
                          <div className="text-[11px] font-mono-tabular text-amber-600 dark:text-amber-400 flex items-center justify-end gap-1">
                            <Star className="w-3 h-3 fill-current" />
                            <span>
                              {offer.qualityScore.toFixed(1)} ({offer.experienceCount})
                            </span>
                          </div>
                        </div>
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {language === 'ur' ? offer.experienceSummaryUr : offer.experienceSummary}
                      </p>

                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium">
                        {offer.isHighestQuality && (
                          <span className="text-emerald-700 dark:text-emerald-400">
                            {t.directory.topQuality}
                          </span>
                        )}
                        {offer.isLowestPrice && (
                          <span className="text-blue-700 dark:text-blue-400">
                            {t.directory.lowestPrice}
                          </span>
                        )}
                        <span className="text-slate-400 ms-auto">
                          {offer.experienceCount} {t.directory.buyerExperiences} →
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
