import type { CategoryInfo, Product } from '../src/types';
import { CATEGORIES, PRODUCTS_CATALOG } from '../src/data/catalog';
import { STORE_CONFIG } from '../src/config/storeConfig';

export const CANONICAL_ORIGIN = 'https://alisemsaida.com';

export function getProductCanonicalSlug(product: Pick<Product, 'id' | 'slug'>): string {
  const raw = (product.slug || product.id || '').trim();
  return raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\-_]+/g, '-')
    .replace(/^-+|-+$/g, '') || product.id;
}

export function isProductIndexable(product: Product): boolean {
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
    (trimmed.startsWith('https://') || trimmed.startsWith('http://') || trimmed.startsWith('/uploads/') || trimmed.startsWith('/assets/')) &&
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

export function buildSitemapXml(
  products: Product[],
  categories: CategoryInfo[] = CATEGORIES,
  origin: string = CANONICAL_ORIGIN
): string {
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

  // 1. Core public pages
  pushUrl({
    loc: `${origin}/`,
    lastmod: today,
    changefreq: 'daily',
    priority: '1.0',
  });
  pushUrl({
    loc: `${origin}/categorias`,
    lastmod: today,
    changefreq: 'daily',
    priority: '0.9',
  });
  pushUrl({
    loc: `${origin}/sobre`,
    lastmod: today,
    changefreq: 'weekly',
    priority: '0.7',
  });

  // 2. Public category pages
  for (const cat of categories) {
    pushUrl({
      loc: `${origin}/categoria/${encodeURIComponent(cat.id)}`,
      lastmod: today,
      changefreq: 'daily',
      priority: '0.85',
    });
  }

  // 3. Published products only (exclude INATIVO and RASCUNHO)
  for (const p of products) {
    if (!isProductIndexable(p)) continue;
    const slug = getProductCanonicalSlug(p);
    pushUrl({
      loc: `${origin}/produto/${encodeURIComponent(slug)}`,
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

function buildOrganizationSchema(origin: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${origin}/#organization`,
    name: 'Ali Sem Saída',
    legalName: STORE_CONFIG.legalName,
    url: `${origin}/`,
    logo: `${origin}/logo.png`,
    image: `${origin}/icon-512.png`,
    telephone: STORE_CONFIG.phonePrimary,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Morro Bento, em frente ao Hotel Fleuma',
      addressLocality: 'Luanda',
      addressCountry: 'AO',
    },
    sameAs: [
      STORE_CONFIG.instagramUrl,
      STORE_CONFIG.tiktokUrl,
      STORE_CONFIG.facebookUrl,
      STORE_CONFIG.youtubeUrl,
    ].filter(Boolean),
  };
}

function buildWebsiteSchema(origin: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${origin}/#website`,
    name: 'Ali Sem Saída',
    url: `${origin}/`,
    inLanguage: 'pt-AO',
    publisher: {
      '@id': `${origin}/#organization`,
    },
  };
}

export function resolveSeoForPath(
  rawPathname: string,
  searchParams: URLSearchParams,
  products: Product[] = PRODUCTS_CATALOG,
  categories: CategoryInfo[] = CATEGORIES,
  origin: string = CANONICAL_ORIGIN
): SeoRoutePayload {
  const cleanPath = rawPathname !== '/' ? rawPathname.replace(/\/+$/, '') : '/';
  const publishedProducts = products.filter(isProductIndexable);

  // Tracking query params (?track=, ?rastreio=, ?pedido=) -> private, noindex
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
      canonicalUrl: `${origin}/`,
      robots: 'noindex, nofollow',
      ogType: 'website',
      ogImage: `${origin}/icon-512.png`,
      jsonLdList: [],
      ssrHtml: `<main><h1>${escapeHtml(title)}</h1><p><a href="${origin}/">Voltar à loja Ali Sem Saída</a></p></main>`,
    };
  }

  // 1. Product Detail Route: /produto/:slug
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
        canonicalUrl: `${origin}/`,
        robots: 'noindex, nofollow',
        ogType: 'website',
        ogImage: `${origin}/icon-512.png`,
        jsonLdList: [],
        ssrHtml: `<main><h1>Produto não encontrado</h1><p>Este artigo não existe ou já não se encontra publicado.</p><p><a href="${origin}/">Ver catálogo completo da Ali Sem Saída</a></p></main>`,
      };
    }

    const canonicalSlug = getProductCanonicalSlug(product);
    const canonicalUrl = `${origin}/produto/${encodeURIComponent(canonicalSlug)}`;
    const catInfo = categories.find((c) => c.id === product.category);
    const ogImage = toAbsoluteImageUrl(product.mainImage);
    const isOutOfStock = product.stock <= 0 || product.status === 'ESGOTADO';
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
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Início',
          item: `${origin}/`,
        },
        ...(catInfo
          ? [
              {
                '@type': 'ListItem',
                position: 2,
                name: catInfo.name,
                item: `${origin}/categoria/${encodeURIComponent(catInfo.id)}`,
              },
            ]
          : []),
        {
          '@type': 'ListItem',
          position: catInfo ? 3 : 2,
          name: product.name,
          item: canonicalUrl,
        },
      ],
    };

    const featuresHtml = (product.features || [])
      .slice(0, 8)
      .map((f) => `<li>${escapeHtml(f)}</li>`)
      .join('');

    const ssrHtml = `
      <main id="seo-ssr-product">
        <nav aria-label="Breadcrumb">
          <a href="${origin}/">Início</a>
          ${catInfo ? ` / <a href="${origin}/categoria/${escapeHtml(catInfo.id)}">${escapeHtml(catInfo.name)}</a>` : ''}
          / <span>${escapeHtml(product.name)}</span>
        </nav>
        <article>
          <h1>${escapeHtml(product.name)}</h1>
          <img src="${escapeHtml(ogImage)}" alt="${escapeHtml(product.name)}" width="600" height="600" />
          <p><strong>Preço:</strong> ${escapeHtml(priceText)}</p>
          <p><strong>Disponibilidade:</strong> ${isOutOfStock ? 'Esgotado' : `Em stock (${product.stock} unidades)`}</p>
          ${product.sku ? `<p><strong>Referência / SKU:</strong> ${escapeHtml(product.sku)}</p>` : ''}
          <p>${escapeHtml(product.description || '')}</p>
          ${featuresHtml ? `<ul>${featuresHtml}</ul>` : ''}
          <p>Vendido por ${escapeHtml(STORE_CONFIG.legalName)} — Luanda, Angola. Contacto oficial: ${escapeHtml(STORE_CONFIG.phonePrimary)}.</p>
        </article>
      </main>
    `.trim();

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

  // 2. Category Detail Route: /categoria/:id
  if (cleanPath.startsWith('/categoria/')) {
    const catId = decodeURIComponent(cleanPath.slice('/categoria/'.length)).trim();
    const catInfo = categories.find((c) => c.id === catId);

    if (!catInfo) {
      return {
        statusCode: 404,
        title: 'Categoria não encontrada | Ali Sem Saída',
        description: 'A categoria solicitada não existe na loja online Ali Sem Saída.',
        canonicalUrl: `${origin}/categorias`,
        robots: 'noindex, nofollow',
        ogType: 'website',
        ogImage: `${origin}/icon-512.png`,
        jsonLdList: [],
        ssrHtml: `<main><h1>Categoria não encontrada</h1><p><a href="${origin}/categorias">Ver todas as categorias</a></p></main>`,
      };
    }

    const catProducts = publishedProducts.filter((p) => p.category === catInfo.id);
    const canonicalUrl = `${origin}/categoria/${encodeURIComponent(catInfo.id)}`;
    const firstProdImage = catProducts.find((p) => isPublicXmlImageUrl(p.mainImage))?.mainImage;

    const itemListSchema = {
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
          url: `${origin}/produto/${encodeURIComponent(getProductCanonicalSlug(p))}`,
          name: p.name,
        })),
      },
    };

    const listItemsHtml = catProducts
      .slice(0, 40)
      .map(
        (p) =>
          `<li><a href="${origin}/produto/${escapeHtml(getProductCanonicalSlug(p))}">${escapeHtml(p.name)} — ${escapeHtml(formatKwanzaPlain(p.currentPrice))}</a></li>`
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
      jsonLdList: [itemListSchema],
      ssrHtml: `<main id="seo-ssr-category"><h1>${escapeHtml(catInfo.name)} — Ali Sem Saída</h1><p>${escapeHtml(catInfo.description)}</p><ul>${listItemsHtml}</ul></main>`,
    };
  }

  // 3. All Categories Index: /categorias
  if (cleanPath === '/categorias') {
    const canonicalUrl = `${origin}/categorias`;
    const catsHtml = categories
      .map(
        (c) =>
          `<li><a href="${origin}/categoria/${escapeHtml(c.id)}">${escapeHtml(c.name)}</a> — ${escapeHtml(c.description)}</li>`
      )
      .join('');

    return {
      statusCode: 200,
      title: 'Categorias de Produtos | Ali Sem Saída',
      description: 'Explore todas as categorias da loja online Ali Sem Saída em Angola: produtos para casa, cozinha, eletrónicos, malas, material escolar, escritório e plásticos.',
      canonicalUrl,
      robots: 'index, follow, max-image-preview:large',
      ogType: 'website',
      ogImage: `${origin}/icon-512.png`,
      jsonLdList: [
        buildOrganizationSchema(origin),
        buildWebsiteSchema(origin),
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'Categorias | Ali Sem Saída',
          url: canonicalUrl,
        },
      ],
      ssrHtml: `<main id="seo-ssr-categories"><h1>Categorias de Produtos — Ali Sem Saída</h1><ul>${catsHtml}</ul></main>`,
    };
  }

  // 4. Institutional / Stores Page: /sobre
  if (cleanPath === '/sobre') {
    const canonicalUrl = `${origin}/sobre`;
    return {
      statusCode: 200,
      title: 'Sobre a Loja e Contactos | Ali Sem Saída',
      description: 'Conheça a Ali Sem Saída em Angola: lojas no Morro Bento e São Paulo em Luanda, horários de atendimento, entregas e contactos oficiais.',
      canonicalUrl,
      robots: 'index, follow',
      ogType: 'website',
      ogImage: `${origin}/icon-512.png`,
      jsonLdList: [buildOrganizationSchema(origin), buildWebsiteSchema(origin)],
      ssrHtml: `<main id="seo-ssr-about"><h1>Ali Sem Saída — Sobre a Loja em Angola</h1><p>${escapeHtml(STORE_CONFIG.legalName)} (NIF ${escapeHtml(STORE_CONFIG.nif)}).</p><p>Morro Bento: ${escapeHtml(STORE_CONFIG.addressMain)}.</p><p>São Paulo: ${escapeHtml(STORE_CONFIG.addressBranch)}.</p></main>`,
    };
  }

  // 5. Home Page: /
  if (cleanPath === '' || cleanPath === '/') {
    const canonicalUrl = `${origin}/`;
    const catsLinks = categories
      .map((c) => `<li><a href="${origin}/categoria/${escapeHtml(c.id)}">${escapeHtml(c.name)}</a></li>`)
      .join('');
    const featuredLinks = publishedProducts
      .slice(0, 30)
      .map(
        (p) =>
          `<li><a href="${origin}/produto/${escapeHtml(getProductCanonicalSlug(p))}">${escapeHtml(p.name)} — ${escapeHtml(formatKwanzaPlain(p.currentPrice))}</a></li>`
      )
      .join('');

    return {
      statusCode: 200,
      title: 'Ali Sem Saída | Loja Online em Angola',
      description: 'Ali Sem Saída é a sua loja online em Angola com produtos para casa, cozinha, eletrónicos, escritório e material escolar, com entregas rápidas em Luanda.',
      canonicalUrl,
      robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      ogType: 'website',
      ogImage: `${origin}/icon-512.png`,
      jsonLdList: [buildOrganizationSchema(origin), buildWebsiteSchema(origin)],
      ssrHtml: `<main id="seo-ssr-home"><h1>Ali Sem Saída — Loja Online em Angola</h1><p>Ali Sem Saída é uma loja online independente sediada em Angola com produtos para casa, cozinha, eletrónicos, escritório e material escolar, com entregas rápidas em Luanda.</p><section><h2>Categorias</h2><ul>${catsLinks}</ul></section><section><h2>Artigos em Destaque</h2><ul>${featuredLinks}</ul></section></main>`,
    };
  }

  // 6. Unknown Path -> True 404 (prevents Soft-404 indexing)
  return {
    statusCode: 404,
    title: 'Página não encontrada | Ali Sem Saída',
    description: 'A página solicitada não foi encontrada na loja online Ali Sem Saída.',
    canonicalUrl: `${origin}/`,
    robots: 'noindex, nofollow',
    ogType: 'website',
    ogImage: `${origin}/icon-512.png`,
    jsonLdList: [],
    ssrHtml: `<main id="seo-ssr-404"><h1>Página não encontrada</h1><p><a href="${origin}/">Ir para a página inicial da Ali Sem Saída</a></p></main>`,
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
  // Remove static default title/description/og tags between SEO markers or standard tags
  html = html.replace(/<!-- SEO:START -->[\s\S]*?<!-- SEO:END -->/i, `<!-- SEO:START -->\n    ${seoHeadBlock}\n    <!-- SEO:END -->`);

  // Fallback if markers aren't present
  if (!html.includes('<!-- SEO:START -->')) {
    html = html
      .replace(/<title>[\s\S]*?<\/title>/i, '')
      .replace(/<meta[^>]+name=["']description["'][^>]*>/i, '')
      .replace(/<meta[^>]+property=["']og:[^"']+["'][^>]*>/gi, '')
      .replace('</head>', `    ${seoHeadBlock}\n  </head>`);
  }

  // Populate initial semantic HTML inside <div id="root">...</div> so crawlers without JS see real content
  html = html.replace(/<div id="root">[\s\S]*?<\/div>(\s*<script|\s*<\/body>)/i, `<div id="root">${seo.ssrHtml}</div>$1`);

  return html;
}
