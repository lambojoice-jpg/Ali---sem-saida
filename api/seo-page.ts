const CANONICAL_ORIGIN = 'https://alisemsaida.com';
const FIREBASE_PROJECT_ID = 'uplifted-reducer-9pthm';
const FIRESTORE_DATABASE_ID = 'ai-studio-semsadalojaonlin-8c509a8b-4546-45ea-9579-d6f5c7845e02';

interface SeoProduct {
  id: string;
  sku?: string;
  name: string;
  slug?: string;
  description?: string;
  category: string;
  originalPrice?: number;
  currentPrice: number;
  stock?: number;
  status: string;
  mainImage?: string;
  gallery?: string[];
  features?: string[];
  isFeatured?: boolean;
  isPromo?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

interface SeoCategory {
  id: string;
  name: string;
  description: string;
}

// @SEO_DATA_START
const INDEX_HTML_SHELL: string = "<!doctype html>\n<html lang=\"pt-AO\">\n  <head>\n    <script>\n      (function () {\n        if (typeof window === 'undefined') return;\n        var originalError = console.error;\n        console.error = function () {\n          var msg = arguments[0] ? String(arguments[0]) : '';\n          if (\n            msg.indexOf('[vite]') !== -1 ||\n            msg.indexOf('failed to connect to websocket') !== -1 ||\n            msg.indexOf('WebSocket') !== -1 ||\n            msg.indexOf('vite-plugin-pwa') !== -1\n          ) {\n            return;\n          }\n          return originalError.apply(console, arguments);\n        };\n        var originalWarn = console.warn;\n        console.warn = function () {\n          var msg = arguments[0] ? String(arguments[0]) : '';\n          if (\n            msg.indexOf('[vite]') !== -1 ||\n            msg.indexOf('failed to connect to websocket') !== -1\n          ) {\n            return;\n          }\n          return originalWarn.apply(console, arguments);\n        };\n      })();\n    </script>\n    <meta charset=\"UTF-8\" />\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no\" />\n    <!-- SEO:START -->\n    <title>Ali Sem Saída | Loja Online em Angola</title>\n    <meta name=\"description\" content=\"Ali Sem Saída é a sua loja online em Angola com produtos para casa, cozinha, eletrónicos, escritório e material escolar, com entregas rápidas em Luanda.\" />\n    <meta name=\"robots\" content=\"index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1\" />\n    <link rel=\"canonical\" href=\"https://alisemsaida.com/\" />\n    <meta property=\"og:site_name\" content=\"Ali Sem Saída\" />\n    <meta property=\"og:locale\" content=\"pt_AO\" />\n    <meta property=\"og:type\" content=\"website\" />\n    <meta property=\"og:title\" content=\"Ali Sem Saída | Loja Online em Angola\" />\n    <meta property=\"og:description\" content=\"Ali Sem Saída é a sua loja online em Angola com produtos para casa, cozinha, eletrónicos, escritório e material escolar, com entregas rápidas em Luanda.\" />\n    <meta property=\"og:url\" content=\"https://alisemsaida.com/\" />\n    <meta property=\"og:image\" content=\"https://alisemsaida.com/icon-512.png\" />\n    <meta name=\"twitter:card\" content=\"summary_large_image\" />\n    <meta name=\"twitter:title\" content=\"Ali Sem Saída | Loja Online em Angola\" />\n    <meta name=\"twitter:description\" content=\"Ali Sem Saída é a sua loja online em Angola com produtos para casa, cozinha, eletrónicos, escritório e material escolar, com entregas rápidas em Luanda.\" />\n    <meta name=\"twitter:image\" content=\"https://alisemsaida.com/icon-512.png\" />\n    <!-- SEO:END -->\n    <meta name=\"theme-color\" content=\"#70375E\" />\n    <meta name=\"mobile-web-app-capable\" content=\"yes\" />\n    <meta name=\"apple-mobile-web-app-capable\" content=\"yes\" />\n    <meta name=\"apple-mobile-web-app-status-bar-style\" content=\"black-translucent\" />\n    <meta name=\"apple-mobile-web-app-title\" content=\"Sem Saída\" />\n    <link rel=\"icon\" href=\"/favicon.ico\" sizes=\"48x48\" />\n    <link rel=\"icon\" type=\"image/png\" sizes=\"48x48\" href=\"/icon-48.png\" />\n    <link rel=\"icon\" type=\"image/png\" sizes=\"96x96\" href=\"/icon-96.png\" />\n    <link rel=\"icon\" type=\"image/png\" sizes=\"192x192\" href=\"/icon-192.png\" />\n    <link rel=\"icon\" type=\"image/png\" sizes=\"512x512\" href=\"/icon-512.png\" />\n    <link rel=\"shortcut icon\" href=\"/favicon.ico\" />\n    <link rel=\"apple-touch-icon\" sizes=\"180x180\" href=\"/apple-touch-icon.png\" />\n    <link rel=\"preconnect\" href=\"https://images.unsplash.com\" crossorigin />\n    <link rel=\"dns-prefetch\" href=\"https://images.unsplash.com\" />\n    <link rel=\"preconnect\" href=\"https://img.youtube.com\" crossorigin />\n    <link rel=\"dns-prefetch\" href=\"https://img.youtube.com\" />\n    <link rel=\"preconnect\" href=\"https://api.whatsapp.com\" crossorigin />\n    <link rel=\"dns-prefetch\" href=\"https://api.whatsapp.com\" />\n    <meta name=\"application-name\" content=\"Sem Saída\" />\n    <!-- Android Package Identifier: ao.semsaida.app -->\n    <meta name=\"android-package\" content=\"ao.semsaida.app\" />\n    <script type=\"module\" crossorigin src=\"/assets/index-Ahfz_C-U.js\"></script>\n    <link rel=\"modulepreload\" crossorigin href=\"/assets/vendor-core-CXD02fOs.js\">\n    <link rel=\"modulepreload\" crossorigin href=\"/assets/vendor-db-oIaIrfCy.js\">\n    <link rel=\"modulepreload\" crossorigin href=\"/assets/vendor-firebase-CVtdoFXw.js\">\n    <link rel=\"modulepreload\" crossorigin href=\"/assets/vendor-icons-Bb7jlthH.js\">\n    <link rel=\"modulepreload\" crossorigin href=\"/assets/vendor-motion-C8wVNEVz.js\">\n    <link rel=\"stylesheet\" crossorigin href=\"/assets/index-BiPF-ZFc.css\">\n  <link rel=\"manifest\" href=\"/manifest.webmanifest\"><script id=\"vite-plugin-pwa:register-sw\" src=\"/registerSW.js\"></script></head>\n  <body class=\"bg-[#FFFFFF] text-[#222222] antialiased selection:bg-[#E27B88] selection:text-white\">\n    <div id=\"root\"></div>\n  </body>\n</html>\n\n";
const STORE_META = {"legalName":"Azenide - Comércio e Serviços (SU), LDA","nif":"5000481572","phonePrimary":"+244951000202","addressMain":"Morro Bento, em frente ao Hotel Fleuma, Luanda, Angola","addressBranch":"Rua Cônego Manuel das Neves, Bairro São Paulo, Luanda, Angola","instagramUrl":"https://www.instagram.com/ali.semsaida/","tiktokUrl":"https://www.tiktok.com/@alikhatoun13","facebookUrl":"https://www.facebook.com/Alisemsaida1?locale=pt_BR","youtubeUrl":"https://www.youtube.com/@AliKhatoun13"};
const SEED_CATEGORIES: SeoCategory[] = [{"id":"eletrodomesticos","name":"Eletrodomésticos","description":"Fogões, geleiras, micro-ondas, TVs, ar-condicionado e máquinas de lavar"},{"id":"utensilios-cozinha","name":"Utensílios de Cozinha","description":"Panelas de granito, facas chef, batedeiras, liquidificadores e taças"},{"id":"pequenos-eletronicos","name":"Pequenos Eletrónicos","description":"Colunas Bluetooth, fones ANC, smartwatches, ring lights e tosquiadeiras"},{"id":"malas-acessorios","name":"Malas, Pastas e Acessórios","description":"Mochilas reforçadas, pastas de couro, malas de viagem rígidas e carteiras"},{"id":"variedades-utilidades","name":"Variedades e Utilidades","description":"Air fryers, garrafas térmicas LED, ferros a vapor e ventiladores"},{"id":"material-escolar","name":"Material Escolar","description":"Mochilas escolares, kits de cadernos, lápis de cor, calculadoras e estojos"},{"id":"material-escritorio","name":"Material de Escritório","description":"Resmas de papel A4, organizadores de mesa, agrafadores, dossiers e quadros"},{"id":"plasticos","name":"Plásticos e Utilidades","description":"Caixas organizadoras, potes herméticos, gaveteiros, bacias e baldes"}];
const SEED_PRODUCTS: SeoProduct[] = [];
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

let cachedLiveProducts: SeoProduct[] | null = null;
let cachedLiveProductsAt = 0;
const CATALOG_CACHE_TTL_MS = 5_000;

async function fetchExternalStoreProducts(): Promise<any[] | null> {
  const kvUrl = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '').trim();
  const kvToken = (process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '').trim();
  const supaUrl = (process.env.SUPABASE_URL || '').trim();
  const supaKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (!kvUrl && !supaUrl) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    if (kvUrl && kvToken) {
      const res = await fetch(`${kvUrl.replace(/\\/+$/, '')}/get/${encodeURIComponent('semsaida:store_state:v1')}`, {
        headers: { Authorization: `Bearer ${kvToken}`, 'Cache-Control': 'no-cache' },
        signal: controller.signal,
        cache: 'no-store',
      });
      if (res.ok) {
        const json: any = await res.json();
        const parsed = typeof json?.result === 'string' ? JSON.parse(json.result) : json?.result;
        if (Array.isArray(parsed?.products)) return parsed.products;
      }
    } else if (supaUrl && supaKey) {
      const res = await fetch(
        `${supaUrl.replace(/\\/+$/, '')}/rest/v1/store_state?id=eq.main&select=payload`,
        {
          headers: { apikey: supaKey, Authorization: `Bearer ${supaKey}`, 'Cache-Control': 'no-cache' },
          signal: controller.signal,
          cache: 'no-store',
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
    // Keep the last-resort SEO fallback if the primary store cannot be reached.
  } finally {
    clearTimeout(timer);
  }
  return null;
}

async function fetchLiveCatalogProducts(): Promise<SeoProduct[]> {
  // Admin-managed KV/Supabase state is the single source of truth.
  // Never merge static build seeds or legacy Firestore documents into public SEO.
  const kvUrl = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '').trim();
  const kvToken = (process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '').trim();
  const supaUrl = (process.env.SUPABASE_URL || '').trim();
  const supaKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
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
        ...p,
        id: String(p.id),
        name: String(p.name),
        currentPrice: Number(p.currentPrice) || 0,
        stock: p.stock !== undefined ? Number(p.stock) : 0,
        status: String(p.status),
      }));
  } catch (error) {
    console.error('[SEO] Could not read the authoritative admin catalog:', (error as any)?.message || error);
    return [];
  } finally {
    clearTimeout(timer);
  }
}

function getProductCanonicalSlug(product: Pick<SeoProduct, 'id' | 'slug'>): string {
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

function isProductIndexable(product: SeoProduct): boolean {
  return product.status === 'ATIVO' || product.status === 'ESGOTADO';
}

function escapeHtml(str: unknown): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
}

function toAbsoluteImageUrl(img?: string | null): string {
  if (!img || typeof img !== 'string') return `${CANONICAL_ORIGIN}/icon-512.png`;
  const trimmed = img.trim();
  if (!trimmed || trimmed.startsWith('data:')) return `${CANONICAL_ORIGIN}/icon-512.png`;
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) return trimmed;
  if (trimmed.startsWith('/')) return `${CANONICAL_ORIGIN}${trimmed}`;
  return `${CANONICAL_ORIGIN}/${trimmed}`;
}

function isPublicImageUrl(img?: string | null): boolean {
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

function truncateText(text: string, maxLen = 158): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1).trimEnd()}…`;
}

function formatKwanzaPlain(val: number): string {
  return `${Math.round(val).toLocaleString('pt-AO')} Kz`;
}

interface SeoRoutePayload {
  statusCode: number;
  title: string;
  description: string;
  canonicalUrl: string;
  robots: string;
  ogType: 'website' | 'product';
  ogImage: string;
  productPrice?: number;
  jsonLdList: Array<Record<string, unknown>>;
  ssrHtml: string;
}

function buildOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${CANONICAL_ORIGIN}/#organization`,
    name: 'Ali Sem Saída',
    legalName: STORE_META.legalName,
    url: `${CANONICAL_ORIGIN}/`,
    logo: `${CANONICAL_ORIGIN}/logo.png`,
    image: `${CANONICAL_ORIGIN}/icon-512.png`,
    telephone: STORE_META.phonePrimary,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Morro Bento, em frente ao Hotel Fleuma',
      addressLocality: 'Luanda',
      addressCountry: 'AO',
    },
    sameAs: [
      STORE_META.instagramUrl,
      STORE_META.tiktokUrl,
      STORE_META.facebookUrl,
      STORE_META.youtubeUrl,
    ].filter(Boolean),
  };
}

function buildWebsiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${CANONICAL_ORIGIN}/#website`,
    name: 'Ali Sem Saída',
    url: `${CANONICAL_ORIGIN}/`,
    inLanguage: 'pt-AO',
    publisher: {
      '@id': `${CANONICAL_ORIGIN}/#organization`,
    },
  };
}

function resolveSeoForRoute(
  rawPathname: string,
  searchParams: URLSearchParams,
  products: SeoProduct[]
): SeoRoutePayload {
  const cleanPath = rawPathname !== '/' ? rawPathname.replace(/\/+$/, '') : '/';
  const publishedProducts = products.filter(isProductIndexable);

  const hasTrackingParam =
    searchParams.has('track') || searchParams.has('rastreio') || searchParams.has('pedido');

  if (
    hasTrackingParam ||
    cleanPath === '/admin' ||
    cleanPath.startsWith('/admin/') ||
    cleanPath === '/carrinho' ||
    cleanPath === '/checkout' ||
    cleanPath === '/pesquisa'
  ) {
    const labelMap: Record<string, string> = {
      '/admin': 'Administração | Ali Sem Saída',
      '/carrinho': 'Carrinho de Compras | Ali Sem Saída',
      '/checkout': 'Finalizar Encomenda | Ali Sem Saída',
      '/pesquisa': 'Pesquisar Produtos | Ali Sem Saída',
    };
    const title = cleanPath.startsWith('/admin')
      ? 'Administração | Ali Sem Saída'
      : hasTrackingParam
      ? 'Acompanhar Encomenda | Ali Sem Saída'
      : labelMap[cleanPath] || 'Ali Sem Saída';

    return {
      statusCode: 200,
      title,
      description: 'Área privada da loja online Ali Sem Saída em Luanda, Angola.',
      canonicalUrl: `${CANONICAL_ORIGIN}/`,
      robots: 'noindex, nofollow',
      ogType: 'website',
      ogImage: `${CANONICAL_ORIGIN}/icon-512.png`,
      jsonLdList: [],
      ssrHtml: `<main><h1>${escapeHtml(title)}</h1><p><a href="${CANONICAL_ORIGIN}/">Voltar à loja Ali Sem Saída</a></p></main>`,
    };
  }

  if (cleanPath.startsWith('/produto/')) {
    const requestedSlug = decodeURIComponent(cleanPath.slice('/produto/'.length)).trim();
    const product = publishedProducts.find(
      (p) =>
        getProductCanonicalSlug(p) === requestedSlug.toLowerCase() ||
        p.slug === requestedSlug ||
        p.id === requestedSlug
    );

    if (!product) {
      return {
        statusCode: 404,
        title: 'Produto não encontrado | Ali Sem Saída',
        description: 'O artigo solicitado não se encontra disponível no catálogo atual da Ali Sem Saída Luanda.',
        canonicalUrl: `${CANONICAL_ORIGIN}/`,
        robots: 'noindex, nofollow',
        ogType: 'website',
        ogImage: `${CANONICAL_ORIGIN}/icon-512.png`,
        jsonLdList: [],
        ssrHtml: `<main><h1>Produto não encontrado</h1><p>Este artigo não existe ou já não se encontra publicado.</p><p><a href="${CANONICAL_ORIGIN}/">Ver catálogo completo da Ali Sem Saída</a></p></main>`,
      };
    }

    const canonicalSlug = getProductCanonicalSlug(product);
    const canonicalUrl = `${CANONICAL_ORIGIN}/produto/${encodeURIComponent(canonicalSlug)}`;
    const catInfo = SEED_CATEGORIES.find((c) => c.id === product.category);
    const ogImage = toAbsoluteImageUrl(product.mainImage);
    const isOutOfStock = (product.stock ?? 0) <= 0 || product.status === 'ESGOTADO';
    const priceText = product.currentPrice > 0 ? formatKwanzaPlain(product.currentPrice) : '';
    const title = truncateText(`${product.name} | Ali Sem Saída`, 65);
    const descBase = product.description || `${product.name} disponível na Ali Sem Saída em Angola.`;
    const description = truncateText(
      priceText ? `${descBase} Preço: ${priceText}. Loja online Ali Sem Saída em Angola com entregas em Luanda.` : descBase,
      158
    );

    const galleryAbs = [product.mainImage, ...(product.gallery || [])]
      .filter(Boolean)
      .map(toAbsoluteImageUrl)
      .filter((v, idx, arr) => arr.indexOf(v) === idx);

    const productSchema: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      description: product.description || product.name,
      image: galleryAbs.length > 0 ? galleryAbs : [ogImage],
      sku: product.sku || product.id,
      mpn: product.sku || product.id,
      category: catInfo?.name || product.category,
      brand: {
        '@type': 'Brand',
        name: 'Ali Sem Saída',
      },
      offers: {
        '@type': 'Offer',
        url: canonicalUrl,
        priceCurrency: 'AOA',
        price: Number(product.currentPrice).toFixed(2),
        availability: isOutOfStock
          ? 'https://schema.org/OutOfStock'
          : 'https://schema.org/InStock',
        itemCondition: 'https://schema.org/NewCondition',
        seller: {
          '@type': 'Organization',
          name: 'Ali Sem Saída',
        },
      },
    };

    const breadcrumbSchema = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Início', item: `${CANONICAL_ORIGIN}/` },
        ...(catInfo
          ? [
              {
                '@type': 'ListItem',
                position: 2,
                name: catInfo.name,
                item: `${CANONICAL_ORIGIN}/categoria/${encodeURIComponent(catInfo.id)}`,
              },
            ]
          : []),
        { '@type': 'ListItem', position: catInfo ? 3 : 2, name: product.name, item: canonicalUrl },
      ],
    };

    const featuresHtml = (product.features || [])
      .slice(0, 8)
      .map((f) => `<li>${escapeHtml(f)}</li>`)
      .join('');

    const ssrHtml = `<main id="seo-ssr-product"><nav aria-label="Breadcrumb"><a href="${CANONICAL_ORIGIN}/">Início</a>${catInfo ? ` / <a href="${CANONICAL_ORIGIN}/categoria/${escapeHtml(catInfo.id)}">${escapeHtml(catInfo.name)}</a>` : ''} / <span>${escapeHtml(product.name)}</span></nav><article><h1>${escapeHtml(product.name)}</h1><img src="${escapeHtml(ogImage)}" alt="${escapeHtml(product.name)}" width="600" height="600" /><p><strong>Preço:</strong> ${escapeHtml(priceText)}</p><p><strong>Disponibilidade:</strong> ${isOutOfStock ? 'Esgotado' : `Em stock (${product.stock ?? 0} unidades)`}</p>${product.sku ? `<p><strong>Referência / SKU:</strong> ${escapeHtml(product.sku)}</p>` : ''}<p>${escapeHtml(product.description || '')}</p>${featuresHtml ? `<ul>${featuresHtml}</ul>` : ''}<p>Vendido por ${escapeHtml(STORE_META.legalName)} — Luanda, Angola. Contacto oficial: ${escapeHtml(STORE_META.phonePrimary)}.</p></article></main>`;

    return {
      statusCode: 200,
      title,
      description,
      canonicalUrl,
      robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      ogType: 'product',
      ogImage,
      productPrice: product.currentPrice,
      jsonLdList: [productSchema, breadcrumbSchema],
      ssrHtml,
    };
  }

  if (cleanPath.startsWith('/categoria/')) {
    const catId = decodeURIComponent(cleanPath.slice('/categoria/'.length)).trim();
    const catInfo = SEED_CATEGORIES.find((c) => c.id === catId);

    if (!catInfo) {
      return {
        statusCode: 404,
        title: 'Categoria não encontrada | Ali Sem Saída',
        description: 'A categoria solicitada não existe na loja online Ali Sem Saída.',
        canonicalUrl: `${CANONICAL_ORIGIN}/categorias`,
        robots: 'noindex, nofollow',
        ogType: 'website',
        ogImage: `${CANONICAL_ORIGIN}/icon-512.png`,
        jsonLdList: [],
        ssrHtml: `<main><h1>Categoria não encontrada</h1><p><a href="${CANONICAL_ORIGIN}/categorias">Ver todas as categorias</a></p></main>`,
      };
    }

    const catProducts = publishedProducts.filter((p) => p.category === catInfo.id);
    const canonicalUrl = `${CANONICAL_ORIGIN}/categoria/${encodeURIComponent(catInfo.id)}`;
    const firstProdImage = catProducts.find((p) => isPublicImageUrl(p.mainImage))?.mainImage;

    const listItemsHtml = catProducts
      .slice(0, 40)
      .map(
        (p) =>
          `<li><a href="${CANONICAL_ORIGIN}/produto/${escapeHtml(getProductCanonicalSlug(p))}">${escapeHtml(p.name)} — ${escapeHtml(formatKwanzaPlain(p.currentPrice))}</a></li>`
      )
      .join('');

    return {
      statusCode: 200,
      title: truncateText(`${catInfo.name} | Ali Sem Saída`, 60),
      description: truncateText(`${catInfo.description}. Compra online na Ali Sem Saída em Angola com entregas em Luanda.`, 158),
      canonicalUrl,
      robots: 'index, follow, max-image-preview:large, max-snippet:-1',
      ogType: 'website',
      ogImage: toAbsoluteImageUrl(firstProdImage),
      jsonLdList: [
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: `${catInfo.name} | Ali Sem Saída`,
          description: catInfo.description,
          url: canonicalUrl,
          mainEntity: {
            '@type': 'ItemList',
            numberOfItems: catProducts.length,
            itemListElement: catProducts.slice(0, 24).map((p, idx) => ({
              '@type': 'ListItem',
              position: idx + 1,
              url: `${CANONICAL_ORIGIN}/produto/${encodeURIComponent(getProductCanonicalSlug(p))}`,
              name: p.name,
            })),
          },
        },
      ],
      ssrHtml: `<main id="seo-ssr-category"><h1>${escapeHtml(catInfo.name)} — Ali Sem Saída</h1><p>${escapeHtml(catInfo.description)}</p><ul>${listItemsHtml}</ul></main>`,
    };
  }

  if (cleanPath === '/categorias') {
    const catsHtml = SEED_CATEGORIES.map(
      (c) => `<li><a href="${CANONICAL_ORIGIN}/categoria/${escapeHtml(c.id)}">${escapeHtml(c.name)}</a> — ${escapeHtml(c.description)}</li>`
    ).join('');

    return {
      statusCode: 200,
      title: 'Categorias de Produtos | Ali Sem Saída',
      description: 'Explore todas as categorias da loja online Ali Sem Saída em Angola: produtos para casa, cozinha, eletrónicos, malas, material escolar, escritório e plásticos.',
      canonicalUrl: `${CANONICAL_ORIGIN}/categorias`,
      robots: 'index, follow, max-image-preview:large',
      ogType: 'website',
      ogImage: `${CANONICAL_ORIGIN}/icon-512.png`,
      jsonLdList: [buildOrganizationSchema(), buildWebsiteSchema()],
      ssrHtml: `<main id="seo-ssr-categories"><h1>Categorias de Produtos — Ali Sem Saída</h1><ul>${catsHtml}</ul></main>`,
    };
  }

  if (cleanPath === '/sobre') {
    return {
      statusCode: 200,
      title: 'Sobre a Loja e Contactos | Ali Sem Saída',
      description: 'Conheça a Ali Sem Saída em Angola: lojas no Morro Bento e São Paulo em Luanda, horários de atendimento, entregas e contactos oficiais.',
      canonicalUrl: `${CANONICAL_ORIGIN}/sobre`,
      robots: 'index, follow',
      ogType: 'website',
      ogImage: `${CANONICAL_ORIGIN}/icon-512.png`,
      jsonLdList: [buildOrganizationSchema(), buildWebsiteSchema()],
      ssrHtml: `<main id="seo-ssr-about"><h1>Ali Sem Saída — Sobre a Loja em Angola</h1><p>${escapeHtml(STORE_META.legalName)} (NIF ${escapeHtml(STORE_META.nif)}).</p><p>Morro Bento: ${escapeHtml(STORE_META.addressMain)}.</p><p>São Paulo: ${escapeHtml(STORE_META.addressBranch)}.</p></main>`,
    };
  }

  if (cleanPath === '' || cleanPath === '/') {
    return {
      statusCode: 200,
      title: 'Ali Sem Saída | Loja Online em Angola',
      description: 'Ali Sem Saída é a sua loja online em Angola com produtos para casa, cozinha, eletrónicos, escritório e material escolar, com entregas rápidas em Luanda.',
      canonicalUrl: `${CANONICAL_ORIGIN}/`,
      robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      ogType: 'website',
      ogImage: `${CANONICAL_ORIGIN}/icon-512.png`,
      jsonLdList: [buildOrganizationSchema(), buildWebsiteSchema()],
      ssrHtml: `<main id="seo-ssr-home"><h1>Ali Sem Saída — Loja Online em Angola</h1><p>Ali Sem Saída é uma loja online independente sediada em Angola com produtos para casa, cozinha, eletrónicos, escritório e material escolar, com entregas rápidas em Luanda.</p></main>`,
    };
  }

  return {
    statusCode: 404,
    title: 'Página não encontrada | Ali Sem Saída',
    description: 'A página solicitada não foi encontrada na loja online Ali Sem Saída.',
    canonicalUrl: `${CANONICAL_ORIGIN}/`,
    robots: 'noindex, nofollow',
    ogType: 'website',
    ogImage: `${CANONICAL_ORIGIN}/icon-512.png`,
    jsonLdList: [],
    ssrHtml: `<main id="seo-ssr-404"><h1>Página não encontrada</h1><p><a href="${CANONICAL_ORIGIN}/">Ir para a página inicial da Ali Sem Saída</a></p></main>`,
  };
}

function injectSeoIntoHtml(baseHtml: string, seo: SeoRoutePayload): string {
  const jsonLdScripts = seo.jsonLdList
    .map((obj) => `<script type="application/ld+json">${safeJsonLd(obj)}</script>`)
    .join('\n    ');

  const productMeta =
    seo.ogType === 'product' && typeof seo.productPrice === 'number'
      ? `\n    <meta property="product:price:amount" content="${escapeHtml(seo.productPrice.toFixed(2))}" />\n    <meta property="product:price:currency" content="AOA" />`
      : '';

  const seoHeadBlock = `
    <title>${escapeHtml(seo.title)}</title>
    <meta name="description" content="${escapeHtml(seo.description)}" />
    <meta name="robots" content="${escapeHtml(seo.robots)}" />
    <link rel="canonical" href="${escapeHtml(seo.canonicalUrl)}" />
    <meta property="og:site_name" content="Ali Sem Saída" />
    <meta property="og:locale" content="pt_AO" />
    <meta property="og:type" content="${escapeHtml(seo.ogType)}" />
    <meta property="og:title" content="${escapeHtml(seo.title)}" />
    <meta property="og:description" content="${escapeHtml(seo.description)}" />
    <meta property="og:url" content="${escapeHtml(seo.canonicalUrl)}" />
    <meta property="og:image" content="${escapeHtml(seo.ogImage)}" />${productMeta}
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(seo.title)}" />
    <meta name="twitter:description" content="${escapeHtml(seo.description)}" />
    <meta name="twitter:image" content="${escapeHtml(seo.ogImage)}" />
    ${jsonLdScripts}
  `.trim();

  let html = baseHtml || `<!doctype html><html lang="pt-AO"><head><!-- SEO:START --><!-- SEO:END --></head><body><div id="root"></div></body></html>`;
  html = html.replace(
    /<!-- SEO:START -->[\s\S]*?<!-- SEO:END -->/i,
    `<!-- SEO:START -->\n    ${seoHeadBlock}\n    <!-- SEO:END -->`
  );
  html = html.replace(/<noscript id="seo-noscript">[\s\S]*?<\/noscript>/i, '');
  html = html.replace(
    /<div id="root">[\s\S]*?<\/div>(\s*<script|\s*<\/body>)/i,
    `<div id="root"></div>\n    <noscript id="seo-noscript">${seo.ssrHtml}</noscript>$1`
  );
  return html;
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.status(405).end('Method Not Allowed');
    return;
  }

  const rawUrl = String(req.url || '/');
  const parsed = new URL(rawUrl, CANONICAL_ORIGIN);
  const routeParam = parsed.searchParams.get('route');
  const targetPath = routeParam
    ? routeParam.startsWith('/')
      ? routeParam
      : `/${routeParam}`
    : parsed.pathname;

  const products = await fetchLiveCatalogProducts();
  const seo = resolveSeoForRoute(targetPath, parsed.searchParams, products);
  const html = injectSeoIntoHtml(INDEX_HTML_SHELL, seo);

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader(
    'Cache-Control',
    seo.robots.includes('noindex')
      ? 'no-cache, no-store, must-revalidate'
      : 'private, no-store, no-cache, must-revalidate'
  );
  if (seo.robots.includes('noindex')) {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  }

  res.status(seo.statusCode);
  if (req.method === 'HEAD') {
    res.end();
    return;
  }
  res.send(html);
}
