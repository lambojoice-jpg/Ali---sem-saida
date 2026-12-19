const CANONICAL_ORIGIN = 'https://alisemsaida.com';
const FIREBASE_PROJECT_ID = 'uplifted-reducer-9pthm';
const FIRESTORE_DATABASE_ID = 'ai-studio-semsadalojaonlin-8c509a8b-4546-45ea-9579-d6f5c7845e02';

interface SitemapProduct {
  id: string;
  name: string;
  slug?: string;
  status: string;
  mainImage?: string;
  isFeatured?: boolean;
  isPromo?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

// @SEO_DATA_START
const SEED_CATEGORIES: Array<{ id: string }> = [{"id":"eletrodomesticos"},{"id":"utensilios-cozinha"},{"id":"pequenos-eletronicos"},{"id":"malas-acessorios"},{"id":"variedades-utilidades"},{"id":"material-escolar"},{"id":"material-escritorio"},{"id":"plasticos"}];
const SEED_PRODUCTS: SitemapProduct[] = [];
// @SEO_DATA_END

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

let cachedSitemapProducts: SitemapProduct[] | null = null;
let cachedSitemapProductsAt = 0;

async function fetchExternalStoreProducts(): Promise<any[] | null> {
  const kvUrl = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '').trim();
  const kvToken = (process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '').trim();
  const supaUrl = (process.env.SUPABASE_URL || '').trim();
  const supaKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (!kvUrl && !supaUrl) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 900);
  try {
    if (kvUrl && kvToken) {
      const res = await fetch(`${kvUrl.replace(/\/+$/, '')}/get/${encodeURIComponent('semsaida:store_state:v1')}`, {
        headers: { Authorization: `Bearer ${kvToken}` },
        signal: controller.signal,
      });
      if (res.ok) {
        const json: any = await res.json();
        const parsed = typeof json?.result === 'string' ? JSON.parse(json.result) : json?.result;
        if (Array.isArray(parsed?.products)) return parsed.products;
      }
    } else if (supaUrl && supaKey) {
      const res = await fetch(
        `${supaUrl.replace(/\/+$/, '')}/rest/v1/store_state?id=eq.main&select=payload`,
        {
          headers: { apikey: supaKey, Authorization: `Bearer ${supaKey}` },
          signal: controller.signal,
        }
      );
      if (res.ok) {
        const rows: any = await res.json();
        if (Array.isArray(rows) && Array.isArray(rows[0]?.payload?.products)) {
          return rows[0].payload.products;
        }
      }
    }
  } catch {
    // fallback gracefully
  } finally {
    clearTimeout(timer);
  }
  return null;
}

async function fetchLivePublishedProducts(): Promise<SitemapProduct[]> {
  // Read only the admin-managed persistent store. No embedded seeds or Firestore merge.
  const kvUrl = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '').trim();
  const kvToken = (process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '').trim();
  const supaUrl = (process.env.SUPABASE_URL || '').trim();
  const supaKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);
  try {
    let products: any[] | null = null;
    if (kvUrl && kvToken) {
      const response = await fetch(`${kvUrl.replace(/\\/+$/, '')}/get/${encodeURIComponent('semsaida:store_state:v1')}`, {
        headers: { Authorization: `Bearer ${kvToken}`, 'Cache-Control': 'no-cache' },
        signal: controller.signal,
        cache: 'no-store',
      });
      if (!response.ok) return [];
      const payload: any = await response.json();
      const state = typeof payload?.result === 'string' ? JSON.parse(payload.result) : payload?.result;
      products = Array.isArray(state?.products) ? state.products : [];
    } else if (supaUrl && supaKey) {
      const response = await fetch(`${supaUrl.replace(/\\/+$/, '')}/rest/v1/store_state?id=eq.main&select=payload`, {
        headers: { apikey: supaKey, Authorization: `Bearer ${supaKey}`, 'Cache-Control': 'no-cache' },
        signal: controller.signal,
        cache: 'no-store',
      });
      if (!response.ok) return [];
      const rows: any = await response.json();
      products = Array.isArray(rows?.[0]?.payload?.products) ? rows[0].payload.products : [];
    } else {
      return [];
    }
    return products
      .filter((p) => p && p.id && p.name && (p.status === 'ATIVO' || p.status === 'ESGOTADO'))
      .map((p) => ({
        id: String(p.id),
        name: String(p.name),
        slug: p.slug ? String(p.slug) : undefined,
        status: String(p.status),
        mainImage: p.mainImage ? String(p.mainImage) : undefined,
        isFeatured: Boolean(p.isFeatured),
        isPromo: Boolean(p.isPromo),
        createdAt: p.createdAt ? String(p.createdAt) : undefined,
        updatedAt: p.updatedAt ? String(p.updatedAt) : undefined,
      }));
  } catch (error) {
    console.error('[Sitemap] Could not read the authoritative admin catalog:', (error as any)?.message || error);
    return [];
  } finally {
    clearTimeout(timer);
  }
}

function getProductCanonicalSlug(product: Pick<SitemapProduct, 'id' | 'slug'>): string {
  const raw = (product.slug || product.id || '').trim();
  return (
    raw
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\-_]+/g, '-')
      .replace(/^-+|-+$/g, '') || product.id
  );
}

function escapeXml(str: unknown): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function toAbsoluteImageUrl(img?: string | null): string {
  if (!img || typeof img !== 'string') return `${CANONICAL_ORIGIN}/icon-512.png`;
  const trimmed = img.trim();
  if (!trimmed || trimmed.startsWith('data:')) return `${CANONICAL_ORIGIN}/icon-512.png`;
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) return trimmed;
  if (trimmed.startsWith('/')) return `${CANONICAL_ORIGIN}${trimmed}`;
  return `${CANONICAL_ORIGIN}/${trimmed}`;
}

function isPublicXmlImageUrl(img?: string | null): boolean {
  if (!img || typeof img !== 'string') return false;
  const trimmed = img.trim();
  return (
    (trimmed.startsWith('https://') ||
      trimmed.startsWith('http://') ||
      trimmed.startsWith('/uploads/') ||
      trimmed.startsWith('/assets/')) &&
    !trimmed.startsWith('data:')
  );
}

function normalizeLastMod(raw?: string): string {
  if (!raw) return new Date().toISOString().split('T')[0];
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return new Date().toISOString().split('T')[0];
  return d.toISOString().split('T')[0];
}

function buildSitemapXml(products: SitemapProduct[]): string {
  const seenUrls = new Set<string>();
  const urlEntries: string[] = [];
  const today = new Date().toISOString().split('T')[0];

  const pushUrl = (opts: {
    loc: string;
    lastmod?: string;
    changefreq: 'daily' | 'weekly' | 'monthly';
    priority: string;
    imageUrl?: string;
    imageTitle?: string;
  }) => {
    if (seenUrls.has(opts.loc)) return;
    seenUrls.add(opts.loc);

    const imageBlock =
      opts.imageUrl && isPublicXmlImageUrl(opts.imageUrl)
        ? `\n    <image:image>\n      <image:loc>${escapeXml(toAbsoluteImageUrl(opts.imageUrl))}</image:loc>${
            opts.imageTitle ? `\n      <image:title>${escapeXml(opts.imageTitle)}</image:title>` : ''
          }\n    </image:image>`
        : '';

    urlEntries.push(
      `  <url>\n` +
        `    <loc>${escapeXml(opts.loc)}</loc>\n` +
        `    <lastmod>${escapeXml(opts.lastmod || today)}</lastmod>\n` +
        `    <changefreq>${opts.changefreq}</changefreq>\n` +
        `    <priority>${opts.priority}</priority>${imageBlock}\n` +
        `  </url>`
    );
  };

  pushUrl({ loc: `${CANONICAL_ORIGIN}/`, lastmod: today, changefreq: 'daily', priority: '1.0' });
  pushUrl({ loc: `${CANONICAL_ORIGIN}/categorias`, lastmod: today, changefreq: 'daily', priority: '0.9' });
  pushUrl({ loc: `${CANONICAL_ORIGIN}/sobre`, lastmod: today, changefreq: 'weekly', priority: '0.7' });

  for (const cat of SEED_CATEGORIES) {
    pushUrl({
      loc: `${CANONICAL_ORIGIN}/categoria/${encodeURIComponent(cat.id)}`,
      lastmod: today,
      changefreq: 'daily',
      priority: '0.85',
    });
  }

  for (const p of products) {
    if (p.status !== 'ATIVO' && p.status !== 'ESGOTADO') continue;
    const slug = getProductCanonicalSlug(p);
    pushUrl({
      loc: `${CANONICAL_ORIGIN}/produto/${encodeURIComponent(slug)}`,
      lastmod: normalizeLastMod(p.updatedAt || p.createdAt),
      changefreq: 'daily',
      priority: p.isFeatured || p.isPromo ? '0.9' : '0.8',
      imageUrl: p.mainImage,
      imageTitle: p.name,
    });
  }

  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n` +
    `        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n` +
    `${urlEntries.join('\n')}\n` +
    `</urlset>\n`
  );
}

export default async function handler(req: any, res: any) {
  try {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.status(405).end('Method Not Allowed');
      return;
    }

    const products = await fetchLivePublishedProducts();
    const xml = buildSitemapXml(products);

    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.status(200);
    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    res.send(xml);
  } catch (err: any) {
    console.error('[Vercel Sitemap] Unexpected error:', err?.message || err);
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.status(503).send('Sitemap temporariamente indisponível; catálogo administrativo não acessível.');
  }
}
