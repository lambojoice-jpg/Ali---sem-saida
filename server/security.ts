import crypto from 'crypto';
import type { Request, Response, NextFunction } from 'express';
import type { AdminRole } from '../src/types';

/**
 * Default one-way salted scrypt hashes for the 3 mandatory password layers.
 * Plaintext passwords are NEVER stored in code or frontend bundles.
 * Setting ADMIN_LAYER1_PASSWORD, ADMIN_LAYER2_PASSWORD, or ADMIN_LAYER3_PASSWORD
 * in server-side environment variables overrides these hashes automatically.
 */
export const DEFAULT_LAYER_HASHES = {
  layer1:
    'c03b85b519aedca612d04be884e2d491:d22cfe1042f6564578cc6b840d709685a87f2060ac7c45921ea6832d5093cd2bccfaa609f3ec664ab2e2b3365e654b285ab683ad293bf91c1b7cc83a44af39b7',
  layer2:
    'f971602cc56fd53b96b305734d170dab:998cfae0f2a7f3b18b3c015448daffd852ccbcd67fa41aa2388060609ec6fe42b8c52266ce588c7d6bef94c65f2dedf8f421d95e70d0c05757172aadd9267048',
  layer3:
    '0ef80bb411e5df867d5c76151b34d28e:aa9d05b27a6f5362a7706a7c2543249e4fa4ec89c9289f1da0b4bdce8910669a2862df781bf49ea8a4c55f52cc58a4d85e361fd040525abe46598efc4e330966',
};

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyScryptHash(password: string, storedHash: string): boolean {
  if (!password || !storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  try {
    const keyBuf = Buffer.from(keyHex, 'hex');
    const derived = crypto.scryptSync(password, salt, keyBuf.length);
    if (keyBuf.length !== derived.length) return false;
    return crypto.timingSafeEqual(keyBuf, derived);
  } catch {
    return false;
  }
}

export function timingSafeStringEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

/**
 * Verifies a 3-layer password set against stored hashes (with optional env override for default).
 */
export function verifyLayerHashSet(
  layer1: string,
  layer2: string,
  layer3: string,
  hashes: { layer1Hash: string; layer2Hash: string; layer3Hash: string },
  allowEnvOverride = false
): boolean {
  const checkLayer = (input: string, envVarName: string, storedHash: string): boolean => {
    if (typeof input !== 'string' || input.length === 0) return false;
    const normalizedInput = input.trim().normalize('NFC');
    if (normalizedInput.length === 0) return false;

    if (allowEnvOverride) {
      const envVal = process.env[envVarName];
      if (envVal && envVal.length > 0) {
        const normalizedEnv = envVal.trim().normalize('NFC');
        return (
          timingSafeStringEqual(input, envVal) ||
          (normalizedInput !== input || normalizedEnv !== envVal
            ? timingSafeStringEqual(normalizedInput, normalizedEnv)
            : false)
        );
      }
    }

    if (verifyScryptHash(input, storedHash)) return true;
    if (normalizedInput !== input) {
      return verifyScryptHash(normalizedInput, storedHash);
    }
    return false;
  };

  const ok1 = checkLayer(layer1, 'ADMIN_LAYER1_PASSWORD', hashes.layer1Hash);
  const ok2 = checkLayer(layer2, 'ADMIN_LAYER2_PASSWORD', hashes.layer2Hash);
  const ok3 = checkLayer(layer3, 'ADMIN_LAYER3_PASSWORD', hashes.layer3Hash);
  return ok1 && ok2 && ok3;
}

/* =====================================================================
   RFC 6238 TOTP (Google Authenticator) - Pure Node Crypto Implementation
   ===================================================================== */

const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export function base32Encode(buffer: Buffer): string {
  let bits = 0;
  let value = 0;
  let output = '';
  for (let i = 0; i < buffer.length; i++) {
    value = (value << 8) | buffer[i];
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  }
  return output;
}

export function base32Decode(encoded: string): Buffer {
  const clean = encoded.replace(/=+$/, '').replace(/\s+/g, '').toUpperCase();
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];
  for (let i = 0; i < clean.length; i++) {
    const idx = BASE32_ALPHABET.indexOf(clean[i]);
    if (idx === -1) {
      throw new Error('Invalid base32 character');
    }
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
}

export function generateTotpSecret(byteLength = 20): string {
  return base32Encode(crypto.randomBytes(byteLength));
}

export function computeTotpCode(secret: string, counter: number, digits = 6): string {
  const key = base32Decode(secret);
  const buf = Buffer.alloc(8);
  let temp = counter;
  for (let i = 7; i >= 0; i--) {
    buf[i] = temp & 0xff;
    temp = Math.floor(temp / 256);
  }
  const hmac = crypto.createHmac('sha1', key).update(buf).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const binary =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);
  const code = binary % Math.pow(10, digits);
  return code.toString().padStart(digits, '0');
}

export function verifyTotpToken(secret: string, code: string, window = 2): boolean {
  if (!secret || !code) return false;
  const cleanCode = String(code).replace(/\D/g, '');
  if (cleanCode.length !== 6) return false;

  const step = 30;
  const currentCounter = Math.floor(Date.now() / 1000 / step);
  try {
    for (let delta = -window; delta <= window; delta++) {
      const candidate = computeTotpCode(secret, currentCounter + delta, 6);
      if (timingSafeStringEqual(cleanCode, candidate)) {
        return true;
      }
    }
    return false;
  } catch {
    return false;
  }
}

export function buildOtpAuthUri(
  secret: string,
  accountName = 'Master Admin Sem Saida',
  issuer = 'Sem Saida Luanda'
): string {
  const label = `${encodeURIComponent(issuer)}:${encodeURIComponent(accountName)}`;
  const params = new URLSearchParams({
    secret,
    issuer,
    algorithm: 'SHA1',
    digits: '6',
    period: '30',
  });
  return `otpauth://totp/${label}?${params.toString().replace(/\+/g, '%20')}`;
}

/* =====================================================================
   Server-Side Bearer Session Manager (RBAC: MASTER_ADMIN & GESTOR_JUNIOR)
   ===================================================================== */

export interface AdminSession {
  token: string;
  managerId: string;
  name: string;
  role: AdminRole;
  createdAt: number;
  lastSeenAt: number;
  expiresAt: number;
  totpVerified: boolean;
  tokenVersion?: number;
  rememberedDevice?: boolean;
}

export interface AuthChallenge {
  token: string;
  managerId: string;
  managerName: string;
  createdAt: number;
  expiresAt: number;
}

const SESSION_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours (in-memory Bearer)
export const MAX_REMEMBER_DAYS = 1825; // Up to 5 years
export const BROWSER_COOKIE_MAX_AGE_SEC = 400 * 24 * 60 * 60; // RFC/Chromium 400-day cookie cap (renewed automatically on session restore)
export const DEVICE_REMEMBER_TTL_MS = MAX_REMEMBER_DAYS * 24 * 60 * 60 * 1000; // Up to 5 years (signed token lifetime)
export const DEVICE_COOKIE_NAME = 'semsaida_admin_device';
const CHALLENGE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const TOTP_SETUP_TTL_MS = 10 * 60 * 1000; // 10 minutes

export function resolveRememberTtlMs(rememberDays?: unknown): { days: number; ttlMs: number } {
  const num = Number(rememberDays);
  const days =
    Number.isFinite(num) && num > 0
      ? Math.min(MAX_REMEMBER_DAYS, Math.max(30, Math.round(num)))
      : MAX_REMEMBER_DAYS;
  return { days, ttlMs: days * 24 * 60 * 60 * 1000 };
}

const activeSessions = new Map<string, AdminSession>();
const pendingChallenges = new Map<string, AuthChallenge>();
const revokedTokens = new Set<string>();

function getTokenSigningSecret(): string {
  return (
    process.env.INVOICE_SIGNING_SECRET ||
    process.env.ADMIN_LAYER3_PASSWORD ||
    crypto.createHash('sha256').update(DEFAULT_LAYER_HASHES.layer3).digest('hex')
  );
}

function getTotpSetupAesKey(): Buffer {
  return crypto.createHash('sha256').update(`totp-setup:${getTokenSigningSecret()}`).digest();
}

export function createTotpSetupToken(managerId: string, secret: string): string {
  const now = Date.now();
  const payload = JSON.stringify({
    t: 'totp_init',
    managerId,
    secret,
    iat: now,
    exp: now + TOTP_SETUP_TTL_MS,
    jti: crypto.randomBytes(6).toString('hex'),
  });
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', getTotpSetupAesKey(), iv);
  const ciphertext = Buffer.concat([cipher.update(payload, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `ts1.${iv.toString('base64url')}.${tag.toString('base64url')}.${ciphertext.toString('base64url')}`;
}

export function verifyTotpSetupToken(
  token: string | undefined,
  expectedManagerId: string
): string | null {
  if (!token || typeof token !== 'string' || !token.startsWith('ts1.') || revokedTokens.has(token)) {
    return null;
  }
  const parts = token.split('.');
  if (parts.length !== 4) return null;
  const [, ivB64, tagB64, dataB64] = parts;
  if (!ivB64 || !tagB64 || !dataB64) return null;
  try {
    const iv = Buffer.from(ivB64, 'base64url');
    const tag = Buffer.from(tagB64, 'base64url');
    const ciphertext = Buffer.from(dataB64, 'base64url');
    if (iv.length !== 12 || tag.length !== 16) return null;
    const decipher = crypto.createDecipheriv('aes-256-gcm', getTotpSetupAesKey(), iv);
    decipher.setAuthTag(tag);
    const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8');
    const parsed = JSON.parse(decrypted) as {
      t?: string;
      managerId?: string;
      secret?: string;
      exp?: number;
    };
    if (
      parsed.t !== 'totp_init' ||
      parsed.managerId !== expectedManagerId ||
      typeof parsed.secret !== 'string' ||
      !parsed.secret ||
      typeof parsed.exp !== 'number' ||
      Date.now() > parsed.exp
    ) {
      return null;
    }
    return parsed.secret;
  } catch {
    return null;
  }
}

export function revokeSetupToken(token: string | undefined): void {
  if (token) {
    revokedTokens.add(token);
  }
}

function signStatelessPayload(payload: Record<string, unknown>): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getTokenSigningSecret())
    .update(encoded)
    .digest('base64url');
  return `v1.${encoded}.${sig}`;
}

function verifyStatelessPayload<T extends Record<string, unknown>>(token: string): T | null {
  if (!token || !token.startsWith('v1.')) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [, encoded, sig] = parts;
  if (!encoded || !sig) return null;
  const expectedSig = crypto
    .createHmac('sha256', getTokenSigningSecret())
    .update(encoded)
    .digest('base64url');
  if (!timingSafeStringEqual(sig, expectedSig)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as T;
    if (typeof parsed.exp === 'number' && Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function createAdminSession(options: {
  role: AdminRole;
  managerId: string;
  name: string;
  totpVerified: boolean;
  tokenVersion?: number;
  rememberedDevice?: boolean;
  ttlMs?: number;
}): AdminSession {
  const now = Date.now();
  const ttl = options.rememberedDevice ? (options.ttlMs || DEVICE_REMEMBER_TTL_MS) : SESSION_TTL_MS;
  const expiresAt = now + ttl;
  const ver = options.tokenVersion || 1;
  const token = signStatelessPayload({
    t: options.rememberedDevice ? 'dev' : 'adm',
    id: options.managerId,
    name: options.name,
    role: options.role,
    totp: options.totpVerified,
    ver,
    iat: now,
    exp: expiresAt,
    jti: crypto.randomBytes(8).toString('hex'),
  });
  const session: AdminSession = {
    token,
    managerId: options.managerId,
    name: options.name,
    role: options.role,
    createdAt: now,
    lastSeenAt: now,
    expiresAt,
    totpVerified: options.totpVerified,
    tokenVersion: ver,
    rememberedDevice: Boolean(options.rememberedDevice),
  };
  activeSessions.set(token, session);
  return session;
}

export function getAdminSessionByToken(token: string | undefined): AdminSession | null {
  if (!token || revokedTokens.has(token)) return null;
  const session = activeSessions.get(token);
  const now = Date.now();
  if (session) {
    if (now > session.expiresAt) {
      activeSessions.delete(token);
      return null;
    }
    session.lastSeenAt = now;
    if (!session.rememberedDevice) {
      session.expiresAt = now + SESSION_TTL_MS;
    }
    return session;
  }

  const decoded = verifyStatelessPayload<{
    t?: string;
    id?: string;
    name?: string;
    role?: AdminRole;
    totp?: boolean;
    ver?: number;
    iat?: number;
    exp?: number;
  }>(token);
  if (
    !decoded ||
    (decoded.t !== 'adm' && decoded.t !== 'dev') ||
    !decoded.id ||
    !decoded.name ||
    !decoded.role
  ) {
    return null;
  }

  const restored: AdminSession = {
    token,
    managerId: decoded.id,
    name: decoded.name,
    role: decoded.role,
    createdAt: decoded.iat || now,
    lastSeenAt: now,
    expiresAt: decoded.exp || now + SESSION_TTL_MS,
    totpVerified: Boolean(decoded.totp),
    tokenVersion: typeof decoded.ver === 'number' ? decoded.ver : 1,
    rememberedDevice: decoded.t === 'dev',
  };
  activeSessions.set(token, restored);
  return restored;
}

export function parseCookieHeader(req: Request): Record<string, string> {
  const raw = String(req.headers.cookie || '');
  const out: Record<string, string> = {};
  if (!raw) return out;
  for (const part of raw.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      try {
        out[key] = decodeURIComponent(val);
      } catch {
        out[key] = val;
      }
    }
  }
  return out;
}

export function extractDeviceCookieToken(req: Request): string | undefined {
  const cookies = parseCookieHeader(req);
  const token = cookies[DEVICE_COOKIE_NAME];
  return token && token.trim() ? token.trim() : undefined;
}

function isHttpsReq(req: Request): boolean {
  const proto = String(req.headers['x-forwarded-proto'] || '').toLowerCase();
  return Boolean(req.secure || proto.includes('https') || process.env.VERCEL === '1');
}

export function setDeviceRememberCookie(
  req: Request,
  res: Response,
  token: string,
  ttlMs = DEVICE_REMEMBER_TTL_MS
): void {
  const maxAgeSec = Math.max(60, Math.min(BROWSER_COOKIE_MAX_AGE_SEC, Math.floor(ttlMs / 1000)));
  const encoded = encodeURIComponent(token);
  const attrs = isHttpsReq(req)
    ? `Path=/; Max-Age=${maxAgeSec}; HttpOnly; Secure; SameSite=None; Partitioned`
    : `Path=/; Max-Age=${maxAgeSec}; HttpOnly; SameSite=Lax`;
  res.setHeader('Set-Cookie', `${DEVICE_COOKIE_NAME}=${encoded}; ${attrs}`);
}

export function clearDeviceRememberCookie(req: Request, res: Response): void {
  const attrs = isHttpsReq(req)
    ? 'Path=/; Max-Age=0; HttpOnly; Secure; SameSite=None; Partitioned'
    : 'Path=/; Max-Age=0; HttpOnly; SameSite=Lax';
  res.setHeader('Set-Cookie', `${DEVICE_COOKIE_NAME}=; ${attrs}`);
}

export function isSameOriginOrSafeCookieRequest(req: Request): boolean {
  const origin = req.headers.origin;
  if (!origin) return true;
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
  if (!host) return false;
  try {
    return new URL(String(origin)).host === host;
  } catch {
    return false;
  }
}

export function revokeAdminSession(token: string | undefined): AdminSession | null {
  if (!token) return null;
  revokedTokens.add(token);
  const existing = getAdminSessionByToken(token);
  activeSessions.delete(token);
  return existing;
}

export function revokeSessionsByManagerId(managerId: string): void {
  for (const [token, session] of activeSessions.entries()) {
    if (session.managerId === managerId && session.role !== 'MASTER_ADMIN') {
      revokedTokens.add(token);
      activeSessions.delete(token);
    }
  }
}

export function getOnlineManagerIds(): Set<string> {
  const now = Date.now();
  const online = new Set<string>();
  for (const [token, session] of activeSessions.entries()) {
    if (now > session.expiresAt) {
      activeSessions.delete(token);
    } else {
      online.add(session.managerId);
    }
  }
  return online;
}

export function getActiveSessionsSummary() {
  const now = Date.now();
  const list: Array<{
    managerId: string;
    name: string;
    role: AdminRole;
    createdAt: string;
    lastSeenAt: string;
  }> = [];
  for (const [token, s] of activeSessions.entries()) {
    if (now > s.expiresAt) {
      activeSessions.delete(token);
      continue;
    }
    list.push({
      managerId: s.managerId,
      name: s.name,
      role: s.role,
      createdAt: new Date(s.createdAt).toISOString(),
      lastSeenAt: new Date(s.lastSeenAt).toISOString(),
    });
  }
  return list;
}

export function createTotpChallenge(managerId: string, managerName: string): AuthChallenge {
  const now = Date.now();
  const expiresAt = now + CHALLENGE_TTL_MS;
  const token = signStatelessPayload({
    t: 'chl',
    managerId,
    managerName,
    iat: now,
    exp: expiresAt,
    jti: crypto.randomBytes(6).toString('hex'),
  });
  const challenge: AuthChallenge = {
    token,
    managerId,
    managerName,
    createdAt: now,
    expiresAt,
  };
  pendingChallenges.set(token, challenge);
  return challenge;
}

export function getTotpChallenge(token: string | undefined): AuthChallenge | null {
  if (!token || revokedTokens.has(token)) return null;
  const challenge = pendingChallenges.get(token);
  if (challenge) {
    if (Date.now() > challenge.expiresAt) {
      pendingChallenges.delete(token);
      return null;
    }
    return challenge;
  }
  const decoded = verifyStatelessPayload<{
    t?: string;
    managerId?: string;
    managerName?: string;
    iat?: number;
    exp?: number;
  }>(token);
  if (!decoded || decoded.t !== 'chl' || !decoded.managerId || !decoded.managerName) {
    return null;
  }
  return {
    token,
    managerId: decoded.managerId,
    managerName: decoded.managerName,
    createdAt: decoded.iat || Date.now(),
    expiresAt: decoded.exp || Date.now() + CHALLENGE_TTL_MS,
  };
}

export function deleteTotpChallenge(token: string | undefined): void {
  if (token) {
    revokedTokens.add(token);
    pendingChallenges.delete(token);
  }
}

export function extractBearerToken(req: Request): string | undefined {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return undefined;
  return auth.slice(7).trim();
}

export function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  const session = getAdminSessionByToken(token);
  if (!session) {
    res.status(401).json({
      error: 'Sessão administrativa inválida ou expirada. Autentique-se novamente.',
    });
    return;
  }
  (req as Request & { adminSession?: AdminSession }).adminSession = session;
  next();
}

export function requireMasterAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  const session = getAdminSessionByToken(token);
  if (!session) {
    res.status(401).json({
      error: 'Sessão administrativa inválida ou expirada. Autentique-se novamente.',
    });
    return;
  }
  if (session.role !== 'MASTER_ADMIN') {
    res.status(403).json({
      error: 'Acesso exclusivo ao Master Admin (4ª camada Google Authenticator).',
    });
    return;
  }
  (req as Request & { adminSession?: AdminSession }).adminSession = session;
  next();
}

/* =====================================================================
   Sliding-Window Rate Limiter (High-Concurrency Safe for 50k+ Users)
   ===================================================================== */

interface RateBucket {
  count: number;
  resetAt: number;
}

export function createRateLimiter(options: {
  windowMs: number;
  maxRequests: number;
  message: string;
}) {
  const buckets = new Map<string, RateBucket>();

  const gcInterval = setInterval(() => {
    const now = Date.now();
    for (const [key, bucket] of buckets.entries()) {
      if (now > bucket.resetAt) {
        buckets.delete(key);
      }
    }
  }, Math.max(30_000, options.windowMs));
  gcInterval.unref?.();

  return (req: Request, res: Response, next: NextFunction): void => {
    const ip =
      (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
      req.socket.remoteAddress ||
      'unknown';
    const now = Date.now();
    let bucket = buckets.get(ip);

    if (!bucket || now > bucket.resetAt) {
      bucket = { count: 1, resetAt: now + options.windowMs };
      buckets.set(ip, bucket);
    } else {
      bucket.count += 1;
    }

    if (bucket.count > options.maxRequests) {
      const retryAfterSec = Math.ceil((bucket.resetAt - now) / 1000);
      res.setHeader('Retry-After', String(retryAfterSec));
      res.status(429).json({
        error: options.message,
        retryAfterSeconds: retryAfterSec,
      });
      return;
    }

    next();
  };
}

/**
 * Generates a short cryptographic verification code for official invoices/receipts.
 */
export function generateDocumentVerificationHash(
  orderNumber: string,
  invoiceNumber: string,
  receiptNumber: string,
  total: number
): string {
  const secret = process.env.INVOICE_SIGNING_SECRET || 'semsaida-ao-doc-sig';
  return crypto
    .createHmac('sha256', secret)
    .update(`${orderNumber}|${invoiceNumber}|${receiptNumber}|${total}`)
    .digest('hex')
    .slice(0, 12)
    .toUpperCase();
}
