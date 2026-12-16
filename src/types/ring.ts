export type Language = 'en' | 'ur';

export type UserRole = 'public' | 'buyer' | 'seller' | 'admin';

export type PriceBand = '$' | '$$' | '$$$';

export type AccentTheme = 'emerald' | 'teal' | 'amber' | 'cobalt';

export type ActiveView = 'directory' | 'qr-sms' | 'admin' | 'kpis' | 'portal';

export type PakistaniCity =
  | 'Peshawar'
  | 'Lahore'
  | 'Faisalabad'
  | 'Islamabad'
  | 'Abbottabad';

export interface CityProfile {
  id: PakistaniCity;
  name: string;
  nameUr: string;
  roundaboutName: string;
  roundaboutNameUr: string;
  famousMarkets: string[];
  famousMarketsUr: string[];
  traditionTitle: string;
  traditionTitleUr: string;
  traditionDesc: string;
  traditionDescUr: string;
  heroImage: string;
  emoji: string;
}

export interface HubSlide {
  id: string;
  city: PakistaniCity | 'Pakistan';
  title: string;
  titleUr: string;
  landmark: string;
  landmarkUr: string;
  image: string;
}

export interface MeritWeights {
  verifiedRating: number;
  reviewVolume: number;
  priceAccuracy: number;
  disputeFreeBonus: number;
}

export interface BazaarCategory {
  id: string;
  label: string;
  labelUr: string;
  emoji: string;
}

export interface Shop {
  id: string;
  name: string;
  nameUr: string;
  city: string;
  localArea: string;
  tradition: string;
  traditionUr: string;
  categoryId: string;
  lane: string;
  landmark: string;
  walkingDirections: string;
  walkingDirectionsUr: string;
  priceBand: PriceBand;
  rating: number;
  reviewCount: number;
  priceAccuracyPct: number;
  disputeCount: number;
  verified: boolean;
  lastVerifiedDate: string;
  qrToken: string;
  tags: string[];
  image: string;
  collageImages?: string[];
  emoji: string;
  phone: string;
  isEmergingSpotlight: boolean;
  reverifyRequested?: boolean;
}

export interface MeritBreakdown {
  totalScore: number;
  ratingComponent: number;
  volumeComponent: number;
  priceAccuracyComponent: number;
  disputeFreeComponent: number;
}

export interface RankedShop extends Shop {
  rank: number;
  merit: MeritBreakdown;
}

export interface ProductOffer {
  id: string;
  productKey: string;
  productName: string;
  productNameUr: string;
  categoryId: string;
  shopId: string;
  pricePkr: number;
  qualityScore: number;
  experienceCount: number;
  experienceSummary: string;
  experienceSummaryUr: string;
  isUnique: boolean;
}

export interface ReviewItem {
  id: string;
  shopId: string;
  shopName: string;
  city?: string;
  authorName: string;
  authorRole: UserRole;
  rating: number;
  comment: string;
  buyerType?: 'verified_buyer' | 'critical_buyer' | 'bad_buyer';
  issueReason?: string;
  qrTokenUsed: string;
  qrVerified: boolean;
  createdAt: string;
  status: 'approved' | 'flagged' | 'removed';
}

export interface ModerationItem {
  id: string;
  type: 'price_discrepancy' | 'flagged_review';
  shopId: string;
  shopName: string;
  reporterName: string;
  reportedPriceBand?: PriceBand;
  actualPriceBand?: PriceBand;
  reviewId?: string;
  reason: string;
  createdAt: string;
  status: 'pending' | 'approved' | 'rejected';
}

export interface PilotConfig {
  platformTitle: string;
  marketName: string;
  city: string;
  accentTheme: AccentTheme;
  showEmergingSpotlight: boolean;
  weights: MeritWeights;
  categories: BazaarCategory[];
  shops: Shop[];
}

export interface PilotKpis {
  verifiedShops: number;
  totalShops: number;
  targetShops: number;
  qrWebSessions: number;
  targetSessions: number;
  verifiedReviews: number;
  avgMeritScore: number;
  manipulationIncidents: number;
  smsQueriesCount: number;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: Exclude<UserRole, 'public'>;
  shopId?: string;
}

export interface AuthSession {
  token: string;
  user: AuthUser;
}

export interface SmsMessage {
  id: string;
  direction: 'outbound' | 'inbound';
  text: string;
  timestamp: string;
}
