import type { Campaign, DeliveryZone, Product } from '../src/types';

/**
 * High-concurrency AI optimization layer designed to comfortably serve 50,000+ visitors:
 * 1. LRU/TTL Response Cache (instant <2ms replies for repeated standalone FAQ questions)
 * 2. In-flight Request Coalescing (simultaneous identical standalone questions share 1 Gemini call)
 * 3. Concurrency Semaphore (protects upstream Gemini API from overload spikes)
 * 4. Automatic cache invalidation whenever Admin updates products, prices, campaigns, or delivery zones
 */

interface CacheEntry {
  answer: string;
  source: string;
  expiresAt: number;
}

const MAX_CACHE_ENTRIES = 2500;
const GENERAL_TTL_MS = 10 * 60 * 1000; // 10 minutes
const PRODUCT_TTL_MS = 5 * 60 * 1000; // 5 minutes
const MAX_CONCURRENT_GEMINI_CALLS = 24;

const responseCache = new Map<string, CacheEntry>();
const inFlightRequests = new Map<string, Promise<{ answer: string; source: string }>>();

let activeGeminiCalls = 0;

export function normalizeQueryKey(
  question: string,
  productName?: string,
  sku?: string
): string {
  const qNorm = question
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const pNorm = (sku || productName || 'general').toLowerCase().trim();
  return `${pNorm}::${qNorm}`;
}

export function getCachedAiResponse(key: string): { answer: string; source: string } | null {
  const entry = responseCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    responseCache.delete(key);
    return null;
  }
  responseCache.delete(key);
  responseCache.set(key, entry);
  return { answer: entry.answer, source: `${entry.source} (cache)` };
}

export function setCachedAiResponse(
  key: string,
  answer: string,
  source: string,
  isProductSpecific: boolean
): void {
  if (!answer || answer.length < 15) return;
  if (responseCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = responseCache.keys().next().value;
    if (oldestKey) responseCache.delete(oldestKey);
  }
  responseCache.set(key, {
    answer,
    source,
    expiresAt: Date.now() + (isProductSpecific ? PRODUCT_TTL_MS : GENERAL_TTL_MS),
  });
}

export function invalidateAiCache(): void {
  responseCache.clear();
}

export async function runWithCoalescingAndLimit(
  cacheKey: string,
  canUseCache: boolean,
  isProductSpecific: boolean,
  producer: () => Promise<{ answer: string; source: string }>,
  fallback: () => { answer: string; source: string }
): Promise<{ answer: string; source: string }> {
  if (canUseCache) {
    const cached = getCachedAiResponse(cacheKey);
    if (cached) return cached;

    const existingInFlight = inFlightRequests.get(cacheKey);
    if (existingInFlight) {
      return existingInFlight;
    }
  }

  if (activeGeminiCalls >= MAX_CONCURRENT_GEMINI_CALLS) {
    return fallback();
  }

  activeGeminiCalls += 1;
  const promise = (async () => {
    try {
      const result = await producer();
      if (canUseCache && result.answer) {
        setCachedAiResponse(cacheKey, result.answer, result.source, isProductSpecific);
      }
      return result;
    } catch {
      return fallback();
    } finally {
      activeGeminiCalls = Math.max(0, activeGeminiCalls - 1);
      if (canUseCache) {
        inFlightRequests.delete(cacheKey);
      }
    }
  })();

  if (canUseCache) {
    inFlightRequests.set(cacheKey, promise);
  }

  return promise;
}

/**
 * Builds the COMPLETE real-time store context (all active products, active campaigns,
 * and delivery zones) so Gemini can reason across the entire catalog, compare prices,
 * recommend items by budget or need, and accurately confirm availability ("tem ou não tem").
 */
export function buildLiveCatalogContext(
  products: Product[],
  deliveryZones: DeliveryZone[],
  campaigns: Campaign[] = [],
  query: string = ''
): string {
  const activeProducts = products.filter(
    (p) => p.status !== 'INATIVO' && p.status !== 'RASCUNHO'
  );

  const normalizedQuery = query
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  const tokens = normalizedQuery.split(/[\s,?.!;:()]+/).filter((t) => t.length >= 3);

  const matched =
    tokens.length === 0
      ? []
      : activeProducts
          .filter((p) => {
            const hay = `${p.name} ${p.sku} ${p.category} ${p.description} ${(p.features || []).join(' ')}`
              .toLowerCase()
              .normalize('NFD')
              .replace(/[\u0300-\u036f]/g, '');
            return tokens.some((token) => hay.includes(token));
          })
          .slice(0, 8);

  const groupedByCategory = new Map<string, Product[]>();
  for (const p of activeProducts) {
    const list = groupedByCategory.get(p.category) || [];
    list.push(p);
    groupedByCategory.set(p.category, list);
  }

  const catalogLines: string[] = [];
  for (const [category, items] of groupedByCategory.entries()) {
    catalogLines.push(`\nCategoria [${category}]:`);
    for (const p of items) {
      const promoInfo =
        p.originalPrice > p.currentPrice
          ? ` (antes ${p.originalPrice.toLocaleString('pt-AO')} Kz)`
          : '';
      const stockInfo =
        p.status === 'ESGOTADO' || p.stock <= 0 ? 'ESGOTADO' : `${p.stock} un.`;
      catalogLines.push(
        `- ${p.name} | ${p.currentPrice.toLocaleString('pt-AO')} Kz${promoInfo} | Stock: ${stockInfo} | SKU: ${p.sku}`
      );
    }
  }

  const activeZones = deliveryZones
    .filter((z) => z.status === 'ATIVO')
    .map((z) => `- ${z.name}: ${z.fee.toLocaleString('pt-AO')} Kz (${z.estimatedTime})`)
    .join('\n');

  const activeCampaigns = campaigns
    .filter((c) => c.isActive)
    .map(
      (c) =>
        `- [${c.season}] ${c.title}: ${c.marqueeText}` +
        (c.mediaType === 'image' ? ' (com flyer)' : c.mediaType === 'video' ? ' (com vídeo)' : '')
    )
    .join('\n');

  let section = '';

  if (activeCampaigns) {
    section += `\n\nCAMPANHAS E PROMOÇÕES ATIVAS AGORA NA LOJA:\n${activeCampaigns}`;
  } else {
    section += `\n\nCAMPANHAS E PROMOÇÕES ATIVAS AGORA: Nenhuma campanha sazonal especial ativa no momento (os descontos normais do catálogo continuam válidos).`;
  }

  if (matched.length > 0) {
    section +=
      '\n\nDETALHES DOS ARTIGOS MAIS RELEVANTES PARA ESTA CONVERSA:\n' +
      matched
        .map(
          (p) =>
            `- ${p.name} (${p.sku}): ${p.currentPrice.toLocaleString('pt-AO')} Kz` +
            (p.originalPrice > p.currentPrice
              ? ` (antes ${p.originalPrice.toLocaleString('pt-AO')} Kz)`
              : '') +
            ` | Stock: ${p.stock} un. | ${p.description}` +
            (p.features?.length ? ` | Características: ${p.features.slice(0, 4).join(', ')}` : '')
        )
        .join('\n');
  }

  section += `\n\nCATÁLOGO COMPLETO EM TEMPO REAL (${activeProducts.length} artigos ativos):${catalogLines.join('\n')}`;

  if (activeZones) {
    section += `\n\nTAXAS E PRAZOS DE ENTREGA EM LUANDA (EM TEMPO REAL):\n${activeZones}`;
  }

  return section;
}

export function getAiScalabilityStats() {
  return {
    cacheEntries: responseCache.size,
    maxCacheEntries: MAX_CACHE_ENTRIES,
    inFlightCoalesced: inFlightRequests.size,
    activeGeminiCalls,
    maxConcurrentGeminiCalls: MAX_CONCURRENT_GEMINI_CALLS,
  };
}
