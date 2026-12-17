import firebaseConfig from '../firebase-applet-config.json';
import { SEED_CATEGORIES, SEED_PRODUCTS, STORE_META } from './_seo-data';

export const CANONICAL_ORIGIN = 'https://alisemsaida.com';

export interface SeoProduct {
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

export async function fetchLiveCatalogProducts(): Promise<SeoProduct[]> {
  const byId = new Map<string, SeoProduct>();
  for (const p of SEED_PRODUCTS) {
    byId.set(p.id, { ...p });
  }

  try {
    const projectId = firebaseConfig.projectId;
    const dbId = firebaseConfig.firestoreDatabaseId || '(default)';
    const endpoint = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
      projectId
    )}/databases/${encodeURIComponent(dbId)}/documents/products?pageSize=300`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    try {
      const res = await fetch(endpoint, { signal: controller.signal });
      if (res.ok) {
        const json: any = await res.json();
        const docs = Array.isArray(json?.documents) ? json.documents : [];
        for (const doc of docs) {
          const decoded = decodeFirestoreValue({ mapValue: { fields: doc?.fields || {} } });
          if (decoded && decoded.name) {
            const docId = decoded.id || String(doc.name || '').split('/').pop() || '';
            if (docId) {
              byId.set(docId, {
                ...decoded,
                id: docId,
                currentPrice: Number(decoded.currentPrice) || 0,
                stock: decoded.stock !== undefined ? Number(decoded.stock) : 0,
                status: String(decoded.status || 'ATIVO'),
              });
            }
          }
        }
      }
    } finally {
      clearTimeout(timer);
    }
  } catch {
    // Graceful fallback to build-time seed catalog
  }

  return Array.from(byId.values());
}

export function getProductCanonicalSlug(product: Pick<SeoProduct, 'id' | 'slug'>): string {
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

export function isProductIndexable(product: SeoProduct): boolean {
  return product.status === 'ATIVO' || product.status === 'ESGOTADO';
}

export function escapeHtml(str: unknown): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function escapeXml(str: unknown): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
}

export function toAbsoluteImageUrl(img?: string | null): string {
  if (!img || typeof img !== 'string') return `${CANONICAL_ORIGIN}/icon-512.png`;
  const trimmed = img.trim();
  if (!trimmed || trimmed.startsWith('data:')) {
    return `${CANONICAL_ORIGIN}/icon-512.png`;
  }
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return trimmed;
  }
  if (trimmed.startsWith('/')) {
    return `${CANONICAL_ORIGIN}${trimmed}`;
  }
  return `${CANONICAL_ORIGIN}/${trimmed}`;
}

export function isPublicXmlImageUrl(img?: string | null): boolean {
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

function normalizeLastMod(raw?: string): string {
  if (!raw) return new Date().toISOString().split('T')[0];
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return new Date().toISOString().split('T')[0];
  return d.toISOString().split('T')[0];
}

export function buildSitemapXml(products: SeoProduct[]): string {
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
    if (!isProductIndexable(p)) continue;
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

export interface SeoRoutePayload {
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
    '@type': 'Store',
    name: 'Ali Sem Saída',
    legalName: STORE_META.legalName,
    url: `${CANONICAL_ORIGIN}/`,
    logo: `${CANONICAL_ORIGIN}/logo.png`,
    image: `${CANONICAL_ORIGIN}/icon-512.png`,
    telephone: STORE_META.phonePrimary,
    priceRange: 'Kz',
    currenciesAccepted: 'AOA',
    paymentAccepted: 'Cash, TPA, Multicaixa Express, Bank Transfer',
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

export function resolveSeoForRoute(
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
    const title = truncateText(`${product.name} | Ali Sem Saída Luanda`, 65);
    const descBase = product.description || `${product.name} disponível na Ali Sem Saída em Luanda, Angola.`;
    const description = truncateText(
      priceText ? `${descBase} Preço: ${priceText}. Entregas em Luanda.` : descBase,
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
          name: STORE_META.legalName,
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
    const firstProdImage = catProducts.find((p) => isPublicXmlImageUrl(p.mainImage))?.mainImage;

    const listItemsHtml = catProducts
      .slice(0, 40)
      .map(
        (p) =>
          `<li><a href="${CANONICAL_ORIGIN}/produto/${escapeHtml(getProductCanonicalSlug(p))}">${escapeHtml(p.name)} — ${escapeHtml(formatKwanzaPlain(p.currentPrice))}</a></li>`
      )
      .join('');

    return {
      statusCode: 200,
      title: truncateText(`${catInfo.name} em Luanda | Ali Sem Saída`, 60),
      description: truncateText(`${catInfo.description}. Compra online com entrega em Luanda na Ali Sem Saída.`, 158),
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
      ssrHtml: `<main id="seo-ssr-category"><h1>${escapeHtml(catInfo.name)}</h1><p>${escapeHtml(catInfo.description)}</p><ul>${listItemsHtml}</ul></main>`,
    };
  }

  if (cleanPath === '/categorias') {
    const catsHtml = SEED_CATEGORIES.map(
      (c) => `<li><a href="${CANONICAL_ORIGIN}/categoria/${escapeHtml(c.id)}">${escapeHtml(c.name)}</a> — ${escapeHtml(c.description)}</li>`
    ).join('');

    return {
      statusCode: 200,
      title: 'Categorias de Produtos | Ali Sem Saída Luanda',
      description: 'Explore todas as categorias da Ali Sem Saída: eletrodomésticos, utensílios de cozinha, eletrónicos, malas, material escolar, escritório e plásticos.',
      canonicalUrl: `${CANONICAL_ORIGIN}/categorias`,
      robots: 'index, follow, max-image-preview:large',
      ogType: 'website',
      ogImage: `${CANONICAL_ORIGIN}/icon-512.png`,
      jsonLdList: [buildOrganizationSchema()],
      ssrHtml: `<main id="seo-ssr-categories"><h1>Categorias Ali Sem Saída Luanda</h1><ul>${catsHtml}</ul></main>`,
    };
  }

  if (cleanPath === '/sobre') {
    return {
      statusCode: 200,
      title: 'Sobre a Loja & Contactos em Luanda | Ali Sem Saída',
      description: 'Conheça as lojas físicas da Ali Sem Saída no Morro Bento e São Paulo em Luanda, horários de atendimento, entregas ao domicílio e contactos oficiais.',
      canonicalUrl: `${CANONICAL_ORIGIN}/sobre`,
      robots: 'index, follow',
      ogType: 'website',
      ogImage: `${CANONICAL_ORIGIN}/icon-512.png`,
      jsonLdList: [buildOrganizationSchema()],
      ssrHtml: `<main id="seo-ssr-about"><h1>Sobre a Ali Sem Saída — Luanda, Angola</h1><p>${escapeHtml(STORE_META.legalName)} (NIF ${escapeHtml(STORE_META.nif)}).</p><p>Morro Bento: ${escapeHtml(STORE_META.addressMain)}.</p><p>São Paulo: ${escapeHtml(STORE_META.addressBranch)}.</p></main>`,
    };
  }

  if (cleanPath === '' || cleanPath === '/') {
    return {
      statusCode: 200,
      title: 'Ali Sem Saída – Loja Online em Luanda, Angola',
      description: 'Compre eletrodomésticos, utensílios de cozinha, eletrónicos, material escolar, escritório e utilidades na Ali Sem Saída com entregas rápidas em Luanda.',
      canonicalUrl: `${CANONICAL_ORIGIN}/`,
      robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      ogType: 'website',
      ogImage: `${CANONICAL_ORIGIN}/icon-512.png`,
      jsonLdList: [
        buildOrganizationSchema(),
        {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: 'Ali Sem Saída',
          url: `${CANONICAL_ORIGIN}/`,
          inLanguage: 'pt-AO',
        },
      ],
      ssrHtml: `<main id="seo-ssr-home"><h1>Ali Sem Saída – Loja Online em Luanda, Angola</h1></main>`,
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

export function injectSeoIntoHtml(baseHtml: string, seo: SeoRoutePayload): string {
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

  let html = baseHtml;
  html = html.replace(
    /<!-- SEO:START -->[\s\S]*?<!-- SEO:END -->/i,
    `<!-- SEO:START -->\n    ${seoHeadBlock}\n    <!-- SEO:END -->`
  );
  html = html.replace(/<div id="root">[\s\S]*?<\/div>\s*<script/i, `<div id="root">${seo.ssrHtml}</div>\n    <script`);
  return html;
}
