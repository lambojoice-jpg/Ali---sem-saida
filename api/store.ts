import crypto from 'crypto';
import fs from 'fs';
import QRCode from 'qrcode';
import { STORE_CONFIG } from '../src/config/storeConfig.js';
import {
  buildDailyClosingSnapshotPayload,
  computeDailyClosingPreview,
  computeDailyClosingReconciliation,
  getTodayLuandaDate,
  isValidBusinessDate,
} from '../src/utils/dailyClosing.js';
import type { DailyClosingRecord } from '../src/types';

const FIREBASE_PROJECT_ID = 'uplifted-reducer-9pthm';
const FIRESTORE_DATABASE_ID = 'ai-studio-semsadalojaonlin-8c509a8b-4546-45ea-9579-d6f5c7845e02';
const TMP_DB_FILE = '/tmp/semsaida-store-v1.json';
const KV_KEY = 'semsaida:store_state:v1';
const SUPABASE_TABLE = 'store_state';
const SUPABASE_ROW_ID = 'main';

const DEFAULT_LAYER_HASHES = {
  layer1:
    'c03b85b519aedca612d04be884e2d491:d22cfe1042f6564578cc6b840d709685a87f2060ac7c45921ea6832d5093cd2bccfaa609f3ec664ab2e2b3365e654b285ab683ad293bf91c1b7cc83a44af39b7',
  layer2:
    'f971602cc56fd53b96b305734d170dab:998cfae0f2a7f3b18b3c015448daffd852ccbcd67fa41aa2388060609ec6fe42b8c52266ce588c7d6bef94c65f2dedf8f421d95e70d0c05757172aadd9267048',
  layer3:
    '0ef80bb411e5df867d5c76151b34d28e:aa9d05b27a6f5362a7706a7c2543249e4fa4ec89c9289f1da0b4bdce8910669a2862df781bf49ea8a4c55f52cc58a4d85e361fd040525abe46598efc4e330966',
};

const INITIAL_AD_BANNERS: any[] = [
  {
    id: 'banner-super-saldo',
    title: 'Super Saldo Sem Saída: Eletrodomésticos & Utensílios',
    subtitle: 'Fogões, geleiras, air fryers e faqueiros com até 30% de desconto em Luanda',
    badgeText: 'OFERTAS DA SEMANA',
    buttonText: 'Ver Ofertas',
    imageUrl: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=1200&q=80',
    categoryTarget: 'eletrodomesticos',
    bgGradient: 'from-[#70375E] via-[#5D2C4E] to-[#451B38]',
    isActive: true,
    order: 1,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'banner-volta-aulas',
    title: 'Volta às Aulas & Escritório Completo',
    subtitle: 'Mochilas ortopédicas, cadernos A4, calculadoras e arquivo para empresas',
    badgeText: 'ESPECIAL ESTUDANTE',
    buttonText: 'Explorar Materiais',
    imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=1200&q=80',
    categoryTarget: 'material-escolar',
    bgGradient: 'from-[#1E3A8A] via-[#1E40AF] to-[#3B82F6]',
    isActive: true,
    order: 2,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'banner-organizacao',
    title: 'Casa Organizada: Plásticos & Variedades',
    subtitle: 'Caixas com travas herméticas, gaveteiros e cestos reforçados para o dia a dia',
    badgeText: 'ORGANIZAÇÃO & CASA',
    buttonText: 'Conferir Linha',
    imageUrl: 'https://images.unsplash.com/photo-1584992236310-6edddc08acff?w=1200&q=80',
    categoryTarget: 'plasticos',
    bgGradient: 'from-[#065F46] via-[#047857] to-[#10B981]',
    isActive: true,
    order: 3,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
];

const INITIAL_PROMO_VIDEOS: any[] = [
  {
    id: 'video-feedback-clientes-1',
    title: 'Feedback dos Clientes • Compras & Satisfação na Sem Saída',
    description:
      'Depoimentos reais de clientes que compram na Sem Saída, destacando o atendimento atencioso, pontualidade nas entregas e a confiança dos nossos produtos em Luanda.',
    videoUrl: 'https://www.youtube.com/watch?v=Q_irRX-r_7I&t=104s',
    thumbnailUrl: 'https://img.youtube.com/vi/Q_irRX-r_7I/hqdefault.jpg',
    badge: 'Feedback dos Clientes',
    isActive: true,
    createdAt: '2026-03-01T10:00:00.000Z',
  },
  {
    id: 'video-ali-massa-ginga',
    title: 'Ali Sem Saída • Embaixador Oficial da Massa Ginga',
    description:
      'Vídeo oficial com Ali Khatoun (Sem Saída), embaixador oficial da conceituada marca Massa Ginga, celebrando o sabor, a cozinha familiar e a tradição culinária angolana.',
    videoUrl: 'https://www.youtube.com/watch?v=U7aGAZ5QsB4',
    thumbnailUrl: 'https://img.youtube.com/vi/U7aGAZ5QsB4/hqdefault.jpg',
    badge: 'Ali • Embaixador Massa Ginga',
    category: 'utensilios-cozinha',
    isActive: true,
    createdAt: '2026-03-02T10:00:00.000Z',
  },
  {
    id: 'video-loja-novidades-promocoes',
    title: 'Apresentação, Novidades & Melhores Ofertas da Sem Saída',
    description:
      'Ali Sem Saída apresenta em primeira mão as promoções exclusivas, eletrodomésticos, utilidades e novidades disponíveis nas lojas do Morro Bento e São Paulo.',
    videoUrl: 'https://www.youtube.com/watch?v=DbbajRl0rfc&t=8s',
    thumbnailUrl: 'https://img.youtube.com/vi/DbbajRl0rfc/hqdefault.jpg',
    badge: 'Novidades da Loja',
    category: 'eletrodomesticos',
    isActive: true,
    createdAt: '2026-03-03T10:00:00.000Z',
  },
  {
    id: 'video-cliente-experiencia',
    title: 'Experiência & Compra do Cliente na Loja Sem Saída',
    description:
      'Cliente partilha a sua experiência real de compra em loja, destacando a simpatia da equipa, a qualidade comprovada dos materiais e a satisfação total.',
    videoUrl: 'https://www.youtube.com/watch?v=xiwnHJHNhlY',
    thumbnailUrl: 'https://img.youtube.com/vi/xiwnHJHNhlY/hqdefault.jpg',
    badge: 'Cliente Satisfeito',
    isActive: true,
    createdAt: '2026-03-04T10:00:00.000Z',
  },
];

const INITIAL_CAMPAIGNS: any[] = [
  {
    id: 'campaign-black-friday',
    title: 'Black Friday Sem Saída',
    marqueeText:
      'BLACK FRIDAY SEM SAÍDA: Descontos imperdíveis em eletrodomésticos, cozinha e utilidades em Luanda! Aproveite já no Morro Bento e São Paulo.',
    season: 'BLACK_FRIDAY',
    mediaType: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1607083206968-13611e3d76db?w=1200&q=80',
    bgColor: '#111827',
    textColor: '#FBBF24',
    isActive: false,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'campaign-natal',
    title: 'Especial de Natal Sem Saída',
    marqueeText:
      'FELIZ NATAL COM A SEM SAÍDA: Ofertas festivas para a sua casa, presentes e eletrodomésticos com entrega rápida em toda Luanda!',
    season: 'NATAL',
    mediaType: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1512389142860-9c449e58a543?w=1200&q=80',
    bgColor: '#991B1B',
    textColor: '#FEF3C7',
    isActive: false,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
];

// @STORE_SEED_START
const SEED_PRODUCTS: any[] = [];
const SEED_DELIVERY_ZONES: any[] = [{"id":"morro-bento","name":"Morro Bento (Sede)","fee":2500,"estimatedTime":"1 a 3 horas","status":"ATIVO"},{"id":"sao-paulo","name":"São Paulo (Loja)","fee":3000,"estimatedTime":"2 a 4 horas","status":"ATIVO"},{"id":"talatona","name":"Talatona","fee":3500,"estimatedTime":"Mesmo dia (2 a 5h)","status":"ATIVO"},{"id":"kilamba","name":"Centralidade do Kilamba","fee":4500,"estimatedTime":"Mesmo dia","status":"ATIVO"},{"id":"benfica","name":"Benfica","fee":4000,"estimatedTime":"Mesmo dia","status":"ATIVO"},{"id":"samba","name":"Samba","fee":3000,"estimatedTime":"2 a 4 horas","status":"ATIVO"},{"id":"palanca","name":"Palanca","fee":3000,"estimatedTime":"2 a 4 horas","status":"ATIVO"},{"id":"viana","name":"Viana / Estalagem / Zango","fee":5000,"estimatedTime":"24 horas","status":"ATIVO"},{"id":"maianga","name":"Maianga / Alvalade","fee":3000,"estimatedTime":"2 a 4 horas","status":"ATIVO"},{"id":"mutamba","name":"Mutamba / Ingombota / Miramar","fee":3000,"estimatedTime":"2 a 4 horas","status":"ATIVO"},{"id":"cacuaco","name":"Cacuaco","fee":6000,"estimatedTime":"24 horas","status":"ATIVO"}];
// @STORE_SEED_END

interface TotpConfigState {
  enabled: boolean;
  secret: string | null;
  pendingSecret: string | null;
  enabledAt: string | null;
}

interface StoredJuniorManager {
  id: string;
  name: string;
  active: boolean;
  layer1Hash: string;
  layer2Hash: string;
  layer3Hash: string;
  isDefault?: boolean;
  tokenVersion?: number;
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string | null;
}

interface StoreState {
  version: number;
  updatedAt: string;
  products: any[];
  banners: any[];
  videos: any[];
  campaigns: any[];
  deliveryZones: any[];
  customLogo: string | null;
  bankDetails: any[];
  orders: any[];
  orderSequence: number;
  invoiceSequence: number;
  totp: TotpConfigState;
  juniorManagers: StoredJuniorManager[];
  masterTokenVersion?: number;
  auditLogs: any[];
  dailyClosings: DailyClosingRecord[];
}

interface AdminSession {
  token: string;
  managerId: string;
  name: string;
  role: 'MASTER_ADMIN' | 'GESTOR_JUNIOR';
  createdAt: number;
  lastSeenAt: number;
  expiresAt: number;
  totpVerified: boolean;
  tokenVersion?: number;
  rememberedDevice?: boolean;
}

const SESSION_TTL_MS = 2 * 60 * 60 * 1000;
const DEVICE_REMEMBER_TTL_MS = 365 * 24 * 60 * 60 * 1000;
const DEVICE_COOKIE_NAME = 'semsaida_admin_device';
const CHALLENGE_TTL_MS = 10 * 60 * 1000;
const TOTP_SETUP_TTL_MS = 10 * 60 * 1000;
const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

function resolveRememberTtlMs(rememberDays?: unknown): { days: number; ttlMs: number } {
  const num = Number(rememberDays);
  const days = Number.isFinite(num) && num > 0 ? Math.min(365, Math.max(30, Math.round(num))) : 365;
  return { days, ttlMs: days * 24 * 60 * 60 * 1000 };
}

let cachedState: StoreState | null = null;
let lastExternalLoadAt = 0;
const revokedTokens = new Set<string>();
const orderIdempotencyMap = new Map<string, any>();

/* =====================================================================
   Cryptographic Helpers (Identical to server/security.ts)
   ===================================================================== */

function timingSafeStringEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyScryptHash(password: string, storedHash: string): boolean {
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

function verifyLayerHashSet(
  layer1: string,
  layer2: string,
  layer3: string,
  hashes: { layer1Hash: string; layer2Hash: string; layer3Hash: string },
  allowEnvOverride = false
): boolean {
  const checkLayer = (input: string, envVarName: string, storedHash: string): boolean => {
    if (typeof input !== 'string' || input.length === 0) return false;
    if (allowEnvOverride) {
      const envVal = process.env[envVarName];
      if (envVal && envVal.length > 0) {
        return timingSafeStringEqual(input, envVal);
      }
    }
    return verifyScryptHash(input, storedHash);
  };

  return (
    checkLayer(layer1, 'ADMIN_LAYER1_PASSWORD', hashes.layer1Hash) &&
    checkLayer(layer2, 'ADMIN_LAYER2_PASSWORD', hashes.layer2Hash) &&
    checkLayer(layer3, 'ADMIN_LAYER3_PASSWORD', hashes.layer3Hash)
  );
}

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

function createTotpSetupToken(managerId: string, secret: string): string {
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

function verifyTotpSetupToken(token: string | undefined, expectedManagerId: string): string | null {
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

function createChallengeToken(managerId: string, managerName: string): string {
  const now = Date.now();
  return signStatelessPayload({
    t: 'chl',
    managerId,
    managerName,
    iat: now,
    exp: now + CHALLENGE_TTL_MS,
    jti: crypto.randomBytes(6).toString('hex'),
  });
}

function verifyChallengeToken(
  token: string | undefined
): { managerId: string; managerName: string } | null {
  if (!token || revokedTokens.has(token)) return null;
  const decoded = verifyStatelessPayload<{
    t?: string;
    managerId?: string;
    managerName?: string;
  }>(token);
  if (!decoded || decoded.t !== 'chl' || !decoded.managerId || !decoded.managerName) {
    return null;
  }
  return {
    managerId: decoded.managerId,
    managerName: decoded.managerName,
  };
}

function createSessionToken(options: {
  role: 'MASTER_ADMIN' | 'GESTOR_JUNIOR';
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
  return {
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
}

function verifyRawAdminToken(token: string | undefined, state: StoreState): AdminSession | null {
  if (!token || revokedTokens.has(token)) return null;

  const decoded = verifyStatelessPayload<{
    t?: string;
    id?: string;
    name?: string;
    role?: 'MASTER_ADMIN' | 'GESTOR_JUNIOR';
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

  const tokenVer = typeof decoded.ver === 'number' ? decoded.ver : 1;

  if (decoded.role === 'GESTOR_JUNIOR') {
    const match = state.juniorManagers.find((m) => m.id === decoded.id);
    if (!match || !match.active) return null;
    if ((match.tokenVersion || 1) !== tokenVer) return null;
  } else {
    if ((state.masterTokenVersion || 1) !== tokenVer) return null;
    if (state.totp.enabled && !decoded.totp) return null;
  }

  return {
    token,
    managerId: decoded.id,
    name: decoded.name,
    role: decoded.role,
    createdAt: decoded.iat || Date.now(),
    lastSeenAt: Date.now(),
    expiresAt: decoded.exp || Date.now() + SESSION_TTL_MS,
    totpVerified: Boolean(decoded.totp),
    tokenVersion: tokenVer,
    rememberedDevice: decoded.t === 'dev',
  };
}

function verifySessionToken(req: any, state: StoreState): AdminSession | null {
  const auth = String(req.headers?.authorization || '');
  if (!auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  return verifyRawAdminToken(token, state);
}

function extractDeviceCookieToken(req: any): string | undefined {
  const raw = String(req.headers?.cookie || '');
  if (!raw) return undefined;
  for (const part of raw.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    if (key !== DEVICE_COOKIE_NAME) continue;
    const val = part.slice(idx + 1).trim();
    if (!val) return undefined;
    try {
      return decodeURIComponent(val);
    } catch {
      return val;
    }
  }
  return undefined;
}

function isHttpsReq(req: any): boolean {
  const proto = String(req.headers?.['x-forwarded-proto'] || '').toLowerCase();
  return Boolean(req.secure || proto.includes('https') || process.env.VERCEL === '1');
}

function setDeviceRememberCookie(
  req: any,
  res: any,
  token: string,
  ttlMs = DEVICE_REMEMBER_TTL_MS
): void {
  const maxAgeSec = Math.floor(ttlMs / 1000);
  const encoded = encodeURIComponent(token);
  const attrs = isHttpsReq(req)
    ? `Path=/; Max-Age=${maxAgeSec}; HttpOnly; Secure; SameSite=None; Partitioned`
    : `Path=/; Max-Age=${maxAgeSec}; HttpOnly; SameSite=Lax`;
  res.setHeader('Set-Cookie', `${DEVICE_COOKIE_NAME}=${encoded}; ${attrs}`);
}

function clearDeviceRememberCookie(req: any, res: any): void {
  const attrs = isHttpsReq(req)
    ? 'Path=/; Max-Age=0; HttpOnly; Secure; SameSite=None; Partitioned'
    : 'Path=/; Max-Age=0; HttpOnly; SameSite=Lax';
  res.setHeader('Set-Cookie', `${DEVICE_COOKIE_NAME}=; ${attrs}`);
}

function isSameOriginOrSafeCookieRequest(req: any): boolean {
  const origin = req.headers?.origin;
  if (!origin) return true;
  const host = String(req.headers?.['x-forwarded-host'] || req.headers?.host || '')
    .split(',')[0]
    .trim();
  if (!host) return false;
  try {
    return new URL(String(origin)).host === host;
  } catch {
    return false;
  }
}

function base32Encode(buffer: Buffer): string {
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

function base32Decode(encoded: string): Buffer {
  const clean = encoded.replace(/=+$/, '').replace(/\s+/g, '').toUpperCase();
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];
  for (let i = 0; i < clean.length; i++) {
    const idx = BASE32_ALPHABET.indexOf(clean[i]);
    if (idx === -1) throw new Error('Invalid base32');
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
}

function generateTotpSecret(byteLength = 20): string {
  return base32Encode(crypto.randomBytes(byteLength));
}

function computeTotpCode(secret: string, counter: number, digits = 6): string {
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
  return (binary % Math.pow(10, digits)).toString().padStart(digits, '0');
}

function verifyTotpToken(secret: string, code: string, window = 2): boolean {
  if (!secret || !code) return false;
  const cleanCode = code.replace(/\s+/g, '').trim();
  if (!/^\d{6}$/.test(cleanCode)) return false;
  const currentCounter = Math.floor(Date.now() / 1000 / 30);
  for (let delta = -window; delta <= window; delta++) {
    if (timingSafeStringEqual(cleanCode, computeTotpCode(secret, currentCounter + delta, 6))) {
      return true;
    }
  }
  return false;
}

function buildOtpAuthUri(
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

function generateDocumentVerificationHash(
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

function generateDailyClosingIntegrityHash(payload: {
  id: string;
  businessDate: string;
  totalOrders: number;
  grossSalesTotal: number;
  totalReceived: number;
  totalPendingPayment: number;
  closedAt: string;
  closedByManagerId: string;
}): string {
  const secret = process.env.INVOICE_SIGNING_SECRET || 'semsaida-ao-closing-sig';
  return crypto
    .createHmac('sha256', secret)
    .update(
      `${payload.id}|${payload.businessDate}|${payload.totalOrders}|${payload.grossSalesTotal}|${payload.totalReceived}|${payload.totalPendingPayment}|${payload.closedAt}|${payload.closedByManagerId}`
    )
    .digest('hex')
    .slice(0, 16)
    .toUpperCase();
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
   Store Initialization & Multi-Backend Persistence (KV / Supabase / Firestore / /tmp)
   ===================================================================== */

function createDefaultJuniorManager(): StoredJuniorManager {
  const now = new Date().toISOString();
  return {
    id: 'mgr-default-junior',
    name: 'Gestor Júnior Principal',
    active: true,
    layer1Hash: DEFAULT_LAYER_HASHES.layer1,
    layer2Hash: DEFAULT_LAYER_HASHES.layer2,
    layer3Hash: DEFAULT_LAYER_HASHES.layer3,
    isDefault: true,
    tokenVersion: 1,
    createdAt: now,
    updatedAt: now,
    lastLoginAt: null,
  };
}

function createInitialState(): StoreState {
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    products: JSON.parse(JSON.stringify(SEED_PRODUCTS)),
    banners: JSON.parse(JSON.stringify(INITIAL_AD_BANNERS)),
    videos: JSON.parse(JSON.stringify(INITIAL_PROMO_VIDEOS)),
    campaigns: JSON.parse(JSON.stringify(INITIAL_CAMPAIGNS)),
    deliveryZones: JSON.parse(JSON.stringify(SEED_DELIVERY_ZONES)),
    customLogo: null,
    bankDetails: JSON.parse(JSON.stringify(STORE_CONFIG.bankDetails || [])),
    orders: [],
    orderSequence: 123,
    invoiceSequence: 1000,
    totp: {
      enabled: false,
      secret: null,
      pendingSecret: null,
      enabledAt: null,
    },
    juniorManagers: [createDefaultJuniorManager()],
    masterTokenVersion: 1,
    auditLogs: [],
    dailyClosings: [],
  };
}

function normalizeState(parsed: Partial<StoreState> | null | undefined): StoreState {
  const base = createInitialState();
  if (!parsed || typeof parsed !== 'object') return base;
  return {
    ...base,
    ...parsed,
    version: typeof parsed.version === 'number' ? parsed.version : base.version,
    products: Array.isArray(parsed.products) ? parsed.products : base.products,
    banners: Array.isArray(parsed.banners) ? parsed.banners : base.banners,
    videos: Array.isArray(parsed.videos) ? parsed.videos : base.videos,
    campaigns: Array.isArray(parsed.campaigns) ? parsed.campaigns : base.campaigns,
    deliveryZones: Array.isArray(parsed.deliveryZones) ? parsed.deliveryZones : base.deliveryZones,
    bankDetails: Array.isArray(parsed.bankDetails) ? parsed.bankDetails : base.bankDetails,
    orders: Array.isArray(parsed.orders) ? parsed.orders : [],
    totp: (() => {
      const envSecret = (process.env.ADMIN_TOTP_SECRET || '').replace(/\s+/g, '').toUpperCase();
      if (parsed.totp && parsed.totp.enabled && parsed.totp.secret) {
        return {
          enabled: true,
          secret: parsed.totp.secret,
          pendingSecret: parsed.totp.pendingSecret || null,
          enabledAt: parsed.totp.enabledAt || null,
        };
      }
      if (envSecret && /^[A-Z2-7]{16,}$/.test(envSecret)) {
        return {
          enabled: true,
          secret: envSecret,
          pendingSecret: null,
          enabledAt: parsed.totp?.enabledAt || new Date().toISOString(),
        };
      }
      return parsed.totp
        ? {
            enabled: Boolean(parsed.totp.enabled),
            secret: parsed.totp.secret || null,
            pendingSecret: parsed.totp.pendingSecret || null,
            enabledAt: parsed.totp.enabledAt || null,
          }
        : base.totp;
    })(),
    juniorManagers:
      Array.isArray(parsed.juniorManagers) && parsed.juniorManagers.length > 0
        ? parsed.juniorManagers
        : base.juniorManagers,
    masterTokenVersion:
      typeof parsed.masterTokenVersion === 'number' ? parsed.masterTokenVersion : 1,
    auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : [],
    dailyClosings: Array.isArray(parsed.dailyClosings) ? parsed.dailyClosings : [],
  };
}

function getExternalBackendConfig(): {
  kind: 'kv' | 'supabase' | 'none';
  url: string;
  token: string;
} {
  const kvUrl = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '').trim();
  const kvToken = (process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '').trim();
  if (kvUrl && kvToken) {
    return { kind: 'kv', url: kvUrl.replace(/\/+$/, ''), token: kvToken };
  }
  const supaUrl = (process.env.SUPABASE_URL || '').trim();
  const supaKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (supaUrl && supaKey) {
    return { kind: 'supabase', url: supaUrl.replace(/\/+$/, ''), token: supaKey };
  }
  return { kind: 'none', url: '', token: '' };
}

async function loadFromExternalBackend(): Promise<Partial<StoreState> | null> {
  const cfg = getExternalBackendConfig();
  if (cfg.kind === 'none') return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2500);
  try {
    if (cfg.kind === 'kv') {
      const res = await fetch(`${cfg.url}/get/${encodeURIComponent(KV_KEY)}`, {
        headers: { Authorization: `Bearer ${cfg.token}` },
        signal: controller.signal,
      });
      if (!res.ok) return null;
      const json: any = await res.json();
      if (typeof json?.result === 'string' && json.result) {
        return JSON.parse(json.result) as Partial<StoreState>;
      }
      if (json?.result && typeof json.result === 'object') {
        return json.result as Partial<StoreState>;
      }
      return null;
    }

    if (cfg.kind === 'supabase') {
      const res = await fetch(
        `${cfg.url}/rest/v1/${SUPABASE_TABLE}?id=eq.${encodeURIComponent(SUPABASE_ROW_ID)}&select=payload`,
        {
          headers: {
            apikey: cfg.token,
            Authorization: `Bearer ${cfg.token}`,
          },
          signal: controller.signal,
        }
      );
      if (!res.ok) return null;
      const rows: any = await res.json();
      if (Array.isArray(rows) && rows[0]?.payload) {
        return rows[0].payload as Partial<StoreState>;
      }
      return null;
    }
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
  return null;
}

async function saveToExternalBackend(state: StoreState): Promise<{ ok: boolean; error?: string }> {
  const cfg = getExternalBackendConfig();
  if (cfg.kind === 'none') return { ok: true };
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);
  try {
    if (cfg.kind === 'kv') {
      const serialized = JSON.stringify(state);
      const res = await fetch(`${cfg.url}/set/${encodeURIComponent(KV_KEY)}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${cfg.token}`,
          'Content-Type': 'application/json',
        },
        body: serialized,
        signal: controller.signal,
      });
      if (!res.ok) {
        const text = await res.text().catch(() => '');
        return { ok: false, error: `KV/Redis HTTP ${res.status}: ${text.slice(0, 140)}` };
      }
      return { ok: true };
    }
    if (cfg.kind === 'supabase') {
      const res = await fetch(`${cfg.url}/rest/v1/${SUPABASE_TABLE}`, {
        method: 'POST',
        headers: {
          apikey: cfg.token,
          Authorization: `Bearer ${cfg.token}`,
          'Content-Type': 'application/json',
          Prefer: 'resolution=merge-duplicates',
        },
        body: JSON.stringify({
          id: SUPABASE_ROW_ID,
          payload: state,
          updated_at: state.updatedAt,
        }),
        signal: controller.signal,
      });
      if (!res.ok) {
        const text = await res.text().catch(() => '');
        return { ok: false, error: `Supabase HTTP ${res.status}: ${text.slice(0, 140)}` };
      }
      return { ok: true };
    }
  } catch (err: any) {
    return { ok: false, error: err?.message || 'Falha ao gravar na base de dados externa.' };
  } finally {
    clearTimeout(timer);
  }
  return { ok: false, error: 'Backend externo inválido.' };
}

function decodeFirestoreValue(val: any): any {
  if (!val || typeof val !== 'object') return undefined;
  if ('stringValue' in val) return val.stringValue;
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return Number(val.doubleValue);
  if ('booleanValue' in val) return Boolean(val.booleanValue);
  if ('nullValue' in val) return null;
  if ('timestampValue' in val) return val.timestampValue;
  if ('arrayValue' in val) {
    const arr = val.arrayValue?.values;
    return Array.isArray(arr) ? arr.map(decodeFirestoreValue) : [];
  }
  if ('mapValue' in val) {
    const out: Record<string, any> = {};
    const fields = val.mapValue?.fields || {};
    for (const [k, v] of Object.entries(fields)) {
      out[k] = decodeFirestoreValue(v);
    }
    return out;
  }
  return undefined;
}

async function fetchFirestorePublicCollection(colName: string, pageSize = 250): Promise<any[] | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2000);
  try {
    const endpoint = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
      FIREBASE_PROJECT_ID
    )}/databases/${encodeURIComponent(FIRESTORE_DATABASE_ID)}/documents/${encodeURIComponent(
      colName
    )}?pageSize=${pageSize}`;
    const res = await fetch(endpoint, { signal: controller.signal });
    if (!res.ok) return null;
    const json: any = await res.json();
    const docs = Array.isArray(json?.documents) ? json.documents : [];
    if (docs.length === 0) return null;
    return docs.map((d: any) => {
      const decoded = decodeFirestoreValue({ mapValue: { fields: d?.fields || {} } }) || {};
      const docId = decoded.id || String(d.name || '').split('/').pop() || '';
      return { ...decoded, id: docId };
    });
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function loadState(forceExternalRefresh = false): Promise<StoreState> {
  const cfg = getExternalBackendConfig();
  const now = Date.now();
  const ttl = forceExternalRefresh ? 0 : 1500;

  if (cfg.kind !== 'none') {
    if (!forceExternalRefresh && cachedState && now - lastExternalLoadAt < ttl) {
      return cachedState;
    }

    const external = await loadFromExternalBackend();
    lastExternalLoadAt = now;
    if (external) {
      cachedState = normalizeState(external);
      return cachedState;
    }

    // A configured cloud backend is authoritative. Never silently serve a stale
    // in-memory snapshot or hydrate an older Firestore catalogue on read failure.
    throw new Error('CATALOG_PRIMARY_STORE_UNAVAILABLE');
  }

  // Development/legacy fallback only when no cloud persistence is configured.
  try {
    if (fs.existsSync(TMP_DB_FILE)) {
      const raw = fs.readFileSync(TMP_DB_FILE, 'utf8');
      const tmpState = normalizeState(JSON.parse(raw));
      if (!cachedState || (tmpState.version || 0) >= (cachedState.version || 0)) {
        cachedState = tmpState;
        return cachedState;
      }
    }
  } catch {
    // Ignore corrupted temporary state and continue to the legacy bootstrap.
  }

  if (cachedState) return cachedState;

  const fresh = createInitialState();
  const [fsBanners, fsVideos, fsCampaigns, fsZones, fsMeta] = await Promise.all([
    fetchFirestorePublicCollection('banners', 40),
    fetchFirestorePublicCollection('videos', 40),
    fetchFirestorePublicCollection('campaigns', 40),
    fetchFirestorePublicCollection('deliveryZones', 80),
    fetchFirestorePublicCollection('storeMeta', 5),
  ]);
  // Product data is never hydrated from legacy Firestore collections.
  // Only the admin-managed primary store may populate the product catalog.
  if (fsBanners && fsBanners.length > 0) fresh.banners = fsBanners;
  if (fsVideos && fsVideos.length > 0) fresh.videos = fsVideos;
  if (fsCampaigns && fsCampaigns.length > 0) fresh.campaigns = fsCampaigns;
  if (fsZones && fsZones.length > 0) fresh.deliveryZones = fsZones;
  if (fsMeta && fsMeta.length > 0) {
    const settingsDoc = fsMeta.find((d: any) => d.id === 'settings') || fsMeta[0];
    if (settingsDoc && settingsDoc.customLogo !== undefined) fresh.customLogo = settingsDoc.customLogo;
    if (settingsDoc && Array.isArray(settingsDoc.bankDetails)) fresh.bankDetails = settingsDoc.bankDetails;
  }

  cachedState = fresh;
  return cachedState;
}

async function persistState(state: StoreState): Promise<void> {
  state.version = (state.version || 0) + 1;
  state.updatedAt = new Date().toISOString();
  cachedState = state;
  lastExternalLoadAt = Date.now();
  try {
    fs.writeFileSync(TMP_DB_FILE, JSON.stringify(state), 'utf8');
  } catch {
    // ignore read-only fs errors
  }
  const externalRes = await saveToExternalBackend(state);
  if (!externalRes.ok) {
    throw new Error(externalRes.error || 'Falha ao persistir alterações na base de dados na nuvem.');
  }
}

function addAuditLog(
  state: StoreState,
  entry: {
    managerId: string;
    managerName: string;
    role: 'MASTER_ADMIN' | 'GESTOR_JUNIOR';
    action: string;
    details?: string;
  }
) {
  state.auditLogs.unshift({
    id: `aud_${crypto.randomBytes(6).toString('hex')}`,
    managerId: entry.managerId,
    managerName: entry.managerName,
    role: entry.role,
    action: entry.action,
    details: entry.details ? entry.details.slice(0, 260) : undefined,
    timestamp: new Date().toISOString(),
  });
  if (state.auditLogs.length > 500) {
    state.auditLogs = state.auditLogs.slice(0, 500);
  }
}

function getPublicManagers(state: StoreState) {
  return state.juniorManagers.map((m) => ({
    id: m.id,
    name: m.name,
    active: m.active,
    createdAt: m.createdAt,
    updatedAt: m.updatedAt,
    lastLoginAt: m.lastLoginAt || null,
    isOnline: false,
  }));
}

function parseJsonBody(req: any): any {
  if (!req.body) return {};
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return req.body;
}

function getNormalizedPath(req: any): string {
  const queryPath = req.query?.path;
  const rawQueryPath = Array.isArray(queryPath) ? queryPath[0] : queryPath;
  if (typeof rawQueryPath === 'string' && rawQueryPath.trim()) {
    const clean = rawQueryPath.split('?')[0].replace(/\/+$/, '');
    return clean.startsWith('/') ? clean : `/${clean}`;
  }
  try {
    const u = new URL(req.url || '/', 'https://alisemsaida.com');
    return u.pathname.replace(/\/+$/, '') || '/';
  } catch {
    return '/';
  }
}

export default async function handler(req: any, res: any) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Idempotency-Key');
    res.status(204).end();
    return;
  }

  const reqPath = getNormalizedPath(req);
  const method = String(req.method || 'GET').toUpperCase();
  const isAdminRoute = reqPath.startsWith('/api/admin');
  const shouldForceFreshLoad =
    isAdminRoute ||
    reqPath === '/api/catalog' ||
    reqPath === '/api/products' ||
    reqPath === '/api/orders' ||
    method !== 'GET';
  const cfg = getExternalBackendConfig();
  const isPersistent = cfg.kind !== 'none';

  if (isAdminRoute) {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  }

  try {
    const state = await loadState(shouldForceFreshLoad);

    /* ---------- PUBLIC HEALTH, STATUS & CATALOG ---------- */
    if (method === 'GET' && (reqPath === '/api/health' || reqPath === '/api/store-status')) {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      const dbStatus = {
        engine:
          cfg.kind === 'kv'
            ? 'vercel+kv-cloud'
            : cfg.kind === 'supabase'
            ? 'vercel+supabase-cloud'
            : 'vercel-serverless-cache',
        connected: true,
        persistent: isPersistent,
        catalogVersion: state.version,
        totalProducts: state.products.length,
        totalOrders: state.orders.length,
        externalDbConfigured: isPersistent,
      };
      if (reqPath === '/api/health') {
        res.status(200).json({
          status: 'ok',
          store: 'Sem Saída - Loja Online Angola',
          runtime: 'vercel-serverless',
          geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
          db: dbStatus,
          timestamp: new Date().toISOString(),
        });
        return;
      }
      res.status(200).json({ online: true, ...dbStatus });
      return;
    }

    if (method === 'GET' && reqPath === '/api/catalog') {
      const etag = `"cat-v${state.version}"`;
      res.setHeader('ETag', etag);
      res.setHeader('Cache-Control', 'private, no-store, no-cache, must-revalidate');
      if (req.headers?.['if-none-match'] === etag) {
        res.status(304).end();
        return;
      }
      res.status(200).json({
        version: state.version,
        updatedAt: state.updatedAt,
        persistent: isPersistent,
        products: state.products,
        banners: state.banners,
        videos: state.videos,
        campaigns: state.campaigns,
        deliveryZones: state.deliveryZones,
        customLogo: state.customLogo,
        bankDetails: state.bankDetails,
      });
      return;
    }

    if (method === 'GET' && reqPath === '/api/products') {
      const etag = `"prod-v${state.version}"`;
      res.setHeader('ETag', etag);
      res.setHeader('Cache-Control', 'private, no-store, no-cache, must-revalidate');
      if (req.headers?.['if-none-match'] === etag) {
        res.status(304).end();
        return;
      }
      res.status(200).json({
        version: state.version,
        persistent: isPersistent,
        products: state.products,
      });
      return;
    }

    /* ---------- PUBLIC CUSTOMER ORDERS ---------- */
    if (method === 'POST' && reqPath === '/api/orders') {
      const body = parseJsonBody(req);
      if (
        !body?.customer?.name ||
        !body?.customer?.phone ||
        !Array.isArray(body?.items) ||
        body.items.length === 0
      ) {
        res.status(400).json({ error: 'Dados do pedido incompletos.' });
        return;
      }

      const headerKey = req.headers?.['x-idempotency-key'];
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

      const authoritativeItems = body.items.map((item: any) => {
        const prod = state.products.find((p) => p.id === item.productId);
        const unitPrice = prod ? prod.currentPrice : Math.max(0, Number(item.unitPrice) || 0);
        const qty = Math.max(1, Math.min(999, Math.floor(Number(item.quantity) || 1)));
        return {
          productId: String(item.productId || ''),
          name: prod ? prod.name : String(item.name || 'Artigo'),
          sku: prod ? prod.sku : String(item.sku || 'SS'),
          quantity: qty,
          unitPrice,
          subtotal: unitPrice * qty,
        };
      });
      const subtotal = authoritativeItems.reduce((sum: number, i: any) => sum + i.subtotal, 0);
      const matchedZone = state.deliveryZones.find((z) => z.id === body.customer?.zoneId);
      const deliveryFee = matchedZone
        ? matchedZone.fee
        : Math.max(0, Number(body.deliveryFee) || 0);

      const customerInfo = {
        name: String(body.customer?.name || '').slice(0, 120),
        phone: String(body.customer?.phone || '').slice(0, 40),
        zoneId: String(body.customer?.zoneId || ''),
        zoneName: matchedZone ? matchedZone.name : String(body.customer?.zoneName || 'Luanda'),
        address: String(body.customer?.address || '').slice(0, 260),
        reference: String(body.customer?.reference || '').slice(0, 200),
        notes: body.customer?.notes ? String(body.customer.notes).slice(0, 400) : undefined,
      };

      const existingIdx = body.id ? state.orders.findIndex((o) => o.id === body.id) : -1;
      if (existingIdx !== -1) {
        const existing = state.orders[existingIdx];
        if (!existing.approved && existing.status === 'PENDENTE') {
          const isSent = Boolean(existing.whatsappSent || body.whatsappSent);
          const updatedOrder = {
            ...existing,
            customer: customerInfo,
            items: authoritativeItems,
            subtotal,
            deliveryFee,
            total: subtotal + deliveryFee,
            paymentMethod: body.paymentMethod ?? existing.paymentMethod,
            cashChangeFor: body.cashChangeFor ?? existing.cashChangeFor,
            paymentReceiptUrl: body.paymentReceiptUrl ?? existing.paymentReceiptUrl,
            whatsappSent: isSent,
            whatsappSentAt: isSent
              ? existing.whatsappSentAt || body.whatsappSentAt || new Date().toISOString()
              : undefined,
          };
          state.orders[existingIdx] = updatedOrder;
          await persistState(state);
          if (idempotencyKey) {
            orderIdempotencyMap.set(idempotencyKey, updatedOrder);
          }
          res.status(200).json({ success: true, order: updatedOrder });
          return;
        }
        res.status(200).json({ success: true, order: existing });
        return;
      }

      state.orderSequence += 1;
      const orderNumber = `#LS-${String(state.orderSequence).padStart(6, '0')}`;
      const isSent = Boolean(body.whatsappSent);

      const newOrder = {
        id: body.id || `ord_${crypto.randomBytes(8).toString('hex')}`,
        orderNumber,
        customer: customerInfo,
        items: authoritativeItems,
        subtotal,
        deliveryFee,
        total: subtotal + deliveryFee,
        status: 'PENDENTE',
        paymentMethod: body.paymentMethod,
        cashChangeFor: body.cashChangeFor,
        paymentReceiptUrl: body.paymentReceiptUrl,
        whatsappSent: isSent,
        whatsappSentAt: isSent ? body.whatsappSentAt || new Date().toISOString() : undefined,
        approved: false,
        createdAt: new Date().toISOString(),
      };

      state.orders.unshift(newOrder);
      if (state.orders.length > 5000) state.orders = state.orders.slice(0, 5000);
      await persistState(state);

      if (idempotencyKey) {
        orderIdempotencyMap.set(idempotencyKey, newOrder);
      }
      res.status(201).json({ success: true, order: newOrder });
      return;
    }

    if (method === 'GET' && reqPath.startsWith('/api/orders/track/')) {
      const target = decodeURIComponent(reqPath.slice('/api/orders/track/'.length)).trim().toUpperCase();
      const normalized = target.startsWith('#') ? target : `#${target}`;
      const digits = target.replace(/\D/g, '');
      const found = state.orders.find(
        (o) =>
          o.id?.toUpperCase() === target ||
          o.orderNumber?.toUpperCase() === normalized ||
          (digits.length >= 4 && String(o.orderNumber || '').replace(/\D/g, '') === digits)
      );
      if (!found) {
        res.status(404).json({ error: 'Pedido não encontrado.' });
        return;
      }
      res.status(200).json({
        order: {
          id: found.id,
          orderNumber: found.orderNumber,
          status: found.status,
          zoneName: found.customer?.zoneName,
          total: found.total,
          subtotal: found.subtotal,
          deliveryFee: found.deliveryFee,
          items: found.items,
          approved: Boolean(found.approved),
          invoiceNumber: found.approved ? found.invoiceNumber : undefined,
          receiptNumber: found.approved ? found.receiptNumber : undefined,
          approvedAt: found.approved ? found.approvedAt : undefined,
          verificationHash: found.approved ? found.verificationHash : undefined,
          createdAt: found.createdAt,
          customer: {
            name: found.customer?.name || '',
            phone: '',
            zoneId: found.customer?.zoneId || '',
            zoneName: found.customer?.zoneName || '',
            address: '',
            reference: found.customer?.reference || '',
          },
        },
      });
      return;
    }

    /* ---------- ADMIN AUTH (3 LAYERS + TOTP LAYER 4) ---------- */
    if (method === 'POST' && reqPath === '/api/admin/auth/login') {
      const { layer1 = '', layer2 = '', layer3 = '' } = parseJsonBody(req);
      if (typeof layer1 !== 'string' || typeof layer2 !== 'string' || typeof layer3 !== 'string') {
        res.status(400).json({ error: 'Introduza as 3 camadas de senha obrigatórias.' });
        return;
      }

      let matchedManager: StoredJuniorManager | null = null;
      for (const m of state.juniorManagers) {
        if (!m.active) continue;
        if (
          verifyLayerHashSet(
            layer1,
            layer2,
            layer3,
            { layer1Hash: m.layer1Hash, layer2Hash: m.layer2Hash, layer3Hash: m.layer3Hash },
            Boolean(m.isDefault)
          )
        ) {
          matchedManager = m;
          break;
        }
      }

      if (!matchedManager) {
        res.status(401).json({
          success: false,
          error: 'Uma ou mais das 3 camadas de senha estão incorretas ou a conta está desativada.',
        });
        return;
      }

      const challengeToken = createChallengeToken(matchedManager.id, matchedManager.name);
      res.status(200).json({
        success: true,
        chooseRole: true,
        challengeToken,
        managerName: matchedManager.name,
        totpEnabled: Boolean(state.totp.enabled && state.totp.secret),
        message:
          '3 camadas confirmadas! Escolha entrar como Gestor Júnior ou avance com a 4ª camada para Master Admin.',
      });
      return;
    }

    if (method === 'POST' && reqPath === '/api/admin/auth/enter-junior') {
      const { challengeToken, rememberDevice = false, rememberDays = 365 } = parseJsonBody(req);
      const challenge = verifyChallengeToken(challengeToken);
      if (!challenge) {
        res.status(401).json({
          success: false,
          error: 'Sessão de validação expirada. Introduza novamente as 3 camadas de senha.',
        });
        return;
      }

      revokedTokens.add(challengeToken);
      const mgr = state.juniorManagers.find((m) => m.id === challenge.managerId);
      if (mgr) mgr.lastLoginAt = new Date().toISOString();
      const tokenVersion = mgr?.tokenVersion || 1;

      const session = createSessionToken({
        role: 'GESTOR_JUNIOR',
        managerId: challenge.managerId,
        name: challenge.managerName,
        totpVerified: false,
        tokenVersion,
      });

      const resolvedRemember = resolveRememberTtlMs(rememberDays);
      if (rememberDevice === true) {
        const deviceSession = createSessionToken({
          role: 'GESTOR_JUNIOR',
          managerId: challenge.managerId,
          name: challenge.managerName,
          totpVerified: false,
          tokenVersion,
          rememberedDevice: true,
          ttlMs: resolvedRemember.ttlMs,
        });
        setDeviceRememberCookie(req, res, deviceSession.token, resolvedRemember.ttlMs);
      }

      addAuditLog(state, {
        managerId: challenge.managerId,
        managerName: challenge.managerName,
        role: 'GESTOR_JUNIOR',
        action: 'LOGIN_JUNIOR',
        details:
          rememberDevice === true
            ? `Entrou como Gestor Júnior (3 camadas + dispositivo reconhecido ${resolvedRemember.days} dias)`
            : 'Entrou no painel como Gestor Júnior (3 camadas)',
      });
      await persistState(state);

      res.status(200).json({
        success: true,
        token: session.token,
        admin: {
          id: session.managerId,
          name: session.name,
          role: session.role,
          loginAt: new Date(session.createdAt).toISOString(),
          totpEnabled: state.totp.enabled,
          rememberedDevice: rememberDevice === true,
        },
        message: `Bem-vindo(a), ${session.name}! Sessão iniciada como Gestor Júnior.`,
      });
      return;
    }

    if (method === 'POST' && reqPath === '/api/admin/auth/verify-totp') {
      const { challengeToken, code, rememberDevice = false, rememberDays = 365 } = parseJsonBody(req);
      const challenge = verifyChallengeToken(challengeToken);
      if (!challenge) {
        res.status(401).json({
          success: false,
          error: 'Sessão de verificação expirada. Introduza novamente as 3 camadas de senha.',
        });
        return;
      }

      if (!state.totp.enabled || !state.totp.secret) {
        res.status(400).json({
          success: false,
          totpNotEnabled: true,
          error:
            'A 4ª camada (Google Authenticator) ainda não está vinculada. Configure-a abaixo para ativar o Master Admin.',
        });
        return;
      }

      if (!verifyTotpToken(state.totp.secret, String(code || ''))) {
        res.status(401).json({
          success: false,
          error:
            'Código do Google Authenticator inválido ou expirado. Tente o código atual de 6 dígitos.',
        });
        return;
      }

      revokedTokens.add(challengeToken);
      const mgr = state.juniorManagers.find((m) => m.id === challenge.managerId);
      if (mgr) mgr.lastLoginAt = new Date().toISOString();
      const masterVer = state.masterTokenVersion || 1;

      const session = createSessionToken({
        role: 'MASTER_ADMIN',
        managerId: 'master-admin',
        name: 'Master Admin',
        totpVerified: true,
        tokenVersion: masterVer,
      });

      const resolvedRemember = resolveRememberTtlMs(rememberDays);
      if (rememberDevice === true) {
        const deviceSession = createSessionToken({
          role: 'MASTER_ADMIN',
          managerId: 'master-admin',
          name: 'Master Admin',
          totpVerified: true,
          tokenVersion: masterVer,
          rememberedDevice: true,
          ttlMs: resolvedRemember.ttlMs,
        });
        setDeviceRememberCookie(req, res, deviceSession.token, resolvedRemember.ttlMs);
      }

      addAuditLog(state, {
        managerId: session.managerId,
        managerName: session.name,
        role: 'MASTER_ADMIN',
        action: 'LOGIN_MASTER',
        details:
          rememberDevice === true
            ? `Acedeu como Master Admin (3 camadas + Authenticator + dispositivo reconhecido ${resolvedRemember.days} dias)`
            : 'Acedeu como Master Admin (3 camadas + Google Authenticator)',
      });
      await persistState(state);

      res.status(200).json({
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
      return;
    }

    if (method === 'POST' && reqPath === '/api/admin/auth/setup-totp-initial') {
      const { challengeToken } = parseJsonBody(req);
      const challenge = verifyChallengeToken(challengeToken);
      if (!challenge) {
        res.status(401).json({ error: 'Sessão expirada. Introduza novamente as 3 camadas.' });
        return;
      }
      if (state.totp.enabled && state.totp.secret) {
        res.status(403).json({
          totpAlreadyEnabled: true,
          error: 'Google Authenticator já está vinculado. Introduza o código de 6 dígitos.',
        });
        return;
      }
      const secret = generateTotpSecret(20);
      state.totp.pendingSecret = secret;
      await persistState(state);
      const setupToken = createTotpSetupToken(challenge.managerId, secret);
      const otpauthUri = buildOtpAuthUri(secret, 'Master Admin Sem Saida', 'Sem Saida Luanda');
      const qrDataUrl = await QRCode.toDataURL(otpauthUri, {
        width: 240,
        margin: 2,
        color: { dark: '#451B38', light: '#FFFFFF' },
      });
      res.status(200).json({ success: true, secret, setupToken, qrDataUrl });
      return;
    }

    if (method === 'POST' && reqPath === '/api/admin/auth/confirm-totp-initial') {
      const { challengeToken, code, setupToken, rememberDevice = false, rememberDays = 365 } = parseJsonBody(req);
      const challenge = verifyChallengeToken(challengeToken);
      if (!challenge) {
        res.status(401).json({ error: 'Sessão expirada. Introduza novamente as 3 camadas.' });
        return;
      }

      const setupTokenSecret = verifyTotpSetupToken(setupToken, challenge.managerId);

      if (state.totp.enabled && state.totp.secret) {
        const matchesSameSetupRetry =
          Boolean(setupTokenSecret && timingSafeStringEqual(state.totp.secret, setupTokenSecret)) &&
          verifyTotpToken(state.totp.secret, String(code || ''));
        if (!matchesSameSetupRetry) {
          res.status(403).json({
            totpAlreadyEnabled: true,
            error: 'Google Authenticator já se encontra ativo. Introduza o código atual de 6 dígitos.',
          });
          return;
        }
      } else {
        const resolvedSecret = setupTokenSecret || state.totp.pendingSecret;
        if (!resolvedSecret) {
          res
            .status(400)
            .json({ error: 'Gere primeiro o QR Code para vincular o Google Authenticator.' });
          return;
        }
        if (!verifyTotpToken(resolvedSecret, String(code || ''))) {
          res.status(400).json({
            error: 'Código incorreto. Verifique a hora do telemóvel e tente o código atual.',
          });
          return;
        }
        state.totp.secret = resolvedSecret;
        state.totp.pendingSecret = null;
        state.totp.enabled = true;
        state.totp.enabledAt = new Date().toISOString();
      }

      if (setupToken) revokedTokens.add(setupToken);
      revokedTokens.add(challengeToken);
      const masterVer = state.masterTokenVersion || 1;

      const session = createSessionToken({
        role: 'MASTER_ADMIN',
        managerId: 'master-admin',
        name: 'Master Admin',
        totpVerified: true,
        tokenVersion: masterVer,
      });

      const resolvedRemember = resolveRememberTtlMs(rememberDays);
      if (rememberDevice === true) {
        const deviceSession = createSessionToken({
          role: 'MASTER_ADMIN',
          managerId: 'master-admin',
          name: 'Master Admin',
          totpVerified: true,
          tokenVersion: masterVer,
          rememberedDevice: true,
          ttlMs: resolvedRemember.ttlMs,
        });
        setDeviceRememberCookie(req, res, deviceSession.token, resolvedRemember.ttlMs);
      }

      addAuditLog(state, {
        managerId: session.managerId,
        managerName: session.name,
        role: 'MASTER_ADMIN',
        action: 'TOTP_ACTIVATED',
        details: '4ª camada (Google Authenticator) vinculada e Master Admin ativado',
      });
      await persistState(state);

      res.status(200).json({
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
      return;
    }

    if (method === 'GET' && reqPath === '/api/admin/auth/session') {
      const bearerSession = verifySessionToken(req, state);
      const deviceCookie = extractDeviceCookieToken(req);
      if (bearerSession) {
        res.status(200).json({
          authenticated: true,
          rememberedDevice: Boolean(deviceCookie),
          token: bearerSession.token,
          admin: {
            id: bearerSession.managerId,
            name: bearerSession.name,
            role: bearerSession.role,
            loginAt: new Date(bearerSession.createdAt).toISOString(),
            totpEnabled: state.totp.enabled,
            rememberedDevice: Boolean(deviceCookie),
          },
        });
        return;
      }

      const deviceSession = verifyRawAdminToken(deviceCookie, state);
      if (!deviceSession) {
        if (deviceCookie) {
          clearDeviceRememberCookie(req, res);
        }
        res.status(401).json({ authenticated: false });
        return;
      }

      const freshBearer = createSessionToken({
        role: deviceSession.role,
        managerId: deviceSession.managerId,
        name: deviceSession.name,
        totpVerified: deviceSession.totpVerified,
        tokenVersion: deviceSession.tokenVersion || 1,
      });

      res.status(200).json({
        authenticated: true,
        rememberedDevice: true,
        token: freshBearer.token,
        admin: {
          id: freshBearer.managerId,
          name: freshBearer.name,
          role: freshBearer.role,
          loginAt: new Date(deviceSession.createdAt).toISOString(),
          totpEnabled: state.totp.enabled,
          rememberedDevice: true,
        },
      });
      return;
    }

    if (method === 'POST' && reqPath === '/api/admin/auth/logout') {
      if (!isSameOriginOrSafeCookieRequest(req)) {
        res.status(403).json({ error: 'Origem inválida para terminar sessão.' });
        return;
      }
      const bearerSession = verifySessionToken(req, state);
      const deviceCookie = extractDeviceCookieToken(req);
      const deviceSession = deviceCookie ? verifyRawAdminToken(deviceCookie, state) : null;
      const session = bearerSession || deviceSession;
      if (bearerSession) revokedTokens.add(bearerSession.token);
      if (deviceCookie) {
        revokedTokens.add(deviceCookie);
      }
      clearDeviceRememberCookie(req, res);
      if (session) {
        addAuditLog(state, {
          managerId: session.managerId,
          managerName: session.name,
          role: session.role,
          action: 'LOGOUT',
          details: 'Terminou sessão e desligou este dispositivo',
        });
        await persistState(state);
      }
      res.status(200).json({ success: true });
      return;
    }

    /* ---------- PROTECTED ADMIN ROUTES ---------- */
    const adminSession = verifySessionToken(req, state);
    if (!adminSession) {
      res.status(401).json({
        error: 'Sessão administrativa inválida ou expirada. Autentique-se novamente.',
      });
      return;
    }

    const requireMaster = (): boolean => {
      if (adminSession.role !== 'MASTER_ADMIN') {
        res.status(403).json({
          error: 'Acesso exclusivo ao Master Admin (4ª camada Google Authenticator).',
        });
        return false;
      }
      return true;
    };

    /* ---------- MASTER ADMIN: MANAGERS & TOTP ---------- */
    if (reqPath === '/api/admin/managers' && method === 'GET') {
      if (!requireMaster()) return;
      res.status(200).json({
        managers: getPublicManagers(state),
        activeSessions: [],
        auditLogs: state.auditLogs,
      });
      return;
    }

    if (reqPath === '/api/admin/managers' && method === 'POST') {
      if (!requireMaster()) return;
      const { name, layer1, layer2, layer3 } = parseJsonBody(req);
      if (!name || typeof name !== 'string' || !name.trim()) {
        res.status(400).json({ error: 'Informe o nome do Gestor Júnior.' });
        return;
      }
      if (
        !layer1 ||
        !layer2 ||
        !layer3 ||
        String(layer1).length < 4 ||
        String(layer2).length < 4 ||
        String(layer3).length < 4
      ) {
        res.status(400).json({ error: 'Defina as 3 camadas de senha (mínimo 4 caracteres cada).' });
        return;
      }
      const now = new Date().toISOString();
      const record: StoredJuniorManager = {
        id: `mgr_${crypto.randomBytes(6).toString('hex')}`,
        name: name.trim().slice(0, 80),
        active: true,
        layer1Hash: hashPassword(String(layer1)),
        layer2Hash: hashPassword(String(layer2)),
        layer3Hash: hashPassword(String(layer3)),
        isDefault: false,
        createdAt: now,
        updatedAt: now,
        lastLoginAt: null,
      };
      state.juniorManagers.push(record);
      addAuditLog(state, {
        managerId: adminSession.managerId,
        managerName: adminSession.name,
        role: 'MASTER_ADMIN',
        action: 'CREATE_MANAGER',
        details: `Criou Gestor Júnior: ${record.name}`,
      });
      await persistState(state);
      res.status(201).json({
        success: true,
        manager: {
          id: record.id,
          name: record.name,
          active: record.active,
          createdAt: record.createdAt,
          updatedAt: record.updatedAt,
          lastLoginAt: null,
          isOnline: false,
        },
        managers: getPublicManagers(state),
      });
      return;
    }

    if (reqPath === '/api/admin/auth/revoke-all-devices' && method === 'POST') {
      if (!requireMaster()) return;
      state.masterTokenVersion = (state.masterTokenVersion || 1) + 1;
      for (const m of state.juniorManagers) {
        m.tokenVersion = (m.tokenVersion || 1) + 1;
      }
      clearDeviceRememberCookie(req, res);
      const freshSession = createSessionToken({
        role: 'MASTER_ADMIN',
        managerId: adminSession.managerId,
        name: adminSession.name,
        totpVerified: true,
        tokenVersion: state.masterTokenVersion,
      });
      addAuditLog(state, {
        managerId: adminSession.managerId,
        managerName: adminSession.name,
        role: 'MASTER_ADMIN',
        action: 'REVOKE_ALL_DEVICES',
        details: 'Desligou todos os dispositivos reconhecidos de toda a gerência',
      });
      await persistState(state);
      res.status(200).json({
        success: true,
        token: freshSession.token,
        managers: getPublicManagers(state),
        message: 'Todos os dispositivos reconhecidos foram desligados.',
      });
      return;
    }

    if (reqPath.startsWith('/api/admin/managers/')) {
      if (!requireMaster()) return;
      const rest = reqPath.slice('/api/admin/managers/'.length);
      if (rest.endsWith('/revoke-devices') && method === 'POST') {
        const id = decodeURIComponent(rest.slice(0, -'/revoke-devices'.length));
        const mgr = state.juniorManagers.find((m) => m.id === id);
        if (!mgr) {
          res.status(404).json({ error: 'Gestor não encontrado.' });
          return;
        }
        mgr.tokenVersion = (mgr.tokenVersion || 1) + 1;
        mgr.updatedAt = new Date().toISOString();
        addAuditLog(state, {
          managerId: adminSession.managerId,
          managerName: adminSession.name,
          role: 'MASTER_ADMIN',
          action: 'REVOKE_DEVICES',
          details: `Desligou todos os dispositivos reconhecidos de ${mgr.name}`,
        });
        await persistState(state);
        res.status(200).json({
          success: true,
          managers: getPublicManagers(state),
          message: `Dispositivos de "${mgr.name}" desligados. Será pedida a senha novamente.`,
        });
        return;
      }
      if (rest.endsWith('/passwords') && method === 'PATCH') {
        const id = decodeURIComponent(rest.slice(0, -'/passwords'.length));
        const { layer1, layer2, layer3 } = parseJsonBody(req);
        if (
          !layer1 ||
          !layer2 ||
          !layer3 ||
          String(layer1).length < 4 ||
          String(layer2).length < 4 ||
          String(layer3).length < 4
        ) {
          res.status(400).json({ error: 'As 3 novas senhas são obrigatórias (mínimo 4 caracteres cada).' });
          return;
        }
        const mgr = state.juniorManagers.find((m) => m.id === id);
        if (!mgr) {
          res.status(404).json({ error: 'Gestor não encontrado.' });
          return;
        }
        mgr.layer1Hash = hashPassword(String(layer1));
        mgr.layer2Hash = hashPassword(String(layer2));
        mgr.layer3Hash = hashPassword(String(layer3));
        mgr.isDefault = false;
        mgr.tokenVersion = (mgr.tokenVersion || 1) + 1;
        mgr.updatedAt = new Date().toISOString();
        addAuditLog(state, {
          managerId: adminSession.managerId,
          managerName: adminSession.name,
          role: 'MASTER_ADMIN',
          action: 'ROTATE_PASSWORDS',
          details: `Alterou as 3 camadas de senha de ${mgr.name}`,
        });
        await persistState(state);
        res.status(200).json({
          success: true,
          managers: getPublicManagers(state),
          message: `Senhas de "${mgr.name}" atualizadas com sucesso!`,
        });
        return;
      }

      const id = decodeURIComponent(rest);
      if (method === 'PATCH') {
        const { name, active } = parseJsonBody(req);
        const mgr = state.juniorManagers.find((m) => m.id === id);
        if (!mgr) {
          res.status(404).json({ error: 'Gestor não encontrado.' });
          return;
        }
        if (typeof name === 'string' && name.trim()) mgr.name = name.trim().slice(0, 80);
        if (typeof active === 'boolean') {
          mgr.active = active;
          if (!active) {
            mgr.tokenVersion = (mgr.tokenVersion || 1) + 1;
          }
        }
        mgr.updatedAt = new Date().toISOString();
        addAuditLog(state, {
          managerId: adminSession.managerId,
          managerName: adminSession.name,
          role: 'MASTER_ADMIN',
          action: 'UPDATE_MANAGER',
          details: `${mgr.name} — ${mgr.active ? 'Ativado' : 'Desativado'}`,
        });
        await persistState(state);
        res.status(200).json({ success: true, managers: getPublicManagers(state) });
        return;
      }

      if (method === 'DELETE') {
        if (state.juniorManagers.length <= 1) {
          res.status(400).json({ error: 'Não é possível eliminar o único gestor registado.' });
          return;
        }
        const prev = state.juniorManagers.length;
        state.juniorManagers = state.juniorManagers.filter((m) => m.id !== id);
        if (state.juniorManagers.length === prev) {
          res.status(404).json({ error: 'Gestor não encontrado.' });
          return;
        }
        addAuditLog(state, {
          managerId: adminSession.managerId,
          managerName: adminSession.name,
          role: 'MASTER_ADMIN',
          action: 'DELETE_MANAGER',
          details: `Removeu gestor (${id})`,
        });
        await persistState(state);
        res.status(200).json({ success: true, managers: getPublicManagers(state) });
        return;
      }
    }

    if (reqPath === '/api/admin/totp/status' && method === 'GET') {
      if (!requireMaster()) return;
      res.status(200).json({
        enabled: state.totp.enabled,
        enabledAt: state.totp.enabledAt,
        hasPendingSetup: Boolean(state.totp.pendingSecret),
      });
      return;
    }

    if (reqPath === '/api/admin/totp/setup' && method === 'POST') {
      if (!requireMaster()) return;
      const secret = generateTotpSecret(20);
      state.totp.pendingSecret = secret;
      await persistState(state);
      const setupToken = createTotpSetupToken(adminSession!.managerId, secret);
      const otpauthUri = buildOtpAuthUri(secret, 'Master Admin Sem Saida', 'Sem Saida Luanda');
      const qrDataUrl = await QRCode.toDataURL(otpauthUri, {
        width: 240,
        margin: 2,
        color: { dark: '#451B38', light: '#FFFFFF' },
      });
      res.status(200).json({ success: true, secret, setupToken, otpauthUri, qrDataUrl });
      return;
    }

    if (reqPath === '/api/admin/totp/confirm' && method === 'POST') {
      if (!requireMaster()) return;
      const { code, setupToken } = parseJsonBody(req);
      const setupTokenSecret = verifyTotpSetupToken(setupToken, adminSession!.managerId);
      const resolvedSecret = setupTokenSecret || state.totp.pendingSecret;
      if (!resolvedSecret) {
        res.status(400).json({ error: 'Nenhuma vinculação pendente. Gere primeiro o QR Code.' });
        return;
      }
      if (!verifyTotpToken(resolvedSecret, String(code || ''))) {
        res.status(400).json({
          error:
            'Código incorreto. Verifique a hora do telemóvel e introduza o código de 6 dígitos atual do Google Authenticator.',
        });
        return;
      }
      if (setupToken) revokedTokens.add(setupToken);
      state.totp.secret = resolvedSecret;
      state.totp.pendingSecret = null;
      state.totp.enabled = true;
      state.totp.enabledAt = new Date().toISOString();
      await persistState(state);
      res.status(200).json({
        success: true,
        enabled: true,
        message: '4ª camada ativada com sucesso para o Master Admin!',
      });
      return;
    }

    if (reqPath === '/api/admin/totp/disable' && method === 'POST') {
      if (!requireMaster()) return;
      const { code } = parseJsonBody(req);
      if (state.totp.enabled && state.totp.secret) {
        if (!verifyTotpToken(state.totp.secret, String(code || ''))) {
          res.status(400).json({
            error:
              'Para desativar a 4ª camada, introduza o código atual de 6 dígitos do Google Authenticator.',
          });
          return;
        }
      }
      state.totp = { enabled: false, secret: null, pendingSecret: null, enabledAt: null };
      await persistState(state);
      res.status(200).json({
        success: true,
        enabled: false,
        message: '4ª camada (Google Authenticator) desativada.',
      });
      return;
    }

    /* ---------- PROTECTED CATALOG MUTATIONS & IMAGE VALIDATION ---------- */
    if (reqPath === '/api/admin/upload-image' && method === 'POST') {
      const { dataUrl } = parseJsonBody(req);
      if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
        res.status(400).json({ error: 'Formato de imagem inválido.' });
        return;
      }
      const match = dataUrl.match(/^data:image\/(png|jpeg|jpg|webp|gif);base64,([A-Za-z0-9+/=]+)$/);
      if (!match) {
        res.status(400).json({ error: 'Apenas imagens PNG, JPG, WEBP ou GIF são permitidas.' });
        return;
      }
      const byteLen = Math.floor((match[2].length * 3) / 4);
      if (byteLen > 4 * 1024 * 1024) {
        res.status(400).json({ error: 'A imagem excede o limite máximo permitido.' });
        return;
      }
      res.status(200).json({ success: true, url: dataUrl });
      return;
    }

    if (reqPath === '/api/admin/products' && method === 'POST') {
      const product = parseJsonBody(req);
      if (!product?.id || !product?.name) {
        res.status(400).json({ error: 'Dados do produto inválidos.' });
        return;
      }
      if (product.mainImage && !isSafeImageUrl(product.mainImage)) {
        res.status(400).json({ error: 'URL da imagem principal inválida.' });
        return;
      }
      const now = new Date().toISOString();
      const original = Number(product.originalPrice) || Number(product.currentPrice) || 0;
      const current = Number(product.currentPrice) || 0;
      const discount = original > current ? Math.round(((original - current) / original) * 100) : 0;
      const cleanProduct = {
        ...product,
        currentPrice: Math.max(0, current),
        originalPrice: Math.max(0, original),
        discountPercentage: discount > 0 ? discount : undefined,
        isPromo: Boolean(product.isPromo) || discount > 0,
        updatedAt: now,
        createdAt: product.createdAt || now,
      };
      const idx = state.products.findIndex((p) => p.id === cleanProduct.id);
      if (idx >= 0) state.products[idx] = cleanProduct;
      else state.products.unshift(cleanProduct);
      await persistState(state);
      res.status(200).json({ success: true, products: state.products, version: state.version });
      return;
    }

    if (reqPath === '/api/admin/products/reset' && method === 'POST') {
      // Prevent legacy clients from replacing the admin catalog with an empty
      // or outdated build-time seed after static product seeds are removed.
      res.status(409).json({
        error: 'O restauro de catálogo de fábrica foi desativado. Faça a gestão dos produtos individualmente no painel.',
        code: 'ADMIN_CATALOG_FACTORY_RESET_DISABLED',
      });
      return;
    }

    if (reqPath.startsWith('/api/admin/products/')) {
      const rest = reqPath.slice('/api/admin/products/'.length);
      if (rest.endsWith('/price') && method === 'PATCH') {
        const id = decodeURIComponent(rest.slice(0, -'/price'.length));
        const { currentPrice, originalPrice } = parseJsonBody(req);
        const idx = state.products.findIndex((p) => p.id === id);
        if (idx >= 0) {
          const p = state.products[idx];
          const current = Math.max(0, Number(currentPrice));
          const original =
            originalPrice !== undefined ? Math.max(0, Number(originalPrice)) : p.originalPrice;
          const discount =
            original > current ? Math.round(((original - current) / original) * 100) : 0;
          state.products[idx] = {
            ...p,
            currentPrice: current,
            originalPrice: original,
            discountPercentage: discount > 0 ? discount : undefined,
            isPromo: discount > 0,
            updatedAt: new Date().toISOString(),
          };
          await persistState(state);
        }
        res.status(200).json({ success: true, products: state.products, version: state.version });
        return;
      }

      if (method === 'DELETE') {
        const id = decodeURIComponent(rest);
        state.products = state.products.filter((p) => p.id !== id);
        await persistState(state);
        res.status(200).json({ success: true, products: state.products, version: state.version });
        return;
      }
    }

    if (reqPath === '/api/admin/banners' && method === 'POST') {
      const banner = parseJsonBody(req);
      if (!banner?.id || !banner?.title) {
        res.status(400).json({ error: 'Dados do banner inválidos.' });
        return;
      }
      const idx = state.banners.findIndex((b) => b.id === banner.id);
      if (idx >= 0) state.banners[idx] = banner;
      else state.banners.unshift(banner);
      await persistState(state);
      res.status(200).json({ success: true, banners: state.banners, version: state.version });
      return;
    }

    if (reqPath.startsWith('/api/admin/banners/') && method === 'DELETE') {
      const id = decodeURIComponent(reqPath.slice('/api/admin/banners/'.length));
      state.banners = state.banners.filter((b) => b.id !== id);
      await persistState(state);
      res.status(200).json({ success: true, banners: state.banners, version: state.version });
      return;
    }

    if (reqPath === '/api/admin/videos' && method === 'POST') {
      const video = parseJsonBody(req);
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
        res.status(400).json({ error: 'Vídeo demasiado grande para base web. Use link do YouTube, TikTok, Instagram ou Facebook.' });
        return;
      }
      const cleanVideo = {
        ...video,
        title: String(video.title).trim().slice(0, 200),
        videoUrl: rawUrl,
        updatedAt: new Date().toISOString(),
        createdAt: video.createdAt || new Date().toISOString(),
      };
      const idx = state.videos.findIndex((v) => v.id === cleanVideo.id);
      if (idx >= 0) state.videos[idx] = cleanVideo;
      else state.videos.unshift(cleanVideo);
      await persistState(state);
      res.status(200).json({ success: true, videos: state.videos, version: state.version, persistent: isPersistent });
      return;
    }

    if (reqPath === '/api/admin/push-catalog' && method === 'POST') {
      const payload = parseJsonBody(req);
      if (Array.isArray(payload.products) && payload.products.length > 0) {
        state.products = payload.products;
      }
      if (Array.isArray(payload.banners)) {
        state.banners = payload.banners;
      }
      if (Array.isArray(payload.videos)) {
        state.videos = payload.videos;
      }
      if (Array.isArray(payload.campaigns)) {
        state.campaigns = payload.campaigns;
      }
      if (Array.isArray(payload.deliveryZones) && payload.deliveryZones.length > 0) {
        state.deliveryZones = payload.deliveryZones;
      }
      if (payload.customLogo !== undefined) {
        state.customLogo = payload.customLogo || null;
      }
      if (Array.isArray(payload.bankDetails)) {
        state.bankDetails = payload.bankDetails;
      }
      addAuditLog(state, {
        managerId: adminSession.managerId,
        managerName: adminSession.name,
        role: adminSession.role,
        action: 'PUSH_FULL_CATALOG',
        details: `Sincronizou catálogo completo (${state.products.length} produtos, ${state.videos.length} vídeos)`,
      });
      await persistState(state);
      res.status(200).json({
        success: true,
        persistent: isPersistent,
        engine: cfg.kind,
        version: state.version,
        counts: {
          products: state.products.length,
          banners: state.banners.length,
          videos: state.videos.length,
          campaigns: state.campaigns.length,
          deliveryZones: state.deliveryZones.length,
        },
      });
      return;
    }

    if (reqPath.startsWith('/api/admin/videos/') && method === 'DELETE') {
      const id = decodeURIComponent(reqPath.slice('/api/admin/videos/'.length));
      state.videos = state.videos.filter((v) => v.id !== id);
      await persistState(state);
      res.status(200).json({ success: true, videos: state.videos, version: state.version });
      return;
    }

    if (reqPath === '/api/admin/campaigns' && method === 'POST') {
      const campaign = parseJsonBody(req);
      if (!campaign?.id || !campaign?.title || !campaign?.marqueeText) {
        res.status(400).json({ error: 'Título e texto animado da campanha são obrigatórios.' });
        return;
      }
      const now = new Date().toISOString();
      const clean = {
        ...campaign,
        title: String(campaign.title || '').trim().slice(0, 120),
        marqueeText: String(campaign.marqueeText || '').trim().slice(0, 500),
        updatedAt: now,
        createdAt: campaign.createdAt || now,
      };
      const idx = state.campaigns.findIndex((c) => c.id === clean.id);
      if (idx >= 0) state.campaigns[idx] = clean;
      else state.campaigns.unshift(clean);
      await persistState(state);
      res.status(200).json({ success: true, campaigns: state.campaigns, version: state.version });
      return;
    }

    if (reqPath.startsWith('/api/admin/campaigns/') && method === 'DELETE') {
      const id = decodeURIComponent(reqPath.slice('/api/admin/campaigns/'.length));
      state.campaigns = state.campaigns.filter((c) => c.id !== id);
      await persistState(state);
      res.status(200).json({ success: true, campaigns: state.campaigns, version: state.version });
      return;
    }

    if (reqPath === '/api/admin/delivery-zones' && method === 'POST') {
      const zone = parseJsonBody(req);
      if (!zone?.id || !zone?.name) {
        res.status(400).json({ error: 'Dados da zona de entrega inválidos.' });
        return;
      }
      const idx = state.deliveryZones.findIndex((z) => z.id === zone.id);
      if (idx >= 0) state.deliveryZones[idx] = zone;
      else state.deliveryZones.push(zone);
      await persistState(state);
      res.status(200).json({
        success: true,
        deliveryZones: state.deliveryZones,
        version: state.version,
      });
      return;
    }

    if (reqPath === '/api/admin/delivery-zones/reset' && method === 'POST') {
      state.deliveryZones = JSON.parse(JSON.stringify(SEED_DELIVERY_ZONES));
      await persistState(state);
      res.status(200).json({
        success: true,
        deliveryZones: state.deliveryZones,
        version: state.version,
      });
      return;
    }

    if (reqPath.startsWith('/api/admin/delivery-zones/') && method === 'DELETE') {
      const id = decodeURIComponent(reqPath.slice('/api/admin/delivery-zones/'.length));
      state.deliveryZones = state.deliveryZones.filter((z) => z.id !== id);
      await persistState(state);
      res.status(200).json({
        success: true,
        deliveryZones: state.deliveryZones,
        version: state.version,
      });
      return;
    }

    if (reqPath === '/api/admin/logo' && method === 'POST') {
      const { logoUrl } = parseJsonBody(req);
      if (logoUrl !== null && !isSafeImageUrl(logoUrl)) {
        res.status(400).json({ error: 'URL de logotipo inválido.' });
        return;
      }
      state.customLogo = logoUrl || null;
      await persistState(state);
      res.status(200).json({
        success: true,
        customLogo: state.customLogo,
        version: state.version,
      });
      return;
    }

    if (reqPath === '/api/admin/bank-details' && method === 'POST') {
      const { bankDetails } = parseJsonBody(req);
      if (!Array.isArray(bankDetails)) {
        res.status(400).json({ error: 'Lista de contas bancárias inválida.' });
        return;
      }
      state.bankDetails = bankDetails;
      await persistState(state);
      res.status(200).json({
        success: true,
        bankDetails: state.bankDetails,
        version: state.version,
      });
      return;
    }

    /* ---------- PROTECTED ADMIN ORDERS ---------- */
    if (reqPath === '/api/admin/orders' && method === 'GET') {
      res.status(200).json({ orders: state.orders });
      return;
    }

    if (reqPath.startsWith('/api/admin/orders/')) {
      const rest = reqPath.slice('/api/admin/orders/'.length);
      if (rest.endsWith('/approve') && method === 'POST') {
        const orderId = decodeURIComponent(rest.slice(0, -'/approve'.length));
        const idx = state.orders.findIndex((o) => o.id === orderId || o.orderNumber === orderId);
        if (idx < 0) {
          res.status(404).json({ error: 'Encomenda não encontrada.' });
          return;
        }
        const order = state.orders[idx];
        if (!order.approved) {
          state.invoiceSequence += 1;
          const year = new Date().getFullYear();
          const seq = String(state.invoiceSequence).padStart(5, '0');
          const invoiceNumber = `FT-${year}-${seq}`;
          const receiptNumber = `RC-${year}-${seq}`;
          order.approved = true;
          order.invoiceNumber = invoiceNumber;
          order.receiptNumber = receiptNumber;
          order.approvedAt = new Date().toISOString();
          order.approvedBy = 'Gerência Sem Saída';
          order.verificationHash = generateDocumentVerificationHash(
            order.orderNumber,
            invoiceNumber,
            receiptNumber,
            order.total
          );
          if (order.status === 'PENDENTE' || order.status === 'CANCELADO') {
            order.status = 'EM_PREPARACAO';
          }
          state.orders[idx] = order;
          await persistState(state);
        }
        res.status(200).json({
          success: true,
          order,
          message: `Venda aprovada! Fatura ${order.invoiceNumber} e Recibo ${order.receiptNumber} emitidos.`,
        });
        return;
      }

      if (rest.endsWith('/status') && method === 'PATCH') {
        const orderId = decodeURIComponent(rest.slice(0, -'/status'.length));
        const { status } = parseJsonBody(req);
        const allowed = ['PENDENTE', 'EM_PREPARACAO', 'A_CAMINHO', 'ENTREGUE', 'CANCELADO'];
        if (!allowed.includes(status)) {
          res.status(400).json({ error: 'Estado de pedido inválido.' });
          return;
        }
        const idx = state.orders.findIndex((o) => o.id === orderId || o.orderNumber === orderId);
        if (idx < 0) {
          res.status(404).json({ error: 'Encomenda não encontrada.' });
          return;
        }
        state.orders[idx].status = status;
        await persistState(state);
        res.status(200).json({ success: true, order: state.orders[idx] });
        return;
      }

      if (method === 'DELETE') {
        const orderId = decodeURIComponent(rest);
        const prevLen = state.orders.length;
        state.orders = state.orders.filter((o) => o.id !== orderId);
        if (state.orders.length === prevLen) {
          res.status(404).json({ error: 'Encomenda não encontrada.' });
          return;
        }
        await persistState(state);
        res.status(200).json({ success: true });
        return;
      }
    }

    /* ---------- PROTECTED ADMIN: FECHO DO DIA (DAILY CLOSING & RECONCILIATION) ---------- */
    if (reqPath === '/api/admin/daily-closings/preview' && method === 'GET') {
      const rawDate =
        typeof req.query?.date === 'string' ? req.query.date.trim() : '';
      const targetDate = rawDate || getTodayLuandaDate();
      if (!isValidBusinessDate(targetDate)) {
        res.status(400).json({ error: 'Formato de data inválido. Utilize AAAA-MM-DD.' });
        return;
      }
      const existing = state.dailyClosings.find((c) => c.businessDate === targetDate) || null;
      const preview = computeDailyClosingPreview(
        state.orders,
        targetDate,
        existing,
        state.dailyClosings
      );
      res.status(200).json({ success: true, todayLuanda: getTodayLuandaDate(), preview });
      return;
    }

    if (reqPath === '/api/admin/daily-closings' && method === 'GET') {
      const fromDate = typeof req.query?.from === 'string' ? req.query.from.trim() : undefined;
      const toDate = typeof req.query?.to === 'string' ? req.query.to.trim() : undefined;
      const filtered = [...state.dailyClosings]
        .filter((c) => {
          if (fromDate && isValidBusinessDate(fromDate) && c.businessDate < fromDate) return false;
          if (toDate && isValidBusinessDate(toDate) && c.businessDate > toDate) return false;
          return true;
        })
        .sort((a, b) => b.businessDate.localeCompare(a.businessDate))
        .map((closing) => ({
          ...closing,
          reconciliation: computeDailyClosingReconciliation(state.orders, closing),
        }));
      res.status(200).json({
        success: true,
        todayLuanda: getTodayLuandaDate(),
        closings: filtered,
      });
      return;
    }

    if (reqPath === '/api/admin/daily-closings' && method === 'POST') {
      const body = parseJsonBody(req);
      const businessDate = String(body?.businessDate || '').trim();
      const notes = typeof body?.notes === 'string' ? body.notes : undefined;
      if (!isValidBusinessDate(businessDate)) {
        res.status(400).json({ error: 'Data de fecho inválida. Utilize o formato AAAA-MM-DD.' });
        return;
      }
      const today = getTodayLuandaDate();
      if (businessDate > today) {
        res.status(400).json({
          error: `Não é possível confirmar o fecho de uma data futura (${businessDate}).`,
        });
        return;
      }
      if (state.dailyClosings.some((c) => c.businessDate === businessDate)) {
        addAuditLog(state, {
          managerId: adminSession.managerId,
          managerName: adminSession.name,
          role: adminSession.role,
          action: 'DAILY_CLOSING_DUPLICATE_BLOCKED',
          details: `Tentativa bloqueada de fecho duplicado para ${businessDate}`,
        });
        await persistState(state);
        res.status(409).json({
          error: `O dia ${businessDate} já foi encerrado e selado. Não são permitidos fechos duplicados.`,
        });
        return;
      }
      if (adminSession.role !== 'MASTER_ADMIN' && businessDate !== today) {
        addAuditLog(state, {
          managerId: adminSession.managerId,
          managerName: adminSession.name,
          role: adminSession.role,
          action: 'DAILY_CLOSING_PERMISSION_DENIED',
          details: `Gestor Júnior tentou fechar data retroativa (${businessDate}) sem autorização Master Admin`,
        });
        await persistState(state);
        res.status(403).json({
          error: 'Apenas o Master Admin pode confirmar o fecho retroativo de dias anteriores.',
        });
        return;
      }

      const actor = {
        managerId: adminSession.managerId,
        name: adminSession.name,
        role: adminSession.role,
      };
      const snapshot = buildDailyClosingSnapshotPayload(state.orders, businessDate, actor, notes);
      const id = `close_${businessDate}`;
      const closedAt = new Date().toISOString();
      const integrityHash = generateDailyClosingIntegrityHash({
        id,
        businessDate,
        totalOrders: snapshot.totalOrders,
        grossSalesTotal: snapshot.grossSalesTotal,
        totalReceived: snapshot.totalReceived,
        totalPendingPayment: snapshot.totalPendingPayment,
        closedAt,
        closedByManagerId: actor.managerId,
      });

      const record: DailyClosingRecord = {
        ...snapshot,
        id,
        closedAt,
        integrityHash,
        locked: true,
      };

      state.dailyClosings.unshift(record);
      state.dailyClosings.sort((a, b) => b.businessDate.localeCompare(a.businessDate));
      addAuditLog(state, {
        managerId: actor.managerId,
        managerName: actor.name,
        role: actor.role,
        action: 'DAILY_CLOSING_CONFIRMED',
        details: `Fecho confirmado para ${businessDate} (${record.totalOrders} pedidos | Bruto: ${record.grossSalesTotal} Kz | Recebido: ${record.totalReceived} Kz | Pendente: ${record.totalPendingPayment} Kz)`,
      });
      await persistState(state);

      const preview = computeDailyClosingPreview(
        state.orders,
        businessDate,
        record,
        state.dailyClosings
      );
      res.status(201).json({
        success: true,
        closing: record,
        preview,
        message: `Fecho do dia ${record.businessDate} confirmado e selado com sucesso!`,
      });
      return;
    }

    if (
      (reqPath === '/api/admin/daily-closings' || reqPath.startsWith('/api/admin/daily-closings/')) &&
      method !== 'GET' &&
      method !== 'POST'
    ) {
      addAuditLog(state, {
        managerId: adminSession.managerId,
        managerName: adminSession.name,
        role: adminSession.role,
        action: 'DAILY_CLOSING_TAMPER_BLOCKED',
        details: `Tentativa bloqueada (${method}) de alteração/eliminação retroativa no fecho "${reqPath}"`,
      });
      await persistState(state);
      res.status(403).json({
        error:
          'Fechos do dia confirmados são imutáveis para proteção contabilística contra alterações ou eliminações retroativas.',
      });
      return;
    }

    res.status(404).json({ error: `Endpoint não encontrado: ${method} ${reqPath}` });
  } catch (err: any) {
    console.error('[Vercel Store API] Error:', err?.message || err);
    res.status(500).json({ error: 'Erro interno ao processar operação no servidor.' });
  }
}
