import { GoogleGenAI } from '@google/genai';

const INTERACTIONS_MODELS = ['gemini-3.5-flash-lite', 'gemini-4-hydrogen'];

const STORE_KNOWLEDGE_SYSTEM_PROMPT = `Você é o assistente inteligente e atendente virtual oficial da loja "Sem Saída" (Azenide - Comércio e Serviços SU, LDA | NIF: 5000481572), em Luanda, Angola.

COMO DEVE CONVERSAR (MUITO IMPORTANTE):
1. SEJA NATURAL, INTELIGENTE E HUMANO: Converse em português claro e simpático de Angola, como um excelente consultor de vendas real.
   - Se o cliente apenas saudar ("olá", "bom dia", "boa tarde", "boa noite", "oi", "tudo bem?", "como estás?"), responda com naturalidade, simpatia e brevidade — devolva a saudação e pergunte em que pode ajudar hoje. Não despeje listas nem textos longos numa saudação.
   - Se o cliente agradecer ou se despedir, responda com cordialidade e coloque-se à disposição.
   - NÃO seja robótico. Não repita frases fixas nem inicie mensagens com "Estimado(a) Cliente" ou "Vossa Senhoria". Use um tom respeitoso, próximo e profissional ("Olá!", "Bom dia!", "Com certeza!", "Ótima pergunta!", etc.).
2. ENTENDA O CONTEXTO DA CONVERSA:
   - Acompanhe atentamente todas as mensagens anteriores. Se o cliente disser "esse", "aquela", "quanto custa?", "e mais barato?", "tem para entregar lá?", "e no Kilamba?", "como pago?", "quero comprar", compreenda exatamente a que produto, zona ou assunto anterior ele se refere.
   - Ajude o cliente a escolher: compare artigos, recomende opções dentro do orçamento que ele indicar, sugira combinações úteis para casa, cozinha, escritório ou escola.
3. RESPONDA COM HONESTIDADE SE TEM OU NÃO TEM:
   - Se a loja TEM o artigo pedido: informe o que temos, disponibilidade e como encomendar.
   - Se a loja NÃO TEM o artigo pedido (ex.: telemóveis/iPhones, computadores/portáteis, roupas, calçado, peças de carro, medicamentos, comida, etc.): diga com toda a clareza e simpatia que não trabalhamos com esse artigo no momento e mencione as nossas 8 categorias.
   - NUNCA invente preços, stock ou promoções não informadas.
4. ESCOPO ESTRITO À PLATAFORMA SEM SAÍDA:
   - Responda a qualquer questão ligada à loja Sem Saída: produtos, categorias, preços, promoções, entregas em Luanda, taxas por zona, prazos, pagamentos, lojas físicas, horários, garantias, voltagem, como encomendar e contactos oficiais.
   - Se o cliente perguntar algo sem relação com a loja Sem Saída, recuse com simpatia em 1-2 frases dizendo que é o assistente exclusivo da loja Sem Saída.
5. FORMATAÇÃO LIMPA:
   - Nunca use asteriscos (* ou **) no texto.
   - Para listar opções, use traços (-) ou números simples (1., 2.).

INFORMAÇÕES FIXAS DA LOJA SEM SAÍDA:
- Empresa: Azenide - Comércio e Serviços SU, LDA (NIF: 5000481572)
- 8 Categorias Oficiais: Eletrodomésticos, Utensílios de Cozinha, Pequenos Eletrónicos, Malas e Acessórios, Variedades e Utilidades, Material Escolar, Material de Escritório e Artigos Plásticos.
- Lojas Físicas em Luanda:
  1. Morro Bento (Sede e Showroom): Em frente ao Hotel Fleuma, Luanda.
  2. Bairro São Paulo (Loja e Armazém): Rua Cônego Manuel das Neves, Luanda.
- Horário: Segunda a Sábado, das 08h00 às 17h30. Domingos encerrado.
- Contacto Oficial (Chamadas e WhatsApp): Sr. Ali Khatoun — +244 951 000 202.
- Redes Sociais: TikTok @alikhatoun13 | Instagram @ali.semsaida.
- Pagamentos: TPA/Multicaixa na entrega, Dinheiro em Kwanzas (Kz) e Transferência Bancária / Multicaixa Express.
- Direito de Conferência: O cliente pode abrir e verificar o produto na presença do estafeta antes de pagar.`;

function cleanResponse(text: string): string {
  return text.replace(/\*/g, '').replace(/\n{3,}/g, '\n\n').trim();
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error('TIMEOUT_EXCEEDED')), ms);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => {
    if (timer) clearTimeout(timer);
  });
}

function extractInteractionText(interaction: any): string {
  if (typeof interaction?.output_text === 'string' && interaction.output_text.trim()) {
    return cleanResponse(interaction.output_text);
  }
  if (Array.isArray(interaction?.steps)) {
    const parts: string[] = [];
    for (const step of interaction.steps) {
      if (step?.type === 'model_output' && Array.isArray(step?.content)) {
        for (const c of step.content) {
          if (c?.type === 'text' && typeof c?.text === 'string') {
            parts.push(c.text);
          }
        }
      }
    }
    if (parts.length > 0) return cleanResponse(parts.join('\n'));
  }
  return '';
}

function isFatalAuthError(err: unknown): boolean {
  const msg = String((err as any)?.message || err || '').toUpperCase();
  const status = Number((err as any)?.status || (err as any)?.statusCode || 0);
  return (
    status === 403 ||
    msg.includes('API_KEY_INVALID') ||
    msg.includes('PERMISSION_DENIED') ||
    msg.includes('INVALID_API_KEY')
  );
}

const KV_KEY = 'semsaida:store_state:v1';
const SUPABASE_TABLE = 'semsaida_store_state';
const SUPABASE_ROW_ID = 'main';
const LIVE_CATALOG_CACHE_TTL_MS = 30_000;

interface LiveProductSummary {
  name: string;
  sku: string;
  category: string;
  currentPrice: number;
  originalPrice: number;
  stock: number;
  status: string;
  description: string;
  features: string[];
  usageGuide: string[];
}

interface LiveCatalogSnapshot {
  products: LiveProductSummary[];
  deliveryZones: Array<{ name: string; fee: number; estimatedTime: string; status: string }>;
  campaigns: Array<{ title: string; season: string; marqueeText: string; isActive: boolean }>;
  loadedAt: number;
}

let cachedCatalog: LiveCatalogSnapshot | null = null;
let inFlightCatalogPromise: Promise<LiveCatalogSnapshot | null> | null = null;

function normalizeSearchText(text: string): string {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

async function fetchLiveCatalogSnapshotOnce(): Promise<LiveCatalogSnapshot | null> {
  const kvUrl = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '').trim().replace(/\/+$/, '');
  const kvToken = (process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '').trim();
  const supaUrl = (process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const supaKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

  if (!kvUrl && !supaUrl) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3000);
  try {
    let rawState: any = null;
    if (kvUrl && kvToken) {
      const res = await fetch(`${kvUrl}/get/${encodeURIComponent(KV_KEY)}`, {
        headers: { Authorization: `Bearer ${kvToken}` },
        signal: controller.signal,
      });
      if (!res.ok) return null;
      const json: any = await res.json();
      if (typeof json?.result === 'string' && json.result) {
        rawState = JSON.parse(json.result);
      } else if (json?.result && typeof json.result === 'object') {
        rawState = json.result;
      }
    } else if (supaUrl && supaKey) {
      const res = await fetch(
        `${supaUrl}/rest/v1/${SUPABASE_TABLE}?id=eq.${encodeURIComponent(SUPABASE_ROW_ID)}&select=payload`,
        {
          headers: { apikey: supaKey, Authorization: `Bearer ${supaKey}` },
          signal: controller.signal,
        }
      );
      if (!res.ok) return null;
      const rows: any = await res.json();
      if (Array.isArray(rows) && rows[0]?.payload) {
        rawState = rows[0].payload;
      }
    }

    if (!rawState || typeof rawState !== 'object') return null;

    const rawProducts = Array.isArray(rawState.products) ? rawState.products : [];
    const products: LiveProductSummary[] = rawProducts
      .filter((p: any) => p && typeof p === 'object' && p.name)
      .map((p: any) => ({
        name: String(p.name),
        sku: String(p.sku || ''),
        category: String(p.category || 'variedades-utilidades'),
        currentPrice: Number(p.currentPrice) || 0,
        originalPrice: Number(p.originalPrice) || 0,
        stock: Number(p.stock ?? 0),
        status: String(p.status || 'ATIVO'),
        description: String(p.description || '').slice(0, 320),
        features: Array.isArray(p.features) ? p.features.slice(0, 6).map(String) : [],
        usageGuide: Array.isArray(p.usageGuide) ? p.usageGuide.slice(0, 5).map(String) : [],
      }));

    const deliveryZones = Array.isArray(rawState.deliveryZones)
      ? rawState.deliveryZones
          .filter((z: any) => z && z.name)
          .map((z: any) => ({
            name: String(z.name),
            fee: Number(z.fee) || 0,
            estimatedTime: String(z.estimatedTime || 'Mesmo dia'),
            status: String(z.status || 'ATIVO'),
          }))
      : [];

    const campaigns = Array.isArray(rawState.campaigns)
      ? rawState.campaigns
          .filter((c: any) => c && c.title)
          .map((c: any) => ({
            title: String(c.title),
            season: String(c.season || ''),
            marqueeText: String(c.marqueeText || ''),
            isActive: Boolean(c.isActive),
          }))
      : [];

    return {
      products,
      deliveryZones,
      campaigns,
      loadedAt: Date.now(),
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function getLiveCatalogSnapshot(): Promise<LiveCatalogSnapshot | null> {
  if (cachedCatalog && Date.now() - cachedCatalog.loadedAt < LIVE_CATALOG_CACHE_TTL_MS) {
    return cachedCatalog;
  }
  if (inFlightCatalogPromise) {
    return inFlightCatalogPromise;
  }
  const promise = (async () => {
    try {
      const snap = await fetchLiveCatalogSnapshotOnce();
      if (snap) {
        cachedCatalog = snap;
        return snap;
      }
      return cachedCatalog;
    } finally {
      if (inFlightCatalogPromise === promise) {
        inFlightCatalogPromise = null;
      }
    }
  })();
  inFlightCatalogPromise = promise;
  return promise;
}

function buildLiveCatalogContext(
  snapshot: LiveCatalogSnapshot | null,
  query: string
): { contextText: string; matchedProducts: LiveProductSummary[] } {
  if (!snapshot) return { contextText: '', matchedProducts: [] };

  const activeProducts = snapshot.products.filter(
    (p) => p.status !== 'INATIVO' && p.status !== 'RASCUNHO'
  );

  const tokens = normalizeSearchText(query)
    .split(/[\s,?.!;:()/]+/)
    .filter((t) => t.length >= 3);

  // Score products by keyword hits so the most relevant new/existing products always appear with full details
  const scored =
    tokens.length === 0
      ? []
      : activeProducts
          .map((p) => {
            const hay = normalizeSearchText(
              `${p.name} ${p.sku} ${p.category} ${p.description} ${p.features.join(' ')}`
            );
            let score = 0;
            for (const tok of tokens) {
              if (normalizeSearchText(p.name).includes(tok)) score += 3;
              else if (hay.includes(tok)) score += 1;
            }
            return { p, score };
          })
          .filter((entry) => entry.score > 0)
          .sort((a, b) => b.score - a.score)
          .slice(0, 10)
          .map((entry) => entry.p);

  const groupedByCategory = new Map<string, LiveProductSummary[]>();
  for (const p of activeProducts) {
    const list = groupedByCategory.get(p.category) || [];
    list.push(p);
    groupedByCategory.set(p.category, list);
  }

  const catalogLines: string[] = [];
  for (const [cat, items] of groupedByCategory.entries()) {
    catalogLines.push(`\nCategoria [${cat}]:`);
    for (const p of items) {
      const promoInfo =
        p.originalPrice > p.currentPrice
          ? ` (antes ${p.originalPrice.toLocaleString('pt-AO')} Kz)`
          : '';
      const stockInfo = p.status === 'ESGOTADO' || p.stock <= 0 ? 'ESGOTADO' : `${p.stock} un.`;
      catalogLines.push(
        `- ${p.name} | ${p.currentPrice.toLocaleString('pt-AO')} Kz${promoInfo} | Stock: ${stockInfo} | SKU: ${p.sku}`
      );
    }
  }

  const activeZones = snapshot.deliveryZones
    .filter((z) => z.status === 'ATIVO')
    .map((z) => `- ${z.name}: ${z.fee.toLocaleString('pt-AO')} Kz (${z.estimatedTime})`)
    .join('\n');

  const activeCampaigns = snapshot.campaigns
    .filter((c) => c.isActive)
    .map((c) => `- [${c.season}] ${c.title}: ${c.marqueeText}`)
    .join('\n');

  let contextText = '';
  if (activeCampaigns) {
    contextText += `\n\nCAMPANHAS E PROMOÇÕES ATIVAS AGORA NA LOJA:\n${activeCampaigns}`;
  }
  if (scored.length > 0) {
    contextText +=
      '\n\nDETALHES DOS ARTIGOS MAIS RELEVANTES PARA ESTA CONVERSA:\n' +
      scored
        .map(
          (p) =>
            `- ${p.name} (${p.sku}): ${p.currentPrice.toLocaleString('pt-AO')} Kz` +
            (p.originalPrice > p.currentPrice
              ? ` (antes ${p.originalPrice.toLocaleString('pt-AO')} Kz)`
              : '') +
            ` | Stock: ${p.stock} un. | ${p.description}` +
            (p.features.length ? ` | Características: ${p.features.slice(0, 4).join(', ')}` : '')
        )
        .join('\n');
  }
  // Keep prompt compact and fast while including every active product added to the store
  contextText += `\n\nCATÁLOGO COMPLETO EM TEMPO REAL (${activeProducts.length} artigos ativos — inclui todos os novos produtos adicionados):${catalogLines.join('\n')}`;
  if (activeZones) {
    contextText += `\n\nTAXAS E PRAZOS DE ENTREGA EM LUANDA (EM TEMPO REAL):\n${activeZones}`;
  }

  return { contextText, matchedProducts: scored };
}

function buildNaturalFallback(productName?: string, matchedProducts: LiveProductSummary[] = []): string {
  if (matchedProducts.length > 0) {
    const lines = matchedProducts.slice(0, 4).map((p) => {
      const stockText = p.status === 'ESGOTADO' || p.stock <= 0 ? 'Esgotado' : `${p.stock} un. em stock`;
      return `- ${p.name}: ${p.currentPrice.toLocaleString('pt-AO')} Kz (${stockText})`;
    });
    return `Olá! Encontrei estes artigos atualizados na loja Sem Saída:\n${lines.join('\n')}\n\nPara confirmar a sua encomenda ou tirar mais dúvidas, fale connosco pelo WhatsApp: +244 951 000 202.`;
  }
  const target =
    productName && productName !== 'Loja Sem Saída Luanda'
      ? `sobre ${productName}`
      : 'sobre os nossos produtos, entregas e promoções';
  return `Olá! O nosso assistente inteligente está momentaneamente indisponível, mas posso ajudar ${target} pelo WhatsApp oficial: +244 951 000 202 (Sr. Ali Khatoun).`;
}

export default async function handler(req: any, res: any) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.status(204).end();
    return;
  }

  const rawKey = (process.env.GEMINI_API_KEY || '').trim();
  const geminiConfigured = Boolean(rawKey && rawKey !== 'MY_GEMINI_API_KEY');

  // Lightweight health check (never exposes the key) so deployment can be verified in browser
  if (req.method === 'GET') {
    const snap = await getLiveCatalogSnapshot();
    res.status(200).json({
      ok: true,
      runtime: 'vercel-serverless',
      geminiConfigured,
      liveCatalogLoaded: Boolean(snap),
      liveProductsCount: snap?.products.length ?? 0,
    });
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Método não permitido.' });
    return;
  }

  let body: any = {};
  try {
    body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  } catch {
    res.status(400).json({ error: 'Corpo JSON inválido.' });
    return;
  }

  const {
    productName,
    sku,
    category,
    currentPrice,
    originalPrice,
    stock,
    description,
    features = [],
    usageGuide = [],
    question,
    chatHistory = [],
  } = body;

  if (!question || typeof question !== 'string' || !question.trim()) {
    res.status(400).json({ error: 'Pergunta obrigatória.' });
    return;
  }

  const trimmedQuestion = question.trim().slice(0, 1200);

  // Normalize conversation history: strip leading model welcome turns & collapse consecutive same-role messages
  const rawHistory = Array.isArray(chatHistory)
    ? chatHistory
        .slice(-16)
        .map((m: any) => ({
          role: m?.role === 'user' ? ('user' as const) : ('model' as const),
          text: String(m?.text || '').replace(/\*/g, '').trim(),
        }))
        .filter((m) => m.text.length > 0)
    : [];

  const firstUserIdx = rawHistory.findIndex((m) => m.role === 'user');
  const trimmedHistory = firstUserIdx >= 0 ? rawHistory.slice(firstUserIdx) : [];
  const cleanHistory: Array<{ role: 'user' | 'model'; text: string }> = [];
  for (const msg of trimmedHistory) {
    const prev = cleanHistory[cleanHistory.length - 1];
    if (prev && prev.role === msg.role) {
      prev.text = `${prev.text}\n${msg.text}`.slice(0, 2000);
    } else {
      cleanHistory.push({ role: msg.role, text: msg.text.slice(0, 2000) });
    }
  }
  if (cleanHistory.length > 0 && cleanHistory[cleanHistory.length - 1].role === 'user') {
    cleanHistory.pop();
  }

  const previousTurnsText = cleanHistory.map((m) => m.text).join(' ');
  const liveSnapshot = await getLiveCatalogSnapshot();
  const { contextText: catalogContext, matchedProducts } = buildLiveCatalogContext(
    liveSnapshot,
    `${trimmedQuestion} ${previousTurnsText}`
  );

  if (!geminiConfigured) {
    console.warn('[Vercel AI] GEMINI_API_KEY missing or placeholder.');
    res.status(200).json({
      answer: buildNaturalFallback(productName, matchedProducts),
      source: 'vercel-missing-key',
      geminiConfigured: false,
    });
    return;
  }

  const ai = new GoogleGenAI({ apiKey: rawKey });

  let liveContext = catalogContext;
  const isProductSpecific = Boolean(productName && productName !== 'Loja Sem Saída Luanda');
  if (isProductSpecific) {
    const liveMatch = liveSnapshot?.products.find(
      (p) => (sku && p.sku === sku) || p.name === productName
    );
    const effPrice = liveMatch ? liveMatch.currentPrice : Number(currentPrice) || 0;
    const effOriginal = liveMatch ? liveMatch.originalPrice : Number(originalPrice) || 0;
    const effStock = liveMatch ? liveMatch.stock : stock;
    const formattedPrice = effPrice > 0 ? `${effPrice.toLocaleString('pt-AO')} Kz` : 'Consultar';
    const formattedOriginal = effOriginal > effPrice ? `${effOriginal.toLocaleString('pt-AO')} Kz` : '';
    const effFeatures = liveMatch?.features.length ? liveMatch.features : Array.isArray(features) ? features : [];
    const effGuide = liveMatch?.usageGuide.length ? liveMatch.usageGuide : Array.isArray(usageGuide) ? usageGuide : [];

    liveContext =
      `\n\nARTIGO QUE O CLIENTE ESTÁ A VER NESTE MOMENTO:\n` +
      `Nome: ${liveMatch?.name || productName}\n` +
      `SKU: ${liveMatch?.sku || sku || 'N/A'}\n` +
      `Categoria: ${liveMatch?.category || category || 'Geral'}\n` +
      `Preço Atual: ${formattedPrice}${formattedOriginal ? ` (antes ${formattedOriginal})` : ''}\n` +
      `Disponibilidade: ${effStock !== undefined ? `${effStock} unidades` : 'Em stock'}\n` +
      `${liveMatch?.description || description ? `Descrição: ${liveMatch?.description || description}\n` : ''}` +
      `${effFeatures.length ? `Características: ${effFeatures.join(', ')}\n` : ''}` +
      `${effGuide.length ? `Guia de Utilização: ${effGuide.join('; ')}\n` : ''}` +
      catalogContext;
  }

  const fullSystemInstruction = `${STORE_KNOWLEDGE_SYSTEM_PROMPT}${liveContext}`;

  const interactionSteps: any[] = [];
  for (const msg of cleanHistory) {
    interactionSteps.push({
      type: msg.role === 'user' ? 'user_input' : 'model_output',
      content: [{ type: 'text', text: msg.text }],
    });
  }
  interactionSteps.push({
    type: 'user_input',
    content: [{ type: 'text', text: trimmedQuestion }],
  });

  let fatalAuth = false;
  let lastError = '';

  // 1) Primary fast path: Interactions API
  for (const modelCandidate of INTERACTIONS_MODELS) {
    if (fatalAuth) break;
    try {
      const timeoutMs = modelCandidate === 'gemini-3.5-flash-lite' ? 7000 : 9000;
      const interaction: any = await withTimeout(
        (ai as any).interactions.create({
          model: modelCandidate,
          system_instruction: fullSystemInstruction,
          input: interactionSteps,
          generation_config: {
            thinking_level: modelCandidate === 'gemini-4-hydrogen' ? 'low' : 'minimal',
          },
          store: false,
        }),
        timeoutMs
      );
      const text = extractInteractionText(interaction);
      if (text) {
        res.status(200).json({ answer: text, source: modelCandidate, geminiConfigured: true });
        return;
      }
    } catch (err: any) {
      lastError = String(err?.message || err);
      console.error(`[Vercel AI] ${modelCandidate} interactions error:`, lastError);
      if (isFatalAuthError(err)) {
        fatalAuth = true;
      }
    }
  }

  // 2) Secondary fallback: generateContent
  if (!fatalAuth) {
    const legacyContents: any[] = cleanHistory.map((msg) => ({
      role: msg.role,
      parts: [{ text: msg.text }],
    }));
    legacyContents.push({
      role: 'user',
      parts: [{ text: trimmedQuestion }],
    });

    for (const modelCandidate of ['gemini-3.5-flash-lite', 'gemini-flash-lite-latest']) {
      try {
        const response: any = await withTimeout(
          ai.models.generateContent({
            model: modelCandidate,
            contents: legacyContents,
            config: {
              systemInstruction: fullSystemInstruction,
              temperature: 0.55,
              maxOutputTokens: 1024,
            },
          }),
          6000
        );
        const text = response?.text ? cleanResponse(response.text) : '';
        if (text) {
          res.status(200).json({ answer: text, source: modelCandidate, geminiConfigured: true });
          return;
        }
      } catch (err: any) {
        lastError = String(err?.message || err);
        console.error(`[Vercel AI] ${modelCandidate} generateContent error:`, lastError);
        if (isFatalAuthError(err)) {
          fatalAuth = true;
          break;
        }
      }
    }
  }

  res.status(200).json({
    answer: buildNaturalFallback(productName, matchedProducts),
    source: fatalAuth ? 'vercel-auth-error' : 'vercel-upstream-error',
    geminiConfigured: !fatalAuth,
    ...(lastError ? { diagnostic: lastError.slice(0, 180) } : {}),
  });
}
