import { useEffect } from 'react';
import { CategoryInfo, Product, ProductCategory } from '../types';
import { CATEGORIES } from '../data/catalog';
import { STORE_CONFIG } from '../config/storeConfig';
import type { NavTab } from '../components/BottomNav';

const CANONICAL_ORIGIN = 'https://alisemsaida.com';

export function getProductCanonicalSlug(product: Pick<Product, 'id' | 'slug'>): string {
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

function toAbsoluteImageUrl(img?: string | null): string {
  if (!img || typeof img !== 'string') return `${CANONICAL_ORIGIN}/icon-512.png`;
  const trimmed = img.trim();
  if (!trimmed || trimmed.startsWith('data:')) return `${CANONICAL_ORIGIN}/icon-512.png`;
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) return trimmed;
  if (trimmed.startsWith('/')) return `${CANONICAL_ORIGIN}${trimmed}`;
  return `${CANONICAL_ORIGIN}/${trimmed}`;
}

function truncateText(text: string, maxLen = 158): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1).trimEnd()}…`;
}

function upsertMetaTag(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonicalLink(href: string) {
  let el = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function updateJsonLdScripts(schemas: Array<Record<string, unknown>>) {
  document.head
    .querySelectorAll('script[type="application/ld+json"]')
    .forEach((node) => node.remove());

  for (const schema of schemas) {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(schema);
    document.head.appendChild(script);
  }
}

function buildBrandSchemas() {
  const orgSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${CANONICAL_ORIGIN}/#organization`,
    name: 'Ali Sem Saída',
    legalName: STORE_CONFIG.legalName,
    url: `${CANONICAL_ORIGIN}/`,
    logo: `${CANONICAL_ORIGIN}/logo.png`,
    image: `${CANONICAL_ORIGIN}/icon-512.png`,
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

  const websiteSchema = {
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

  return [orgSchema, websiteSchema];
}

function isValidSafeFaviconHref(href?: string | null): href is string {
  if (!href || typeof href !== 'string') return false;
  const trimmed = href.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('data:image/')) {
    return /^data:image\/(png|jpeg|jpg|webp|gif|x-icon|vnd\.microsoft\.icon);base64,/i.test(trimmed);
  }
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function syncDynamicFavicon(customLogo?: string | null) {
  const existingCustom = document.head.querySelector('link[data-semsaida-custom-icon="true"]') as HTMLLinkElement | null;
  if (isValidSafeFaviconHref(customLogo)) {
    const el = existingCustom || document.createElement('link');
    el.setAttribute('rel', 'icon');
    el.setAttribute('data-semsaida-custom-icon', 'true');
    el.setAttribute('href', customLogo.trim());
    if (!existingCustom) {
      document.head.appendChild(el);
    }
  } else if (existingCustom) {
    existingCustom.remove();
  }
}

interface UseSeoMetadataParams {
  activeTab: NavTab;
  selectedCategory: ProductCategory | null;
  selectedProduct: Product | null;
  categories?: CategoryInfo[];
  isCheckoutOpen: boolean;
  isAdminDashboardOpen: boolean;
  isAdminLoginOpen: boolean;
  customLogo?: string | null;
}

export function useSeoMetadata({
  activeTab,
  selectedCategory,
  selectedProduct,
  categories,
  isCheckoutOpen,
  isAdminDashboardOpen,
  isAdminLoginOpen,
  customLogo,
}: UseSeoMetadataParams) {
  useEffect(() => {
    if (typeof document === 'undefined') return;
    syncDynamicFavicon(customLogo);
  }, [customLogo]);

  useEffect(() => {
    if (typeof document === 'undefined') return;

    let title = 'Ali Sem Saída | Loja Online em Angola';
    let description =
      'Ali Sem Saída é a sua loja online em Angola com produtos para casa, cozinha, eletrónicos, escritório e material escolar, com entregas rápidas em Luanda.';
    let canonical = `${CANONICAL_ORIGIN}/`;
    let robots = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
    let ogType: 'website' | 'product' = 'website';
    let ogImage = `${CANONICAL_ORIGIN}/icon-512.png`;
    const schemas: Array<Record<string, unknown>> = [];

    if (isAdminDashboardOpen || isAdminLoginOpen || isCheckoutOpen || activeTab === 'cart' || activeTab === 'search') {
      robots = 'noindex, nofollow';
      if (isAdminDashboardOpen || isAdminLoginOpen) {
        title = 'Administração | Ali Sem Saída';
      } else if (isCheckoutOpen) {
        title = 'Finalizar Encomenda | Ali Sem Saída';
      } else if (activeTab === 'cart') {
        title = 'Carrinho de Compras | Ali Sem Saída';
      } else {
        title = 'Pesquisar Produtos | Ali Sem Saída';
      }
      canonical = `${CANONICAL_ORIGIN}/`;
    } else if (selectedProduct) {
      const slug = getProductCanonicalSlug(selectedProduct);
      const isPublished = selectedProduct.status === 'ATIVO' || selectedProduct.status === 'ESGOTADO';
      canonical = `${CANONICAL_ORIGIN}/produto/${encodeURIComponent(slug)}`;
      robots = isPublished
        ? 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
        : 'noindex, nofollow';
      ogType = 'product';
      ogImage = toAbsoluteImageUrl(selectedProduct.mainImage);

      const availableCategories = categories && categories.length > 0 ? categories : CATEGORIES;
      const catInfo = availableCategories.find((c) => c.id === selectedProduct.category);
      const priceText =
        selectedProduct.currentPrice > 0
          ? `${Math.round(selectedProduct.currentPrice).toLocaleString('pt-AO')} Kz`
          : '';
      title = truncateText(`${selectedProduct.name} | Ali Sem Saída`, 65);
      description = truncateText(
        priceText
          ? `${selectedProduct.description || selectedProduct.name} Preço: ${priceText}. Loja online Ali Sem Saída em Angola com entregas em Luanda.`
          : selectedProduct.description || selectedProduct.name,
        158
      );

      const isOutOfStock = selectedProduct.stock <= 0 || selectedProduct.status === 'ESGOTADO';
      const galleryAbs = [selectedProduct.mainImage, ...(selectedProduct.gallery || [])]
        .filter(Boolean)
        .map(toAbsoluteImageUrl)
        .filter((v, i, arr) => arr.indexOf(v) === i);

      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: selectedProduct.name,
        description: selectedProduct.description || selectedProduct.name,
        image: galleryAbs.length > 0 ? galleryAbs : [ogImage],
        sku: selectedProduct.sku || selectedProduct.id,
        mpn: selectedProduct.sku || selectedProduct.id,
        category: catInfo?.name || selectedProduct.category,
        brand: {
          '@type': 'Brand',
          name: 'Ali Sem Saída',
        },
        offers: {
          '@type': 'Offer',
          url: canonical,
          priceCurrency: 'AOA',
          price: Number(selectedProduct.currentPrice).toFixed(2),
          availability: isOutOfStock
            ? 'https://schema.org/OutOfStock'
            : 'https://schema.org/InStock',
          itemCondition: 'https://schema.org/NewCondition',
          seller: {
            '@type': 'Organization',
            name: 'Ali Sem Saída',
          },
        },
      });
    } else if (activeTab === 'categories' && selectedCategory) {
      const availableCategories = categories && categories.length > 0 ? categories : CATEGORIES;
      const catInfo = availableCategories.find((c) => c.id === selectedCategory);
      if (catInfo) {
        title = truncateText(`${catInfo.name} | Ali Sem Saída`, 60);
        description = truncateText(
          `${catInfo.description}. Compra online na Ali Sem Saída em Angola com entregas em Luanda.`,
          158
        );
        canonical = `${CANONICAL_ORIGIN}/categoria/${encodeURIComponent(catInfo.id)}`;
      }
    } else if (activeTab === 'categories') {
      title = 'Categorias de Produtos | Ali Sem Saída';
      description =
        'Explore todas as categorias da loja online Ali Sem Saída em Angola: produtos para casa, cozinha, eletrónicos, malas, material escolar, escritório e plásticos.';
      canonical = `${CANONICAL_ORIGIN}/categorias`;
    } else if (activeTab === 'more') {
      title = 'Sobre a Loja e Contactos | Ali Sem Saída';
      description =
        'Conheça a Ali Sem Saída em Angola: lojas no Morro Bento e São Paulo em Luanda, horários de atendimento, entregas e contactos oficiais.';
      canonical = `${CANONICAL_ORIGIN}/sobre`;
      schemas.push(...buildBrandSchemas());
    } else {
      schemas.push(...buildBrandSchemas());
    }

    document.title = title;
    upsertMetaTag('name', 'description', description);
    upsertMetaTag('name', 'robots', robots);
    upsertCanonicalLink(canonical);
    upsertMetaTag('property', 'og:site_name', 'Ali Sem Saída');
    upsertMetaTag('property', 'og:type', ogType);
    upsertMetaTag('property', 'og:title', title);
    upsertMetaTag('property', 'og:description', description);
    upsertMetaTag('property', 'og:url', canonical);
    upsertMetaTag('property', 'og:image', ogImage);
    upsertMetaTag('name', 'twitter:card', 'summary_large_image');
    upsertMetaTag('name', 'twitter:title', title);
    upsertMetaTag('name', 'twitter:description', description);
    upsertMetaTag('name', 'twitter:image', ogImage);
    updateJsonLdScripts(schemas);
  }, [
    activeTab,
    selectedCategory,
    selectedProduct,
    isCheckoutOpen,
    isAdminDashboardOpen,
    isAdminLoginOpen,
  ]);
}
