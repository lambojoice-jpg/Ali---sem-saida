import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import {
  generateFormalKnowledgeResponse,
  sanitizeFormalText,
} from './server/formalKnowledgeEngine';
import { STORE_KNOWLEDGE_SYSTEM_PROMPT } from './server/storeKnowledge';
import { PRODUCTS_CATALOG } from './src/data/catalog';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '5mb' }));

// Candidate Gemini models prioritizing ultra-low latency (<800ms) and high availability
const GEMINI_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-flash-lite-latest',
  'gemini-3.1-flash-lite',
];

// Fast helper to find relevant products in the store's official 43-item catalog
function findRelevantCatalogProducts(query: string) {
  if (!query) return [];
  const normalizedQuery = query.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const tokens = normalizedQuery.split(/[\s,?.!;:()]+/).filter((t) => t.length >= 3);
  if (tokens.length === 0) return [];

  return PRODUCTS_CATALOG.filter((p) => {
    const pText = `${p.name} ${p.category} ${p.description} ${p.features.join(' ')}`
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    return tokens.some((token) => pText.includes(token));
  }).slice(0, 4);
}

// Lazy initialization of GoogleGenAI client
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  const hasGeminiKey = Boolean(process.env.GEMINI_API_KEY);
  res.json({
    status: 'ok',
    store: 'Sem Saída - Loja Online Angola',
    geminiConfigured: hasGeminiKey,
    timestamp: new Date().toISOString(),
  });
});

// Helper to guarantee clean, human responses without any asterisks
function cleanResponse(text: string): string {
  if (!text) return '';
  // Strictly remove all asterisks (* and **) from the response
  let cleaned = text.replace(/\*/g, '');
  // Clean redundant horizontal spaces while preserving line breaks
  cleaned = cleaned.replace(/[ \t]{2,}/g, ' ');
  return cleaned.trim();
}

// Product & General Store AI Assistant Endpoint (Powered by Google Gemini)
app.post('/api/ai/product-assistant', async (req, res) => {
  try {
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
    } = req.body;

    if (!question || typeof question !== 'string') {
      return res.status(400).json({ error: 'Pergunta obrigatória.' });
    }

    const ai = getGeminiClient();

    // If Gemini API is not yet configured, fall back to formal engine
    if (!ai) {
      const formalAnswer = generateFormalKnowledgeResponse({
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
        question,
        chatHistory,
      });

      return res.json({
        answer: formalAnswer,
        source: 'formal-knowledge-engine',
        geminiConfigured: false,
      });
    }

    // Prepare contextual information based on specific product or matching catalog items
    let productDirectContext = '';
    if (productName && productName !== 'Loja Sem Saída Luanda') {
      const formattedPrice = currentPrice
        ? `${Number(currentPrice).toLocaleString('pt-AO')} Kz`
        : 'Consultar';
      const formattedOriginal = originalPrice
        ? `${Number(originalPrice).toLocaleString('pt-AO')} Kz`
        : '';
      const stockInfo = stock !== undefined ? `${stock} unidades` : 'Em stock';

      productDirectContext = `\n\nARTIGO EM CONSULTA DIRETA PELO CLIENTE:
Nome do Artigo: ${productName}
SKU: ${sku || 'N/A'}
Categoria: ${category || 'Geral'}
Preço Atual: ${formattedPrice}${formattedOriginal ? ` (Preço Anterior: ${formattedOriginal})` : ''}
Disponibilidade: ${stockInfo}
${description ? `Descrição: ${description}\n` : ''}${features?.length ? `Características Principais: ${features.join(', ')}\n` : ''}${usageGuide?.length ? `Guia de Utilização: ${usageGuide.join('; ')}\n` : ''}`;
    } else {
      // General inquiry: search the 43-item catalog combining the new question with recent chat context
      const previousTurnsText = (chatHistory || [])
        .slice(-6)
        .map((m: any) => m.text || '')
        .join(' ');
      const contextualSearchQuery = `${question} ${previousTurnsText}`;
      const matched = findRelevantCatalogProducts(contextualSearchQuery);
      if (matched.length > 0) {
        productDirectContext =
          '\n\nDADOS FACTUAIS DE ARTIGOS DO CATÁLOGO RELEVANTES PARA ESTA CONSULTA:\n' +
          matched
            .map(
              (p) =>
                `- Artigo: ${p.name} | Preço Atual: ${p.currentPrice.toLocaleString('pt-AO')} Kz (Antes: ${p.originalPrice.toLocaleString('pt-AO')} Kz) | SKU: ${p.sku} | Stock: ${p.stock} un. | Categoria: ${p.category} | Especificações: ${p.description}`
            )
            .join('\n');
      }
    }

    const fullSystemInstruction = `${STORE_KNOWLEDGE_SYSTEM_PROMPT}${productDirectContext}`;

    // Format chat history as clean, natural conversation dialogue
    let conversationDialogue = '';
    if (chatHistory && Array.isArray(chatHistory) && chatHistory.length > 0) {
      const dialogueLines = chatHistory
        .slice(-8)
        .map((m: any) => {
          const roleLabel = m.role === 'user' ? 'Cliente' : 'Assessor Sem Saída';
          const text = String(m.text || '').replace(/\*/g, '').trim();
          return text ? `${roleLabel}: ${text}` : '';
        })
        .filter(Boolean);

      if (dialogueLines.length > 0) {
        conversationDialogue = `HISTÓRICO DO DIÁLOGO RECENTE ENTRE O CLIENTE E O ASSESSOR:\n${dialogueLines.join(
          '\n\n'
        )}\n\n`;
      }
    }

    const formattedContents = [
      {
        role: 'user',
        parts: [
          {
            text: `${conversationDialogue}NOVA PERGUNTA OU SEGUIMENTO DA CONSULTA DO CLIENTE:
"${question}"

INSTRUÇÕES OBRIGATÓRIAS PARA RESPOSTA FORMAL E CONTÍNUA:
1. Responda como continuação direta, coesa e natural do diálogo com o cliente, tratando-o por "Estimado(a) Cliente" ou "Vossa Senhoria".
2. Se o cliente estiver a fazer uma pergunta de seguimento (ex: "e quanto custa?", "tem em stock?", "quanto fica a entrega?", "como pagar?", "onde fica?"), responda diretamente em referência ao produto ou tema anteriormente abordado.
3. Seja conciso e direto ao ponto (1 a 3 parágrafos curtos).
4. Forneça sempre com rigor factual preços em Kwanzas (Kz), stock, entrega ao domicílio com motoboy em Luanda ou unidades físicas (Morro Bento e São Paulo).
5. Se o cliente perguntar por artigos que a loja NÃO vende (ex: telemóveis/iPhones, computadores, calçado/sapatos), declare com clareza e polidez que a loja não comercializa esses itens e apresente as 8 categorias oficiais.
6. NUNCA use nenhum caractere asterisco (*).`,
          },
        ],
      },
    ];

    let aiAnswer = '';
    let selectedModel = GEMINI_MODELS[0];

    // Execute through candidate fast Gemini models with strict 7-second timeout
    for (const modelCandidate of GEMINI_MODELS) {
      try {
        const callPromise = ai.models.generateContent({
          model: modelCandidate,
          contents: formattedContents,
          config: {
            systemInstruction: fullSystemInstruction,
            temperature: 0.2,
            maxOutputTokens: 600,
          },
        });

        // 7-second timeout per model attempt for fast response and smooth failover
        const timeoutPromise = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('TIMEOUT_EXCEEDED')), 7000)
        );

        const response: any = await Promise.race([callPromise, timeoutPromise]);
        const text = response?.text ? cleanResponse(response.text) : '';
        if (text) {
          aiAnswer = text;
          selectedModel = modelCandidate;
          break; // Successfully answered by Gemini
        }
      } catch {
        // Transparent failover to the next candidate model
        continue;
      }
    }

    if (aiAnswer) {
      return res.json({
        answer: aiAnswer,
        source: selectedModel,
        geminiConfigured: true,
      });
    }

    // High quality formal knowledge engine fallback in case of total network outage
    const formalEngineAnswer = generateFormalKnowledgeResponse({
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
      question,
      chatHistory,
    });

    return res.json({
      answer: formalEngineAnswer,
      source: 'formal-knowledge-engine',
      geminiConfigured: true,
    });
  } catch (error: any) {
    console.error('Erro na rota /api/ai/product-assistant:', error);
    const formalFallback = generateFormalKnowledgeResponse({
      productName: req.body?.productName,
      sku: req.body?.sku,
      category: req.body?.category,
      question: req.body?.question || 'Informações gerais da loja Sem Saída',
    });

    return res.json({
      answer: formalFallback,
      source: 'formal-knowledge-engine',
      geminiConfigured: true,
    });
  }
});

// Vite and Static serving setup
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Loja Sem Saída - Servidor rodando na porta ${PORT}`);
  });
}

startServer();
