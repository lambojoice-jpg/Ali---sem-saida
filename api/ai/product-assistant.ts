import { GoogleGenAI } from '@google/genai';
import { generateFormalKnowledgeResponse } from '../../server/formalKnowledgeEngine';
import { STORE_KNOWLEDGE_SYSTEM_PROMPT } from '../../server/storeKnowledge';

const INTERACTIONS_MODELS = ['gemini-3.5-flash-lite', 'gemini-4-hydrogen'];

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

export default async function handler(req: any, res: any) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.status(204).end();
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Método não permitido.' });
    return;
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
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
    troubleshootingTips = [],
    question,
    chatHistory = [],
  } = body;

  if (!question || typeof question !== 'string' || !question.trim()) {
    res.status(400).json({ error: 'Pergunta obrigatória.' });
    return;
  }

  const trimmedQuestion = question.trim().slice(0, 1200);

  const buildFallback = () => ({
    answer: generateFormalKnowledgeResponse({
      productName,
      sku,
      category,
      currentPrice,
      originalPrice,
      stock,
      description,
      features,
      usageGuide,
      troubleshootingTips,
      question: trimmedQuestion,
      chatHistory,
    }),
    source: 'formal-knowledge-engine',
  });

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    res.status(200).json({ ...buildFallback(), geminiConfigured: false });
    return;
  }

  const ai = new GoogleGenAI({ apiKey });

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

  let liveContext = '';
  const isProductSpecific = Boolean(productName && productName !== 'Loja Sem Saída Luanda');
  if (isProductSpecific) {
    const effPrice = Number(currentPrice) || 0;
    const effOriginal = Number(originalPrice) || 0;
    const formattedPrice = effPrice > 0 ? `${effPrice.toLocaleString('pt-AO')} Kz` : 'Consultar';
    const formattedOriginal = effOriginal > effPrice ? `${effOriginal.toLocaleString('pt-AO')} Kz` : '';

    liveContext =
      `\n\nARTIGO QUE O CLIENTE ESTÁ A VER NESTE MOMENTO:\n` +
      `Nome: ${productName}\n` +
      `SKU: ${sku || 'N/A'}\n` +
      `Categoria: ${category || 'Geral'}\n` +
      `Preço Atual: ${formattedPrice}${formattedOriginal ? ` (antes ${formattedOriginal})` : ''}\n` +
      `Disponibilidade: ${stock !== undefined ? `${stock} unidades` : 'Em stock'}\n` +
      `${description ? `Descrição: ${description}\n` : ''}` +
      `${Array.isArray(features) && features.length ? `Características: ${features.join(', ')}\n` : ''}` +
      `${Array.isArray(usageGuide) && usageGuide.length ? `Guia de Utilização: ${usageGuide.join('; ')}\n` : ''}`;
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
    } catch (err) {
      if (isFatalAuthError(err)) {
        fatalAuth = true;
      }
    }
  }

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
      } catch (err) {
        if (isFatalAuthError(err)) break;
      }
    }
  }

  res.status(200).json({ ...buildFallback(), geminiConfigured: !fatalAuth });
}
