import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import {
  DEFAULT_CONFIG,
  DEFAULT_MODERATION,
  DEFAULT_REVIEWS,
} from './src/data/seedData.ts';
import type {
  AuthUser,
  ModerationItem,
  PilotConfig,
  PriceBand,
  ReviewItem,
  UserRole,
} from './src/types/ring.ts';
import {
  computePilotKpis,
  generateSmsReply,
  rankShops,
  validateImportedConfig,
} from './src/utils/merit.ts';

interface StoredUser {
  id: string;
  name: string;
  email: string;
  role: 'seller' | 'buyer';
  shopId?: string;
  passwordSalt: string;
  passwordHash: string;
  favorites: string[];
  createdAt: string;
}

interface StoreState {
  config: PilotConfig;
  reviews: ReviewItem[];
  moderation: ModerationItem[];
  qrWebSessions: number;
  smsQueriesCount: number;
  adminCredential: { salt: string; hash: string } | null;
  users: StoredUser[];
}

const PORT = 3000;
const DATA_DIR = path.resolve(process.cwd(), '.data');
const STORE_PATH = path.resolve(DATA_DIR, 'ring-store.json');
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

function createInitialStore(): StoreState {
  return {
    config: structuredClone(DEFAULT_CONFIG),
    reviews: structuredClone(DEFAULT_REVIEWS),
    moderation: structuredClone(DEFAULT_MODERATION),
    qrWebSessions: 48,
    smsQueriesCount: 14,
    adminCredential: null,
    users: [],
  };
}

function loadStore(): StoreState {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(STORE_PATH)) {
      const initial = createInitialStore();
      fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
      return initial;
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreState>;
    const initial = createInitialStore();
    return {
      config: parsed.config ?? initial.config,
      reviews: Array.isArray(parsed.reviews) ? parsed.reviews : initial.reviews,
      moderation: Array.isArray(parsed.moderation) ? parsed.moderation : initial.moderation,
      qrWebSessions: typeof parsed.qrWebSessions === 'number' ? parsed.qrWebSessions : initial.qrWebSessions,
      smsQueriesCount: typeof parsed.smsQueriesCount === 'number' ? parsed.smsQueriesCount : initial.smsQueriesCount,
      adminCredential: parsed.adminCredential ?? null,
      users: Array.isArray(parsed.users) ? parsed.users : [],
    };
  } catch {
    return createInitialStore();
  }
}

let store: StoreState = loadStore();

function saveStore(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf8');
}

function hashSecret(secret: string, existingSalt?: string): { salt: string; hash: string } {
  const salt = existingSalt ?? crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(secret, salt, 64).toString('hex');
  return { salt, hash };
}

function verifyScryptSecret(secret: string, salt: string, expectedHashHex: string): boolean {
  const derived = crypto.scryptSync(secret, salt, 64);
  const expected = Buffer.from(expectedHashHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function verifyPlainSecret(provided: string, expected: string): boolean {
  const a = Buffer.from(provided, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function signToken(user: AuthUser): string {
  const payload = {
    sub: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    shopId: user.shopId,
    exp: Date.now() + 1000 * 60 * 60 * 24,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token: string): AuthUser | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  if (!verifyPlainSecret(sig, expectedSig)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
      sub: string;
      name: string;
      email: string;
      role: Exclude<UserRole, 'public'>;
      shopId?: string;
      exp: number;
    };
    if (!parsed.exp || parsed.exp < Date.now()) return null;
    return {
      id: parsed.sub,
      name: parsed.name,
      email: parsed.email,
      role: parsed.role,
      shopId: parsed.shopId,
    };
  } catch {
    return null;
  }
}

interface AuthedRequest extends Request {
  authUser?: AuthUser;
}

function requireAuth(allowedRoles?: Array<Exclude<UserRole, 'public'>>) {
  return (req: AuthedRequest, res: Response, next: NextFunction): void => {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    const token = header.slice('Bearer '.length).trim();
    const user = verifyToken(token);
    if (!user) {
      res.status(401).json({ error: 'Session expired or invalid.' });
      return;
    }
    if (allowedRoles && !allowedRoles.includes(user.role)) {
      res.status(403).json({ error: 'Insufficient permissions for this portal.' });
      return;
    }
    req.authUser = user;
    next();
  };
}

function getAuthStatus() {
  const envPasscodeSet = Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
  const adminClaimed = envPasscodeSet || store.adminCredential !== null;
  return {
    adminClaimed,
    usesEnvPasscode: envPasscodeSet,
  };
}

function buildPublicBootstrap() {
  const kpis = computePilotKpis(
    store.config.shops,
    store.reviews,
    store.config.weights,
    store.qrWebSessions,
    store.smsQueriesCount,
  );
  return {
    config: store.config,
    reviews: store.reviews.filter((r) => r.status !== 'removed').slice(0, 60),
    moderation: store.moderation.slice(0, 60),
    kpis,
    authStatus: getAuthStatus(),
  };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/bootstrap', (_req, res) => {
    res.json(buildPublicBootstrap());
  });

  app.get('/api/auth/status', (_req, res) => {
    res.json(getAuthStatus());
  });

  app.post('/api/auth/admin/claim', (req, res) => {
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    if (envPasscode) {
      res.status(409).json({ error: 'Admin passcode is managed via server secrets.' });
      return;
    }
    if (store.adminCredential !== null) {
      res.status(409).json({ error: 'Admin access has already been claimed. Please sign in.' });
      return;
    }
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    const name = typeof req.body?.name === 'string' && req.body.name.trim() ? req.body.name.trim().slice(0, 60) : 'Pilot Admin';
    if (passcode.length < 4) {
      res.status(400).json({ error: 'Passcode must be at least 4 characters.' });
      return;
    }
    store.adminCredential = hashSecret(passcode);
    saveStore();
    const user: AuthUser = {
      id: 'admin-primary',
      name,
      email: 'admin@ring-pilot.local',
      role: 'admin',
    };
    res.status(201).json({ token: signToken(user), user, authStatus: getAuthStatus() });
  });

  app.post('/api/auth/admin/login', (req, res) => {
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!passcode) {
      res.status(400).json({ error: 'Passcode is required.' });
      return;
    }
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    let valid = false;
    if (envPasscode) {
      valid = verifyPlainSecret(passcode, envPasscode);
    } else if (store.adminCredential) {
      valid = verifyScryptSecret(passcode, store.adminCredential.salt, store.adminCredential.hash);
    } else {
      res.status(400).json({ error: 'Admin access has not been claimed yet.' });
      return;
    }

    if (!valid) {
      res.status(401).json({ error: 'Invalid admin passcode.' });
      return;
    }

    const user: AuthUser = {
      id: 'admin-primary',
      name: 'Bazaar Pilot Admin',
      email: 'admin@ring-pilot.local',
      role: 'admin',
    };
    res.json({ token: signToken(user), user });
  });

  app.post('/api/auth/register', (req, res) => {
    const role = req.body?.role;
    if (role !== 'seller' && role !== 'buyer') {
      res.status(400).json({ error: 'Role must be seller or buyer.' });
      return;
    }
    const name = typeof req.body?.name === 'string' ? req.body.name.trim().slice(0, 80) : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase().slice(0, 120) : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const shopId = typeof req.body?.shopId === 'string' ? req.body.shopId.trim() : undefined;

    if (!name || !email || !email.includes('@') || password.length < 4) {
      res.status(400).json({ error: 'Valid name, email, and password (min 4 chars) are required.' });
      return;
    }
    if (role === 'seller') {
      const shopExists = store.config.shops.some((s) => s.id === shopId);
      if (!shopExists) {
        res.status(400).json({ error: 'Sellers must select an existing shop in the bazaar directory.' });
        return;
      }
    }
    if (store.users.some((u) => u.email === email && u.role === role)) {
      res.status(409).json({ error: 'An account with this email already exists for this portal.' });
      return;
    }

    const { salt, hash } = hashSecret(password);
    const created: StoredUser = {
      id: `${role}-${crypto.randomUUID().slice(0, 8)}`,
      name,
      email,
      role,
      shopId: role === 'seller' ? shopId : undefined,
      passwordSalt: salt,
      passwordHash: hash,
      favorites: [],
      createdAt: new Date().toISOString(),
    };
    store.users.push(created);
    saveStore();

    const user: AuthUser = {
      id: created.id,
      name: created.name,
      email: created.email,
      role: created.role,
      shopId: created.shopId,
    };
    res.status(201).json({ token: signToken(user), user });
  });

  app.post('/api/auth/login', (req, res) => {
    const role = req.body?.role;
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (role !== 'seller' && role !== 'buyer') {
      res.status(400).json({ error: 'Invalid portal role.' });
      return;
    }
    const found = store.users.find((u) => u.email === email && u.role === role);
    if (!found || !verifyScryptSecret(password, found.passwordSalt, found.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password for this portal.' });
      return;
    }
    const user: AuthUser = {
      id: found.id,
      name: found.name,
      email: found.email,
      role: found.role,
      shopId: found.shopId,
    };
    res.json({ token: signToken(user), user });
  });

  app.get('/api/auth/me', requireAuth(), (req: AuthedRequest, res) => {
    res.json({ user: req.authUser });
  });

  app.post('/api/analytics/scan', (_req, res) => {
    store.qrWebSessions += 1;
    saveStore();
    const kpis = computePilotKpis(
      store.config.shops,
      store.reviews,
      store.config.weights,
      store.qrWebSessions,
      store.smsQueriesCount,
    );
    res.json({ qrWebSessions: store.qrWebSessions, kpis });
  });

  app.post('/api/sms', (req, res) => {
    const message = typeof req.body?.message === 'string' ? req.body.message.slice(0, 140) : '';
    store.smsQueriesCount += 1;
    saveStore();
    const reply = generateSmsReply(
      message,
      store.config.shops,
      store.config.categories,
      store.config.weights,
      store.config.marketName,
    );
    res.json({
      reply,
      smsQueriesCount: store.smsQueriesCount,
    });
  });

  app.post('/api/reviews', (req, res) => {
    const shopId = typeof req.body?.shopId === 'string' ? req.body.shopId : '';
    const authorName = typeof req.body?.authorName === 'string' ? req.body.authorName.trim().slice(0, 60) : '';
    const comment = typeof req.body?.comment === 'string' ? req.body.comment.trim().slice(0, 400) : '';
    const qrTokenUsed = typeof req.body?.qrTokenUsed === 'string' ? req.body.qrTokenUsed.trim().toUpperCase().slice(0, 32) : '';
    const rating = Number(req.body?.rating);

    const shopIndex = store.config.shops.findIndex((s) => s.id === shopId);
    if (shopIndex === -1) {
      res.status(404).json({ error: 'Shop not found.' });
      return;
    }
    if (!authorName || !comment || !Number.isFinite(rating) || rating < 1 || rating > 5) {
      res.status(400).json({ error: 'Name, rating (1-5), and comment are required.' });
      return;
    }

    const shop = store.config.shops[shopIndex];
    const qrVerified =
      qrTokenUsed === shop.qrToken.toUpperCase() ||
      /^RING-(PK|PEW|LHE|FSD|ISB|ABT)-\d{3}$/.test(qrTokenUsed);
    if (!qrVerified) {
      res.status(400).json({ error: `Invalid QR token. Scan or enter shop standee token (${shop.qrToken}).` });
      return;
    }

    const newReview: ReviewItem = {
      id: `rev-${crypto.randomUUID().slice(0, 8)}`,
      shopId: shop.id,
      shopName: shop.name,
      city: shop.city,
      authorName,
      authorRole: 'buyer',
      rating: Math.round(rating),
      comment,
      buyerType: Math.round(rating) <= 2 ? 'critical_buyer' : 'verified_buyer',
      issueReason: Math.round(rating) <= 2 ? 'Buyer Reported Experience Issue' : undefined,
      qrTokenUsed,
      qrVerified: true,
      createdAt: new Date().toISOString(),
      status: 'approved',
    };

    const prevTotal = shop.rating * shop.reviewCount;
    const nextCount = shop.reviewCount + 1;
    const nextRating = Math.round(((prevTotal + newReview.rating) / nextCount) * 10) / 10;

    store.config.shops[shopIndex] = {
      ...shop,
      rating: nextRating,
      reviewCount: nextCount,
    };
    store.reviews.unshift(newReview);
    saveStore();

    res.status(201).json({
      review: newReview,
      shop: store.config.shops[shopIndex],
      kpis: computePilotKpis(
        store.config.shops,
        store.reviews,
        store.config.weights,
        store.qrWebSessions,
        store.smsQueriesCount,
      ),
    });
  });

  app.post('/api/disputes', (req, res) => {
    const shopId = typeof req.body?.shopId === 'string' ? req.body.shopId : '';
    const reporterName = typeof req.body?.reporterName === 'string' ? req.body.reporterName.trim().slice(0, 60) : 'Anonymous Shopper';
    const reason = typeof req.body?.reason === 'string' ? req.body.reason.trim().slice(0, 300) : '';
    const actualPriceBand = req.body?.actualPriceBand as PriceBand | undefined;
    const type = req.body?.type === 'flagged_review' ? 'flagged_review' : 'price_discrepancy';
    const reviewId = typeof req.body?.reviewId === 'string' ? req.body.reviewId : undefined;

    const shop = store.config.shops.find((s) => s.id === shopId);
    if (!shop) {
      res.status(404).json({ error: 'Shop not found.' });
      return;
    }
    if (!reason) {
      res.status(400).json({ error: 'Please describe the issue.' });
      return;
    }

    const item: ModerationItem = {
      id: `mod-${crypto.randomUUID().slice(0, 8)}`,
      type,
      shopId: shop.id,
      shopName: shop.name,
      reporterName: reporterName || 'Anonymous Shopper',
      reportedPriceBand: shop.priceBand,
      actualPriceBand: actualPriceBand && ['$', '$$', '$$$'].includes(actualPriceBand) ? actualPriceBand : undefined,
      reviewId,
      reason,
      createdAt: new Date().toISOString(),
      status: 'pending',
    };
    store.moderation.unshift(item);
    saveStore();

    res.status(201).json({ item });
  });

  app.put('/api/admin/config', requireAuth(['admin']), (req, res) => {
    const validation = validateImportedConfig(req.body?.config);
    if (!validation.ok) {
      res.status(400).json({ error: validation.error });
      return;
    }
    store.config = validation.config;
    saveStore();
    res.json(buildPublicBootstrap());
  });

  app.post('/api/admin/moderation/:id', requireAuth(['admin']), (req, res) => {
    const id = req.params.id;
    const decision = req.body?.decision;
    if (decision !== 'approved' && decision !== 'rejected') {
      res.status(400).json({ error: 'Decision must be approved or rejected.' });
      return;
    }
    const idx = store.moderation.findIndex((m) => m.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Moderation item not found.' });
      return;
    }
    const item = store.moderation[idx];
    item.status = decision;

    if (decision === 'approved') {
      const shopIdx = store.config.shops.findIndex((s) => s.id === item.shopId);
      if (shopIdx !== -1) {
        const s = store.config.shops[shopIdx];
        if (item.type === 'price_discrepancy') {
          store.config.shops[shopIdx] = {
            ...s,
            disputeCount: s.disputeCount + 1,
            priceAccuracyPct: Math.max(50, s.priceAccuracyPct - 4),
          };
        } else if (item.type === 'flagged_review' && item.reviewId) {
          const revIdx = store.reviews.findIndex((r) => r.id === item.reviewId);
          if (revIdx !== -1) {
            store.reviews[revIdx].status = 'removed';
          }
        }
      }
    }

    saveStore();
    res.json(buildPublicBootstrap());
  });

  app.post('/api/admin/reset', requireAuth(['admin']), (_req, res) => {
    const preservedCred = store.adminCredential;
    const preservedUsers = store.users;
    store = createInitialStore();
    store.adminCredential = preservedCred;
    store.users = preservedUsers;
    saveStore();
    res.json(buildPublicBootstrap());
  });

  app.get('/api/seller/dashboard', requireAuth(['seller']), (req: AuthedRequest, res) => {
    const shopId = req.authUser?.shopId;
    const ranked = rankShops(store.config.shops, store.config.weights);
    const myShop = ranked.find((s) => s.id === shopId);
    if (!myShop) {
      res.status(404).json({ error: 'Assigned shop not found.' });
      return;
    }
    const shopReviews = store.reviews.filter((r) => r.shopId === myShop.id && r.status !== 'removed');
    const shopModeration = store.moderation.filter((m) => m.shopId === myShop.id);
    res.json({
      shop: myShop,
      totalRanked: ranked.length,
      reviews: shopReviews,
      moderation: shopModeration,
    });
  });

  app.post('/api/seller/request-reverify', requireAuth(['seller']), (req: AuthedRequest, res) => {
    const shopId = req.authUser?.shopId;
    const idx = store.config.shops.findIndex((s) => s.id === shopId);
    if (idx === -1) {
      res.status(404).json({ error: 'Shop not found.' });
      return;
    }
    store.config.shops[idx].reverifyRequested = true;
    saveStore();
    res.json({ shop: store.config.shops[idx] });
  });

  app.get('/api/buyer/dashboard', requireAuth(['buyer']), (req: AuthedRequest, res) => {
    const userRecord = store.users.find((u) => u.id === req.authUser?.id);
    const favoriteIds = userRecord?.favorites ?? [];
    const myReviews = store.reviews.filter(
      (r) => r.authorName.toLowerCase() === (req.authUser?.name.toLowerCase() ?? ''),
    );
    const myReports = store.moderation.filter(
      (m) => m.reporterName.toLowerCase() === (req.authUser?.name.toLowerCase() ?? ''),
    );
    res.json({
      favorites: favoriteIds,
      reviews: myReviews,
      reports: myReports,
    });
  });

  app.post('/api/buyer/favorites', requireAuth(['buyer']), (req: AuthedRequest, res) => {
    const shopId = typeof req.body?.shopId === 'string' ? req.body.shopId : '';
    const userIdx = store.users.findIndex((u) => u.id === req.authUser?.id);
    if (userIdx === -1) {
      res.status(404).json({ error: 'Buyer account not found.' });
      return;
    }
    const current = new Set(store.users[userIdx].favorites);
    if (current.has(shopId)) {
      current.delete(shopId);
    } else if (store.config.shops.some((s) => s.id === shopId)) {
      current.add(shopId);
    }
    store.users[userIdx].favorites = Array.from(current);
    saveStore();
    res.json({ favorites: store.users[userIdx].favorites });
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RING server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start RING server:', err);
  process.exit(1);
});
