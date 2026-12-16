import type {
  BazaarCategory,
  Language,
  MeritBreakdown,
  MeritWeights,
  PilotConfig,
  PilotKpis,
  PriceBand,
  ProductOffer,
  RankedShop,
  ReviewItem,
  Shop,
} from '../types/ring';

export function normalizeWeights(weights: MeritWeights): MeritWeights {
  const total =
    Math.max(0, weights.verifiedRating) +
    Math.max(0, weights.reviewVolume) +
    Math.max(0, weights.priceAccuracy) +
    Math.max(0, weights.disputeFreeBonus);

  if (total === 0) {
    return {
      verifiedRating: 0.4,
      reviewVolume: 0.2,
      priceAccuracy: 0.25,
      disputeFreeBonus: 0.15,
    };
  }

  return {
    verifiedRating: Math.max(0, weights.verifiedRating) / total,
    reviewVolume: Math.max(0, weights.reviewVolume) / total,
    priceAccuracy: Math.max(0, weights.priceAccuracy) / total,
    disputeFreeBonus: Math.max(0, weights.disputeFreeBonus) / total,
  };
}

export function calculateMeritScore(
  shop: Shop,
  weights: MeritWeights,
  maxReviewVolume = 150,
): MeritBreakdown {
  const norm = normalizeWeights(weights);

  const clampedRating = Math.min(5, Math.max(0, shop.rating));
  const ratingNorm = (clampedRating / 5) * (shop.verified ? 1 : 0.85);

  const safeMax = Math.max(10, maxReviewVolume);
  const volumeNorm = Math.min(
    1,
    Math.log10(Math.max(0, shop.reviewCount) + 1) / Math.log10(safeMax + 1),
  );

  const priceNorm = Math.min(100, Math.max(0, shop.priceAccuracyPct)) / 100;
  const disputeNorm = Math.max(0, 1 - Math.max(0, shop.disputeCount) * 0.25);

  const ratingComponent = ratingNorm * norm.verifiedRating * 100;
  const volumeComponent = volumeNorm * norm.reviewVolume * 100;
  const priceAccuracyComponent = priceNorm * norm.priceAccuracy * 100;
  const disputeFreeComponent = disputeNorm * norm.disputeFreeBonus * 100;

  const totalScore =
    Math.round(
      (ratingComponent + volumeComponent + priceAccuracyComponent + disputeFreeComponent) * 10,
    ) / 10;

  return {
    totalScore: Math.min(100, Math.max(0, totalScore)),
    ratingComponent: Math.round(ratingComponent * 10) / 10,
    volumeComponent: Math.round(volumeComponent * 10) / 10,
    priceAccuracyComponent: Math.round(priceAccuracyComponent * 10) / 10,
    disputeFreeComponent: Math.round(disputeFreeComponent * 10) / 10,
  };
}

/**
 * Option B Social Enterprise Governance:
 * Ranks shops purely on merit signals. `isEmergingSpotlight` NEVER alters rank order.
 */
export function rankShops(shops: Shop[], weights: MeritWeights): RankedShop[] {
  const maxVolume = Math.max(50, ...shops.map((s) => s.reviewCount));

  const scored = shops.map((shop) => ({
    ...shop,
    merit: calculateMeritScore(shop, weights, maxVolume),
  }));

  scored.sort((a, b) => {
    if (b.merit.totalScore !== a.merit.totalScore) {
      return b.merit.totalScore - a.merit.totalScore;
    }
    if (a.verified !== b.verified) {
      return a.verified ? -1 : 1;
    }
    if (b.reviewCount !== a.reviewCount) {
      return b.reviewCount - a.reviewCount;
    }
    return a.id.localeCompare(b.id);
  });

  return scored.map((shop, idx) => ({
    ...shop,
    rank: idx + 1,
  }));
}

const SMS_KEYWORD_SYNONYMS: Record<string, string[]> = {
  watches: ['watch', 'watches', 'timepiece', 'clock', 'wrist', 'chronograph', 'ghari', 'گھڑی'],
  fabrics: ['fabric', 'fabrics', 'cloth', 'clothes', 'karandi', 'khaddar', 'silk', 'shawl', 'boski', 'kapra', 'kapray', 'کپڑے'],
  footwear: ['shoe', 'shoes', 'footwear', 'chappal', 'khussa', 'sandal', 'sandals', 'boot', 'boots', 'leather', 'joota', 'جوتے'],
  dryfruits: ['dryfruit', 'dryfruits', 'dry', 'fruit', 'fruits', 'nuts', 'almond', 'chalghoza', 'saffron', 'fig', 'honey', 'gur', 'میوہ', 'شہد'],
  cosmetics: ['cosmetic', 'cosmetics', 'attar', 'perfume', 'surma', 'oil', 'herbal', 'beauty', 'عطر'],
  handicrafts: ['handicraft', 'handicrafts', 'wool', 'patti', 'carpet', 'craft', 'دستکاری'],
  electronics: ['electronic', 'electronics', 'mobile', 'phone', 'solar', 'charger', 'earbuds', 'repair', 'الیکٹرانکس'],
  eyewear: ['eyewear', 'glasses', 'sunglasses', 'optical', 'opticals', 'frame', 'عینک'],
  jewelry: ['jewelry', 'silver', 'bangles', 'ring', 'aqeeq', 'چاندی', 'زیورات'],
  bags: ['bag', 'bags', 'satchel', 'backpack', 'luggage', 'travel', 'بیگ'],
};

const CITY_SYNONYMS: Array<{ city: string; terms: string[] }> = [
  { city: 'Peshawar', terms: ['peshawar', 'pew', 'پشاور', 'qissa'] },
  { city: 'Lahore', terms: ['lahore', 'lhe', 'لاہور', 'anarkali', 'liberty', 'ichhra'] },
  { city: 'Faisalabad', terms: ['faisalabad', 'fsd', 'lyallpur', 'فیصل', 'ghanta'] },
  { city: 'Islamabad', terms: ['islamabad', 'isb', 'اسلام', 'aabpara', 'margalla'] },
  { city: 'Abbottabad', terms: ['abbottabad', 'abt', 'ایبٹ', 'hazara', 'fawara'] },
];

export function parseSmsQuery(
  input: string,
  categories: BazaarCategory[],
): { matchedCategoryId: string | null; matchedCity: string | null; keyword: string } {
  const cleaned = input
    .trim()
    .toLowerCase()
    .replace(/^bazaar\s+/i, '')
    .replace(/^ring\s+/i, '');

  if (!cleaned) {
    return { matchedCategoryId: null, matchedCity: null, keyword: '' };
  }

  let matchedCity: string | null = null;
  let residual = cleaned;

  for (const entry of CITY_SYNONYMS) {
    for (const term of entry.terms) {
      if (residual.includes(term)) {
        matchedCity = entry.city;
        residual = residual.replace(term, '').trim();
        break;
      }
    }
    if (matchedCity) break;
  }

  const tokens = (residual || cleaned).split(/\s+/).filter(Boolean);
  let matchedCategoryId: string | null = null;

  for (const cat of categories) {
    const catIdLower = cat.id.toLowerCase();
    const catLabelLower = cat.label.toLowerCase();
    if (
      tokens.some((t) => catIdLower.includes(t) || catLabelLower.includes(t)) ||
      (residual || cleaned).includes(cat.labelUr)
    ) {
      matchedCategoryId = cat.id;
      break;
    }
  }

  if (!matchedCategoryId) {
    for (const [catId, synonyms] of Object.entries(SMS_KEYWORD_SYNONYMS)) {
      if (
        tokens.some((t) => synonyms.includes(t)) ||
        synonyms.some((syn) => (residual || cleaned).includes(syn))
      ) {
        if (categories.some((c) => c.id === catId)) {
          matchedCategoryId = catId;
          break;
        }
      }
    }
  }

  return { matchedCategoryId, matchedCity, keyword: residual || cleaned };
}

export function generateSmsReply(
  queryText: string,
  shops: Shop[],
  categories: BazaarCategory[],
  weights: MeritWeights,
  marketName: string,
): string {
  const trimmed = queryText.trim();
  if (!trimmed) {
    return `RING 8390 (${marketName}): Text BAZAAR followed by CITY + CATEGORY (e.g. BAZAAR LAHORE FABRICS or BAZAAR SHOES).`;
  }

  const ranked = rankShops(shops, weights);
  const { matchedCategoryId, matchedCity, keyword } = parseSmsQuery(trimmed, categories);

  let filtered = ranked;
  if (matchedCity) {
    filtered = filtered.filter((s) => s.city.toLowerCase() === matchedCity.toLowerCase());
  }

  let heading = matchedCity ? `TOP ${matchedCity.toUpperCase()} SHOPS` : 'TOP MERIT SHOPS';

  if (matchedCategoryId) {
    filtered = filtered.filter((s) => s.categoryId === matchedCategoryId);
    const cat = categories.find((c) => c.id === matchedCategoryId);
    heading = matchedCity
      ? `${matchedCity.toUpperCase()} · ${(cat?.label ?? matchedCategoryId).toUpperCase()}`
      : `TOP ${(cat?.label ?? matchedCategoryId).toUpperCase()}`;
  } else if (keyword && keyword !== 'top' && keyword !== 'all' && keyword !== 'help' && !matchedCity) {
    const byText = filtered.filter(
      (s) =>
        s.name.toLowerCase().includes(keyword) ||
        s.lane.toLowerCase().includes(keyword) ||
        s.localArea.toLowerCase().includes(keyword) ||
        s.tags.some((t) => t.toLowerCase().includes(keyword)),
    );
    if (byText.length > 0) {
      filtered = byText;
      heading = `MATCHES FOR "${keyword.toUpperCase()}"`;
    }
  }

  if (filtered.length === 0) {
    const available = categories.map((c) => c.label.split(' ')[0].toUpperCase()).join(', ');
    return `RING 8390: No verified shops found for "${trimmed}". Try BAZAAR + ${available}.`;
  }

  const top3 = filtered.slice(0, 3);
  const lines = top3.map(
    (s, idx) =>
      `${idx + 1}) ${s.name} [${s.city}] (${s.priceBand}, ${s.merit.totalScore}/100) - ${s.lane}`,
  );

  return `RING 8390 • ${heading}\n${lines.join('\n')}\nFair price & buyer-verified quality.`;
}

const GENERIC_MARKET_WORDS = new Set([
  'bazaar',
  'market',
  'road',
  'main',
  'markaz',
  'chowk',
  'old',
  'new',
  'gulberg',
]);

export function matchesLocalMarket(shop: Pick<Shop, 'localArea' | 'lane'>, localMarket: string): boolean {
  const filter = localMarket.trim().toLowerCase();
  if (!filter || filter === 'all') return true;

  const area = shop.localArea.toLowerCase();
  const lane = shop.lane.toLowerCase();
  const combined = `${area} ${lane}`;

  if (area.includes(filter) || lane.includes(filter)) return true;

  // Preserve sector codes like f-6, f-7, g-9 so Super Market (F-6) never collides with Jinnah Super (F-7)
  const sectorMatch = filter.match(/\b([a-z]-\d+)\b/);
  if (sectorMatch && !combined.includes(sectorMatch[1])) {
    return false;
  }

  const corePhrase = filter.replace(/\([^)]*\)/g, '').trim();
  if (corePhrase && combined.includes(corePhrase)) return true;

  const significantTokens = corePhrase
    .split(/\s+/)
    .map((w) => w.replace(/[^a-z0-9-]/g, ''))
    .filter((w) => w.length >= 3 && !GENERIC_MARKET_WORDS.has(w));

  if (significantTokens.length === 0) return false;
  return significantTokens.every((token) => combined.includes(token));
}

export interface ProductAutofillSuggestion {
  productKey: string;
  productName: string;
  productNameUr: string;
  categoryId: string;
  categoryLabel: string;
  minPricePkr: number;
  maxPricePkr: number;
  offerCount: number;
  isUnique: boolean;
}

export function getProductAutofillSuggestions(
  products: ProductOffer[],
  categories: BazaarCategory[],
  query: string,
  language: Language = 'en',
  limit = 6,
): ProductAutofillSuggestion[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const singularQ = q.endsWith('es') ? q.slice(0, -2) : q.endsWith('s') ? q.slice(0, -1) : q;
  const catMap = new Map(categories.map((c) => [c.id, c]));

  const grouped = new Map<string, ProductOffer[]>();
  for (const p of products) {
    const arr = grouped.get(p.productKey) ?? [];
    arr.push(p);
    grouped.set(p.productKey, arr);
  }

  const scored: Array<{ suggestion: ProductAutofillSuggestion; score: number }> = [];

  for (const [productKey, offers] of grouped.entries()) {
    const lead = offers[0];
    const cat = catMap.get(lead.categoryId);
    const categoryLabel = cat
      ? language === 'ur'
        ? cat.labelUr
        : cat.label
      : lead.categoryId;

    const nameLower = lead.productName.toLowerCase();
    const urLower = lead.productNameUr.toLowerCase();
    const catLabelEn = (cat?.label ?? lead.categoryId).toLowerCase();
    const catLabelUr = (cat?.labelUr ?? '').toLowerCase();
    const keyLower = productKey.toLowerCase();

    let matchScore = 0;
    const words = nameLower.split(/[\s/()-]+/).filter(Boolean);
    const catWords = catLabelEn.split(/[\s/()-]+/).filter(Boolean);
    if (nameLower.startsWith(q) || urLower.startsWith(q)) {
      matchScore = 100;
    } else if (words.some((w) => w.startsWith(q) || (singularQ.length >= 2 && w.startsWith(singularQ)))) {
      matchScore = 88;
    } else if (
      nameLower.includes(q) ||
      (singularQ.length >= 2 && nameLower.includes(singularQ)) ||
      urLower.includes(q) ||
      keyLower.includes(singularQ)
    ) {
      matchScore = 72;
    } else if (
      catWords.some((w) => w.startsWith(q) || (singularQ.length >= 2 && w.startsWith(singularQ))) ||
      catLabelUr.includes(q)
    ) {
      matchScore = 68;
    } else if (catLabelEn.includes(q) || (singularQ.length >= 2 && catLabelEn.includes(singularQ))) {
      matchScore = 50;
    }

    if (matchScore === 0) continue;

    // Slight boost for multi-seller competing items
    if (!lead.isUnique) matchScore += 5;

    const prices = offers.map((o) => o.pricePkr);
    scored.push({
      score: matchScore,
      suggestion: {
        productKey,
        productName: lead.productName,
        productNameUr: lead.productNameUr,
        categoryId: lead.categoryId,
        categoryLabel,
        minPricePkr: Math.min(...prices),
        maxPricePkr: Math.max(...prices),
        offerCount: offers.length,
        isUnique: lead.isUnique,
      },
    });
  }

  return scored
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return b.suggestion.offerCount - a.suggestion.offerCount;
    })
    .slice(0, limit)
    .map((x) => x.suggestion);
}

export interface ProductComparisonOffer extends ProductOffer {
  shop: RankedShop;
  isLowestPrice: boolean;
  isHighestQuality: boolean;
}

export interface ProductComparisonGroup {
  productKey: string;
  productName: string;
  productNameUr: string;
  categoryId: string;
  isUnique: boolean;
  minPricePkr: number;
  maxPricePkr: number;
  topQualityScore: number;
  offers: ProductComparisonOffer[];
}

export function compareProductOffers(
  products: ProductOffer[],
  rankedShops: RankedShop[],
  options: {
    query?: string;
    city?: string;
    localMarket?: string;
    categoryId?: string;
    priceBand?: 'all' | PriceBand;
    minRating?: number;
    minBudgetPkr?: number | null;
    maxBudgetPkr?: number | null;
    mode?: 'all' | 'competing' | 'unique';
  } = {},
): ProductComparisonGroup[] {
  const q = (options.query ?? '').trim().toLowerCase();
  const cityFilter = (options.city ?? 'all').toLowerCase();
  const localMarketFilter = options.localMarket ?? 'all';
  const catFilter = options.categoryId ?? 'all';
  const priceBandFilter = options.priceBand ?? 'all';
  const minRating = typeof options.minRating === 'number' ? options.minRating : 1;
  const minBudget = typeof options.minBudgetPkr === 'number' && !Number.isNaN(options.minBudgetPkr) ? options.minBudgetPkr : null;
  const maxBudget = typeof options.maxBudgetPkr === 'number' && !Number.isNaN(options.maxBudgetPkr) ? options.maxBudgetPkr : null;
  const mode = options.mode ?? 'all';

  const shopMap = new Map(rankedShops.map((s) => [s.id, s]));

  const baseFiltered = products.filter((p) => {
    const shop = shopMap.get(p.shopId);
    if (!shop) return false;
    if (cityFilter !== 'all' && shop.city.toLowerCase() !== cityFilter) return false;
    if (!matchesLocalMarket(shop, localMarketFilter)) return false;
    if (catFilter !== 'all' && p.categoryId !== catFilter) return false;
    if (priceBandFilter !== 'all' && shop.priceBand !== priceBandFilter) return false;
    if (minRating > 1 && shop.rating < minRating) return false;
    if (minBudget !== null && p.pricePkr < minBudget) return false;
    if (maxBudget !== null && p.pricePkr > maxBudget) return false;
    if (mode === 'competing' && p.isUnique) return false;
    if (mode === 'unique' && !p.isUnique) return false;
    return true;
  });

  const singularQ = q.endsWith('es') ? q.slice(0, -2) : q.endsWith('s') ? q.slice(0, -1) : q;

  const productMatches = !q
    ? baseFiltered
    : baseFiltered.filter(
        (p) =>
          p.productName.toLowerCase().includes(q) ||
          p.productName.toLowerCase().includes(singularQ) ||
          p.productNameUr.toLowerCase().includes(q) ||
          p.productKey.toLowerCase().includes(singularQ) ||
          p.categoryId.toLowerCase().includes(singularQ) ||
          p.experienceSummary.toLowerCase().includes(q),
      );

  const filtered =
    productMatches.length > 0 || !q
      ? productMatches
      : baseFiltered.filter((p) => {
          const shop = shopMap.get(p.shopId)!;
          return (
            shop.name.toLowerCase().includes(q) ||
            shop.city.toLowerCase().includes(q) ||
            shop.localArea.toLowerCase().includes(q) ||
            shop.tags.some((t) => t.toLowerCase().includes(singularQ))
          );
        });

  const grouped = new Map<string, Array<{ offer: ProductOffer; shop: RankedShop }>>();
  for (const offer of filtered) {
    const shop = shopMap.get(offer.shopId);
    if (!shop) continue;
    const list = grouped.get(offer.productKey) ?? [];
    list.push({ offer, shop });
    grouped.set(offer.productKey, list);
  }

  const results: ProductComparisonGroup[] = [];
  for (const [productKey, entries] of grouped.entries()) {
    const minPricePkr = Math.min(...entries.map((e) => e.offer.pricePkr));
    const maxPricePkr = Math.max(...entries.map((e) => e.offer.pricePkr));
    const topQualityScore = Math.max(...entries.map((e) => e.offer.qualityScore));

    const offers: ProductComparisonOffer[] = entries
      .map(({ offer, shop }) => ({
        ...offer,
        shop,
        isLowestPrice: offer.pricePkr === minPricePkr && entries.length > 1,
        isHighestQuality: offer.qualityScore === topQualityScore && entries.length > 1,
      }))
      .sort((a, b) => {
        if (b.qualityScore !== a.qualityScore) return b.qualityScore - a.qualityScore;
        return a.pricePkr - b.pricePkr;
      });

    const lead = offers[0];
    results.push({
      productKey,
      productName: lead.productName,
      productNameUr: lead.productNameUr,
      categoryId: lead.categoryId,
      isUnique: lead.isUnique,
      minPricePkr,
      maxPricePkr,
      topQualityScore,
      offers,
    });
  }

  return results.sort((a, b) => {
    if (a.isUnique !== b.isUnique) return a.isUnique ? 1 : -1;
    if (b.offers.length !== a.offers.length) return b.offers.length - a.offers.length;
    return b.topQualityScore - a.topQualityScore;
  });
}

export function filterShopsByDirectoryFilters(
  rankedShops: RankedShop[],
  products: ProductOffer[],
  options: {
    query?: string;
    city?: string;
    localMarket?: string;
    categoryId?: string;
    priceBand?: 'all' | PriceBand;
    minRating?: number;
    minBudgetPkr?: number | null;
    maxBudgetPkr?: number | null;
    matchingProductShopIds?: Set<string>;
  },
): RankedShop[] {
  const q = (options.query ?? '').trim().toLowerCase();
  const city = options.city ?? 'all';
  const localMarket = options.localMarket ?? 'all';
  const categoryId = options.categoryId ?? 'all';
  const priceBand = options.priceBand ?? 'all';
  const minRating = typeof options.minRating === 'number' ? options.minRating : 1;
  const minBudget = typeof options.minBudgetPkr === 'number' && !Number.isNaN(options.minBudgetPkr) ? options.minBudgetPkr : null;
  const maxBudget = typeof options.maxBudgetPkr === 'number' && !Number.isNaN(options.maxBudgetPkr) ? options.maxBudgetPkr : null;
  const hasBudgetFilter = minBudget !== null || maxBudget !== null;

  const budgetMatchingShopIds = hasBudgetFilter
    ? new Set(
        products
          .filter((p) => {
            if (minBudget !== null && p.pricePkr < minBudget) return false;
            if (maxBudget !== null && p.pricePkr > maxBudget) return false;
            return true;
          })
          .map((p) => p.shopId),
      )
    : null;

  return rankedShops.filter((shop) => {
    if (city !== 'all' && shop.city.toLowerCase() !== city.toLowerCase()) {
      return false;
    }
    if (!matchesLocalMarket(shop, localMarket)) {
      return false;
    }
    if (categoryId !== 'all' && shop.categoryId !== categoryId) {
      return false;
    }
    if (priceBand !== 'all' && shop.priceBand !== priceBand) {
      return false;
    }
    if (minRating > 1 && shop.rating < minRating) {
      return false;
    }
    if (budgetMatchingShopIds && !budgetMatchingShopIds.has(shop.id)) {
      return false;
    }
    if (!q) return true;
    return (
      Boolean(options.matchingProductShopIds?.has(shop.id)) ||
      shop.name.toLowerCase().includes(q) ||
      shop.nameUr.toLowerCase().includes(q) ||
      shop.city.toLowerCase().includes(q) ||
      shop.localArea.toLowerCase().includes(q) ||
      shop.lane.toLowerCase().includes(q) ||
      shop.landmark.toLowerCase().includes(q) ||
      shop.tradition.toLowerCase().includes(q) ||
      shop.tags.some((tag) => tag.toLowerCase().includes(q))
    );
  });
}

export function computePilotKpis(
  shops: Shop[],
  reviews: ReviewItem[],
  weights: MeritWeights,
  qrWebSessions: number,
  smsQueriesCount: number,
): PilotKpis {
  const ranked = rankShops(shops, weights);
  const verifiedShops = shops.filter((s) => s.verified).length;
  const verifiedReviews =
    reviews.filter((r) => r.qrVerified && r.status !== 'removed').length +
    shops.reduce((acc, s) => acc + s.reviewCount, 0);
  const avgMeritScore =
    ranked.length > 0
      ? Math.round(
          (ranked.reduce((sum, s) => sum + s.merit.totalScore, 0) / ranked.length) * 10,
        ) / 10
      : 0;

  return {
    verifiedShops,
    totalShops: shops.length,
    targetShops: 30,
    qrWebSessions,
    targetSessions: 100,
    verifiedReviews,
    avgMeritScore,
    manipulationIncidents: 0,
    smsQueriesCount,
  };
}

export function validateImportedConfig(
  raw: unknown,
): { ok: true; config: PilotConfig } | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'Configuration must be a JSON object.' };
  }
  const candidate = raw as Partial<PilotConfig>;
  if (
    typeof candidate.platformTitle !== 'string' ||
    typeof candidate.marketName !== 'string' ||
    typeof candidate.city !== 'string' ||
    !candidate.weights ||
    !Array.isArray(candidate.categories) ||
    !Array.isArray(candidate.shops)
  ) {
    return {
      ok: false,
      error:
        'Missing required RING config fields (platformTitle, marketName, city, weights, categories, shops).',
    };
  }

  for (const shop of candidate.shops) {
    if (
      !shop ||
      typeof shop.id !== 'string' ||
      typeof shop.name !== 'string' ||
      typeof shop.rating !== 'number'
    ) {
      return { ok: false, error: 'One or more shop entries are malformed.' };
    }
  }

  const normalizedShops: Shop[] = candidate.shops.map((s) => ({
    ...s,
    city: s.city || 'Peshawar',
    localArea: s.localArea || s.lane || 'Main Bazaar',
    tradition: s.tradition || 'Verified Local Craft & Fair Trade',
    traditionUr: s.traditionUr || 'مستند مقامی ہنر اور شفاف قیمت',
  }));

  return {
    ok: true,
    config: {
      platformTitle: candidate.platformTitle,
      marketName: candidate.marketName,
      city: candidate.city,
      accentTheme: candidate.accentTheme ?? 'emerald',
      showEmergingSpotlight:
        typeof candidate.showEmergingSpotlight === 'boolean' ? candidate.showEmergingSpotlight : true,
      weights: candidate.weights,
      categories: candidate.categories,
      shops: normalizedShops,
    },
  };
}
