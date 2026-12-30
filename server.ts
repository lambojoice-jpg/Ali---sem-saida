import express, { type Request } from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import zlib from 'zlib';
import dotenv from 'dotenv';
import QRCode from 'qrcode';
import { GoogleGenAI } from '@google/genai';
import { generateFormalKnowledgeResponse } from './server/formalKnowledgeEngine';
import { STORE_KNOWLEDGE_SYSTEM_PROMPT } from './server/storeKnowledge';
import {
  CANONICAL_ORIGIN,
  buildSitemapXml,
  injectSeoIntoHtml,
  resolveSeoForPath,
} from './server/seo';
import {
  AdminSession,
  buildOtpAuthUri,
  clearDeviceRememberCookie,
  createAdminSession,
  createRateLimiter,
  createTotpChallenge,
  createTotpSetupToken,
  deleteTotpChallenge,
  extractBearerToken,
  extractDeviceCookieToken,
  generateTotpSecret,
  getActiveSessionsSummary,
  getAdminSessionByToken,
  getTotpChallenge,
  isSameOriginOrSafeCookieRequest,
  requireAdminAuth as baseRequireAdminAuth,
  requireMasterAdmin as baseRequireMasterAdmin,
  resolveRememberTtlMs,
  revokeAdminSession,
  revokeSessionsByManagerId,
  revokeSetupToken,
  setDeviceRememberCookie,
  timingSafeStringEqual,
  verifyTotpSetupToken,
  verifyTotpToken,
} from './server/security';
import {
  activateTotpWithPendingSecret,
  activateTotpWithSecret,
  addAuditLog,
  approveOrderAndIssueDocuments,
  confirmDailyClosing,
  createCustomerOrder,
  createJuniorManager,
  deleteJuniorManager,
  deleteOrder,
  deleteOrdersForBusinessDate,
  disableTotp,
  extendJuniorManagerAccess,
  findJuniorManagerById,
  findMatchingJuniorManager,
  getAllOrders,
  getAuditLogs,
  getDailyClosingPreview,
  getMasterTokenVersion,
  getPublicCatalogSnapshot,
  getPublicJuniorManagers,
  getPublicOrderStatus,
  getServerDatabaseStatus,
  getStoreState,
  getTotpState,
  isJuniorManagerExpired,
  listDailyClosingsWithReconciliation,
  onCatalogChange,
  recordDailyClosingTamperAttempt,
  recordManagerLogin,
  removeBanner,
  removeCampaign,
  removeCategory,
  removeDeliveryZone,
  removeProduct,
  removeVideo,
  replaceCatalogSnapshot,
  resetDeliveryZones,
  resetProductsToFactory,
  revokeAllAdminDevices,
  revokeJuniorManagerDevices,
  setCustomLogo,
  setPendingTotpSecret,
  updateJuniorManagerMeta,
  updateJuniorManagerPasswords,
  updateOrderStatus,
  updateProductPriceById,
  updateBankDetails,
  upsertBanner,
  upsertCampaign,
  upsertCategory,
  upsertDeliveryZone,
  upsertProduct,
  upsertVideo,
} from './server/storeDb';
import { getTodayLuandaDate, isValidBusinessDate } from './src/utils/dailyClosing';
import {
  buildLiveCatalogContext,
  getAiScalabilityStats,
  invalidateAiCache,
  normalizeQueryKey,
  runWithCoalescingAndLimit,
} from './server/aiScalability';

dotenv.config();

const app = express();
app.set('trust proxy', 1);
const PORT = 3000;
const UPLOADS_DIR = path.resolve(process.cwd(), 'public', 'uploads');

function isLiveSessionValid(session: AdminSession | null): boolean {
  if (!session) return false;
  if (session.role === 'GESTOR_JUNIOR') {
    const mgr = findJuniorManagerById(session.managerId);
    if (!mgr || !mgr.active || isJuniorManagerExpired(mgr)) return false;
    return (mgr.tokenVersion || 1) === (session.tokenVersion || 1);
  }
  const masterVer = getMasterTokenVersion();
  if (masterVer !== (session.tokenVersion || 1)) return false;
  const totp = getTotpState();
  if (totp.enabled && !session.totpVerified) return false;
  return true;
}

function requireAdminAuth(req: Request, res: express.Response, next: express.NextFunction): void {
  baseRequireAdminAuth(req, res, () => {
    const session = (req as Request & { adminSession?: AdminSession }).adminSession || null;
    if (!isLiveSessionValid(session)) {
      res.status(401).json({
        error: 'Dispositivo revogado ou sessão desativada. Autentique-se novamente.',
      });
      return;
    }
    next();
  });
}

function requireMasterAdmin(req: Request, res: express.Response, next: express.NextFunction): void {
  baseRequireMasterAdmin(req, res, () => {
    const session = (req as Request & { adminSession?: AdminSession }).adminSession || null;
    if (!isLiveSessionValid(session)) {
      res.status(401).json({
        error: 'Dispositivo revogado ou sessão expirada. Autentique-se novamente.',
      });
      return;
    }
    next();
  });
}

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Keep AI cache strictly in sync whenever catalog or delivery zones change
onCatalogChange(() => {
  invalidateAiCache();
});

// Basic security headers (no X-Frame-Options so preview iframe continues working)
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.use(express.json({ limit: '10mb' }));
app.use('/uploads', express.static(UPLOADS_DIR, { maxAge: '30d', immutable: true }));

// Rate limiters tuned for 50,000+ visitors while blocking brute force
const authRateLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  maxRequests: 30,
  message: 'Demasiadas tentativas de autenticação. Aguarde 1 minuto e tente novamente.',
});

const aiRateLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  maxRequests: 40,
  message: 'Limite de consultas atingido temporariamente. Aguarde alguns segundos.',
});

const orderRateLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  maxRequests: 15,
  message: 'Muitos pedidos submetidos em sequência. Aguarde um momento.',
});

// Candidate Gemini models prioritizing ultra-low latency (<800ms) and high availability
const GEMINI_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-flash-lite-latest',
  'gemini-3.1-flash-lite',
];

let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

function cleanResponse(text: string): string {
  if (!text) return '';
  let cleaned = text.replace(/\*/g, '');
  cleaned = cleaned.replace(/[ \t]{2,}/g, ' ');
  return cleaned.trim();
}

function isSafeImageUrl(url: unknown): boolean {
  if (typeof url !== 'string' || !url.trim()) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('/uploads/') || trimmed.startsWith('/assets/')) return true;
  if (trimmed.startsWith('data:image/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/* =====================================================================
   PUBLIC STORE & HEALTH ENDPOINTS (High-Throughput Cached)
   ===================================================================== */

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    store: 'Sem Saída - Loja Online Angola',
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    db: getServerDatabaseStatus(),
    ai: getAiScalabilityStats(),
    timestamp: new Date().toISOString(),
  });
});

function setDynamicNoStoreHeaders(res: express.Response) {
  res.setHeader('Cache-Control', 'private, no-store, no-cache, must-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.setHeader('CDN-Cache-Control', 'no-store');
  res.setHeader('Vercel-CDN-Cache-Control', 'no-store');
}

app.get('/api/store-status', (req, res) => {
  setDynamicNoStoreHeaders(res);
  const s = getStoreState();
  res.json({
    online: true,
    updatedAt: s.updatedAt,
    dataSource: 'server-json-atomic',
    ...getServerDatabaseStatus(),
  });
});

// Version-keyed pre-serialized & pre-gzipped response cache for high-concurrency read scaling
let cachedCatalogVer = -1;
let cachedCatalogJson = '';
let cachedCatalogGzip: Buffer | null = null;
let cachedProductsVer = -1;
let cachedProductsJson = '';
let cachedProductsGzip: Buffer | null = null;

function sendPrecompressedJson(
  req: Request,
  res: express.Response,
  jsonStr: string,
  gzipBuf: Buffer | null
) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  const acceptEnc = String(req.headers['accept-encoding'] || '');
  if (gzipBuf && acceptEnc.includes('gzip')) {
    res.setHeader('Content-Encoding', 'gzip');
    res.setHeader('Vary', 'Accept-Encoding');
    res.send(gzipBuf);
    return;
  }
  res.send(jsonStr);
}

app.get('/api/catalog', (req, res) => {
  const snapshot = getPublicCatalogSnapshot();
  const etag = `"cat-v${snapshot.version}"`;
  res.setHeader('ETag', etag);
  setDynamicNoStoreHeaders(res);
  if (req.headers['if-none-match'] === etag) {
    res.status(304).end();
    return;
  }
  if (cachedCatalogVer !== snapshot.version) {
    cachedCatalogJson = JSON.stringify({ ...snapshot, dataSource: 'server-json-atomic' });
    cachedCatalogGzip = zlib.gzipSync(Buffer.from(cachedCatalogJson, 'utf8'));
    cachedCatalogVer = snapshot.version;
  }
  sendPrecompressedJson(req, res, cachedCatalogJson, cachedCatalogGzip);
});

app.get('/api/products', (req, res) => {
  const s = getStoreState();
  const etag = `"prod-v${s.version}"`;
  res.setHeader('ETag', etag);
  setDynamicNoStoreHeaders(res);
  if (req.headers['if-none-match'] === etag) {
    res.status(304).end();
    return;
  }
  if (cachedProductsVer !== s.version) {
    cachedProductsJson = JSON.stringify({
      version: s.version,
      updatedAt: s.updatedAt,
      dataSource: 'server-json-atomic',
      products: s.products,
    });
    cachedProductsGzip = zlib.gzipSync(Buffer.from(cachedProductsJson, 'utf8'));
    cachedProductsVer = s.version;
  }
  sendPrecompressedJson(req, res, cachedProductsJson, cachedProductsGzip);
});

/* =====================================================================
   TECHNICAL SEO ENDPOINTS: ROBOTS.TXT & DYNAMIC SITEMAP.XML
   ===================================================================== */

app.get('/robots.txt', (req, res) => {
  const robotsPath = path.resolve(process.cwd(), 'public', 'robots.txt');
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=3600');
  if (fs.existsSync(robotsPath)) {
    res.send(fs.readFileSync(robotsPath, 'utf8'));
    return;
  }
  res.send(
    `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /carrinho\nDisallow: /checkout\nDisallow: /pesquisa\nDisallow: /api/\nSitemap: ${CANONICAL_ORIGIN}/sitemap.xml\n`
  );
});

app.get('/sitemap.xml', (req, res) => {
  const s = getStoreState();
  const xml = buildSitemapXml(s.products, undefined, CANONICAL_ORIGIN);
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=300, stale-while-revalidate=600');
  res.status(200).send(xml);
});

/* =====================================================================
   PUBLIC CUSTOMER ORDERS (No Invoice/Receipt until Admin Approval)
   ===================================================================== */

const orderIdempotencyMap = new Map<string, ReturnType<typeof createCustomerOrder>>();

app.post('/api/orders', orderRateLimiter, (req, res) => {
  try {
    const body = req.body;
    if (!body?.customer?.name || !body?.customer?.phone || !Array.isArray(body?.items) || body.items.length === 0) {
      res.status(400).json({ error: 'Dados do pedido incompletos.' });
      return;
    }
    const headerKey = req.header('X-Idempotency-Key');
    const rawKey =
      (typeof headerKey === 'string' && headerKey.trim()) ||
      (typeof body?.idempotencyKey === 'string' && body.idempotencyKey.trim()) ||
      '';
    const idempotencyKey = rawKey ? `${rawKey}:${body?.whatsappSent ? 'sent' : 'draft'}` : '';

    if (idempotencyKey && orderIdempotencyMap.has(idempotencyKey)) {
      res.status(200).json({
        success: true,
        deduplicated: true,
        order: orderIdempotencyMap.get(idempotencyKey),
      });
      return;
    }

    const created = createCustomerOrder(body);
    if (idempotencyKey) {
      orderIdempotencyMap.set(idempotencyKey, created);
      // Bound in-memory idempotency cache
      if (orderIdempotencyMap.size > 5000) {
        const oldestKey = orderIdempotencyMap.keys().next().value;
        if (oldestKey) orderIdempotencyMap.delete(oldestKey);
      }
    }
    res.status(201).json({ success: true, order: created });
  } catch (err) {
    console.error('Erro ao registar pedido:', err);
    res.status(500).json({ error: 'Não foi possível registar o pedido no momento.' });
  }
});

app.get('/api/orders/track/:orderNumber', (req, res) => {
  const result = getPublicOrderStatus(req.params.orderNumber || '');
  if (!result) {
    res.status(404).json({ error: 'Pedido não encontrado.' });
    return;
  }
  res.json({ order: result });
});

/* =====================================================================
   RBAC AUTH: 3-LAYER JUNIOR MANAGER & 4-LAYER GOOGLE AUTH MASTER ADMIN
   ===================================================================== */

app.post('/api/admin/auth/login', authRateLimiter, (req, res) => {
  const { layer1 = '', layer2 = '', layer3 = '' } = req.body || {};

  if (typeof layer1 !== 'string' || typeof layer2 !== 'string' || typeof layer3 !== 'string') {
    res.status(400).json({ error: 'Introduza as 3 camadas de senha obrigatórias.' });
    return;
  }

  const matchedManager = findMatchingJuniorManager(layer1, layer2, layer3);
  if (!matchedManager) {
    res.status(401).json({
      success: false,
      error: 'Uma ou mais das 3 camadas de senha estão incorretas ou a conta está desativada.',
    });
    return;
  }

  const totp = getTotpState();
  const challenge = createTotpChallenge(matchedManager.id, matchedManager.name);

  res.json({
    success: true,
    chooseRole: true,
    challengeToken: challenge.token,
    managerName: matchedManager.name,
    totpEnabled: Boolean(totp.enabled && totp.secret),
    message: '3 camadas confirmadas! Escolha entrar como Gestor Júnior ou avance com a 4ª camada para Master Admin.',
  });
});

app.post('/api/admin/auth/enter-junior', authRateLimiter, (req, res) => {
  const { challengeToken, rememberDevice = false, rememberDays = 1825 } = req.body || {};
  const challenge = getTotpChallenge(challengeToken);
  if (!challenge) {
    res.status(401).json({
      success: false,
      error: 'Sessão de validação expirada. Introduza novamente as 3 camadas de senha.',
    });
    return;
  }

  const mgr = findJuniorManagerById(challenge.managerId);
  if (!mgr || !mgr.active || isJuniorManagerExpired(mgr)) {
    res.status(403).json({
      success: false,
      error: 'A conta deste Gestor Júnior foi desativada ou expirou. Contacte o Master Admin.',
    });
    return;
  }

  deleteTotpChallenge(challengeToken);
  recordManagerLogin(challenge.managerId);
  const tokenVersion = mgr.tokenVersion || 1;
  const session = createAdminSession({
    role: 'GESTOR_JUNIOR',
    managerId: challenge.managerId,
    name: mgr.name,
    totpVerified: false,
    tokenVersion,
  });

  const resolvedRemember = resolveRememberTtlMs(rememberDays);
  if (rememberDevice === true) {
    const deviceSession = createAdminSession({
      role: 'GESTOR_JUNIOR',
      managerId: challenge.managerId,
      name: mgr.name,
      totpVerified: false,
      tokenVersion,
      rememberedDevice: true,
      ttlMs: resolvedRemember.ttlMs,
    });
    setDeviceRememberCookie(req, res, deviceSession.token, resolvedRemember.ttlMs);
  }

  addAuditLog({
    managerId: challenge.managerId,
    managerName: challenge.managerName,
    role: 'GESTOR_JUNIOR',
    action: 'LOGIN_JUNIOR',
    details:
      rememberDevice === true
        ? `Entrou como Gestor Júnior (3 camadas + dispositivo reconhecido ${resolvedRemember.days} dias)`
        : 'Entrou no painel como Gestor Júnior (3 camadas)',
  });

  const totp = getTotpState();
  res.json({
    success: true,
    token: session.token,
    admin: {
      id: session.managerId,
      name: session.name,
      role: session.role,
      loginAt: new Date(session.createdAt).toISOString(),
      totpEnabled: totp.enabled,
      rememberedDevice: rememberDevice === true,
    },
    message: `Bem-vindo(a), ${session.name}! Sessão iniciada como Gestor Júnior.`,
  });
});

app.post('/api/admin/auth/verify-totp', authRateLimiter, (req, res) => {
  const { challengeToken, code, rememberDevice = false, rememberDays = 365 } = req.body || {};
  const challenge = getTotpChallenge(challengeToken);
  if (!challenge) {
    res.status(401).json({
      success: false,
      error: 'Sessão de verificação expirada. Introduza novamente as 3 camadas de senha.',
    });
    return;
  }

  const totp = getTotpState();
  if (!totp.enabled || !totp.secret) {
    res.status(400).json({
      success: false,
      totpNotEnabled: true,
      error: 'A 4ª camada (Google Authenticator) ainda não está vinculada. Configure-a abaixo para ativar o Master Admin.',
    });
    return;
  }

  if (!verifyTotpToken(totp.secret, String(code || ''))) {
    res.status(401).json({
      success: false,
      error: 'Código do Google Authenticator inválido ou expirado. Tente o código atual de 6 dígitos.',
    });
    return;
  }

  deleteTotpChallenge(challengeToken);
  recordManagerLogin(challenge.managerId);
  const masterTokenVersion = getMasterTokenVersion();
  const session = createAdminSession({
    role: 'MASTER_ADMIN',
    managerId: 'master-admin',
    name: 'Master Admin',
    totpVerified: true,
    tokenVersion: masterTokenVersion,
  });

  const resolvedRemember = resolveRememberTtlMs(rememberDays);
  if (rememberDevice === true) {
    const deviceSession = createAdminSession({
      role: 'MASTER_ADMIN',
      managerId: 'master-admin',
      name: 'Master Admin',
      totpVerified: true,
      tokenVersion: masterTokenVersion,
      rememberedDevice: true,
      ttlMs: resolvedRemember.ttlMs,
    });
    setDeviceRememberCookie(req, res, deviceSession.token, resolvedRemember.ttlMs);
  }

  addAuditLog({
    managerId: session.managerId,
    managerName: session.name,
    role: 'MASTER_ADMIN',
    action: 'LOGIN_MASTER',
    details:
      rememberDevice === true
        ? `Acedeu como Master Admin (3 camadas + Authenticator + dispositivo reconhecido ${resolvedRemember.days} dias)`
        : 'Acedeu como Master Admin (3 camadas + Google Authenticator)',
  });

  res.json({
    success: true,
    token: session.token,
    admin: {
      id: session.managerId,
      name: session.name,
      role: session.role,
      loginAt: new Date(session.createdAt).toISOString(),
      totpEnabled: true,
      rememberedDevice: rememberDevice === true,
    },
    message: '4ª camada validada! Bem-vindo(a), Master Admin.',
  });
});

// First-time binding of Google Authenticator for Master Admin (ONLY when not yet enabled)
app.post('/api/admin/auth/setup-totp-initial', authRateLimiter, async (req, res) => {
  const { challengeToken } = req.body || {};
  const challenge = getTotpChallenge(challengeToken);
  if (!challenge) {
    res.status(401).json({ error: 'Sessão expirada. Introduza novamente as 3 camadas.' });
    return;
  }
  const totp = getTotpState();
  if (totp.enabled && totp.secret) {
    res.status(403).json({
      totpAlreadyEnabled: true,
      error: 'Google Authenticator já está vinculado. Introduza o código de 6 dígitos.',
    });
    return;
  }
  try {
    const secret = generateTotpSecret(20);
    setPendingTotpSecret(secret);
    const setupToken = createTotpSetupToken(challenge.managerId, secret);
    const otpauthUri = buildOtpAuthUri(secret, 'Master Admin Sem Saida', 'Sem Saida Luanda');
    const qrDataUrl = await QRCode.toDataURL(otpauthUri, {
      width: 240,
      margin: 2,
      color: { dark: '#451B38', light: '#FFFFFF' },
    });
    res.json({ success: true, secret, setupToken, qrDataUrl });
  } catch {
    res.status(500).json({ error: 'Falha ao gerar QR Code do Google Authenticator.' });
  }
});

app.post('/api/admin/auth/confirm-totp-initial', authRateLimiter, (req, res) => {
  const { challengeToken, code, setupToken, rememberDevice = false, rememberDays = 365 } = req.body || {};
  const challenge = getTotpChallenge(challengeToken);
  if (!challenge) {
    res.status(401).json({ error: 'Sessão expirada. Introduza novamente as 3 camadas.' });
    return;
  }
  const totp = getTotpState();
  const setupTokenSecret = verifyTotpSetupToken(setupToken, challenge.managerId);

  if (totp.enabled && totp.secret) {
    const matchesSameSetupRetry =
      Boolean(setupTokenSecret && timingSafeStringEqual(totp.secret, setupTokenSecret)) &&
      verifyTotpToken(totp.secret, String(code || ''));
    if (!matchesSameSetupRetry) {
      res.status(403).json({
        totpAlreadyEnabled: true,
        error: 'Google Authenticator já se encontra ativo. Introduza o código atual de 6 dígitos.',
      });
      return;
    }
  } else {
    const resolvedSecret = setupTokenSecret || totp.pendingSecret;
    if (!resolvedSecret) {
      res.status(400).json({ error: 'Gere primeiro o QR Code para vincular o Google Authenticator.' });
      return;
    }
    if (!verifyTotpToken(resolvedSecret, String(code || ''), 3)) {
      res.status(400).json({ error: 'Código incorreto. Verifique a hora do telemóvel (hora automática) e tente o código atual de 6 dígitos.' });
      return;
    }
    if (totp.pendingSecret && totp.pendingSecret === resolvedSecret) {
      activateTotpWithPendingSecret();
    } else {
      activateTotpWithSecret(resolvedSecret);
    }
  }

  revokeSetupToken(setupToken);
  deleteTotpChallenge(challengeToken);
  const masterTokenVersion = getMasterTokenVersion();
  const session = createAdminSession({
    role: 'MASTER_ADMIN',
    managerId: 'master-admin',
    name: 'Master Admin',
    totpVerified: true,
    tokenVersion: masterTokenVersion,
  });

  const resolvedRemember = resolveRememberTtlMs(rememberDays);
  if (rememberDevice === true) {
    const deviceSession = createAdminSession({
      role: 'MASTER_ADMIN',
      managerId: 'master-admin',
      name: 'Master Admin',
      totpVerified: true,
      tokenVersion: masterTokenVersion,
      rememberedDevice: true,
      ttlMs: resolvedRemember.ttlMs,
    });
    setDeviceRememberCookie(req, res, deviceSession.token, resolvedRemember.ttlMs);
  }

  addAuditLog({
    managerId: session.managerId,
    managerName: session.name,
    role: 'MASTER_ADMIN',
    action: 'TOTP_ACTIVATED',
    details: '4ª camada (Google Authenticator) vinculada e Master Admin ativado',
  });

  res.json({
    success: true,
    token: session.token,
    admin: {
      id: session.managerId,
      name: session.name,
      role: session.role,
      loginAt: new Date(session.createdAt).toISOString(),
      totpEnabled: true,
      rememberedDevice: rememberDevice === true,
    },
    message: 'Google Authenticator vinculado! Acesso Master Admin ativado com sucesso.',
  });
});

app.get('/api/admin/auth/session', (req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  const bearer = extractBearerToken(req);
  const deviceCookie = extractDeviceCookieToken(req);
  const bearerSession = getAdminSessionByToken(bearer);
  if (isLiveSessionValid(bearerSession)) {
    const totp = getTotpState();
    res.json({
      authenticated: true,
      rememberedDevice: Boolean(deviceCookie),
      token: bearerSession!.token,
      admin: {
        id: bearerSession!.managerId,
        name: bearerSession!.name,
        role: bearerSession!.role,
        loginAt: new Date(bearerSession!.createdAt).toISOString(),
        totpEnabled: totp.enabled,
        rememberedDevice: Boolean(deviceCookie),
      },
    });
    return;
  }

  const deviceSession = getAdminSessionByToken(deviceCookie);
  if (!isLiveSessionValid(deviceSession)) {
    if (deviceCookie) {
      clearDeviceRememberCookie(req, res);
    }
    res.status(401).json({ authenticated: false });
    return;
  }

  // Sliding renewal keeps a valid 5-year remembered token alive past browsers' 400-day cookie cap.
  if (deviceCookie && deviceSession!.rememberedDevice) {
    const remainingMs = deviceSession!.expiresAt - Date.now();
    if (remainingMs > 60_000) {
      setDeviceRememberCookie(req, res, deviceCookie, remainingMs);
    }
  }

  const freshBearer = createAdminSession({
    role: deviceSession!.role,
    managerId: deviceSession!.managerId,
    name: deviceSession!.name,
    totpVerified: deviceSession!.totpVerified,
    tokenVersion: deviceSession!.tokenVersion || 1,
  });
  const totp = getTotpState();
  res.json({
    authenticated: true,
    rememberedDevice: true,
    token: freshBearer.token,
    admin: {
      id: freshBearer.managerId,
      name: freshBearer.name,
      role: freshBearer.role,
      loginAt: new Date(deviceSession!.createdAt).toISOString(),
      totpEnabled: totp.enabled,
      rememberedDevice: true,
    },
  });
});

app.post('/api/admin/auth/logout', (req, res) => {
  if (!isSameOriginOrSafeCookieRequest(req)) {
    res.status(403).json({ error: 'Origem inválida para terminar sessão.' });
    return;
  }
  const bearer = extractBearerToken(req);
  const deviceCookie = extractDeviceCookieToken(req);
  const revoked = revokeAdminSession(bearer) || revokeAdminSession(deviceCookie);
  if (deviceCookie) {
    revokeAdminSession(deviceCookie);
  }
  clearDeviceRememberCookie(req, res);
  if (revoked) {
    addAuditLog({
      managerId: revoked.managerId,
      managerName: revoked.name,
      role: revoked.role,
      action: 'LOGOUT',
      details: 'Terminou sessão e desligou este dispositivo',
    });
  }
  res.json({ success: true });
});

/* =====================================================================
   MASTER ADMIN EXCLUSIVE: JUNIOR MANAGERS, AUDIT & TOTP MANAGEMENT
   ===================================================================== */

app.get('/api/admin/managers', requireMasterAdmin, (req, res) => {
  res.json({
    managers: getPublicJuniorManagers(),
    activeSessions: getActiveSessionsSummary(),
    auditLogs: getAuditLogs(),
  });
});

app.post('/api/admin/managers', requireMasterAdmin, (req, res) => {
  const { name, layer1, layer2, layer3, durationDays } = req.body || {};
  if (!name || typeof name !== 'string' || !name.trim()) {
    res.status(400).json({ error: 'Informe o nome do Gestor Júnior.' });
    return;
  }
  const cleanL1 = typeof layer1 === 'string' ? layer1.trim() : '';
  const cleanL2 = typeof layer2 === 'string' ? layer2.trim() : '';
  const cleanL3 = typeof layer3 === 'string' ? layer3.trim() : '';
  if (cleanL1.length < 4 || cleanL2.length < 4 || cleanL3.length < 4) {
    res.status(400).json({ error: 'Defina as 3 camadas de senha (mínimo 4 caracteres cada).' });
    return;
  }
  const created = createJuniorManager(
    name,
    cleanL1,
    cleanL2,
    cleanL3,
    typeof durationDays === 'number' || typeof durationDays === 'string' ? Number(durationDays) : 1825
  );
  const session = (req as Request & { adminSession?: AdminSession }).adminSession;
  addAuditLog({
    managerId: session?.managerId || 'master-admin',
    managerName: session?.name || 'Master Admin',
    role: 'MASTER_ADMIN',
    action: 'CREATE_MANAGER',
    details: `Criou Gestor Júnior: ${created.name}`,
  });
  res.status(201).json({ success: true, manager: created, managers: getPublicJuniorManagers() });
});

app.patch('/api/admin/managers/:id', requireMasterAdmin, (req, res) => {
  const { name, active } = req.body || {};
  if (active === false) {
    const existing = getPublicJuniorManagers();
    const target = existing.find((m) => m.id === req.params.id);
    if (!target) {
      res.status(404).json({ error: 'Gestor não encontrado.' });
      return;
    }
    const activeCount = existing.filter((m) => m.active !== false).length;
    if (target.active !== false && activeCount <= 1) {
      res.status(400).json({
        error: 'Não é possível desativar o único gestor ativo. Crie ou ative outro gestor primeiro.',
      });
      return;
    }
  }
  const updated = updateJuniorManagerMeta(req.params.id, { name, active });
  if (!updated) {
    res.status(404).json({ error: 'Gestor não encontrado.' });
    return;
  }
  if (active === false) {
    revokeSessionsByManagerId(updated.id);
  }
  const session = (req as Request & { adminSession?: AdminSession }).adminSession;
  addAuditLog({
    managerId: session?.managerId || 'master-admin',
    managerName: session?.name || 'Master Admin',
    role: 'MASTER_ADMIN',
    action: 'UPDATE_MANAGER',
    details: `${updated.name} — ${updated.active ? 'Ativado' : 'Desativado'}`,
  });
  res.json({ success: true, managers: getPublicJuniorManagers() });
});

app.patch('/api/admin/managers/:id/passwords', requireMasterAdmin, (req, res) => {
  const { layer1, layer2, layer3 } = req.body || {};
  const cleanL1 = typeof layer1 === 'string' ? layer1.trim() : '';
  const cleanL2 = typeof layer2 === 'string' ? layer2.trim() : '';
  const cleanL3 = typeof layer3 === 'string' ? layer3.trim() : '';
  if (cleanL1.length < 4 || cleanL2.length < 4 || cleanL3.length < 4) {
    res.status(400).json({ error: 'As 3 novas senhas são obrigatórias (mínimo 4 caracteres cada).' });
    return;
  }
  const updated = updateJuniorManagerPasswords(req.params.id, cleanL1, cleanL2, cleanL3);
  if (!updated) {
    res.status(404).json({ error: 'Gestor não encontrado.' });
    return;
  }
  revokeSessionsByManagerId(updated.id);
  const session = (req as Request & { adminSession?: AdminSession }).adminSession;
  addAuditLog({
    managerId: session?.managerId || 'master-admin',
    managerName: session?.name || 'Master Admin',
    role: 'MASTER_ADMIN',
    action: 'ROTATE_PASSWORDS',
    details: `Alterou as 3 camadas de senha de ${updated.name}`,
  });
  res.json({ success: true, managers: getPublicJuniorManagers(), message: `Senhas de "${updated.name}" atualizadas com sucesso!` });
});

app.post('/api/admin/managers/:id/extend', requireMasterAdmin, (req, res) => {
  const { days = 1825 } = req.body || {};
  const safeDays = Math.min(1825, Math.max(30, Math.round(Number(days) || 1825)));
  const updated = extendJuniorManagerAccess(req.params.id, safeDays);
  if (!updated) {
    res.status(404).json({ error: 'Gestor não encontrado.' });
    return;
  }
  const session = (req as Request & { adminSession?: AdminSession }).adminSession;
  addAuditLog({
    managerId: session?.managerId || 'master-admin',
    managerName: session?.name || 'Master Admin',
    role: 'MASTER_ADMIN',
    action: 'UPDATE_MANAGER',
    details: `Estendeu acesso de ${updated.name} até ${updated.expiresAt ? new Date(updated.expiresAt).toLocaleDateString('pt-AO') : '5 anos'}`,
  });
  res.json({
    success: true,
    managers: getPublicJuniorManagers(),
    message: `Acesso de "${updated.name}" estendido até ${updated.expiresAt ? new Date(updated.expiresAt).toLocaleDateString('pt-AO') : '5 anos'}!`,
  });
});

app.delete('/api/admin/managers/:id', requireMasterAdmin, (req, res) => {
  const result = deleteJuniorManager(req.params.id);
  if (!result.ok) {
    res.status(400).json({ error: result.error || 'Não foi possível eliminar o gestor.' });
    return;
  }
  revokeSessionsByManagerId(req.params.id);
  const session = (req as Request & { adminSession?: AdminSession }).adminSession;
  addAuditLog({
    managerId: session?.managerId || 'master-admin',
    managerName: session?.name || 'Master Admin',
    role: 'MASTER_ADMIN',
    action: 'DELETE_MANAGER',
    details: `Removeu gestor (${req.params.id})`,
  });
  res.json({ success: true, managers: getPublicJuniorManagers() });
});

app.post('/api/admin/managers/:id/revoke-devices', requireMasterAdmin, (req, res) => {
  const updated = revokeJuniorManagerDevices(req.params.id);
  if (!updated) {
    res.status(404).json({ error: 'Gestor não encontrado.' });
    return;
  }
  revokeSessionsByManagerId(updated.id);
  const session = (req as Request & { adminSession?: AdminSession }).adminSession;
  addAuditLog({
    managerId: session?.managerId || 'master-admin',
    managerName: session?.name || 'Master Admin',
    role: 'MASTER_ADMIN',
    action: 'REVOKE_DEVICES',
    details: `Desligou todos os dispositivos reconhecidos de ${updated.name}`,
  });
  res.json({
    success: true,
    managers: getPublicJuniorManagers(),
    message: `Dispositivos de "${updated.name}" desligados. Será pedida a senha novamente.`,
  });
});

app.post('/api/admin/auth/revoke-all-devices', requireMasterAdmin, (req, res) => {
  revokeAllAdminDevices();
  clearDeviceRememberCookie(req, res);
  const prevSession = (req as Request & { adminSession?: AdminSession }).adminSession;
  const freshSession = createAdminSession({
    role: 'MASTER_ADMIN',
    managerId: prevSession?.managerId || 'master-admin',
    name: prevSession?.name || 'Master Admin',
    totpVerified: true,
    tokenVersion: getMasterTokenVersion(),
  });
  addAuditLog({
    managerId: freshSession.managerId,
    managerName: freshSession.name,
    role: 'MASTER_ADMIN',
    action: 'REVOKE_ALL_DEVICES',
    details: 'Desligou todos os dispositivos reconhecidos de toda a gerência',
  });
  res.json({
    success: true,
    token: freshSession.token,
    managers: getPublicJuniorManagers(),
    message: 'Todos os dispositivos reconhecidos foram desligados.',
  });
});

app.get('/api/admin/totp/status', requireMasterAdmin, (req, res) => {
  const totp = getTotpState();
  res.json({
    enabled: totp.enabled,
    enabledAt: totp.enabledAt,
    hasPendingSetup: Boolean(totp.pendingSecret),
  });
});

app.post('/api/admin/totp/setup', requireMasterAdmin, async (req, res) => {
  try {
    const session = (req as Request & { adminSession?: AdminSession }).adminSession;
    const secret = generateTotpSecret(20);
    setPendingTotpSecret(secret);
    const setupToken = createTotpSetupToken(session?.managerId || 'master-admin', secret);
    const otpauthUri = buildOtpAuthUri(secret, 'Master Admin Sem Saida', 'Sem Saida Luanda');
    const qrDataUrl = await QRCode.toDataURL(otpauthUri, {
      width: 240,
      margin: 2,
      color: { dark: '#451B38', light: '#FFFFFF' },
    });
    res.json({ success: true, secret, setupToken, otpauthUri, qrDataUrl });
  } catch (err) {
    console.error('Erro ao gerar QR code Google Authenticator:', err);
    res.status(500).json({ error: 'Falha ao gerar configuração do Google Authenticator.' });
  }
});

app.post('/api/admin/totp/confirm', requireMasterAdmin, (req, res) => {
  const { code, setupToken } = req.body || {};
  const session = (req as Request & { adminSession?: AdminSession }).adminSession;
  const totp = getTotpState();
  const setupTokenSecret = verifyTotpSetupToken(setupToken, session?.managerId || 'master-admin');
  const resolvedSecret = setupTokenSecret || totp.pendingSecret;
  if (!resolvedSecret) {
    res.status(400).json({ error: 'Nenhuma vinculação pendente. Gere primeiro o QR Code.' });
    return;
  }
  if (!verifyTotpToken(resolvedSecret, String(code || ''), 3)) {
    res.status(400).json({
      error: 'Código incorreto. Verifique a hora do telemóvel (hora automática) e introduza o código de 6 dígitos atual do Google Authenticator.',
    });
    return;
  }
  if (totp.pendingSecret && totp.pendingSecret === resolvedSecret) {
    activateTotpWithPendingSecret();
  } else {
    activateTotpWithSecret(resolvedSecret);
  }
  revokeSetupToken(setupToken);
  res.json({
    success: true,
    enabled: true,
    message: '4ª camada ativada com sucesso para o Master Admin!',
  });
});

app.post('/api/admin/totp/disable', requireMasterAdmin, (req, res) => {
  const { code } = req.body || {};
  const totp = getTotpState();
  if (totp.enabled && totp.secret) {
    if (!verifyTotpToken(totp.secret, String(code || ''))) {
      res.status(400).json({
        error: 'Para desativar a 4ª camada, introduza o código atual de 6 dígitos do Google Authenticator.',
      });
      return;
    }
  }
  disableTotp();
  res.json({
    success: true,
    enabled: false,
    message: '4ª camada (Google Authenticator) desativada.',
  });
});

/* =====================================================================
   PROTECTED ADMIN CATALOG, IMAGE UPLOAD & DOMAIN-WIDE LIVE SYNC
   ===================================================================== */

app.post('/api/admin/upload-image', requireAdminAuth, (req, res) => {
  try {
    const { dataUrl } = req.body || {};
    if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
      res.status(400).json({ error: 'Formato de imagem inválido.' });
      return;
    }
    const match = dataUrl.match(/^data:image\/(png|jpeg|jpg|webp|gif);base64,([A-Za-z0-9+/=]+)$/);
    if (!match) {
      res.status(400).json({ error: 'Apenas imagens PNG, JPG, WEBP ou GIF são permitidas.' });
      return;
    }
    const ext = match[1] === 'jpeg' ? 'jpg' : match[1];
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length > 5 * 1024 * 1024) {
      res.status(400).json({ error: 'A imagem excede o limite máximo de 5 MB.' });
      return;
    }

    const fileName = `img_${Date.now()}_${crypto.randomBytes(6).toString('hex')}.${ext}`;
    const targetPath = path.resolve(UPLOADS_DIR, fileName);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Caminho de ficheiro inválido.' });
      return;
    }
    fs.writeFileSync(targetPath, buffer);
    res.json({ success: true, url: `/uploads/${fileName}` });
  } catch (err) {
    console.error('Erro no upload de imagem:', err);
    res.status(500).json({ error: 'Erro ao guardar imagem no servidor.' });
  }
});

app.post('/api/admin/products', requireAdminAuth, (req, res) => {
  const product = req.body;
  if (!product?.id || !product?.name) {
    res.status(400).json({ error: 'Dados do produto inválidos.' });
    return;
  }
  if (product.mainImage && !isSafeImageUrl(product.mainImage)) {
    res.status(400).json({ error: 'URL da imagem principal inválida.' });
    return;
  }
  const products = upsertProduct(product);
  res.json({ success: true, products, version: getStoreState().version });
});

app.patch('/api/admin/products/:id/price', requireAdminAuth, (req, res) => {
  const { currentPrice, originalPrice } = req.body || {};
  const products = updateProductPriceById(req.params.id, Number(currentPrice), originalPrice !== undefined ? Number(originalPrice) : undefined);
  res.json({ success: true, products, version: getStoreState().version });
});

app.delete('/api/admin/products/:id', requireAdminAuth, (req, res) => {
  const products = removeProduct(req.params.id);
  res.json({ success: true, products, version: getStoreState().version });
});

app.post('/api/admin/products/reset', requireMasterAdmin, (req, res) => {
  const prevCount = getStoreState().products.length;
  const products = resetProductsToFactory();
  const session = (req as Request & { adminSession?: AdminSession }).adminSession;
  addAuditLog({
    managerId: session?.managerId || 'master-admin',
    managerName: session?.name || 'Master Admin',
    role: 'MASTER_ADMIN',
    action: 'PRODUCT_RESET',
    details: `Limpou todos os ${prevCount} produtos do catálogo`,
  });
  res.json({ success: true, products, version: getStoreState().version });
});

const ALLOWED_CATEGORY_ICONS = new Set([
  'Package', 'Flame', 'ChefHat', 'Speaker', 'Smartphone', 'Briefcase', 'Sparkles',
  'BookOpen', 'FileText', 'ShoppingBag', 'Shirt', 'Home', 'Heart', 'Wrench',
  'Gift', 'Tag', 'Star', 'Layers',
]);

app.post('/api/admin/categories', requireAdminAuth, (req, res) => {
  const body = req.body || {};
  const cleanName = String(body.name || '').trim();
  const cleanId = String(body.id || cleanName)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);

  if (cleanName.length < 2 || cleanName.length > 60 || !cleanId) {
    res.status(400).json({ error: 'Informe um nome válido para a categoria (2 a 60 caracteres).' });
    return;
  }

  const iconName = ALLOWED_CATEGORY_ICONS.has(String(body.iconName || ''))
    ? String(body.iconName)
    : 'Package';

  const categories = upsertCategory({
    id: cleanId,
    name: cleanName,
    description: String(body.description || '').trim().slice(0, 180),
    iconName,
    itemCount: 0,
  });

  const session = (req as Request & { adminSession?: AdminSession }).adminSession;
  if (session) {
    addAuditLog({
      managerId: session.managerId,
      managerName: session.name,
      role: session.role,
      action: 'CATEGORY_UPSERT',
      details: `Guardou categoria "${cleanName}" (${cleanId})`,
    });
  }

  res.json({ success: true, categories, version: getStoreState().version, updatedAt: getStoreState().updatedAt });
});

app.delete('/api/admin/categories/:id', requireMasterAdmin, (req, res) => {
  const categoryId = String(req.params.id || '').trim();
  const result = removeCategory(categoryId);
  if (result.ok === false) {
    res.status(result.status).json({ error: result.error });
    return;
  }
  const session = (req as Request & { adminSession?: AdminSession }).adminSession;
  if (session) {
    addAuditLog({
      managerId: session.managerId,
      managerName: session.name,
      role: session.role,
      action: 'CATEGORY_DELETE',
      details: `Eliminou categoria personalizada "${categoryId}"`,
    });
  }
  res.json({ success: true, categories: result.categories, version: getStoreState().version, updatedAt: getStoreState().updatedAt });
});

app.post('/api/admin/banners', requireAdminAuth, (req, res) => {
  if (!req.body?.id || !req.body?.title) {
    res.status(400).json({ error: 'Dados do banner inválidos.' });
    return;
  }
  const banners = upsertBanner(req.body);
  res.json({ success: true, banners, version: getStoreState().version });
});

app.delete('/api/admin/banners/:id', requireAdminAuth, (req, res) => {
  const banners = removeBanner(req.params.id);
  res.json({ success: true, banners, version: getStoreState().version });
});

app.post('/api/admin/videos', requireAdminAuth, (req, res) => {
  const video = req.body;
  if (!video?.id || !video?.title || !video?.videoUrl) {
    res.status(400).json({ error: 'Dados do vídeo inválidos (título e link obrigatórios).' });
    return;
  }
  const rawUrl = String(video.videoUrl).trim();
  const isHttpUrl = /^https?:\/\//i.test(rawUrl);
  const isLocalPath = rawUrl.startsWith('/uploads/');
  const isDataVideo = rawUrl.startsWith('data:video/');
  if (!isHttpUrl && !isLocalPath && !isDataVideo) {
    res.status(400).json({ error: 'Link de vídeo inválido. Use YouTube, TikTok, Instagram, Facebook, Vimeo ou MP4.' });
    return;
  }
  if (isDataVideo && rawUrl.length > 2_800_000) {
    res.status(400).json({ error: 'Vídeo demasiado grande. Utilize link do YouTube, TikTok, Instagram ou Facebook.' });
    return;
  }
  const videos = upsertVideo({
    ...video,
    title: String(video.title).trim().slice(0, 200),
    videoUrl: rawUrl,
    updatedAt: new Date().toISOString(),
    createdAt: video.createdAt || new Date().toISOString(),
  });
  res.json({ success: true, videos, version: getStoreState().version, persistent: true });
});

app.post('/api/admin/push-catalog', requireAdminAuth, (req, res) => {
  const updated = replaceCatalogSnapshot(req.body || {});
  res.json({
    success: true,
    persistent: true,
    engine: 'server-json-atomic',
    version: updated.version,
    counts: {
      products: updated.products.length,
      categories: updated.categories.length,
      banners: updated.banners.length,
      videos: updated.videos.length,
      campaigns: updated.campaigns.length,
      deliveryZones: updated.deliveryZones.length,
    },
  });
});

app.delete('/api/admin/videos/:id', requireAdminAuth, (req, res) => {
  const videos = removeVideo(req.params.id);
  res.json({ success: true, videos, version: getStoreState().version });
});

app.post('/api/admin/campaigns', requireAdminAuth, (req, res) => {
  const campaign = req.body;
  if (!campaign?.id || !campaign?.title || !campaign?.marqueeText) {
    res.status(400).json({ error: 'Título e texto animado da campanha são obrigatórios.' });
    return;
  }
  if (campaign.mediaType === 'image' && campaign.mediaUrl && !isSafeImageUrl(campaign.mediaUrl)) {
    res.status(400).json({ error: 'URL da imagem/flyer inválida.' });
    return;
  }
  if (campaign.mediaType === 'video' && campaign.mediaUrl && typeof campaign.mediaUrl === 'string') {
    const trimmed = campaign.mediaUrl.trim();
    if (trimmed && !trimmed.startsWith('https://') && !trimmed.startsWith('http://') && !trimmed.startsWith('/uploads/') && !trimmed.startsWith('data:video/')) {
      res.status(400).json({ error: 'Link do vídeo inválido.' });
      return;
    }
  }
  const campaigns = upsertCampaign(campaign);
  res.json({ success: true, campaigns, version: getStoreState().version });
});

app.delete('/api/admin/campaigns/:id', requireAdminAuth, (req, res) => {
  const campaigns = removeCampaign(req.params.id);
  res.json({ success: true, campaigns, version: getStoreState().version });
});

app.post('/api/admin/delivery-zones', requireAdminAuth, (req, res) => {
  if (!req.body?.id || !req.body?.name) {
    res.status(400).json({ error: 'Dados da zona de entrega inválidos.' });
    return;
  }
  const deliveryZones = upsertDeliveryZone(req.body);
  res.json({ success: true, deliveryZones, version: getStoreState().version });
});

app.delete('/api/admin/delivery-zones/:id', requireAdminAuth, (req, res) => {
  const deliveryZones = removeDeliveryZone(req.params.id);
  res.json({ success: true, deliveryZones, version: getStoreState().version });
});

app.post('/api/admin/delivery-zones/reset', requireAdminAuth, (req, res) => {
  const deliveryZones = resetDeliveryZones();
  res.json({ success: true, deliveryZones, version: getStoreState().version });
});

app.post('/api/admin/logo', requireAdminAuth, (req, res) => {
  const { logoUrl } = req.body || {};
  if (logoUrl !== null && !isSafeImageUrl(logoUrl)) {
    res.status(400).json({ error: 'URL de logotipo inválido.' });
    return;
  }
  setCustomLogo(logoUrl || null);
  res.json({ success: true, customLogo: logoUrl || null, version: getStoreState().version });
});

app.post('/api/admin/bank-details', requireAdminAuth, (req, res) => {
  const { bankDetails } = req.body || {};
  if (!Array.isArray(bankDetails)) {
    res.status(400).json({ error: 'Lista de contas bancárias inválida.' });
    return;
  }
  const updated = updateBankDetails(bankDetails);
  res.json({ success: true, bankDetails: updated, version: getStoreState().version });
});

/* =====================================================================
   PROTECTED ADMIN ORDERS & APPROVAL-GATED INVOICES / RECEIPTS
   ===================================================================== */

app.get('/api/admin/orders', requireAdminAuth, (req, res) => {
  res.json({ orders: getAllOrders() });
});

app.post('/api/admin/orders/:id/approve', requireAdminAuth, (req, res) => {
  const approvedOrder = approveOrderAndIssueDocuments(req.params.id);
  if (!approvedOrder) {
    res.status(404).json({ error: 'Encomenda não encontrada.' });
    return;
  }
  res.json({
    success: true,
    order: approvedOrder,
    message: `Venda aprovada! Fatura ${approvedOrder.invoiceNumber} e Recibo ${approvedOrder.receiptNumber} emitidos.`,
  });
});

app.patch('/api/admin/orders/:id/status', requireAdminAuth, (req, res) => {
  const { status } = req.body || {};
  const allowed = ['PENDENTE', 'EM_PREPARACAO', 'A_CAMINHO', 'ENTREGUE', 'CANCELADO'];
  if (!allowed.includes(status)) {
    res.status(400).json({ error: 'Estado de pedido inválido.' });
    return;
  }
  const updated = updateOrderStatus(req.params.id, status);
  if (!updated) {
    res.status(404).json({ error: 'Encomenda não encontrada.' });
    return;
  }
  res.json({ success: true, order: updated });
});

app.delete('/api/admin/orders/:id', requireMasterAdmin, (req, res) => {
  const existing = getAllOrders().find((o) => o.id === req.params.id || o.orderNumber === req.params.id);
  if (!existing) {
    res.status(404).json({ error: 'Encomenda não encontrada.' });
    return;
  }
  const ok = deleteOrder(existing.id);
  if (!ok) {
    res.status(404).json({ error: 'Encomenda não encontrada.' });
    return;
  }
  const session = (req as Request & { adminSession?: AdminSession }).adminSession;
  addAuditLog({
    managerId: session?.managerId || 'master-admin',
    managerName: session?.name || 'Master Admin',
    role: 'MASTER_ADMIN',
    action: 'ORDER_DELETE',
    details: `Eliminou permanentemente a encomenda ${existing.orderNumber || existing.id}`,
  });
  res.json({ success: true });
});

/* =====================================================================
   PROTECTED ADMIN: FECHO DO DIA (DAILY CLOSING & RECONCILIATION)
   ===================================================================== */

app.get('/api/admin/daily-closings/preview', requireAdminAuth, (req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  const rawDate = typeof req.query.date === 'string' ? req.query.date.trim() : '';
  const targetDate = rawDate || getTodayLuandaDate();
  if (!isValidBusinessDate(targetDate)) {
    res.status(400).json({ error: 'Formato de data inválido. Utilize AAAA-MM-DD.' });
    return;
  }
  const preview = getDailyClosingPreview(targetDate);
  res.json({ success: true, todayLuanda: getTodayLuandaDate(), preview });
});

app.get('/api/admin/daily-closings', requireAdminAuth, (req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  const from = typeof req.query.from === 'string' ? req.query.from.trim() : undefined;
  const to = typeof req.query.to === 'string' ? req.query.to.trim() : undefined;
  const items = listDailyClosingsWithReconciliation(from, to);
  res.json({
    success: true,
    todayLuanda: getTodayLuandaDate(),
    closings: items.map((entry) => ({
      ...entry.closing,
      reconciliation: entry.reconciliation,
    })),
  });
});

app.post('/api/admin/daily-closings', requireAdminAuth, (req, res) => {
  const session = (req as Request & { adminSession?: AdminSession }).adminSession;
  if (!session) {
    res.status(401).json({ error: 'Sessão administrativa inválida.' });
    return;
  }
  const { businessDate, notes } = req.body || {};
  const result = confirmDailyClosing({
    businessDate: String(businessDate || '').trim(),
    notes: typeof notes === 'string' ? notes : undefined,
    actor: {
      managerId: session.managerId,
      name: session.name,
      role: session.role,
    },
  });
  if (!result.ok) {
    res.status((result as { status: number }).status).json({ error: (result as { error: string }).error });
    return;
  }
  res.status(201).json({
    success: true,
    closing: result.closing,
    preview: result.preview,
    message: `Fecho do dia ${result.closing.businessDate} confirmado e selado com sucesso!`,
  });
});

app.post('/api/admin/daily-closings/delete-orders', requireAdminAuth, (req, res) => {
  const session = (req as Request & { adminSession?: AdminSession }).adminSession;
  if (!session) {
    res.status(401).json({ error: 'Sessão administrativa inválida.' });
    return;
  }
  const { businessDate, confirmDelete } = req.body || {};
  if (confirmDelete !== true) {
    res.status(400).json({ error: 'Confirme explicitamente a eliminação dos pedidos do dia.' });
    return;
  }
  const result = deleteOrdersForBusinessDate({
    businessDate: String(businessDate || '').trim(),
    actor: {
      managerId: session.managerId,
      name: session.name,
      role: session.role,
    },
  });
  if (!result.ok) {
    res.status((result as { status: number }).status).json({ error: (result as { error: string }).error });
    return;
  }
  res.json({
    success: true,
    businessDate: result.businessDate,
    deletedCount: result.deletedCount,
    remainingOrders: result.remainingOrders,
    message:
      result.deletedCount > 0
        ? `${result.deletedCount} pedido(s) e respetivos dados de ${result.businessDate} foram eliminados permanentemente.`
        : `Não havia pedidos ativos para eliminar na data ${result.businessDate}.`,
  });
});

app.all(/^\/api\/admin\/daily-closings(?:\/.*)?$/, requireAdminAuth, (req, res, next) => {
  if (req.method === 'GET' || req.method === 'POST') {
    next();
    return;
  }
  const session = (req as Request & { adminSession?: AdminSession }).adminSession;
  if (session) {
    recordDailyClosingTamperAttempt({
      target: req.path,
      method: req.method,
      actor: {
        managerId: session.managerId,
        name: session.name,
        role: session.role,
      },
    });
  }
  res.status(403).json({
    error:
      'Fechos do dia confirmados são imutáveis para proteção contabilística contra alterações ou eliminações retroativas.',
  });
});

/* =====================================================================
   HIGH-CONCURRENCY AI ASSISTANT (LRU Cache + Coalescing + Live Catalog)
   ===================================================================== */

// Primary Gemini models prioritizing speed (<2s) and high reliability with Interactions API
const INTERACTIONS_MODELS = ['gemini-3.5-flash-lite', 'gemini-4-hydrogen'];

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error('TIMEOUT_EXCEEDED')), ms);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => {
    if (timer) clearTimeout(timer);
  });
}

function extractInteractionText(interaction: any): string {
  if (typeof interaction?.output_text === 'string' && interaction.output_text.trim()) {
    return cleanResponse(interaction.output_text);
  }
  if (Array.isArray(interaction?.steps)) {
    const parts: string[] = [];
    for (const step of interaction.steps) {
      if (step?.type === 'model_output' && Array.isArray(step?.content)) {
        for (const c of step.content) {
          if (c?.type === 'text' && typeof c?.text === 'string') {
            parts.push(c.text);
          }
        }
      }
    }
    if (parts.length > 0) return cleanResponse(parts.join('\n'));
  }
  return '';
}

function isFatalAuthError(err: unknown): boolean {
  const msg = String((err as any)?.message || err || '').toUpperCase();
  const status = Number((err as any)?.status || (err as any)?.statusCode || 0);
  return (
    status === 403 ||
    msg.includes('API_KEY_INVALID') ||
    msg.includes('PERMISSION_DENIED') ||
    msg.includes('INVALID_API_KEY')
  );
}

app.post('/api/ai/product-assistant', aiRateLimiter, async (req, res) => {
  const {
    productName,
    sku,
    category,
    currentPrice,
    originalPrice,
    stock,
    description,
    features = [],
    usageGuide = [],
    troubleshootingTips = [],
    question,
    chatHistory = [],
  } = req.body || {};

  if (!question || typeof question !== 'string' || !question.trim()) {
    res.status(400).json({ error: 'Pergunta obrigatória.' });
    return;
  }

  const trimmedQuestion = question.trim().slice(0, 1200);
  const s = getStoreState();

  const buildFallback = () => ({
    answer: generateFormalKnowledgeResponse({
      productName,
      sku,
      category,
      currentPrice,
      originalPrice,
      stock,
      description,
      features,
      usageGuide,
      troubleshootingTips,
      question: trimmedQuestion,
      chatHistory,
    }),
    source: 'formal-knowledge-engine',
  });

  const ai = getGeminiClient();
  if (!ai) {
    const fb = buildFallback();
    res.json({ ...fb, geminiConfigured: false });
    return;
  }

  // Normalize conversation history: strip leading model welcome turns & collapse consecutive same-role messages
  const rawHistory = Array.isArray(chatHistory)
    ? chatHistory
        .slice(-16)
        .map((m: any) => ({
          role: m?.role === 'user' ? ('user' as const) : ('model' as const),
          text: String(m?.text || '').replace(/\*/g, '').trim(),
        }))
        .filter((m) => m.text.length > 0)
    : [];

  const firstUserIdx = rawHistory.findIndex((m) => m.role === 'user');
  const trimmedHistory = firstUserIdx >= 0 ? rawHistory.slice(firstUserIdx) : [];
  const cleanHistory: Array<{ role: 'user' | 'model'; text: string }> = [];
  for (const msg of trimmedHistory) {
    const prev = cleanHistory[cleanHistory.length - 1];
    if (prev && prev.role === msg.role) {
      prev.text = `${prev.text}\n${msg.text}`.slice(0, 2000);
    } else {
      cleanHistory.push({ role: msg.role, text: msg.text.slice(0, 2000) });
    }
  }
  // Ensure history ends on a model turn before appending the new user question
  if (cleanHistory.length > 0 && cleanHistory[cleanHistory.length - 1].role === 'user') {
    cleanHistory.pop();
  }

  // Only cache single-turn standalone FAQ questions so multi-turn context stays truly live
  const hasRealUserHistory = cleanHistory.some((m) => m.role === 'user');
  const isProductSpecific = Boolean(productName && productName !== 'Loja Sem Saída Luanda');
  const cacheKey = normalizeQueryKey(trimmedQuestion, productName, sku);

  const result = await runWithCoalescingAndLimit(
    cacheKey,
    !hasRealUserHistory && trimmedQuestion.length >= 18,
    isProductSpecific,
    async () => {
      const previousTurnsText = cleanHistory.map((m) => m.text).join(' ');
      let liveContext = buildLiveCatalogContext(
        s.products,
        s.deliveryZones,
        s.campaigns,
        `${trimmedQuestion} ${previousTurnsText}`
      );

      if (isProductSpecific) {
        const liveMatch = s.products.find((p) => (sku && p.sku === sku) || p.name === productName);
        const effPrice = liveMatch ? liveMatch.currentPrice : Number(currentPrice) || 0;
        const effOriginal = liveMatch ? liveMatch.originalPrice : Number(originalPrice) || 0;
        const effStock = liveMatch ? liveMatch.stock : stock;
        const formattedPrice = effPrice > 0 ? `${effPrice.toLocaleString('pt-AO')} Kz` : 'Consultar';
        const formattedOriginal = effOriginal > effPrice ? `${effOriginal.toLocaleString('pt-AO')} Kz` : '';

        liveContext =
          `\n\nARTIGO QUE O CLIENTE ESTÁ A VER NESTE MOMENTO:\n` +
          `Nome: ${liveMatch?.name || productName}\n` +
          `SKU: ${liveMatch?.sku || sku || 'N/A'}\n` +
          `Categoria: ${liveMatch?.category || category || 'Geral'}\n` +
          `Preço Atual: ${formattedPrice}${formattedOriginal ? ` (antes ${formattedOriginal})` : ''}\n` +
          `Disponibilidade: ${effStock !== undefined ? `${effStock} unidades` : 'Em stock'}\n` +
          `${liveMatch?.description || description ? `Descrição: ${liveMatch?.description || description}\n` : ''}` +
          `${features?.length ? `Características: ${features.join(', ')}\n` : ''}` +
          `${usageGuide?.length ? `Guia de Utilização: ${usageGuide.join('; ')}\n` : ''}` +
          liveContext;
      }

      const fullSystemInstruction = `${STORE_KNOWLEDGE_SYSTEM_PROMPT}${liveContext}`;

      // Build structured multi-turn input steps for Interactions API
      const interactionSteps: any[] = [];
      for (const msg of cleanHistory) {
        interactionSteps.push({
          type: msg.role === 'user' ? 'user_input' : 'model_output',
          content: [{ type: 'text', text: msg.text }],
        });
      }
      interactionSteps.push({
        type: 'user_input',
        content: [{ type: 'text', text: trimmedQuestion }],
      });

      let fatalAuth = false;

      // Primary path: Gemini Interactions API (gemini-3.5-flash-lite first for fast <2s response, then gemini-4-hydrogen)
      for (const modelCandidate of INTERACTIONS_MODELS) {
        if (fatalAuth) break;
        try {
          const timeoutMs = modelCandidate === 'gemini-3.5-flash-lite' ? 7000 : 9000;
          const interaction: any = await withTimeout(
            (ai as any).interactions.create({
              model: modelCandidate,
              system_instruction: fullSystemInstruction,
              input: interactionSteps,
              generation_config: {
                thinking_level: modelCandidate === 'gemini-4-hydrogen' ? 'low' : 'minimal',
              },
              store: false,
            }),
            timeoutMs
          );
          const text = extractInteractionText(interaction);
          if (text) {
            return { answer: text, source: modelCandidate };
          }
        } catch (err) {
          if (isFatalAuthError(err)) {
            fatalAuth = true;
            console.warn('[AI] Auth error on Interactions API:', (err as any)?.message || err);
          } else {
            console.warn(`[AI] ${modelCandidate} interactions failed:`, (err as any)?.message || err);
          }
        }
      }

      // Secondary fallback: generateContent with strictly alternating multi-turn contents
      if (!fatalAuth) {
        const legacyContents: any[] = cleanHistory.map((msg) => ({
          role: msg.role,
          parts: [{ text: msg.text }],
        }));
        legacyContents.push({
          role: 'user',
          parts: [{ text: trimmedQuestion }],
        });

        for (const modelCandidate of ['gemini-3.5-flash-lite', 'gemini-flash-lite-latest']) {
          try {
            const response: any = await withTimeout(
              ai.models.generateContent({
                model: modelCandidate,
                contents: legacyContents,
                config: {
                  systemInstruction: fullSystemInstruction,
                  temperature: 0.55,
                  maxOutputTokens: 1024,
                },
              }),
              6000
            );
            const text = response?.text ? cleanResponse(response.text) : '';
            if (text) {
              return { answer: text, source: modelCandidate };
            }
          } catch (err) {
            if (isFatalAuthError(err)) {
              console.warn('[AI] Auth error on generateContent:', (err as any)?.message || err);
              break;
            }
            console.warn(`[AI] ${modelCandidate} generateContent failed:`, (err as any)?.message || err);
          }
        }
      }

      return buildFallback();
    },
    buildFallback
  );

  res.json({
    answer: result.answer,
    source: result.source,
    geminiConfigured: true,
  });
});

function isHtmlPageRequest(req: Request): boolean {
  if (req.method !== 'GET') return false;
  const p = req.path;
  if (
    p.startsWith('/api/') ||
    p.startsWith('/uploads/') ||
    p.startsWith('/assets/') ||
    p.startsWith('/@') ||
    p.startsWith('/src/') ||
    p.startsWith('/node_modules/')
  ) {
    return false;
  }
  const ext = path.extname(p);
  if (ext && ext !== '.html') return false;
  return true;
}

// Vite and Static serving setup with full SSR SEO metadata & semantic HTML injection
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });

    app.use(async (req, res, next) => {
      if (!isHtmlPageRequest(req)) {
        return vite.middlewares(req, res, next);
      }
      try {
        const indexPath = path.resolve(process.cwd(), 'index.html');
        const rawHtml = fs.readFileSync(indexPath, 'utf8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, rawHtml);
        const s = getStoreState();
        const urlObj = new URL(req.originalUrl, CANONICAL_ORIGIN);
        const seo = resolveSeoForPath(urlObj.pathname, urlObj.searchParams, s.products, undefined, CANONICAL_ORIGIN);
        const finalHtml = injectSeoIntoHtml(transformed, seo);
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache');
        if (seo.robots.includes('noindex')) {
          res.setHeader('X-Robots-Tag', 'noindex, nofollow');
        }
        res.status(seo.statusCode).send(finalHtml);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        next(err);
      }
    });
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    const distIndexPath = path.join(distPath, 'index.html');
    const distHtmlTemplate = fs.existsSync(distIndexPath) ? fs.readFileSync(distIndexPath, 'utf8') : '';

    app.use('/assets', express.static(path.join(distPath, 'assets'), { maxAge: '1y', immutable: true }));
    app.use(
      express.static(distPath, {
        index: false,
        maxAge: '1h',
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('sw.js') || filePath.endsWith('manifest.webmanifest')) {
            res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
          }
        },
      })
    );
    app.get('*', (req, res) => {
      const s = getStoreState();
      const urlObj = new URL(req.originalUrl, CANONICAL_ORIGIN);
      const seo = resolveSeoForPath(urlObj.pathname, urlObj.searchParams, s.products, undefined, CANONICAL_ORIGIN);
      const finalHtml = distHtmlTemplate ? injectSeoIntoHtml(distHtmlTemplate, seo) : seo.ssrHtml;
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Cache-Control', seo.robots.includes('noindex') ? 'no-cache, no-store, must-revalidate' : 'public, max-age=0, s-maxage=60, stale-while-revalidate=300');
      if (seo.robots.includes('noindex')) {
        res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      }
      res.status(seo.statusCode).send(finalHtml);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Loja Sem Saída - Servidor rodando na porta ${PORT}`);
  });
}

startServer();
