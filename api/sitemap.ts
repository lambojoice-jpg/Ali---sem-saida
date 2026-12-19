const CANONICAL_ORIGIN = 'https://alisemsaida.com';

async function fetchAuthoritativeProducts(): Promise<SitemapProduct[]> {
  const kvUrl = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '').trim().replace(/\\/+$/, '');
  const kvToken = (process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '').trim();
  const supaUrl = (process.env.SUPABASE_URL || '').trim().replace(/\\/+$/, '');
  const supaKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

  if (kvUrl && kvToken) {
    const response = await fetch(`${kvUrl}/get/${encodeURIComponent('semsaida:store_state:v1')}`, {
      headers: { Authorization: `Bearer ${kvToken}`, 'Cache-Control': 'no-cache' },
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error(`CATALOG_KV_HTTP_${response.status}`);
    const body: any = await response.json();
    const state = typeof body?.result === 'string' ? JSON.parse(body.result) : body?.result;
    if (!Array.isArray(state?.products)) throw new Error('CATALOG_PRODUCTS_UNAVAILABLE');
    return state.products.filter((p: any) => p && typeof p.id === 'string' && typeof p.name === 'string' && (p.status === 'ATIVO' || p.status === 'ESGOTADO'));
  }

  if (supaUrl && supaKey) {
    const response = await fetch(`${supaUrl}/rest/v1/store_state?id=eq.main&select=payload`, {
      headers: { apikey: supaKey, Authorization: `Bearer ${supaKey}`, 'Cache-Control': 'no-cache' },
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error(`CATALOG_SUPABASE_HTTP_${response.status}`);
    const rows: any = await response.json();
    const products = rows?.[0]?.payload?.products;
    if (!Array.isArray(products)) throw new Error('CATALOG_PRODUCTS_UNAVAILABLE');
    return products.filter((p: any) => p && typeof p.id === 'string' && typeof p.name === 'string' && (p.status === 'ATIVO' || p.status === 'ESGOTADO'));
  }

  // Preview uses a public GET only. It has no permission to mutate production.
  if (process.env.VERCEL_ENV === 'preview') {
    const response = await fetch(`${CANONICAL_ORIGIN}/api/catalog`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error(`PREVIEW_CATALOG_HTTP_${response.status}`);
    const body: any = await response.json();
    if (!Array.isArray(body?.products)) throw new Error('PREVIEW_CATALOG_PRODUCTS_UNAVAILABLE');
    return body.products.filter((p: any) => p && typeof p.id === 'string' && typeof p.name === 'string' && (p.status === 'ATIVO' || p.status === 'ESGOTADO'));
  }

  throw new Error('CATALOG_PRIMARY_STORE_NOT_CONFIGURED');
}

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
// @SEO_DATA_END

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

    const products = await fetchAuthoritativeProducts();
    const xml = buildSitemapXml(products);

    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=30, must-revalidate');
    res.setHeader('Vercel-CDN-Cache-Control', 'public, s-maxage=30, must-revalidate');
    res.status(200);
    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    res.send(xml);
  } catch (err: any) {
    console.error('[Vercel Sitemap] Failed to load authoritative catalog:', err?.message || err);
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.status(503).send('Sitemap temporarily unavailable: catalog source could not be verified.');
  }
}
