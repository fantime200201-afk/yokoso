import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express, { NextFunction, Request, Response } from 'express';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, 'data');
const STORE_FILE = path.resolve(DATA_DIR, 'store.json');

if (!STORE_FILE.startsWith(DATA_DIR + path.sep)) {
  throw new Error('Invalid store file path');
}

const PORT = Number(process.env.PORT) || 3000;
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

interface StoredUser {
  id: string;
  name: string;
  username: string;
  email: string;
  phone: string;
  passwordHash: string;
  rewardPoints: number;
  createdAt: string;
}

interface AdminCredential {
  username: string;
  passwordHash: string;
}

interface StoreDatabase {
  adminCredential: AdminCredential | null;
  users: StoredUser[];
  siteConfig: Record<string, unknown> | null;
  products: Record<string, unknown>[] | null;
  orders: Record<string, unknown>[];
}

interface TokenPayload {
  sub: string;
  username: string;
  role: 'admin' | 'customer';
  exp: number;
}

interface AuthenticatedRequest extends Request {
  auth?: TokenPayload;
}

function ensureStore(): StoreDatabase {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_FILE)) {
    const initial: StoreDatabase = {
      adminCredential: null,
      users: [],
      siteConfig: null,
      products: null,
      orders: [],
    };
    fs.writeFileSync(STORE_FILE, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreDatabase>;
    return {
      adminCredential: parsed.adminCredential ?? null,
      users: Array.isArray(parsed.users) ? parsed.users : [],
      siteConfig: parsed.siteConfig ?? null,
      products: Array.isArray(parsed.products) ? parsed.products : null,
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
    };
  } catch {
    return {
      adminCredential: null,
      users: [],
      siteConfig: null,
      products: null,
      orders: [],
    };
  }
}

function saveStore(db: StoreDatabase): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpFile = path.resolve(DATA_DIR, 'store.json.tmp');
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmpFile, STORE_FILE);
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, hexHash] = parts;
  if (!salt || !hexHash) return false;
  const expectedBuf = Buffer.from(hexHash, 'hex');
  const actualBuf = crypto.scryptSync(password, salt, 64);
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

function constantTimeStringMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function signToken(payload: Omit<TokenPayload, 'exp'>): string {
  const fullPayload: TokenPayload = {
    ...payload,
    exp: Date.now() + 1000 * 60 * 60 * 24,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  if (!constantTimeStringMatch(sig, expectedSig)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as TokenPayload;
    if (!parsed.exp || parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

function isSafeImageRef(value: unknown): boolean {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/')) return true;
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) return true;
  if (/^data:image\/(png|jpeg|jpg|webp|gif|x-icon|vnd\.microsoft\.icon);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return true;
  }
  return false;
}

function sanitizeConfigUrls(obj: Record<string, unknown>): boolean {
  const directKeys = ['logoImageUrl', 'faviconUrl'];
  for (const key of directKeys) {
    if (key in obj && !isSafeImageRef(obj[key])) return false;
  }
  if (Array.isArray(obj.heroSlides)) {
    for (const slide of obj.heroSlides) {
      if (slide && typeof slide === 'object' && 'imageUrl' in slide) {
        if (!isSafeImageRef((slide as Record<string, unknown>).imageUrl)) return false;
      }
    }
  }
  if (Array.isArray(obj.collectionPromos)) {
    for (const promo of obj.collectionPromos) {
      if (promo && typeof promo === 'object' && 'customImageUrl' in promo) {
        if (!isSafeImageRef((promo as Record<string, unknown>).customImageUrl)) return false;
      }
    }
  }
  return true;
}

function getEnvAdminCredentials(): { username: string; password: string } | null {
  const envPass = (process.env.ADMIN_PASSWORD || '').trim();
  if (!envPass) return null;
  const envUser = (process.env.ADMIN_USERNAME || 'admin').trim() || 'admin';
  return { username: envUser, password: envPass };
}

function authMiddleware(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  const token = header.slice(7).trim();
  const payload = verifyToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Session expired or invalid' });
    return;
  }
  req.auth = payload;
  next();
}

function adminOnly(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  if (!req.auth || req.auth.role !== 'admin') {
    res.status(403).json({ error: 'Admin privileges required' });
    return;
  }
  next();
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '6mb' }));

  // Public Storefront Boot Data
  app.get('/api/storefront', (_req, res) => {
    const db = ensureStore();
    const envAdmin = getEnvAdminCredentials();
    res.json({
      adminConfigured: Boolean(envAdmin || db.adminCredential),
      envAdminActive: Boolean(envAdmin),
      siteConfig: db.siteConfig,
      products: db.products,
    });
  });

  // First-Run Admin Claim (when ADMIN_PASSWORD env is unset and no adminCredential exists yet)
  app.post('/api/auth/claim-admin', (req, res) => {
    const db = ensureStore();
    if (getEnvAdminCredentials() || db.adminCredential) {
      res.status(409).json({ error: 'Admin account is already configured' });
      return;
    }
    const username = typeof req.body?.username === 'string' ? req.body.username.trim() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (username.length < 3 || password.length < 6) {
      res.status(400).json({ error: 'Username (min 3 chars) and password (min 6 chars) required' });
      return;
    }
    db.adminCredential = {
      username,
      passwordHash: hashPassword(password),
    };
    saveStore(db);

    const token = signToken({ sub: 'admin', username, role: 'admin' });
    res.status(201).json({
      token,
      user: {
        id: 'admin',
        name: 'Store Administrator',
        username,
        email: 'admin@vibrantbd.com',
        phone: '',
        rewardPoints: 0,
        role: 'admin',
      },
    });
  });

  // Customer Signup
  app.post('/api/auth/signup', (req, res) => {
    const db = ensureStore();
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const username = typeof req.body?.username === 'string' ? req.body.username.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!name || !email || password.length < 6) {
      res.status(400).json({ error: 'Name, valid email, and password (6+ chars) are required' });
      return;
    }

    const chosenUsername = (username || email.split('@')[0]).toLowerCase();
    const envAdmin = getEnvAdminCredentials();
    if (
      (envAdmin && envAdmin.username.toLowerCase() === chosenUsername) ||
      (db.adminCredential && db.adminCredential.username.toLowerCase() === chosenUsername)
    ) {
      res.status(409).json({ error: 'Username is reserved' });
      return;
    }

    const exists = db.users.some(
      (u) => u.email.toLowerCase() === email || u.username.toLowerCase() === chosenUsername
    );
    if (exists) {
      res.status(409).json({ error: 'An account with this email or username already exists' });
      return;
    }

    const newUser: StoredUser = {
      id: `usr_${crypto.randomUUID().slice(0, 8)}`,
      name,
      username: chosenUsername,
      email,
      phone,
      passwordHash: hashPassword(password),
      rewardPoints: 100,
      createdAt: new Date().toISOString(),
    };
    db.users.push(newUser);
    saveStore(db);

    const token = signToken({ sub: newUser.id, username: newUser.username, role: 'customer' });
    res.status(201).json({
      token,
      user: {
        id: newUser.id,
        name: newUser.name,
        username: newUser.username,
        email: newUser.email,
        phone: newUser.phone,
        rewardPoints: newUser.rewardPoints,
        role: 'customer',
      },
    });
  });

  // Unified Login (Customer OR Admin in the same login form!)
  app.post('/api/auth/login', (req, res) => {
    const db = ensureStore();
    const identifier = typeof req.body?.identifier === 'string' ? req.body.identifier.trim() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!identifier || !password) {
      res.status(400).json({ error: 'Username/email and password are required' });
      return;
    }

    // 1. Check Admin credentials first (env override takes precedence over claimed hash)
    const envAdmin = getEnvAdminCredentials();
    if (envAdmin) {
      if (
        identifier.toLowerCase() === envAdmin.username.toLowerCase() &&
        constantTimeStringMatch(password, envAdmin.password)
      ) {
        const token = signToken({ sub: 'admin', username: envAdmin.username, role: 'admin' });
        res.json({
          token,
          user: {
            id: 'admin',
            name: 'Store Administrator',
            username: envAdmin.username,
            email: 'admin@vibrantbd.com',
            phone: '',
            rewardPoints: 0,
            role: 'admin',
          },
        });
        return;
      }
    } else if (db.adminCredential) {
      if (
        identifier.toLowerCase() === db.adminCredential.username.toLowerCase() &&
        verifyPassword(password, db.adminCredential.passwordHash)
      ) {
        const token = signToken({
          sub: 'admin',
          username: db.adminCredential.username,
          role: 'admin',
        });
        res.json({
          token,
          user: {
            id: 'admin',
            name: 'Store Administrator',
            username: db.adminCredential.username,
            email: 'admin@vibrantbd.com',
            phone: '',
            rewardPoints: 0,
            role: 'admin',
          },
        });
        return;
      }
    }

    // 2. Check Customer accounts
    const lower = identifier.toLowerCase();
    const matchedUser = db.users.find(
      (u) => u.email.toLowerCase() === lower || u.username.toLowerCase() === lower
    );
    if (!matchedUser || !verifyPassword(password, matchedUser.passwordHash)) {
      res.status(401).json({ error: 'Invalid username/email or password' });
      return;
    }

    const token = signToken({
      sub: matchedUser.id,
      username: matchedUser.username,
      role: 'customer',
    });
    res.json({
      token,
      user: {
        id: matchedUser.id,
        name: matchedUser.name,
        username: matchedUser.username,
        email: matchedUser.email,
        phone: matchedUser.phone,
        rewardPoints: matchedUser.rewardPoints,
        role: 'customer',
      },
    });
  });

  // Current Authenticated Profile & Orders
  app.get('/api/auth/me', authMiddleware, (req: AuthenticatedRequest, res) => {
    const db = ensureStore();
    if (req.auth?.role === 'admin') {
      res.json({
        user: {
          id: 'admin',
          name: 'Store Administrator',
          username: req.auth.username,
          email: 'admin@vibrantbd.com',
          phone: '',
          rewardPoints: 0,
          role: 'admin',
        },
        orders: db.orders,
      });
      return;
    }

    const user = db.users.find((u) => u.id === req.auth?.sub);
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    const userOrders = db.orders.filter((o) => o.customerId === user.id);
    res.json({
      user: {
        id: user.id,
        name: user.name,
        username: user.username,
        email: user.email,
        phone: user.phone,
        rewardPoints: user.rewardPoints,
        role: 'customer',
      },
      orders: userOrders,
    });
  });

  // Public Order Placement (optionally tied to signed-in user)
  app.post('/api/orders', (req, res) => {
    const db = ensureStore();
    const body = req.body;
    if (!body || typeof body.customerName !== 'string' || !Array.isArray(body.items)) {
      res.status(400).json({ error: 'Invalid order payload' });
      return;
    }

    const header = req.headers.authorization || '';
    const tokenPayload = header.startsWith('Bearer ') ? verifyToken(header.slice(7).trim()) : null;

    const orderId = `VIB-${Math.floor(100000 + Math.random() * 900000)}`;
    const newOrder: Record<string, unknown> = {
      id: orderId,
      createdAt: new Date().toISOString(),
      customerId: tokenPayload?.sub ?? null,
      customerName: body.customerName.trim(),
      phone: typeof body.phone === 'string' ? body.phone.trim() : '',
      address: typeof body.address === 'string' ? body.address.trim() : '',
      deliveryZone: body.deliveryZone === 'outside-dhaka' ? 'outside-dhaka' : 'inside-dhaka',
      paymentMethod: body.paymentMethod || 'cod',
      items: body.items,
      subtotal: Number(body.subtotal) || 0,
      shippingFee: Number(body.shippingFee) || 0,
      discountAmount: Number(body.discountAmount) || 0,
      total: Number(body.total) || 0,
      status: 'Confirmed',
    };

    db.orders.unshift(newOrder);

    let updatedPoints: number | undefined;
    if (tokenPayload?.role === 'customer') {
      const user = db.users.find((u) => u.id === tokenPayload.sub);
      if (user) {
        user.rewardPoints += Math.floor((Number(body.total) || 0) / 100);
        updatedPoints = user.rewardPoints;
      }
    }

    saveStore(db);
    res.status(201).json({ order: newOrder, rewardPoints: updatedPoints });
  });

  // ADMIN ROUTES
  app.put('/api/admin/config', authMiddleware, adminOnly, (req, res) => {
    const db = ensureStore();
    const config = req.body?.siteConfig;
    if (!config || typeof config !== 'object') {
      res.status(400).json({ error: 'Invalid site configuration' });
      return;
    }
    if (!sanitizeConfigUrls(config as Record<string, unknown>)) {
      res.status(400).json({ error: 'Invalid or unsafe image/icon URL detected' });
      return;
    }
    db.siteConfig = config as Record<string, unknown>;
    saveStore(db);
    res.json({ siteConfig: db.siteConfig });
  });

  app.put('/api/admin/products', authMiddleware, adminOnly, (req, res) => {
    const db = ensureStore();
    const products = req.body?.products;
    if (!Array.isArray(products)) {
      res.status(400).json({ error: 'Products must be an array' });
      return;
    }
    for (const p of products) {
      if (p && typeof p === 'object' && 'customImageUrl' in p) {
        if (!isSafeImageRef((p as Record<string, unknown>).customImageUrl)) {
          res.status(400).json({ error: 'Invalid product image URL' });
          return;
        }
      }
    }
    db.products = products as Record<string, unknown>[];
    saveStore(db);
    res.json({ products: db.products });
  });

  app.get('/api/admin/overview', authMiddleware, adminOnly, (_req, res) => {
    const db = ensureStore();
    res.json({
      orders: db.orders,
      customers: db.users.map((u) => ({
        id: u.id,
        name: u.name,
        username: u.username,
        email: u.email,
        phone: u.phone,
        rewardPoints: u.rewardPoints,
        createdAt: u.createdAt,
      })),
    });
  });

  app.patch('/api/admin/orders/:id', authMiddleware, adminOnly, (req, res) => {
    const db = ensureStore();
    const { id } = req.params;
    const status = req.body?.status;
    const allowed = ['Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
    if (!allowed.includes(status)) {
      res.status(400).json({ error: 'Invalid order status' });
      return;
    }
    const order = db.orders.find((o) => o.id === id);
    if (!order) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }
    order.status = status;
    saveStore(db);
    res.json({ order });
  });

  app.post('/api/admin/credentials', authMiddleware, adminOnly, (req, res) => {
    if (getEnvAdminCredentials()) {
      res.status(400).json({
        error: 'Admin credentials are managed via environment secrets (ADMIN_USERNAME / ADMIN_PASSWORD).',
      });
      return;
    }
    const db = ensureStore();
    const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newUsername = typeof req.body?.newUsername === 'string' ? req.body.newUsername.trim() : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

    if (!db.adminCredential || !verifyPassword(currentPassword, db.adminCredential.passwordHash)) {
      res.status(401).json({ error: 'Current password is incorrect' });
      return;
    }
    if (newUsername.length < 3 || newPassword.length < 6) {
      res.status(400).json({ error: 'New username (min 3 chars) and password (min 6 chars) required' });
      return;
    }

    db.adminCredential = {
      username: newUsername,
      passwordHash: hashPassword(newPassword),
    };
    saveStore(db);

    const token = signToken({ sub: 'admin', username: newUsername, role: 'admin' });
    res.json({ token, username: newUsername });
  });

  // Vite Dev Middleware vs Static Production Build
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Vibrant storefront server running on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
