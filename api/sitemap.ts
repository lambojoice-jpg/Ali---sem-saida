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
const SEED_PRODUCTS: SitemapProduct[] = [{"id":"prod-fogao-4bocas-inox","name":"Fogão 4 Bocas Inox com Forno Grill","slug":"fogao-4-bocas-inox-grill","status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1588854337236-6889d631faa8?w=800&q=80&auto=format&fit=crop","isFeatured":true,"isPromo":true,"createdAt":"2026-01-15","updatedAt":"2026-02-28"},{"id":"prod-microondas-digital-25l","name":"Micro-ondas Digital 25L Espelhado","slug":"micro-ondas-digital-25l-espelhado","status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1574269909862-7e1d70bb8078?w=800&q=80&auto=format&fit=crop","isFeatured":true,"isPromo":true,"createdAt":"2026-01-18","updatedAt":"2026-02-20"},{"id":"prod-geleira-duplex-frostfree","name":"Geleira Duplex Frost Free 380L Inox","slug":"geleira-duplex-frost-free-380l-inox","status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1584992236310-6edddc08acff?w=800&q=80&auto=format&fit=crop","isFeatured":false,"isPromo":false,"createdAt":"2026-02-01","updatedAt":"2026-03-01"},{"id":"prod-maquina-lavar-8kg","name":"Máquina de Lavar Automática 8kg Rápida","slug":"maquina-lavar-automatica-8kg","status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?w=800&q=80&auto=format&fit=crop","isFeatured":false,"isPromo":false,"createdAt":"2026-01-10","updatedAt":"2026-02-15"},{"id":"prod-smart-tv-43-4k-uhd","name":"Smart TV LED 43\" 4K UHD Wi-Fi Bluetooth","slug":"smart-tv-led-43-4k-uhd-wifi","status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=800&q=80&auto=format&fit=crop","isFeatured":true,"isPromo":false,"createdAt":"2026-02-05","updatedAt":"2026-03-01"},{"id":"prod-ar-condicionado-12000-inverter","name":"Ar-Condicionado Split 12.000 BTUs Inverter","slug":"ar-condicionado-split-12000-btus-inverter","status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=800&q=80&auto=format&fit=crop","isFeatured":true,"isPromo":true,"createdAt":"2026-02-15","updatedAt":"2026-03-02"},{"id":"prod-jogo-panelas-granito-7pcs","name":"Jogo de Panelas Granito Antiaderente 7 Peças","slug":"jogo-panelas-granito-antiaderente-7-pecas","status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1584990347449-39908cfd5a7d?w=800&q=80&auto=format&fit=crop","isFeatured":true,"isPromo":true,"createdAt":"2026-01-20","updatedAt":"2026-03-02"},{"id":"prod-liquidificador-inox-potente","name":"Liquidificador Turbo Inox 1200W Copo Vidro","slug":"liquidificador-turbo-inox-1200w-vidro","status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1570222094114-d054a817e56b?w=800&q=80&auto=format&fit=crop","isFeatured":true,"isPromo":true,"createdAt":"2026-02-05","updatedAt":"2026-03-01"},{"id":"prod-jogo-tacas-cristal-6pcs","name":"Jogo de Taças em Cristal Borda Dourada 6 Peças","slug":"jogo-tacas-cristal-borda-dourada-6-pecas","status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=800&q=80&auto=format&fit=crop","isFeatured":false,"isPromo":false,"createdAt":"2026-02-12","updatedAt":"2026-02-28"},{"id":"prod-conjunto-facas-chef-6pcs","name":"Conjunto de Facas Chef 6 Peças Aço Preto Antiaderente","slug":"conjunto-facas-chef-6-pecas-aco-preto","status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1593618998160-e34014e67546?w=800&q=80&auto=format&fit=crop","isFeatured":true,"isPromo":true,"createdAt":"2026-02-18","updatedAt":"2026-03-02"},{"id":"prod-batedeira-planetaria-5l","name":"Batedeira Planetária Profissional 5 Litros 1000W","slug":"batedeira-planetaria-profissional-5l","status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1594385208974-2e75f8d7bb48?w=800&q=80&auto=format&fit=crop","isFeatured":false,"isPromo":false,"createdAt":"2026-02-10","updatedAt":"2026-03-01"},{"id":"prod-chaleira-eletrica-inox-2l","name":"Chaleira Elétrica Rápida 2L Aço Inox 1500W","slug":"chaleira-eletrica-rapida-2l-inox","status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=800&q=80&auto=format&fit=crop","isFeatured":false,"isPromo":true,"createdAt":"2026-02-22","updatedAt":"2026-03-02"},{"id":"prod-coluna-bluetooth-potente-bass","name":"Coluna Bluetooth Portátil Alta Potência Bass","slug":"coluna-bluetooth-portatil-alta-potencia-bass","status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800&q=80&auto=format&fit=crop","isFeatured":true,"isPromo":true,"createdAt":"2026-02-10","updatedAt":"2026-03-02"},{"id":"prod-fones-sem-fio-anc-bluetooth","name":"Fones de Ouvido Sem Fio TWS com Cancelamento de Ruído","slug":"fones-ouvido-sem-fio-tws-anc","status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&q=80&auto=format&fit=crop","isFeatured":true,"isPromo":true,"createdAt":"2026-01-25","updatedAt":"2026-03-01"},{"id":"prod-ringlight-12pol-tripe-profissional","name":"Ring Light 12 Polegadas com Tripé de 2.1m e Suporte","slug":"ring-light-12-polegadas-tripe-profissional","status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&q=80&auto=format&fit=crop","isFeatured":false,"isPromo":true,"createdAt":"2026-02-08","updatedAt":"2026-03-01"},{"id":"prod-powerbank-30000mah-fastcharge","name":"Power Bank 30.000mAh Carregamento Rápido 22.5W","slug":"power-bank-30000mah-carregamento-rapido","status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1609592424369-0268ecf91a5e?w=800&q=80&auto=format&fit=crop","isFeatured":true,"isPromo":false,"createdAt":"2026-01-30","updatedAt":"2026-03-02"},{"id":"prod-maquina-cortar-cabelo-vintage-t9","name":"Máquina de Cortar Cabelo e Barba Vintage T9 Dragão","slug":"maquina-cortar-cabelo-barba-vintage-t9","status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1621607512214-68297480165e?w=800&q=80&auto=format&fit=crop","isFeatured":true,"isPromo":true,"createdAt":"2026-02-14","updatedAt":"2026-03-02"},{"id":"prod-smartwatch-sport-waterproof","name":"Smartwatch Fitness com Monitor Cardíaco e Chamadas Bluetooth","slug":"smartwatch-fitness-monitor-cardiaco-chamadas","status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=800&q=80&auto=format&fit=crop","isFeatured":true,"isPromo":true,"createdAt":"2026-02-20","updatedAt":"2026-03-02"},{"id":"prod-headset-gamer-rgb-surround","name":"Headset Gamer Surround 7.1 com Microfone e LED RGB","slug":"headset-gamer-surround-7-1-rgb","status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=800&q=80&auto=format&fit=crop","isFeatured":false,"isPromo":false,"createdAt":"2026-02-17","updatedAt":"2026-03-01"},{"id":"prod-mochila-executiva-impermeavel-usb","name":"Mochila Executiva Impermeável Antifurto com USB","slug":"mochila-executiva-impermeavel-antifurto-usb","status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80&auto=format&fit=crop","isFeatured":true,"isPromo":false,"createdAt":"2026-01-22","updatedAt":"2026-03-01"},{"id":"prod-mala-viagem-fibra-rodas-360","name":"Mala de Viagem Rígida em ABS com Rodas 360° Média","slug":"mala-viagem-rigida-abs-rodas-360-media","status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1565026057447-bc90a3dceb87?w=800&q=80&auto=format&fit=crop","isFeatured":true,"isPromo":true,"createdAt":"2026-02-04","updatedAt":"2026-03-02"},{"id":"prod-pasta-executiva-couro-premium","name":"Pasta Executiva Masculina em Couro PU para Escritório","slug":"pasta-executiva-masculina-couro-pu","status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&q=80&auto=format&fit=crop","isFeatured":false,"isPromo":false,"createdAt":"2026-02-11","updatedAt":"2026-03-01"},{"id":"prod-bolsa-carteira-feminina-elegance","name":"Bolsa Carteira Feminina Elegante com Alça Transversal","slug":"bolsa-carteira-feminina-elegante-alca","status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&q=80&auto=format&fit=crop","isFeatured":false,"isPromo":true,"createdAt":"2026-02-24","updatedAt":"2026-03-02"},{"id":"prod-air-fryer-digital-5l-inox","name":"Fritadeira Elétrica sem Óleo Air Fryer 5.5L Inox","slug":"fritadeira-eletrica-sem-oleo-air-fryer-5l","status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=800&q=80&auto=format&fit=crop","isFeatured":true,"isPromo":true,"createdAt":"2026-01-28","updatedAt":"2026-03-02"},{"id":"prod-garrafa-termica-digital-inox-500ml","name":"Garrafa Térmica com Display LED de Temperatura 500ml","slug":"garrafa-termica-digital-led-500ml","status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&q=80&auto=format&fit=crop","isFeatured":false,"isPromo":true,"createdAt":"2026-02-16","updatedAt":"2026-03-01"},{"id":"prod-ferro-vapor-ceramica-antiaderente","name":"Ferro de Engomar a Vapor Base Cerâmica 2200W","slug":"ferro-engomar-vapor-base-ceramica-2200w","status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1610557892470-55d9e80c0bce?w=800&q=80&auto=format&fit=crop","isFeatured":false,"isPromo":false,"createdAt":"2026-02-18","updatedAt":"2026-03-01"},{"id":"prod-ventilador-coluna-silencioso-remote","name":"Ventilador de Coluna Silencioso com Comando e Timer 40cm","slug":"ventilador-coluna-silencioso-comando-40cm","status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1618941716939-553df3c6c278?w=800&q=80&auto=format&fit=crop","isFeatured":true,"isPromo":false,"createdAt":"2026-02-12","updatedAt":"2026-03-02"},{"id":"prod-dispensador-agua-recipiente-eletrico","name":"Bomba Elétrica para Garrafão de Água Recarregável USB","slug":"bomba-eletrica-garrafao-agua-usb","status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1548839140-29a749e1bc4e?w=800&q=80&auto=format&fit=crop","isFeatured":false,"isPromo":true,"createdAt":"2026-02-25","updatedAt":"2026-03-02"},{"id":"prod-kit-escolar-completo-12pcs","name":"Kit Escolar Completo com Mochila Reforçada e Acessórios 12 Peças","slug":"kit-escolar-completo-mochila-acessorios","status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80&auto=format&fit=crop","isFeatured":true,"isPromo":true,"createdAt":"2026-02-15","updatedAt":"2026-03-02"},{"id":"prod-cadernos-universitarios-pack10","name":"Caixa de Cadernos Universitários Capa Dura A4 (Pack 10 Unidades)","slug":"caixa-cadernos-universitarios-capa-dura-pack10","status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=800&q=80&auto=format&fit=crop","isFeatured":false,"isPromo":true,"createdAt":"2026-02-18","updatedAt":"2026-03-02"},{"id":"prod-lapis-cor-48cores-lata","name":"Conjunto de Lápis de Cor Artístico 48 Cores Estojo Metálico","slug":"lapis-de-cor-artistico-48-cores-lata","status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=800&q=80&auto=format&fit=crop","isFeatured":true,"isPromo":true,"createdAt":"2026-02-20","updatedAt":"2026-03-01"},{"id":"prod-calculadora-cientifica-240f","name":"Calculadora Científica 240 Funções com Ecrã de 2 Linhas","slug":"calculadora-cientifica-240-funcoes-duas-linhas","status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1587145820266-a5951ee6f620?w=800&q=80&auto=format&fit=crop","isFeatured":false,"isPromo":false,"createdAt":"2026-02-12","updatedAt":"2026-03-01"},{"id":"prod-estojo-triplo-capacidade","name":"Estojo Escolar Triplo de Grande Capacidade em Oxford","slug":"estojo-escolar-triplo-capacidade-oxford","status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?w=800&q=80&auto=format&fit=crop","isFeatured":false,"isPromo":true,"createdAt":"2026-02-22","updatedAt":"2026-03-02"},{"id":"prod-papel-a4-caixa-5resmas","name":"Caixa de Papel A4 Report / Chamex 80g (5 Resmas de 500 Folhas)","slug":"caixa-papel-a4-80g-5-resmas-2500fls","status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1586075010923-2dd4570fb338?w=800&q=80&auto=format&fit=crop","isFeatured":true,"isPromo":true,"createdAt":"2026-02-01","updatedAt":"2026-03-02"},{"id":"prod-organizador-secretaria-metal","name":"Organizador de Secretária em Malha de Aço Preto com Gaveta","slug":"organizador-secretaria-malha-aco-preto","status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=800&q=80&auto=format&fit=crop","isFeatured":true,"isPromo":false,"createdAt":"2026-02-14","updatedAt":"2026-03-01"},{"id":"prod-agrafador-pesado-metalico-agrafos","name":"Agrafador Metálico de Mesa para até 50 Folhas + 1000 Agrafos","slug":"agrafador-metalico-mesa-50-folhas-agrafos","status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1586075010923-2dd4570fb338?w=800&q=80&auto=format&fit=crop","isFeatured":false,"isPromo":true,"createdAt":"2026-02-19","updatedAt":"2026-03-02"},{"id":"prod-dossier-arquivo-alavanca-kit5","name":"Dossier de Arquivo de Alavanca A4 Lombada 7.5cm (Kit 5 Unidades)","slug":"dossier-arquivo-alavanca-a4-lombada-75mm-kit5","status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&q=80&auto=format&fit=crop","isFeatured":false,"isPromo":false,"createdAt":"2026-02-08","updatedAt":"2026-03-01"},{"id":"prod-quadro-branco-magnetico-90x60","name":"Quadro Branco Magnético 90x60cm com Moldura de Alumínio e Kit","slug":"quadro-branco-magnetico-90x60-kit-marcadores","status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=800&q=80&auto=format&fit=crop","isFeatured":true,"isPromo":true,"createdAt":"2026-02-16","updatedAt":"2026-03-02"},{"id":"prod-caixa-organizadora-plastica-50l","name":"Caixa Organizadora Plástica Transparente 50L com Travas e Rodízios","slug":"caixa-organizadora-plastica-50l-travas-rodinhas","status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=800&q=80&auto=format&fit=crop","isFeatured":true,"isPromo":true,"createdAt":"2026-02-10","updatedAt":"2026-03-02"},{"id":"prod-conjunto-potes-hermeticos-7pcs","name":"Conjunto de Potes Herméticos Tupperware 7 Peças com Travas nos 4 Lados","slug":"conjunto-potes-hermeticos-tupperware-7-pecas","status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1584992236310-6edddc08acff?w=800&q=80&auto=format&fit=crop","isFeatured":true,"isPromo":true,"createdAt":"2026-02-12","updatedAt":"2026-03-02"},{"id":"prod-gaveteiro-plastico-4gavetas-rodizios","name":"Gaveteiro Plástico Organizador 4 Gavetas com Rodízios Deslizantes","slug":"gaveteiro-plastico-organizador-4-gavetas","status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=800&q=80&auto=format&fit=crop","isFeatured":true,"isPromo":false,"createdAt":"2026-02-18","updatedAt":"2026-03-01"},{"id":"prod-balde-bacia-plasticos-reforcados","name":"Conjunto Balde Reforçado 20L + Bacia Grande 30L com Pegas","slug":"conjunto-balde-20l-bacia-30l-reforcados","status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?w=800&q=80&auto=format&fit=crop","isFeatured":false,"isPromo":true,"createdAt":"2026-02-23","updatedAt":"2026-03-02"},{"id":"prod-kit-20-cabides-plasticos-reforcados","name":"Kit com 20 Cabides Plásticos Reforçados Antideslizantes com Cavas","slug":"kit-20-cabides-plasticos-reforcados-antideslizantes","status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1582735689369-4fe89db7114c?w=800&q=80&auto=format&fit=crop","isFeatured":false,"isPromo":true,"createdAt":"2026-02-25","updatedAt":"2026-03-02"}];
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
let inFlightSitemapProducts: Promise<SitemapProduct[]> | null = null;
const SITEMAP_CACHE_TTL_MS = 60_000;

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
  if (cachedSitemapProducts && Date.now() - cachedSitemapProductsAt < SITEMAP_CACHE_TTL_MS) {
    return cachedSitemapProducts;
  }
  if (inFlightSitemapProducts) {
    return inFlightSitemapProducts;
  }

  const run = (async (): Promise<SitemapProduct[]> => {
    const byId = new Map<string, SitemapProduct>();
    let fetchedFromSource = false;

  try {
    const externalProducts = await fetchExternalStoreProducts();

    if (externalProducts !== null) {
      fetchedFromSource = true;
      for (const decoded of externalProducts) {
        if (decoded && decoded.id && decoded.name) {
          byId.set(String(decoded.id), {
            id: String(decoded.id),
            name: String(decoded.name),
            slug: decoded.slug ? String(decoded.slug) : undefined,
            status: String(decoded.status || 'ATIVO'),
            mainImage: decoded.mainImage ? String(decoded.mainImage) : undefined,
            isFeatured: Boolean(decoded.isFeatured),
            isPromo: Boolean(decoded.isPromo),
            createdAt: decoded.createdAt ? String(decoded.createdAt) : undefined,
            updatedAt: decoded.updatedAt ? String(decoded.updatedAt) : undefined,
          });
        }
      }
    } else {
      // Only consult Firestore as a fallback when the primary KV/Supabase store is unavailable
      const endpoint = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
        FIREBASE_PROJECT_ID
      )}/databases/${encodeURIComponent(FIRESTORE_DATABASE_ID)}/documents:runQuery`;

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 900);
      const fsJson = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          structuredQuery: {
            from: [{ collectionId: 'products' }],
            limit: 300,
          },
        }),
        signal: controller.signal,
      })
        .then(async (res) => (res.ok ? res.json() : null))
        .catch(() => null)
        .finally(() => clearTimeout(timer));

      if (fsJson !== null) {
        fetchedFromSource = true;
        const docs = Array.isArray(fsJson)
          ? fsJson.map((r: any) => r?.document).filter(Boolean)
          : Array.isArray((fsJson as any)?.documents)
          ? (fsJson as any).documents
          : [];
        for (const doc of docs) {
          const decoded = decodeFirestoreValue({ mapValue: { fields: doc?.fields || {} } });
          if (decoded && decoded.name) {
            const docId = decoded.id || String(doc.name || '').split('/').pop() || '';
            if (docId) {
              byId.set(docId, {
                id: docId,
                name: String(decoded.name),
                slug: decoded.slug ? String(decoded.slug) : undefined,
                status: String(decoded.status || 'ATIVO'),
                mainImage: decoded.mainImage ? String(decoded.mainImage) : undefined,
                isFeatured: Boolean(decoded.isFeatured),
                isPromo: Boolean(decoded.isPromo),
                createdAt: decoded.createdAt ? String(decoded.createdAt) : undefined,
                updatedAt: decoded.updatedAt ? String(decoded.updatedAt) : undefined,
              });
            }
          }
        }
      }
    }
  } catch (err: any) {
    console.error('[Vercel Sitemap] Catalog load error:', err?.message || err);
  }

  if (fetchedFromSource) {
    const result = Array.from(byId.values());
    cachedSitemapProducts = result;
    cachedSitemapProductsAt = Date.now();
    return result;
  }

  // Never serve old SEED_PRODUCTS: keep last live cache or empty list
  return cachedSitemapProducts || [];
  })();

  inFlightSitemapProducts = run;
  try {
    return await run;
  } finally {
    if (inFlightSitemapProducts === run) {
      inFlightSitemapProducts = null;
    }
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
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60, stale-while-revalidate=60');
    res.status(200);
    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    res.send(xml);
  } catch (err: any) {
    console.error('[Vercel Sitemap] Unexpected error:', err?.message || err);
    const fallbackXml = buildSitemapXml(cachedSitemapProducts || []);
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.status(200).send(fallbackXml);
  }
}
