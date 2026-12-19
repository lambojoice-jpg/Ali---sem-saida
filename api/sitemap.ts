import { readPersistentCatalogState } from './_catalog-read.js';

const CANONICAL_ORIGIN = 'https://alisemsaida.com';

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

async function fetchLivePublishedProducts(): Promise<SitemapProduct[]> {
  const snapshot = await readPersistentCatalogState();
  return snapshot.products
    .filter((product: any) => product && product.id && product.name)
    .map((product: any) => ({
      id: String(product.id),
      name: String(product.name),
      slug: product.slug ? String(product.slug) : undefined,
      status: String(product.status || ''),
      mainImage: product.mainImage ? String(product.mainImage) : undefined,
      isFeatured: Boolean(product.isFeatured),
      isPromo: Boolean(product.isPromo),
      createdAt: product.createdAt ? String(product.createdAt) : undefined,
      updatedAt: product.updatedAt ? String(product.updatedAt) : undefined,
    }));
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
    console.error('[Vercel Sitemap] Persistent catalog unavailable:', err?.message || 'unknown error');
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.status(503).send('Sitemap temporariamente indisponível: não foi possível confirmar o catálogo persistente.');
  }
}
