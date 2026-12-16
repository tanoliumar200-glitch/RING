import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_CONFIG,
  DEFAULT_PRODUCTS,
  DEFAULT_REVIEWS,
  DEFAULT_SHOPS,
} from '../data/seedData';
import {
  calculateMeritScore,
  compareProductOffers,
  computePilotKpis,
  filterShopsByDirectoryFilters,
  generateSmsReply,
  getProductAutofillSuggestions,
  matchesLocalMarket,
  normalizeWeights,
  parseSmsQuery,
  rankShops,
  validateImportedConfig,
} from './merit';

test('normalizeWeights normalizes arbitrary slider sums to 1.0', () => {
  const norm = normalizeWeights({
    verifiedRating: 80,
    reviewVolume: 40,
    priceAccuracy: 50,
    disputeFreeBonus: 30,
  });
  const sum = norm.verifiedRating + norm.reviewVolume + norm.priceAccuracy + norm.disputeFreeBonus;
  assert.ok(Math.abs(sum - 1) < 1e-9);
  assert.equal(norm.verifiedRating, 0.4);
});

test('calculateMeritScore penalizes confirmed disputes and unverified shops', () => {
  const cleanShop = DEFAULT_SHOPS[0];
  const disputedShop = { ...cleanShop, disputeCount: 2 };
  const unverifiedShop = { ...cleanShop, verified: false };

  const s1 = calculateMeritScore(cleanShop, DEFAULT_CONFIG.weights, 150);
  const s2 = calculateMeritScore(disputedShop, DEFAULT_CONFIG.weights, 150);
  const s3 = calculateMeritScore(unverifiedShop, DEFAULT_CONFIG.weights, 150);

  assert.ok(s1.totalScore > s2.totalScore);
  assert.ok(s1.totalScore > s3.totalScore);
  assert.ok(s1.totalScore <= 100 && s1.totalScore >= 0);
});

test('rankShops never changes rank order when isEmergingSpotlight is toggled (Option B governance)', () => {
  const before = rankShops(DEFAULT_SHOPS, DEFAULT_CONFIG.weights).map((s) => s.id);
  const flipped = DEFAULT_SHOPS.map((s) => ({
    ...s,
    isEmergingSpotlight: s.id === 'shop-ustad-gul-leather',
  }));
  const after = rankShops(flipped, DEFAULT_CONFIG.weights).map((s) => s.id);
  assert.deepEqual(before, after);
});

test('parseSmsQuery maps English, Urdu, and Pakistani city keywords cleanly', () => {
  assert.equal(parseSmsQuery('BAZAAR FABRICS', DEFAULT_CATEGORIES).matchedCategoryId, 'fabrics');
  assert.equal(parseSmsQuery('BAZAAR SHOES', DEFAULT_CATEGORIES).matchedCategoryId, 'footwear');
  assert.equal(parseSmsQuery('BAZAAR WATCH', DEFAULT_CATEGORIES).matchedCategoryId, 'watches');
  assert.equal(parseSmsQuery('کپڑے', DEFAULT_CATEGORIES).matchedCategoryId, 'fabrics');

  const lahoreFabrics = parseSmsQuery('BAZAAR LAHORE FABRICS', DEFAULT_CATEGORIES);
  assert.equal(lahoreFabrics.matchedCity, 'Lahore');
  assert.equal(lahoreFabrics.matchedCategoryId, 'fabrics');
});

test('generateSmsReply returns top city-specific merit-ranked shops for SMS 8390', () => {
  const reply = generateSmsReply(
    'BAZAAR LAHORE FABRICS',
    DEFAULT_SHOPS,
    DEFAULT_CATEGORIES,
    DEFAULT_CONFIG.weights,
    DEFAULT_CONFIG.marketName,
  );
  assert.ok(reply.includes('RING 8390'));
  assert.ok(reply.includes('Anarkali Banarasi & Dabka House'));
  assert.ok(reply.includes('Fair price & buyer-verified quality'));
});

test('computePilotKpis calculates verified shops and zero manipulation incidents across 5 cities', () => {
  const kpis = computePilotKpis(DEFAULT_SHOPS, DEFAULT_REVIEWS, DEFAULT_CONFIG.weights, 42, 7);
  assert.equal(kpis.verifiedShops, 30);
  assert.equal(kpis.qrWebSessions, 42);
  assert.equal(kpis.manipulationIncidents, 0);
  assert.ok(kpis.avgMeritScore > 80);
});

test('compareProductOffers includes at least 5 competing and 5 unique products and compares watch prices & quality', () => {
  const ranked = rankShops(DEFAULT_SHOPS, DEFAULT_CONFIG.weights);
  const competing = compareProductOffers(DEFAULT_PRODUCTS, ranked, { mode: 'competing' });
  const unique = compareProductOffers(DEFAULT_PRODUCTS, ranked, { mode: 'unique' });

  assert.ok(competing.length >= 5);
  assert.ok(unique.length >= 5);

  const watchGroups = compareProductOffers(DEFAULT_PRODUCTS, ranked, { query: 'watch' });
  assert.equal(watchGroups.length, 1);
  assert.equal(watchGroups[0].offers.length, 4);
  assert.equal(watchGroups[0].minPricePkr, 4900);
  assert.equal(watchGroups[0].maxPricePkr, 8900);
  assert.ok(watchGroups[0].offers.some((o) => o.isLowestPrice));
  assert.ok(watchGroups[0].offers.some((o) => o.isHighestQuality));
});

test('getProductAutofillSuggestions returns matching products immediately as user types', () => {
  const waSuggestions = getProductAutofillSuggestions(DEFAULT_PRODUCTS, DEFAULT_CATEGORIES, 'wa', 'en');
  assert.ok(waSuggestions.length >= 2);
  assert.ok(waSuggestions.some((s) => s.productKey === 'classic-wristwatch'));
  assert.ok(waSuggestions.some((s) => s.productKey === 'khyber-leather-satchel'));

  const watSuggestions = getProductAutofillSuggestions(DEFAULT_PRODUCTS, DEFAULT_CATEGORIES, 'wat', 'en');
  assert.equal(watSuggestions[0].productKey, 'classic-wristwatch');

  const urduSuggestions = getProductAutofillSuggestions(DEFAULT_PRODUCTS, DEFAULT_CATEGORIES, 'گھڑی', 'ur');
  assert.equal(urduSuggestions[0].productKey, 'classic-wristwatch');
});

test('compareProductOffers and filterShopsByDirectoryFilters support PKR budget range, decimal seller rating, and local markets', () => {
  const ranked = rankShops(DEFAULT_SHOPS, DEFAULT_CONFIG.weights);

  // Watch prices are 4900 (rating 4.2), 5800 (4.7), 6400 (4.9), 8900 (4.8)
  const budgetWatch = compareProductOffers(DEFAULT_PRODUCTS, ranked, {
    query: 'watch',
    minBudgetPkr: 5000,
    maxBudgetPkr: 7000,
    minRating: 4.7,
  });
  assert.equal(budgetWatch.length, 1);
  assert.equal(budgetWatch[0].offers.length, 2);
  assert.deepEqual(
    budgetWatch[0].offers.map((o) => o.pricePkr).sort((a, b) => a - b),
    [5800, 6400],
  );

  // Decimal rating filter: 4.7 excludes 4.2 shop
  const highRatedWatchShops = filterShopsByDirectoryFilters(ranked, DEFAULT_PRODUCTS, {
    query: 'watch',
    minBudgetPkr: 5000,
    maxBudgetPkr: 7000,
    minRating: 4.7,
    matchingProductShopIds: new Set(budgetWatch.flatMap((g) => g.offers.map((o) => o.shop.id))),
  });
  assert.equal(highRatedWatchShops.length, 2);
  assert.ok(highRatedWatchShops.every((s) => s.rating >= 4.7));

  // Local market disambiguation: Super Market (F-6) vs Jinnah Super (F-7)
  const f6Shop = ranked.find((s) => s.localArea.includes('Super Market'))!;
  const f7Shop = ranked.find((s) => s.localArea.includes('Jinnah Super'))!;
  assert.equal(matchesLocalMarket(f6Shop, 'Super Market (F-6)'), true);
  assert.equal(matchesLocalMarket(f7Shop, 'Super Market (F-6)'), false);
  assert.equal(matchesLocalMarket(f7Shop, 'Jinnah Super (F-7)'), true);
});

test('validateImportedConfig rejects malformed payloads and accepts valid config', () => {
  assert.equal(validateImportedConfig(null).ok, false);
  assert.equal(validateImportedConfig({ platformTitle: 'RING' }).ok, false);
  assert.equal(validateImportedConfig(DEFAULT_CONFIG).ok, true);
});
