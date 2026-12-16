import type { Language } from '../types/ring';

export interface TranslationBundle {
  nav: {
    directory: string;
    qrSms: string;
    adminStudio: string;
    pilotKpis: string;
    signIn: string;
    portal: string;
    signOut: string;
    openMenu: string;
    closeMenu: string;
    bazaarMenu: string;
    citiesHeading: string;
    localMarketsHeading: string;
    productsHeading: string;
    categoriesHeading: string;
    viewDirectory: string;
  };
  governance: {
    badge: string;
    howRankingWorks: string;
    hubSubtitle: string;
    spotlightLabel: string;
    spotlightNote: string;
    zeroPayToRank: string;
  };
  directory: {
    heroTitleSuffix: string;
    heroSubtitle: string;
    openQrSmsCta: string;
    inspectStall: string;
    searchPlaceholder: string;
    allCities: string;
    citySelectLabel: string;
    categorySelectLabel: string;
    priceSelectLabel: string;
    allCategories: string;
    allPrices: string;
    budgetPrice: string;
    fairPrice: string;
    premiumPrice: string;
    meritScore: string;
    verified: string;
    unverified: string;
    lastVerified: string;
    reviewsCount: string;
    noResults: string;
    clearFilters: string;
    rankPrefix: string;
    famousRoundabout: string;
    localMarkets: string;
    traditionLabel: string;
    sellersCollageTitle: string;
    reviewsFeedTitle: string;
    filterAllReviews: string;
    filterPositiveReviews: string;
    filterCriticalReviews: string;
    filterBadBuyerFlags: string;
    compareTitle: string;
    compareSubtitle: string;
    compareAllTab: string;
    compareCompetingTab: string;
    compareUniqueTab: string;
    lowestPrice: string;
    topQuality: string;
    uniqueItem: string;
    buyerExperiences: string;
    autofillHeading: string;
    sellersLabel: string;
    minRatingLabel: string;
    anyRating: string;
    budgetRangeLabel: string;
    minPkrPlaceholder: string;
    maxPkrPlaceholder: string;
    localMarketSelectLabel: string;
    allMarketsInCity: string;
    demoPicturesLabel: string;
  };
  tour: {
    badge: string;
    stepPrefix: string;
    ofLabel: string;
    skip: string;
    back: string;
    next: string;
    finish: string;
    replayTour: string;
    steps: Array<{
      title: string;
      description: string;
      tip: string;
    }>;
  };
  drawer: {
    walkingDirections: string;
    copyDirections: string;
    copied: string;
    stallCollage: string;
    meritBreakdown: string;
    qrReviewsTitle: string;
    autoScanToken: string;
    yourName: string;
    qrTokenLabel: string;
    ratingLabel: string;
    commentLabel: string;
    submitReviewBtn: string;
    flagDiscrepancyTitle: string;
    actualBandLabel: string;
    discrepancyReasonLabel: string;
    submitFlagBtn: string;
    recentReviews: string;
  };
  qrSms: {
    title: string;
    subtitle: string;
    qrStandeeTab: string;
    ringHubTab: string;
    simulateScanBtn: string;
    scanRecorded: string;
    smsTitle: string;
    smsSubtitle: string;
    smsPlaceholder: string;
    sendSms: string;
    quickPrompts: string;
  };
  admin: {
    title: string;
    subtitle: string;
    exportJson: string;
    importJson: string;
    resetDemo: string;
    brandingTab: string;
    shopsTab: string;
    algorithmTab: string;
    moderationTab: string;
    saveChanges: string;
    addShop: string;
    addCategory: string;
    approve: string;
    reject: string;
  };
  kpis: {
    title: string;
    subtitle: string;
    verifiedShops: string;
    qrSessions: string;
    verifiedReviews: string;
    avgMerit: string;
    manipulationIncidents: string;
    smsQueries: string;
    charterTarget: string;
  };
  auth: {
    portalTitle: string;
    adminPortal: string;
    sellerPortal: string;
    buyerPortal: string;
    claimAdminTitle: string;
    claimAdminDesc: string;
    passcodeLabel: string;
    claimBtn: string;
    loginBtn: string;
    registerBtn: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationBundle> = {
  en: {
    nav: {
      directory: 'Directory',
      qrSms: 'QR & SMS',
      adminStudio: 'Admin Studio',
      pilotKpis: 'Pilot KPIs',
      signIn: 'Role Portals',
      portal: 'My Portal',
      signOut: 'Sign Out',
      openMenu: 'Open bazaar menu',
      closeMenu: 'Close bazaar menu',
      bazaarMenu: 'Browse Cities, Markets & Products',
      citiesHeading: 'Cities',
      localMarketsHeading: 'Local Markets',
      productsHeading: 'Products',
      categoriesHeading: 'Business Categories',
      viewDirectory: 'View Results',
    },
    governance: {
      badge: 'Save time, find the best — honest sellers at fair prices deserve your business',
      howRankingWorks: 'How it works',
      hubSubtitle: 'Local Market Directory',
      spotlightLabel: 'Emerging Seller Spotlight',
      spotlightNote: 'Sponsored Slot — Never alters shop ratings',
      zeroPayToRank:
        'Buyers save time finding the best verified options, and sellers offering quality at reasonable prices deserve customers.',
    },
    directory: {
      heroTitleSuffix: 'Smart Market Directory',
      heroSubtitle:
        'Save time finding the best local options — where sellers offering real quality at fair prices earn lasting customers.',
      openQrSmsCta: 'QR & SMS 8390',
      inspectStall: 'Inspect Stall',
      searchPlaceholder: 'Search product (e.g. watch), shop, or market...',
      allCities: 'All Cities',
      citySelectLabel: 'City',
      categorySelectLabel: 'Category',
      priceSelectLabel: 'Price Band',
      allCategories: 'All Categories',
      allPrices: 'All Price Bands',
      budgetPrice: '$ Budget',
      fairPrice: '$$ Fair Market',
      premiumPrice: '$$$ Premium',
      meritScore: 'Score',
      verified: 'Verified',
      unverified: 'Pending Check',
      lastVerified: 'Verified',
      reviewsCount: 'reviews',
      noResults: 'No matching shops found.',
      clearFilters: 'Reset Filters',
      rankPrefix: 'Rank',
      famousRoundabout: 'Central Chowk',
      localMarkets: 'Local Markets',
      traditionLabel: 'Craft Tradition',
      sellersCollageTitle: 'Verified Sellers Collage',
      reviewsFeedTitle: 'Buyer Reviews & Integrity Cases',
      filterAllReviews: 'All',
      filterPositiveReviews: 'Verified Positive (4-5★)',
      filterCriticalReviews: 'Price & Quality Issues (1-2★)',
      filterBadBuyerFlags: 'Flagged Bad Buyers',
      compareTitle: 'Compare Product Prices & Customer Quality',
      compareSubtitle: 'Type any item (like "watch") to compare competing seller PKR rates and buyer-verified quality.',
      compareAllTab: 'All Products (12)',
      compareCompetingTab: 'Competing Niches (5)',
      compareUniqueTab: 'Unique Specialties (7)',
      lowestPrice: 'Lowest Price',
      topQuality: 'Best Quality',
      uniqueItem: 'Unique Find',
      buyerExperiences: 'buyer experiences',
      autofillHeading: 'Suggested Products',
      sellersLabel: 'sellers',
      minRatingLabel: 'Min Seller Rating',
      anyRating: 'Any (1.0+)',
      budgetRangeLabel: 'Budget Range (PKR)',
      minPkrPlaceholder: 'Min PKR',
      maxPkrPlaceholder: 'Max PKR',
      localMarketSelectLabel: 'Local Market',
      allMarketsInCity: 'All Local Markets',
      demoPicturesLabel: 'Demo stalls',
    },
    tour: {
      badge: 'Quick Start Guide',
      stepPrefix: 'Step',
      ofLabel: 'of',
      skip: 'Skip tour',
      back: 'Back',
      next: 'Next',
      finish: 'Start Exploring',
      replayTour: 'Replay Welcome Tour',
      steps: [
        {
          title: 'Pick Your City & Local Bazaar',
          description:
            'Explore markets across Lahore, Peshawar, Faisalabad, Islamabad, and Abbottabad. On mobile, open the top-left menu to browse cities, local markets, categories, and products in clean dropdowns.',
          tip: 'Use the city dropdown or roundabout slide tabs to switch bazaar hubs.',
        },
        {
          title: 'Autofill Search & Side-by-Side Comparison',
          description:
            'Start typing any product such as "watch" to see instant autofill suggestions, then compare competing sellers side by side on PKR prices and real customer-experience ratings.',
          tip: 'Click Quick Compare tags like Watch, Chappal, or Khaddar for instant lookups.',
        },
        {
          title: 'Set Exact Seller Rating & PKR Budget',
          description:
            'Choose decimal seller ratings (1.0 to 5.0, e.g. 4.6★+) and enter a Min–Max PKR budget range so you only see verified offers that fit your pocket.',
          tip: 'Combine decimal ratings with a max PKR budget to find honest bargains fast.',
        },
        {
          title: 'Walking Directions, Corner Demo Stalls & SMS 8390',
          description:
            'Tap any offer card or a corner demo stall photo to read customer reviews, view stall photos, and copy inside-bazaar walking directions — or open QR & SMS 8390 for offline lookup.',
          tip: 'Tap the corner "How it works" (?) button anytime to review how sellers are scored.',
        },
      ],
    },
    drawer: {
      walkingDirections: 'Inside-Bazaar Walking Directions',
      copyDirections: 'Copy Directions',
      copied: 'Copied',
      stallCollage: 'Stall & Craft Gallery',
      meritBreakdown: 'Score Breakdown',
      qrReviewsTitle: 'Submit QR-Verified Review',
      autoScanToken: 'Simulate Counter QR Scan',
      yourName: 'Your Name',
      qrTokenLabel: 'Shop QR Token',
      ratingLabel: 'Rating',
      commentLabel: 'Experience & Price Fairness',
      submitReviewBtn: 'Publish Verified Review',
      flagDiscrepancyTitle: 'Flag Price Discrepancy',
      actualBandLabel: 'Observed Price Band',
      discrepancyReasonLabel: 'What happened at the stall?',
      submitFlagBtn: 'Send to Moderation Queue',
      recentReviews: 'Recent Reviews & Disputes',
    },
    qrSms: {
      title: 'QR Standees & Offline SMS 8390',
      subtitle:
        'Preview counter QR standees and city roundabout LED hubs, or test zero-data SMS discovery.',
      qrStandeeTab: 'Counter QR Standee',
      ringHubTab: '360° Roundabout LED Hub',
      simulateScanBtn: 'Simulate QR / Ring Scan',
      scanRecorded: 'Session logged',
      smsTitle: 'SMS Short-Code 8390 Simulator',
      smsSubtitle:
        'Works without mobile data. Try "BAZAAR LAHORE FABRICS", "BAZAAR WATCH", or "BAZAAR SHOES".',
      smsPlaceholder: 'Type e.g. BAZAAR WATCH or BAZAAR LAHORE...',
      sendSms: 'Send SMS',
      quickPrompts: 'Quick SMS Texts',
    },
    admin: {
      title: 'Customize & Admin Studio',
      subtitle: 'Market governance panel. Edits save locally and sync with the server.',
      exportJson: 'Export JSON Config',
      importJson: 'Import JSON Config',
      resetDemo: 'Reset Demo Data',
      brandingTab: 'Market & Branding',
      shopsTab: 'Shops & Categories',
      algorithmTab: 'Score Tuner',
      moderationTab: 'Moderation Queue',
      saveChanges: 'Save Configuration',
      addShop: 'Add Bazaar Shop',
      addCategory: 'Add Category',
      approve: 'Approve Report',
      reject: 'Dismiss',
    },
    kpis: {
      title: 'Pilot KPI Dashboard',
      subtitle: 'Live metrics across Pakistani city bazaar deployments.',
      verifiedShops: 'Verified Shops',
      qrSessions: 'QR & Web Sessions',
      verifiedReviews: 'QR-Verified Reviews',
      avgMerit: 'Average Trust Score',
      manipulationIncidents: 'Ranking-Manipulation Incidents',
      smsQueries: 'SMS 8390 Queries Served',
      charterTarget: 'Target',
    },
    auth: {
      portalTitle: 'RING Role Portals',
      adminPortal: 'Admin Portal',
      sellerPortal: 'Seller Portal',
      buyerPortal: 'Buyer Portal',
      claimAdminTitle: 'First-Run Admin Setup',
      claimAdminDesc: 'Set the administrator passcode once to manage the Admin Studio.',
      passcodeLabel: 'Admin Passcode',
      claimBtn: 'Claim Admin Access',
      loginBtn: 'Sign In',
      registerBtn: 'Create Account',
    },
  },
  ur: {
    nav: {
      directory: 'بازار ڈائریکٹری',
      qrSms: 'کیو آر و SMS',
      adminStudio: 'ایڈمن اسٹوڈیو',
      pilotKpis: 'پائلٹ کارکردگی',
      signIn: 'پورٹل لاگ ان',
      portal: 'میرا پورٹل',
      signOut: 'لاگ آؤٹ',
      openMenu: 'بازار مینو کھولیں',
      closeMenu: 'بازار مینو بند کریں',
      bazaarMenu: 'شہر، مقامی بازار اور مصنوعات',
      citiesHeading: 'شہر',
      localMarketsHeading: 'مقامی بازار',
      productsHeading: 'مصنوعات',
      categoriesHeading: 'کاروباری اقسام',
      viewDirectory: 'نتائج دیکھیں',
    },
    governance: {
      badge: 'وقت بچائیں، بہترین معیار پائیں — مناسب قیمت والے دیانتدار دکاندار گاہکوں کے حقدار ہیں',
      howRankingWorks: 'یہ کیسے کام کرتا ہے',
      hubSubtitle: 'مقامی بازاروں کی مستند ڈائریکٹری',
      spotlightLabel: 'ابھرتا ہوا دکاندار اسپاٹ لائٹ',
      spotlightNote: 'تعارفی سلاٹ — اصل درجہ بندی پر کوئی اثر نہیں پڑتا',
      zeroPayToRank:
        'خریدار وقت بچا کر بہترین معیار پاتے ہیں اور مناسب قیمت پر معیاری چیز بیچنے والے دکاندار گاہکوں کے حقدار ہیں۔',
    },
    directory: {
      heroTitleSuffix: 'اسمارٹ مارکیٹ ڈائریکٹری',
      heroSubtitle:
        'وقت بچائیں اور بہترین مقامی دکانیں تلاش کریں — جہاں مناسب قیمت اور عمدہ معیار دینے والے دکاندار اعتماد جیتتے ہیں۔',
      openQrSmsCta: 'کیو آر اور SMS 8390',
      inspectStall: 'دکان دیکھیں',
      searchPlaceholder: 'مصنوعات (مثلاً گھڑی)، دکان یا بازار تلاش کریں...',
      allCities: 'تمام شہر',
      citySelectLabel: 'شہر منتخب کریں',
      categorySelectLabel: 'قسم منتخب کریں',
      priceSelectLabel: 'قیمت کی سطح',
      allCategories: 'تمام اقسام',
      allPrices: 'تمام قیمتیں',
      budgetPrice: '$ مناسب',
      fairPrice: '$$ معیاری نرخ',
      premiumPrice: '$$$ اعلیٰ معیار',
      meritScore: 'اسکور',
      verified: 'تصدیق شدہ',
      unverified: 'زیرِ تصدیق',
      lastVerified: 'آخری تصدیق',
      reviewsCount: 'آراء',
      noResults: 'ان فلٹرز کے مطابق کوئی دکان نہیں ملی۔',
      clearFilters: 'فلٹرز صاف کریں',
      rankPrefix: 'نمبر',
      famousRoundabout: 'مرکزی چوک',
      localMarkets: 'مشہور مقامی بازار',
      traditionLabel: 'مقامی روایت',
      sellersCollageTitle: 'مستند دکانداروں کا تصویری کولاج',
      reviewsFeedTitle: 'خریداروں کی آراء اور شکایات',
      filterAllReviews: 'تمام',
      filterPositiveReviews: 'مثبت آراء (4-5★)',
      filterCriticalReviews: 'قیمت اور معیار کی شکایات (1-2★)',
      filterBadBuyerFlags: 'مشکوک / غلط خریدار',
      compareTitle: 'مصنوعات کی قیمت اور معیار کا موازنہ',
      compareSubtitle: 'کسی بھی چیز (مثلاً گھڑی) کا نام لکھ کر مختلف دکانداروں کی قیمت اور گاہکوں کے تجربات دیکھیں۔',
      compareAllTab: 'تمام مصنوعات (12)',
      compareCompetingTab: 'مسابقتی مصنوعات (5)',
      compareUniqueTab: 'منفرد مصنوعات (7)',
      lowestPrice: 'کم ترین قیمت',
      topQuality: 'بہترین معیار',
      uniqueItem: 'منفرد شے',
      buyerExperiences: 'خریداروں کے تجربات',
      autofillHeading: 'تجویز کردہ مصنوعات',
      sellersLabel: 'دکاندار',
      minRatingLabel: 'کم از کم ریٹنگ',
      anyRating: 'تمام (1.0+)',
      budgetRangeLabel: 'بجٹ کی حد (روپے)',
      minPkrPlaceholder: 'کم از کم روپے',
      maxPkrPlaceholder: 'زیادہ سے زیادہ روپے',
      localMarketSelectLabel: 'مقامی بازار',
      allMarketsInCity: 'تمام مقامی بازار',
      demoPicturesLabel: 'ڈیمو دکانیں',
    },
    tour: {
      badge: 'فوری رہنمائی',
      stepPrefix: 'مرحلہ',
      ofLabel: 'از',
      skip: 'چھوڑیں',
      back: 'پچھلا',
      next: 'اگلا',
      finish: 'شروع کریں',
      replayTour: 'رہنمائی دوبارہ دیکھیں',
      steps: [
        {
          title: 'اپنا شہر اور مقامی بازار منتخب کریں',
          description:
            'لاہور، پشاور، فیصل آباد، اسلام آباد اور ایبٹ آباد کے بازار دیکھیں۔ موبائل پر اوپر بائیں جانب مینو کھول کر شہر، بازار، اقسام اور مصنوعات منتخب کریں۔',
          tip: 'شہر کے ڈراپ ڈاؤن یا سلائیڈ بٹن سے فوراً بازار تبدیل کریں۔',
        },
        {
          title: 'خودکار تلاش اور دکانداروں کا موازنہ',
          description:
            'کسی بھی چیز (مثلاً گھڑی) کا نام لکھتے ہی تجاویز دیکھیں، اور مختلف دکانداروں کی قیمت اور خریداروں کے تجربات کا موازنہ کریں۔',
          tip: 'فوری موازنے کے لیے گھڑی، چپل یا کھدر کے بٹن دبائیں۔',
        },
        {
          title: 'ریٹنگ اور بجٹ کی حد مقرر کریں',
          description:
            '1.0 سے 5.0 (مثلاً 4.6★+) تک دکاندار کی ریٹنگ منتخب کریں اور کم از کم سے زیادہ سے زیادہ روپے کی حد درج کریں۔',
          tip: 'اپنے بجٹ میں بہترین معیار کی دکانیں سیکنڈوں میں تلاش کریں۔',
        },
        {
          title: 'پیدل راستہ، ڈیمو تصاویر اور ایس ایم ایس 8390',
          description:
            'کسی بھی پیشکش یا کونے میں موجود ڈیمو تصویر پر کلک کر کے آراء اور بازار کے اندر پیدل راستہ دیکھیں، یا بغیر انٹرنیٹ SMS 8390 آزمائیں۔',
          tip: 'کسی بھی وقت کونے میں موجود "یہ کیسے کام کرتا ہے" (?) بٹن سے رہنمائی دیکھیں۔',
        },
      ],
    },
    drawer: {
      walkingDirections: 'بازار کے اندر پیدل راستہ',
      copyDirections: 'راستہ کاپی کریں',
      copied: 'کاپی ہو گیا',
      stallCollage: 'دکان اور ہنر کا تصویری کولاج',
      meritBreakdown: 'شفاف میرٹ کی تفصیل',
      qrReviewsTitle: 'کیو آر تصدیق شدہ رائے دیں',
      autoScanToken: 'دکان کا کیو آر اسکین کریں',
      yourName: 'آپ کا نام',
      qrTokenLabel: 'دکان کا کیو آر کوڈ',
      ratingLabel: 'درجہ بندی',
      commentLabel: 'تجربہ اور قیمت کی شفافیت',
      submitReviewBtn: 'تصدیق شدہ رائے شائع کریں',
      flagDiscrepancyTitle: 'قیمت میں فرق کی نشاندہی کریں',
      actualBandLabel: 'اصل قیمت کی سطح',
      discrepancyReasonLabel: 'دکان پر کیا معاملہ پیش آیا؟',
      submitFlagBtn: 'ماڈریشن قطار میں بھیجیں',
      recentReviews: 'حالیہ آراء اور تنازعات',
    },
    qrSms: {
      title: 'بازار کیو آر اور بغیر انٹرنیٹ ایس ایم ایس 8390',
      subtitle:
        'دکان کے کاؤنٹر کیو آر اور مختلف شہروں کے 360° چوک ایل ای ڈی رِنگ حب دیکھیں یا بغیر انٹرنیٹ ایس ایم ایس آزمائیں۔',
      qrStandeeTab: 'کاؤنٹر کیو آر اسٹینڈی',
      ringHubTab: '360° چوک ایل ای ڈی رِنگ',
      simulateScanBtn: 'کیو آر اسکین کی نقل کریں',
      scanRecorded: 'سیشن پائلٹ اعدادوشمار میں شامل ہو گیا',
      smsTitle: 'ایس ایم ایس شارٹ کوڈ 8390 سمیلیٹر',
      smsSubtitle: 'انٹرنیٹ کے بغیر سادہ موبائل پر کام کرتا ہے۔ "BAZAAR LAHORE FABRICS" یا "کپڑے" لکھیں۔',
      smsPlaceholder: 'پیغام لکھیں مثلاً BAZAAR LAHORE FABRICS...',
      sendSms: 'ایس ایم ایس بھیجیں',
      quickPrompts: 'فوری پیغامات',
    },
    admin: {
      title: 'کسٹمائز اور ایڈمن اسٹوڈیو',
      subtitle: 'بغیر کوڈ کے بازار کنٹرول پینل۔ تمام تبدیلیاں محفوظ رہتی ہیں۔',
      exportJson: 'JSON برآمد کریں',
      importJson: 'JSON درآمد کریں',
      resetDemo: 'ڈیمو ڈیٹا بحال کریں',
      brandingTab: 'مارکیٹ اور برانڈنگ',
      shopsTab: 'دکانیں اور اقسام',
      algorithmTab: 'میرٹ الگورتھم',
      moderationTab: 'ماڈریشن قطار',
      saveChanges: 'تبدیلیاں محفوظ کریں',
      addShop: 'نئی دکان شامل کریں',
      addCategory: 'نئی قسم شامل کریں',
      approve: 'منظور کریں',
      reject: 'مسترد کریں',
    },
    kpis: {
      title: 'پائلٹ کارکردگی ڈیش بورڈ',
      subtitle: 'پاکستان کے مختلف شہروں میں پائلٹ اہداف کے مقابلے میں براہِ راست اعداد و شمار۔',
      verifiedShops: 'تصدیق شدہ دکانیں',
      qrSessions: 'کیو آر اور ویب سیشنز',
      verifiedReviews: 'تصدیق شدہ آراء',
      avgMerit: 'اوسط میرٹ اسکور',
      manipulationIncidents: 'درجہ بندی میں ہیرا پھیری',
      smsQueries: 'ایس ایم ایس 8390 جوابات',
      charterTarget: 'پائلٹ ہدف',
    },
    auth: {
      portalTitle: 'رِنگ رول پورٹلز',
      adminPortal: 'ایڈمن پورٹل',
      sellerPortal: 'دکاندار پورٹل',
      buyerPortal: 'خریدار پورٹل',
      claimAdminTitle: 'پہلی بار ایڈمن سیٹ اپ',
      claimAdminDesc: 'ایڈمن اسٹوڈیو کو محفوظ بنانے کے لیے پاس کوڈ مقرر کریں۔',
      passcodeLabel: 'ایڈمن پاس کوڈ',
      claimBtn: 'ایڈمن رسائی حاصل کریں',
      loginBtn: 'سائن ان کریں',
      registerBtn: 'اکاؤنٹ بنائیں',
    },
  },
};

export function getAccentClasses(theme: string) {
  switch (theme) {
    case 'teal':
      return {
        bg: 'bg-teal-600 hover:bg-teal-700',
        bgSoft: 'bg-teal-50 dark:bg-teal-950/50',
        text: 'text-teal-700 dark:text-teal-300',
        border: 'border-teal-200 dark:border-teal-800',
        ring: 'focus-visible:ring-teal-500',
        bar: 'bg-teal-600 dark:bg-teal-400',
      };
    case 'amber':
      return {
        bg: 'bg-amber-600 hover:bg-amber-700',
        bgSoft: 'bg-amber-50 dark:bg-amber-950/50',
        text: 'text-amber-700 dark:text-amber-300',
        border: 'border-amber-200 dark:border-amber-800',
        ring: 'focus-visible:ring-amber-500',
        bar: 'bg-amber-600 dark:bg-amber-400',
      };
    case 'cobalt':
      return {
        bg: 'bg-blue-600 hover:bg-blue-700',
        bgSoft: 'bg-blue-50 dark:bg-blue-950/50',
        text: 'text-blue-700 dark:text-blue-300',
        border: 'border-blue-200 dark:border-blue-800',
        ring: 'focus-visible:ring-blue-500',
        bar: 'bg-blue-600 dark:bg-blue-400',
      };
    case 'emerald':
    default:
      return {
        bg: 'bg-emerald-600 hover:bg-emerald-700',
        bgSoft: 'bg-emerald-50 dark:bg-emerald-950/50',
        text: 'text-emerald-700 dark:text-emerald-300',
        border: 'border-emerald-200 dark:border-emerald-800',
        ring: 'focus-visible:ring-emerald-500',
        bar: 'bg-emerald-600 dark:bg-emerald-400',
      };
  }
}
