import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as esbuild from 'esbuild';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

async function loadTsExports(relPath) {
  const fullPath = path.join(ROOT, relPath);
  const res = await esbuild.build({
    entryPoints: [fullPath],
    bundle: true,
    write: false,
    platform: 'node',
    format: 'esm',
    target: 'node20',
  });
  const code = res.outputFiles[0].text;
  const dataUrl = `data:text/javascript;base64,${Buffer.from(code, 'utf8').toString('base64')}`;
  return import(dataUrl);
}

async function loadAuthoritativeCatalog() {
  const endpoint = (process.env.SEO_CATALOG_SOURCE_URL || 'https://alisemsaida.com/api/catalog').trim();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(endpoint, {
      headers: { Accept: 'application/json', 'Cache-Control': 'no-cache', 'User-Agent': 'AliSemSaida-SEO-Snapshot/1.0' },
      cache: 'no-store',
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`Catalog source returned HTTP ${response.status}`);
    const contentType = response.headers.get('content-type') || '';
    if (!contentType.toLowerCase().includes('application/json')) {
      throw new Error(`Catalog source returned non-JSON content type: ${contentType || 'missing'}`);
    }
    const payload = await response.json();
    if (!payload || payload.persistent !== true) throw new Error('Catalog source is not persistent; refusing stale SEO snapshot.');
    if (!Number.isInteger(payload.version) || payload.version < 1) throw new Error('Catalog source has no valid persistent version.');
    if (!Array.isArray(payload.products) || payload.products.length === 0) {
      throw new Error('Catalog source returned no products; refusing to replace the snapshot with empty data.');
    }
    const ids = new Set();
    const slugs = new Set();
    for (const product of payload.products) {
      if (!product || typeof product.id !== 'string' || !product.id.trim()) throw new Error('Catalog contains a product without a valid id.');
      if (typeof product.name !== 'string' || !product.name.trim()) throw new Error(`Catalog product ${product.id} has no valid name.`);
      if (typeof product.slug !== 'string' || !product.slug.trim()) throw new Error(`Catalog product ${product.id} has no valid slug.`);
      if (ids.has(product.id)) throw new Error(`Duplicate product id: ${product.id}`);
      if (slugs.has(product.slug)) throw new Error(`Duplicate product slug: ${product.slug}`);
      ids.add(product.id);
      slugs.add(product.slug);
    }
    return { products: payload.products, version: payload.version, updatedAt: payload.updatedAt || null };
  } finally {
    clearTimeout(timeout);
  }
}

function replaceDataBlock(filePath, replacementInner) {
  const src = fs.readFileSync(filePath, 'utf8');
  const startMarker = '// @SEO_DATA_START';
  const endMarker = '// @SEO_DATA_END';
  const start = src.indexOf(startMarker);
  const end = src.indexOf(endMarker, start + startMarker.length);
  if (start < 0 || end < 0) throw new Error(`SEO data markers not found in ${filePath}`);
  const updated =
    src.slice(0, start) +
    startMarker +
    '\n' +
    replacementInner +
    '\n' +
    src.slice(end);
  fs.writeFileSync(filePath, updated, 'utf8');
}

async function main() {
  const [catalogMod, configMod, seoMod, authoritativeCatalog] = await Promise.all([
    loadTsExports('src/data/catalog.ts'),
    loadTsExports('src/config/storeConfig.ts'),
    loadTsExports('server/seo.ts'),
    loadAuthoritativeCatalog(),
  ]);

  const categories = catalogMod.CATEGORIES || [];
  // Product data always comes from the persistent admin-managed production catalog.
  const products = authoritativeCatalog.products;
  const storeConfig = configMod.STORE_CONFIG || {};
  const deliveryZones = configMod.INITIAL_DELIVERY_ZONES || [];

  // Read built dist/index.html if available (post-vite build), else source index.html
  const distIndexPath = path.join(ROOT, 'dist', 'index.html');
  const srcIndexPath = path.join(ROOT, 'index.html');
  const rawIndexHtml = fs.existsSync(distIndexPath)
    ? fs.readFileSync(distIndexPath, 'utf8')
    : fs.readFileSync(srcIndexPath, 'utf8');

  // Enrich dist/index.html for Home (/) static edge delivery on Vercel
  if (fs.existsSync(distIndexPath)) {
    const homeSeo = seoMod.resolveSeoForPath(
      '/',
      new URLSearchParams(),
      products,
      categories,
      seoMod.CANONICAL_ORIGIN
    );
    const enrichedHomeHtml = seoMod.injectSeoIntoHtml(rawIndexHtml, homeSeo);
    fs.writeFileSync(distIndexPath, enrichedHomeHtml, 'utf8');
  }

  const publicProducts = products
    .filter((p) => p.status === 'ATIVO' || p.status === 'ESGOTADO')
    .map((p) => ({
      id: p.id,
      sku: p.sku,
      name: p.name,
      slug: p.slug,
      description: p.description,
      category: p.category,
      originalPrice: p.originalPrice,
      currentPrice: p.currentPrice,
      stock: p.stock,
      status: p.status,
      mainImage: p.mainImage,
      gallery: (p.gallery || []).slice(0, 6),
      features: (p.features || []).slice(0, 8),
      isFeatured: Boolean(p.isFeatured),
      isPromo: Boolean(p.isPromo),
      createdAt: p.createdAt,
      updatedAt: p.updatedAt,
    }));

  const sitemapProducts = publicProducts.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    status: p.status,
    mainImage: p.mainImage,
    isFeatured: p.isFeatured,
    isPromo: p.isPromo,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  }));

  const usedCategoryIds = new Set(products.map((p) => p.category).filter(Boolean));
  const publicCategories = categories.filter((c) => usedCategoryIds.has(c.id)).map((c) => ({
    id: c.id,
    name: c.name,
    description: c.description,
  }));

  const storeMetaObj = {
    legalName: storeConfig.legalName || 'Azenide - Comércio e Serviços (SU), LDA',
    nif: storeConfig.nif || '5000481572',
    phonePrimary: storeConfig.phonePrimary || '+244951000202',
    addressMain: storeConfig.addressMain || 'Morro Bento, em frente ao Hotel Fleuma, Luanda, Angola',
    addressBranch: storeConfig.addressBranch || 'Rua Cônego Manuel das Neves, Bairro São Paulo, Luanda, Angola',
    instagramUrl: storeConfig.instagramUrl || '',
    tiktokUrl: storeConfig.tiktokUrl || '',
    facebookUrl: storeConfig.facebookUrl || '',
    youtubeUrl: storeConfig.youtubeUrl || '',
  };

  replaceDataBlock(
    path.join(ROOT, 'api', 'sitemap.ts'),
    `const SEED_CATEGORIES: Array<{ id: string }> = ${JSON.stringify(
      publicCategories.map((c) => ({ id: c.id }))
    )};\nconst SEED_PRODUCTS: SitemapProduct[] = ${JSON.stringify(sitemapProducts)};`
  );

  replaceDataBlock(
    path.join(ROOT, 'api', 'seo-page.ts'),
    `const INDEX_HTML_SHELL: string = ${JSON.stringify(rawIndexHtml)};\nconst STORE_META = ${JSON.stringify(
      storeMetaObj
    )};\nconst SEED_CATEGORIES: SeoCategory[] = ${JSON.stringify(
      publicCategories
    )};\nconst SEED_PRODUCTS: SeoProduct[] = ${JSON.stringify(publicProducts)};`
  );

  const apiStorePath = path.join(ROOT, 'api', 'store.ts');
  if (fs.existsSync(apiStorePath)) {
    const srcStore = fs.readFileSync(apiStorePath, 'utf8');
    const updatedStore = srcStore.replace(
      /\/\/ @STORE_SEED_START[\s\S]*?\/\/ @STORE_SEED_END/,
      `// @STORE_SEED_START\nconst SEED_PRODUCTS: any[] = ${JSON.stringify(
        products
      )};\nconst SEED_DELIVERY_ZONES: any[] = ${JSON.stringify(deliveryZones)};\n// @STORE_SEED_END`
    );
    fs.writeFileSync(apiStorePath, updatedStore, 'utf8');
  }

  console.log(
    `[SEO] Snapshot from persistent admin catalog v${authoritativeCatalog.version} (${authoritativeCatalog.updatedAt || 'updatedAt unavailable'}): ${products.length} total products, ${publicProducts.length} public products, ${publicCategories.length} categories, ${deliveryZones.length} zones.`
  );
}

main().catch((err) => {
  console.error('[SEO] Failed to generate snapshot:', err);
  process.exit(1);
});
