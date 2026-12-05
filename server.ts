import crypto from 'crypto';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { readDb, UPLOADS_DIR, writeDb } from './server/db.ts';
import type {
  Banner,
  Category,
  CustomerProfile,
  Order,
  OrderItem,
  OrderStatus,
  Product,
  StoreSettings,
} from './src/types.ts';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const MAX_PASSWORD_LEN = 128;

interface RateBucket {
  count: number;
  resetAt: number;
}

const rateBuckets = new Map<string, RateBucket>();

function createRateLimiter(windowMs: number, maxRequests: number, keyPrefix: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const key = `${keyPrefix}:${ip}`;
    const now = Date.now();
    const existing = rateBuckets.get(key);

    if (!existing || existing.resetAt <= now) {
      rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
      if (rateBuckets.size > 5000) {
        for (const [k, v] of rateBuckets.entries()) {
          if (v.resetAt <= now) rateBuckets.delete(k);
        }
      }
      next();
      return;
    }

    if (existing.count >= maxRequests) {
      const retryAfter = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfter));
      res.status(429).json({ error: 'Too many requests. Please try again shortly.' });
      return;
    }

    existing.count += 1;
    next();
  };
}

const apiGlobalLimiter = createRateLimiter(60 * 1000, 240, 'api');
const authStrictLimiter = createRateLimiter(15 * 60 * 1000, 12, 'auth');
const submitLimiter = createRateLimiter(15 * 60 * 1000, 25, 'submit');

interface TokenPayload {
  sub: string;
  role: 'admin' | 'customer';
  email?: string;
  exp: number;
}

interface AuthenticatedRequest extends Request {
  authUser?: TokenPayload;
}

function signToken(payload: Omit<TokenPayload, 'exp'>, ttlSeconds = 60 * 60 * 24 * 7): string {
  const fullPayload: TokenPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token: string): TokenPayload | null {
  try {
    if (token.length > 2048) return null;
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [encoded, sig] = parts;
    const expectedSig = crypto
      .createHmac('sha256', SESSION_SECRET)
      .update(encoded)
      .digest('base64url');
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }
    const decoded = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8')) as TokenPayload;
    if (
      !decoded ||
      typeof decoded.sub !== 'string' ||
      (decoded.role !== 'admin' && decoded.role !== 'customer') ||
      typeof decoded.exp !== 'number' ||
      decoded.exp < Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

function hashPassword(password: string): string {
  const bounded = password.slice(0, MAX_PASSWORD_LEN);
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(bounded, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  if (!password || password.length > MAX_PASSWORD_LEN) return false;
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(derived, expectedBuf);
}

function timingSafeStringEqual(a: string, b: string): boolean {
  if (a.length > MAX_PASSWORD_LEN || b.length > MAX_PASSWORD_LEN) return false;
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function extractBearer(req: Request): TokenPayload | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  if (!token) return null;
  return verifyToken(token);
}

function requireCustomerOrAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const payload = extractBearer(req);
  if (!payload) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  req.authUser = payload;
  next();
}

function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const payload = extractBearer(req);
  if (!payload || payload.role !== 'admin') {
    res.status(403).json({ error: 'Admin access required' });
    return;
  }
  req.authUser = payload;
  next();
}

function sanitizeText(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function sanitizeNumber(val: unknown, min: number, max: number, fallback: number): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function isSafeImageRef(url: string): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/uploads/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90);
}

function toPublicCustomer(customer: ReturnType<typeof readDb>['customers'][number]): CustomerProfile {
  return {
    id: customer.id,
    name: customer.name,
    email: customer.email,
    phone: customer.phone,
    addresses: customer.addresses,
    wishlist: customer.wishlist,
    createdAt: customer.createdAt,
  };
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function isSafeInternalRoute(route: unknown): string {
  if (typeof route !== 'string') return '/shop';
  const trimmed = route.trim().slice(0, 120);
  if (trimmed.startsWith('/') && !trimmed.startsWith('//') && !/[<>"']/.test(trimmed)) {
    return trimmed;
  }
  return '/shop';
}

function resolveSafeBaseUrl(req: Request): string {
  if (process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL') {
    return process.env.APP_URL.replace(/\/+$/, '');
  }
  const rawHost = req.get('host') || '';
  const safeHost = /^[a-zA-Z0-9.-]+(:\d{1,5})?$/.test(rawHost) ? rawHost : `localhost:${PORT}`;
  const proto = req.protocol === 'https' ? 'https' : 'http';
  return `${proto}://${safeHost}`;
}

function hasValidImageMagicBytes(buffer: Buffer, mime: string): boolean {
  if (buffer.length < 12) return false;
  if (mime === 'image/png') {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (mime === 'image/jpeg' || mime === 'image/jpg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mime === 'image/webp') {
    return (
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  return false;
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Baseline Security Headers (iframe-compatible for preview)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  app.use(express.json({ limit: '4mb' }));
  app.use('/api', apiGlobalLimiter);

  app.use(
    '/uploads',
    (_req, res, next) => {
      res.setHeader('Content-Security-Policy', "default-src 'none'");
      res.setHeader('X-Content-Type-Options', 'nosniff');
      next();
    },
    express.static(UPLOADS_DIR, { maxAge: '7d' })
  );

  // Public Storefront Read
  app.get('/api/storefront', (_req, res) => {
    const db = readDb();
    res.json({
      products: db.products,
      categories: db.categories,
      banners: db.banners,
      settings: db.settings,
    });
  });

  // Dynamic SEO Sitemap & Robots
  app.get('/sitemap.xml', (req, res) => {
    const db = readDb();
    const baseUrl = resolveSafeBaseUrl(req);

    const staticPaths = [
      '/',
      '/shop',
      '/categories',
      '/about',
      '/contact',
      '/faq',
      '/privacy-policy',
      '/terms',
      '/shipping-policy',
      '/return-policy',
    ];

    const productUrls = db.products.map((p) => `/product/${encodeURIComponent(p.slug)}`);
    const allPaths = [...staticPaths, ...productUrls];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${allPaths
      .map(
        (route) =>
          `  <url>\n    <loc>${escapeXml(`${baseUrl}${route}`)}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>${
            route === '/' ? '1.0' : route.startsWith('/product/') ? '0.8' : '0.7'
          }</priority>\n  </url>`
      )
      .join('\n')}\n</urlset>`;

    res.type('application/xml').send(xml);
  });

  app.get('/robots.txt', (req, res) => {
    const baseUrl = resolveSafeBaseUrl(req);

    res
      .type('text/plain')
      .send(
        `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: ${baseUrl}/sitemap.xml\n`
      );
  });

  // Customer Authentication (Phone Number priority + Email/Gmail option)
  const normalizePhone = (raw: string): string => {
    const digits = raw.replace(/[^0-9]/g, '');
    if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
    return digits;
  };

  app.post('/api/auth/register', authStrictLimiter, (req, res) => {
    const name = sanitizeText(req.body?.name, 80);
    const email = sanitizeText(req.body?.email, 120).toLowerCase();
    const rawPhone = sanitizeText(req.body?.phone, 20);
    const phone = normalizePhone(rawPhone);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const hasValidPhone = phone.length >= 10 && phone.length <= 15;
    const hasValidEmail = email.length > 0 && emailPattern.test(email);

    if (
      name.length < 2 ||
      (!hasValidPhone && !hasValidEmail) ||
      (email.length > 0 && !hasValidEmail) ||
      password.length < 6 ||
      password.length > MAX_PASSWORD_LEN
    ) {
      res.status(400).json({
        error:
          'Provide your full name, a valid 10-digit phone number or Gmail/email, and a password (6–128 characters).',
      });
      return;
    }

    const db = readDb();
    if (hasValidPhone && db.customers.some((c) => normalizePhone(c.phone) === phone)) {
      res.status(409).json({ error: 'An account with this phone number already exists.' });
      return;
    }
    if (hasValidEmail && db.customers.some((c) => c.email && c.email === email)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const newCustomer = {
      id: `cust-${crypto.randomUUID()}`,
      name,
      email: hasValidEmail ? email : '',
      phone: hasValidPhone ? phone : rawPhone,
      passwordHash: hashPassword(password),
      addresses: [],
      wishlist: Array.isArray(req.body?.wishlist)
        ? req.body.wishlist.filter((id: unknown) => typeof id === 'string').slice(0, 100)
        : [],
      createdAt: new Date().toISOString(),
    };

    db.customers.push(newCustomer);
    writeDb(db);

    const token = signToken({
      sub: newCustomer.id,
      role: 'customer',
      email: newCustomer.email || newCustomer.phone,
    });
    res.status(201).json({ token, user: toPublicCustomer(newCustomer) });
  });

  app.post('/api/auth/login', authStrictLimiter, (req, res) => {
    const rawIdentifier = sanitizeText(
      req.body?.identifier ?? req.body?.phone ?? req.body?.email,
      120
    );
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const identifierLower = rawIdentifier.toLowerCase();
    const identifierPhone = normalizePhone(rawIdentifier);

    const db = readDb();
    const found = db.customers.find((c) => {
      if (identifierLower.includes('@')) {
        return c.email && c.email === identifierLower;
      }
      if (identifierPhone.length >= 10) {
        return normalizePhone(c.phone) === identifierPhone;
      }
      return c.email && c.email === identifierLower;
    });

    if (!found || !verifyPassword(password, found.passwordHash)) {
      res.status(401).json({ error: 'Invalid phone number/email or password.' });
      return;
    }

    const token = signToken({
      sub: found.id,
      role: 'customer',
      email: found.email || found.phone,
    });
    res.json({ token, user: toPublicCustomer(found) });
  });

  app.get('/api/auth/me', requireCustomerOrAdmin, (req: AuthenticatedRequest, res) => {
    if (req.authUser?.role === 'admin') {
      res.json({ role: 'admin' });
      return;
    }
    const db = readDb();
    const found = db.customers.find((c) => c.id === req.authUser?.sub);
    if (!found) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }
    res.json({ role: 'customer', user: toPublicCustomer(found) });
  });

  app.put('/api/auth/profile', requireCustomerOrAdmin, (req: AuthenticatedRequest, res) => {
    if (req.authUser?.role !== 'customer') {
      res.status(403).json({ error: 'Customer account required.' });
      return;
    }
    const db = readDb();
    const idx = db.customers.findIndex((c) => c.id === req.authUser?.sub);
    if (idx === -1) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }
    const customer = db.customers[idx];
    const name = sanitizeText(req.body?.name, 80);
    const phone = sanitizeText(req.body?.phone, 20);
    if (name.length >= 2) customer.name = name;
    customer.phone = phone;

    if (Array.isArray(req.body?.addresses)) {
      customer.addresses = req.body.addresses.slice(0, 10).map((addr: Record<string, unknown>) => ({
        id: sanitizeText(addr.id, 60) || `addr-${crypto.randomUUID()}`,
        label: sanitizeText(addr.label, 30) || 'Home',
        fullName: sanitizeText(addr.fullName, 80) || customer.name,
        phone: sanitizeText(addr.phone, 20) || customer.phone,
        line1: sanitizeText(addr.line1, 200),
        city: sanitizeText(addr.city, 60),
        state: sanitizeText(addr.state, 60),
        pincode: sanitizeText(addr.pincode, 12),
        isDefault: Boolean(addr.isDefault),
      }));
    }

    db.customers[idx] = customer;
    writeDb(db);
    res.json({ user: toPublicCustomer(customer) });
  });

  app.put('/api/auth/wishlist', requireCustomerOrAdmin, (req: AuthenticatedRequest, res) => {
    if (req.authUser?.role !== 'customer') {
      res.status(403).json({ error: 'Customer account required.' });
      return;
    }
    const db = readDb();
    const idx = db.customers.findIndex((c) => c.id === req.authUser?.sub);
    if (idx === -1) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }
    const validProductIds = new Set(db.products.map((p) => p.id));
    const incoming: unknown[] = Array.isArray(req.body?.wishlist) ? req.body.wishlist : [];
    const filteredIds = incoming.filter(
      (id): id is string => typeof id === 'string' && validProductIds.has(id)
    );
    db.customers[idx].wishlist = Array.from(new Set<string>(filteredIds)).slice(0, 100);
    writeDb(db);
    res.json({ wishlist: db.customers[idx].wishlist });
  });

  // Customer Order History & Checkout
  app.get('/api/orders/mine', requireCustomerOrAdmin, (req: AuthenticatedRequest, res) => {
    if (req.authUser?.role !== 'customer') {
      res.status(403).json({ error: 'Customer account required.' });
      return;
    }
    const db = readDb();
    const myOrders = db.orders
      .filter((o) => o.userId === req.authUser?.sub)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    res.json({ orders: myOrders });
  });

  app.post('/api/orders', submitLimiter, (req, res) => {
    const authUser = extractBearer(req);
    const db = readDb();

    const customerName = sanitizeText(req.body?.customerName, 80);
    const customerPhone = sanitizeText(req.body?.customerPhone, 20);
    const customerEmail = sanitizeText(req.body?.customerEmail, 120);
    const shippingAddress = sanitizeText(req.body?.shippingAddress, 250);
    const city = sanitizeText(req.body?.city, 60);
    const state = sanitizeText(req.body?.state, 60);
    const pincode = sanitizeText(req.body?.pincode, 12);
    const notes = sanitizeText(req.body?.notes, 400);
    const orderChannel =
      req.body?.orderChannel === 'WhatsApp Enquiry' ? 'WhatsApp Enquiry' : 'Web Checkout';

    if (orderChannel === 'Web Checkout' && authUser?.role !== 'customer') {
      res.status(401).json({ error: 'Please sign in with your phone number or email to confirm your order.' });
      return;
    }

    const rawItems = Array.isArray(req.body?.items) ? req.body.items : [];
    if (customerName.length < 2 || customerPhone.length < 7 || rawItems.length === 0) {
      res.status(400).json({ error: 'Please provide customer name, phone number, and at least one item.' });
      return;
    }

    const orderItems: OrderItem[] = [];
    for (const rawItem of rawItems.slice(0, 50)) {
      const productId = sanitizeText(rawItem?.productId, 80);
      const qty = Math.floor(sanitizeNumber(rawItem?.quantity, 1, 99, 1));
      const product = db.products.find((p) => p.id === productId);
      if (!product) continue;
      if (orderChannel === 'Web Checkout' && !product.inStock) {
        res.status(400).json({
          error: `"${product.name}" is currently out of stock. Remove it or enquire via WhatsApp.`,
        });
        return;
      }
      orderItems.push({
        productId: product.id,
        name: product.name,
        slug: product.slug,
        image: product.images[0] || '',
        mrp: product.mrp,
        unitPrice: product.sellingPrice,
        quantity: qty,
        lineTotal: product.sellingPrice * qty,
      });
    }

    if (orderItems.length === 0) {
      res.status(400).json({ error: 'No valid catalog items found in order.' });
      return;
    }

    const mrpTotal = orderItems.reduce((sum, item) => sum + item.mrp * item.quantity, 0);
    const subtotal = orderItems.reduce((sum, item) => sum + item.lineTotal, 0);
    const shippingFee =
      subtotal >= db.settings.freeShippingThreshold ? 0 : db.settings.standardShippingFee;
    const totalAmount = subtotal + shippingFee;

    db.orderSequence += 1;
    const now = new Date().toISOString();
    const order: Order = {
      id: `ord-${crypto.randomUUID()}`,
      orderNumber: `SA-${db.orderSequence}`,
      userId: authUser?.role === 'customer' ? authUser.sub : null,
      customerName,
      customerPhone,
      customerEmail,
      shippingAddress,
      city,
      state,
      pincode,
      notes,
      orderChannel,
      items: orderItems,
      mrpTotal,
      subtotal,
      shippingFee,
      totalAmount,
      status: 'Pending',
      createdAt: now,
      updatedAt: now,
    };

    db.orders.unshift(order);
    writeDb(db);

    res.status(201).json({ order });
  });

  // Public Contact Enquiry
  app.post('/api/enquiries', submitLimiter, (req, res) => {
    const name = sanitizeText(req.body?.name, 80);
    const phone = sanitizeText(req.body?.phone, 20);
    const email = sanitizeText(req.body?.email, 120);
    const subject = sanitizeText(req.body?.subject, 120);
    const message = sanitizeText(req.body?.message, 1000);

    if (name.length < 2 || (!phone && !email) || message.length < 5) {
      res.status(400).json({ error: 'Please provide your name, contact detail, and message.' });
      return;
    }

    const db = readDb();
    const enquiry = {
      id: `enq-${crypto.randomUUID()}`,
      name,
      phone,
      email,
      subject: subject || 'Product Enquiry',
      message,
      resolved: false,
      createdAt: new Date().toISOString(),
    };
    db.enquiries.unshift(enquiry);
    writeDb(db);
    res.status(201).json({ enquiry });
  });

  // Admin Auth (env ADMIN_PASSCODE overrides claimed hash; otherwise one-time secure claim)
  app.get('/api/admin/status', (_req, res) => {
    const envPass = (process.env.ADMIN_PASSCODE || '').trim();
    const db = readDb();
    res.json({
      envConfigured: envPass.length > 0,
      needsSetup: envPass.length === 0 && !db.adminPassHash,
    });
  });

  app.post('/api/admin/claim', authStrictLimiter, (req, res) => {
    const envPass = (process.env.ADMIN_PASSCODE || '').trim();
    const db = readDb();
    if (envPass.length > 0 || db.adminPassHash) {
      res.status(409).json({ error: 'Admin password is already configured.' });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (password.length < 8 || password.length > MAX_PASSWORD_LEN) {
      res.status(400).json({ error: 'Choose an admin password between 8 and 128 characters.' });
      return;
    }
    db.adminPassHash = hashPassword(password);
    writeDb(db);

    const token = signToken({ sub: 'admin-root', role: 'admin' });
    res.status(201).json({ token });
  });

  app.post('/api/admin/login', authStrictLimiter, (req, res) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const envPass = (process.env.ADMIN_PASSCODE || '').trim();
    const db = readDb();

    if (envPass.length > 0) {
      if (!timingSafeStringEqual(password, envPass)) {
        res.status(401).json({ error: 'Invalid admin passcode.' });
        return;
      }
    } else if (db.adminPassHash) {
      if (!verifyPassword(password, db.adminPassHash)) {
        res.status(401).json({ error: 'Invalid admin password.' });
        return;
      }
    } else {
      res.status(400).json({ error: 'Admin password is not configured yet.' });
      return;
    }

    const token = signToken({ sub: 'admin-root', role: 'admin' });
    res.json({ token });
  });

  app.post('/api/admin/change-password', authStrictLimiter, requireAdmin, (req, res) => {
    const envPass = (process.env.ADMIN_PASSCODE || '').trim();
    if (envPass.length > 0) {
      res.status(400).json({
        error: 'Admin passcode is managed via ADMIN_PASSCODE environment secret.',
      });
      return;
    }
    const currentPassword =
      typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
    if (newPassword.length < 8 || newPassword.length > MAX_PASSWORD_LEN) {
      res.status(400).json({ error: 'New password must be between 8 and 128 characters.' });
      return;
    }
    const db = readDb();
    if (!db.adminPassHash || !verifyPassword(currentPassword, db.adminPassHash)) {
      res.status(401).json({ error: 'Current admin password is incorrect.' });
      return;
    }
    db.adminPassHash = hashPassword(newPassword);
    writeDb(db);
    res.json({ updated: true });
  });

  // Protected Admin Endpoints
  app.get('/api/admin/overview', requireAdmin, (_req, res) => {
    const db = readDb();
    res.json({
      orders: db.orders,
      enquiries: db.enquiries,
      customerCount: db.customers.length,
    });
  });

  app.post('/api/admin/upload', requireAdmin, (req, res) => {
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
    const match = dataUrl.match(/^data:(image\/(?:png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=]+)$/);
    if (!match) {
      res.status(400).json({ error: 'Invalid image format. Only PNG, JPEG, or WebP are supported.' });
      return;
    }
    const mime = match[1];
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length > 2 * 1024 * 1024) {
      res.status(400).json({ error: 'Image size must be 2 MB or smaller.' });
      return;
    }
    if (!hasValidImageMagicBytes(buffer, mime)) {
      res.status(400).json({ error: 'Uploaded file contents do not match a valid image.' });
      return;
    }
    const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
    const filename = `prod-${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
    const targetPath = path.resolve(UPLOADS_DIR, filename);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid upload destination.' });
      return;
    }
    fs.writeFileSync(targetPath, buffer);
    res.status(201).json({ url: `/uploads/${filename}` });
  });

  app.post('/api/admin/products', requireAdmin, (req, res) => {
    const db = readDb();
    const name = sanitizeText(req.body?.name, 140);
    if (name.length < 2) {
      res.status(400).json({ error: 'Product name is required.' });
      return;
    }

    const rawImages = Array.isArray(req.body?.images) ? req.body.images : [];
    const safeImages = rawImages
      .filter((u: unknown): u is string => typeof u === 'string' && isSafeImageRef(u))
      .slice(0, 6);

    const mrp = sanitizeNumber(req.body?.mrp, 1, 999999, 999);
    const sellingPrice = Math.min(mrp, sanitizeNumber(req.body?.sellingPrice, 1, 999999, mrp));
    const stockCount = Math.floor(sanitizeNumber(req.body?.stockCount, 0, 100000, 10));
    const now = new Date().toISOString();
    const baseSlug = slugify(sanitizeText(req.body?.slug, 100) || name) || `product-${Date.now()}`;
    const uniqueSlug = db.products.some((p) => p.slug === baseSlug)
      ? `${baseSlug}-${Date.now().toString().slice(-4)}`
      : baseSlug;

    const product: Product = {
      id: `prod-${crypto.randomUUID()}`,
      slug: uniqueSlug,
      name,
      sku: sanitizeText(req.body?.sku, 40) || `AWPL-${Date.now().toString().slice(-5)}`,
      categoryId: sanitizeText(req.body?.categoryId, 60) || db.categories[0]?.id || '',
      subcategory: sanitizeText(req.body?.subcategory, 60),
      shortDescription: sanitizeText(req.body?.shortDescription, 260),
      fullDescription: sanitizeText(req.body?.fullDescription, 3000),
      mrp,
      sellingPrice,
      inStock: req.body?.inStock !== undefined ? Boolean(req.body.inStock) : stockCount > 0,
      stockCount,
      images: safeImages,
      featured: Boolean(req.body?.featured),
      bestSeller: Boolean(req.body?.bestSeller),
      newArrival: Boolean(req.body?.newArrival),
      specialOffer: Boolean(req.body?.specialOffer),
      popularity: sanitizeNumber(req.body?.popularity, 1, 100, 75),
      keywords: Array.isArray(req.body?.keywords)
        ? req.body.keywords.filter((k: unknown) => typeof k === 'string').slice(0, 20)
        : [],
      specifications: Array.isArray(req.body?.specifications)
        ? req.body.specifications
            .slice(0, 15)
            .map((s: Record<string, unknown>) => ({
              label: sanitizeText(s?.label, 60),
              value: sanitizeText(s?.value, 160),
            }))
            .filter((s: { label: string; value: string }) => s.label && s.value)
        : [],
      createdAt: now,
      updatedAt: now,
    };

    db.products.unshift(product);
    writeDb(db);
    res.status(201).json({ product });
  });

  app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
    const db = readDb();
    const idx = db.products.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }

    const existing = db.products[idx];
    const name = sanitizeText(req.body?.name, 140) || existing.name;
    const mrp = sanitizeNumber(req.body?.mrp, 1, 999999, existing.mrp);
    const sellingPrice = Math.min(
      mrp,
      sanitizeNumber(req.body?.sellingPrice, 1, 999999, existing.sellingPrice)
    );
    const stockCount = Math.floor(sanitizeNumber(req.body?.stockCount, 0, 100000, existing.stockCount));
    const safeImages = Array.isArray(req.body?.images)
      ? req.body.images
          .filter((u: unknown): u is string => typeof u === 'string' && isSafeImageRef(u))
          .slice(0, 6)
      : existing.images;

    const updated: Product = {
      ...existing,
      name,
      sku: sanitizeText(req.body?.sku, 40) || existing.sku,
      categoryId: sanitizeText(req.body?.categoryId, 60) || existing.categoryId,
      subcategory:
        req.body?.subcategory !== undefined
          ? sanitizeText(req.body.subcategory, 60)
          : existing.subcategory,
      shortDescription:
        req.body?.shortDescription !== undefined
          ? sanitizeText(req.body.shortDescription, 260)
          : existing.shortDescription,
      fullDescription:
        req.body?.fullDescription !== undefined
          ? sanitizeText(req.body.fullDescription, 3000)
          : existing.fullDescription,
      mrp,
      sellingPrice,
      stockCount,
      inStock: req.body?.inStock !== undefined ? Boolean(req.body.inStock) : existing.inStock,
      images: safeImages,
      featured: req.body?.featured !== undefined ? Boolean(req.body.featured) : existing.featured,
      bestSeller:
        req.body?.bestSeller !== undefined ? Boolean(req.body.bestSeller) : existing.bestSeller,
      newArrival:
        req.body?.newArrival !== undefined ? Boolean(req.body.newArrival) : existing.newArrival,
      specialOffer:
        req.body?.specialOffer !== undefined ? Boolean(req.body.specialOffer) : existing.specialOffer,
      keywords: Array.isArray(req.body?.keywords)
        ? req.body.keywords.filter((k: unknown) => typeof k === 'string').slice(0, 20)
        : existing.keywords,
      specifications: Array.isArray(req.body?.specifications)
        ? req.body.specifications
            .slice(0, 15)
            .map((s: Record<string, unknown>) => ({
              label: sanitizeText(s?.label, 60),
              value: sanitizeText(s?.value, 160),
            }))
            .filter((s: { label: string; value: string }) => s.label && s.value)
        : existing.specifications,
      updatedAt: new Date().toISOString(),
    };

    db.products[idx] = updated;
    writeDb(db);
    res.json({ product: updated });
  });

  app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
    const db = readDb();
    const before = db.products.length;
    db.products = db.products.filter((p) => p.id !== req.params.id);
    if (db.products.length === before) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    writeDb(db);
    res.json({ deleted: true });
  });

  app.post('/api/admin/categories', requireAdmin, (req, res) => {
    const db = readDb();
    const name = sanitizeText(req.body?.name, 80);
    if (name.length < 2) {
      res.status(400).json({ error: 'Category name is required.' });
      return;
    }
    const category: Category = {
      id: `cat-${crypto.randomUUID().slice(0, 8)}`,
      name,
      slug: slugify(name) || `cat-${Date.now()}`,
      description: sanitizeText(req.body?.description, 250),
      subcategories: Array.isArray(req.body?.subcategories)
        ? req.body.subcategories
            .map((s: unknown) => sanitizeText(s, 60))
            .filter(Boolean)
            .slice(0, 20)
        : [],
      image:
        typeof req.body?.image === 'string' && isSafeImageRef(req.body.image)
          ? req.body.image.trim()
          : undefined,
    };
    db.categories.push(category);
    writeDb(db);
    res.status(201).json({ category });
  });

  app.put('/api/admin/categories/:id', requireAdmin, (req, res) => {
    const db = readDb();
    const idx = db.categories.findIndex((c) => c.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Category not found.' });
      return;
    }
    const existing = db.categories[idx];
    const name = sanitizeText(req.body?.name, 80) || existing.name;
    db.categories[idx] = {
      ...existing,
      name,
      slug: slugify(name) || existing.slug,
      description:
        req.body?.description !== undefined
          ? sanitizeText(req.body.description, 250)
          : existing.description,
      subcategories: Array.isArray(req.body?.subcategories)
        ? req.body.subcategories
            .map((s: unknown) => sanitizeText(s, 60))
            .filter(Boolean)
            .slice(0, 20)
        : existing.subcategories,
      image:
        typeof req.body?.image === 'string' && isSafeImageRef(req.body.image)
          ? req.body.image.trim()
          : existing.image,
    };
    writeDb(db);
    res.json({ category: db.categories[idx] });
  });

  app.delete('/api/admin/categories/:id', requireAdmin, (req, res) => {
    const db = readDb();
    const before = db.categories.length;
    db.categories = db.categories.filter((c) => c.id !== req.params.id);
    if (db.categories.length === before) {
      res.status(404).json({ error: 'Category not found.' });
      return;
    }
    writeDb(db);
    res.json({ deleted: true });
  });

  app.post('/api/admin/banners', requireAdmin, (req, res) => {
    const db = readDb();
    const title = sanitizeText(req.body?.title, 120);
    if (title.length < 2) {
      res.status(400).json({ error: 'Banner title is required.' });
      return;
    }
    const banner: Banner = {
      id: `banner-${crypto.randomUUID().slice(0, 8)}`,
      title,
      subtitle: sanitizeText(req.body?.subtitle, 240),
      ctaLabel: sanitizeText(req.body?.ctaLabel, 40) || 'Shop Now',
      ctaTarget: isSafeInternalRoute(req.body?.ctaTarget),
      image:
        typeof req.body?.image === 'string' && isSafeImageRef(req.body.image)
          ? req.body.image.trim()
          : '/src/assets/images/hero_awpl_store_1796138654267.jpg',
      active: req.body?.active !== undefined ? Boolean(req.body.active) : true,
      placement: req.body?.placement === 'promo' ? 'promo' : 'hero',
    };
    db.banners.push(banner);
    writeDb(db);
    res.status(201).json({ banner });
  });

  app.put('/api/admin/banners/:id', requireAdmin, (req, res) => {
    const db = readDb();
    const idx = db.banners.findIndex((b) => b.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Banner not found.' });
      return;
    }
    const existing = db.banners[idx];
    db.banners[idx] = {
      ...existing,
      title: sanitizeText(req.body?.title, 120) || existing.title,
      subtitle:
        req.body?.subtitle !== undefined
          ? sanitizeText(req.body.subtitle, 240)
          : existing.subtitle,
      ctaLabel: sanitizeText(req.body?.ctaLabel, 40) || existing.ctaLabel,
      ctaTarget:
        req.body?.ctaTarget !== undefined
          ? isSafeInternalRoute(req.body.ctaTarget)
          : existing.ctaTarget,
      image:
        typeof req.body?.image === 'string' && isSafeImageRef(req.body.image)
          ? req.body.image.trim()
          : existing.image,
      active: req.body?.active !== undefined ? Boolean(req.body.active) : existing.active,
      placement: req.body?.placement === 'promo' ? 'promo' : existing.placement,
    };
    writeDb(db);
    res.json({ banner: db.banners[idx] });
  });

  app.delete('/api/admin/banners/:id', requireAdmin, (req, res) => {
    const db = readDb();
    db.banners = db.banners.filter((b) => b.id !== req.params.id);
    writeDb(db);
    res.json({ deleted: true });
  });

  app.patch('/api/admin/orders/:id', requireAdmin, (req, res) => {
    const db = readDb();
    const idx = db.orders.findIndex((o) => o.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    const allowedStatuses: OrderStatus[] = [
      'Pending',
      'Confirmed',
      'Packed',
      'Shipped',
      'Delivered',
      'Cancelled',
    ];
    const nextStatus = req.body?.status;
    if (!allowedStatuses.includes(nextStatus)) {
      res.status(400).json({ error: 'Invalid order status.' });
      return;
    }
    db.orders[idx].status = nextStatus;
    db.orders[idx].updatedAt = new Date().toISOString();
    writeDb(db);
    res.json({ order: db.orders[idx] });
  });

  app.patch('/api/admin/enquiries/:id', requireAdmin, (req, res) => {
    const db = readDb();
    const idx = db.enquiries.findIndex((e) => e.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }
    db.enquiries[idx].resolved = Boolean(req.body?.resolved);
    writeDb(db);
    res.json({ enquiry: db.enquiries[idx] });
  });

  app.put('/api/admin/settings', requireAdmin, (req, res) => {
    const db = readDb();
    const s = req.body as Partial<StoreSettings>;
    const current = db.settings;

    db.settings = {
      storeName: sanitizeText(s?.storeName, 80) || current.storeName,
      tagline: sanitizeText(s?.tagline, 160) || current.tagline,
      whatsappNumber: sanitizeText(s?.whatsappNumber, 20).replace(/[^0-9]/g, '') || current.whatsappNumber,
      supportEmail: sanitizeText(s?.supportEmail, 120) || current.supportEmail,
      supportPhone: sanitizeText(s?.supportPhone, 25) || current.supportPhone,
      address: sanitizeText(s?.address, 240) || current.address,
      businessHours: sanitizeText(s?.businessHours, 120) || current.businessHours,
      freeShippingThreshold: sanitizeNumber(
        s?.freeShippingThreshold,
        0,
        50000,
        current.freeShippingThreshold
      ),
      standardShippingFee: sanitizeNumber(
        s?.standardShippingFee,
        0,
        5000,
        current.standardShippingFee
      ),
      announcementText:
        s?.announcementText !== undefined
          ? sanitizeText(s.announcementText, 180)
          : current.announcementText,
      socialLinks: {
        whatsapp: isSafeImageRefOrHttps(s?.socialLinks?.whatsapp)
          ? s!.socialLinks!.whatsapp.trim()
          : current.socialLinks.whatsapp,
        instagram: isSafeImageRefOrHttps(s?.socialLinks?.instagram)
          ? s!.socialLinks!.instagram.trim()
          : current.socialLinks.instagram,
        facebook: isSafeImageRefOrHttps(s?.socialLinks?.facebook)
          ? s!.socialLinks!.facebook.trim()
          : current.socialLinks.facebook,
        twitter: isSafeImageRefOrHttps(s?.socialLinks?.twitter)
          ? s!.socialLinks!.twitter.trim()
          : current.socialLinks.twitter,
      },
    };
    writeDb(db);
    res.json({ settings: db.settings });
  });

  // Vite or Production Static Middleware
  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'API endpoint not found.' });
        return;
      }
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
    console.log(`Shivam AWPL Digital Store server running on http://0.0.0.0:${PORT}`);
  });
}

function isSafeImageRefOrHttps(url: unknown): url is string {
  if (typeof url !== 'string' || !url.trim()) return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
