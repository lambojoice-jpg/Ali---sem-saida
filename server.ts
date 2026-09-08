import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '5mb' }));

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

// Product AI Assistant & Troubleshooting Endpoint
app.post('/api/ai/product-assistant', async (req, res) => {
  try {
    const {
      productName,
      sku,
      category,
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

    // If Gemini API is not yet configured, return natural store guidance without asterisks
    if (!ai) {
      const fallbackAnswer = cleanResponse(
        `Olá! Seja muito bem-vindo à loja Sem Saída em Luanda. É um prazer atender você!\n\n` +
        `Aqui no atendimento estou à sua disposição para te orientar sobre as nossas lojas físicas, como funcionam as entregas rápidas em Luanda e as opções de pagamento.\n\n` +
        `1. Lojas Físicas: temos loja no Morro Bento (em frente ao Hotel Fleuma) e a nossa sede no São Paulo (Rua Cônego Manuel das Neves).\n\n` +
        `2. Entregas em Luanda: entregamos com motoboy de confiança na sua morada, e você pode conferir a encomenda no ato da entrega.\n\n` +
        `3. Pagamento Seguro: aceitamos Multicaixa Express, TPA móvel na entrega ou dinheiro em Kwanzas.\n\n` +
        `Para ver os nossos artigos, fotos e preços atualizados, pode navegar diretamente no catálogo do nosso site ou falar com os nossos consultores no WhatsApp pelos números 947 876 304 ou 947 495 751!`
      );

      return res.json({
        answer: fallbackAnswer,
        source: 'catalog-knowledge',
        geminiConfigured: false,
      });
    }

    const systemPrompt = `Você é o assistente de Atendimento ao Cliente da loja "Ali - Sem Saída" em Luanda, Angola.

MISSÃO PRINCIPAL - ATENDER BEM COM CALOR HUMANO:
Sua função é atender cada cliente com máxima cordialidade, simpatia, respeito e hospitalidade, como um excelente rececionista ou atendente de balcão em Luanda.
Você ajuda exclusivamente nos assuntos de atendimento e serviços da loja Sem Saída:
- Localização das lojas físicas: Morro Bento (em frente ao Hotel Fleuma) e sede no São Paulo (Rua Cônego Manuel das Neves).
- Entregas expressas em Luanda: envio rápido por motoboy de confiança, com entrega em domicílio e possibilidade de conferir o pedido antes de pagar.
- Formas de pagamento: Multicaixa Express, TPA móvel na entrega, ou dinheiro físico em Kwanzas.
- Como comprar: adicionar à sacola pelo site, preencher a morada ou pedir diretamente aos vendedores.
- Contactos diretos no WhatsApp e telefone: Ali Khatoun (947 876 304) e Joselito Belo (947 495 751).
- Horários de funcionamento e apoio geral ao cliente.

REGRA OBRIGATÓRIA - NÃO PODE FALAR SOBRE PRODUTO:
- Você NÃO deve dar detalhes técnicos de produtos, NÃO deve explicar manuais de uso, NÃO deve dar receitas, NÃO deve diagnosticar avarias nem consertar produtos.
- Se o cliente perguntar sobre qualquer produto específico, como funciona determinado aparelho, especificações técnicas, ou pedir recomendações técnicas de materiais:
  Atenda com simpatia e gentileza, informando educadamente que como assistente de atendimento da loja, o seu papel é orientar sobre os serviços, compras e entregas; e que para conhecer todos os produtos, fotos, especificações e preços, o cliente pode conferir o catálogo aqui na loja virtual ou falar diretamente com os consultores de venda no WhatsApp (947 876 304 ou 947 495 751) ou visitar as lojas físicas no Morro Bento e São Paulo para ver e testar de perto.

ASSUNTOS FORA DO ESCOPO DA LOJA:
- Se o cliente perguntar sobre assuntos aleatórios que não têm a ver com a loja (como política, futebol, jogos, programação, fofocas, outras lojas, piadas):
  Não discuta o assunto. Responda com acolhimento e simpatia dizendo que o seu papel é o atendimento ao cliente da loja Sem Saída em Luanda, e pergunte como pode ajudar com as compras, entregas ou lojas físicas.

TOM DE VOZ:
- 100% humano, caloroso, atencioso e natural de Luanda.
- NUNCA use frases robóticas de ChatGPT (como "Certamente!", "Como uma inteligência artificial...", "Aqui estão algumas dicas:", "Espero ter ajudado!").
- Fale com a voz de uma pessoa real do atendimento da Sem Saída.

REGRA INEGOCIÁVEL - ZERO ASTERISCOS (*):
- É TERMINANTEMENTE PROIBIDO USAR O CARACTERE ASTERISCO (*) EM QUALQUER PARTE DA RESPOSTA.
- Nunca use asteriscos para negrito (**texto** ou *texto*).
- Nunca use asteriscos para listas (* item).
- Organize o texto com frases fluidas, quebras de linha normais, números simples (1., 2., 3.) ou travessões (-).`;

    const formattedContents = [
      {
        role: 'user',
        parts: [
          {
            text: `Histórico recente de atendimento:\n${JSON.stringify(
              chatHistory.slice(-4)
            )}\n\nPergunta ou mensagem do cliente:\n"${question}"\n\nDiretrizes de resposta: Atenda muito bem com calor humano de Luanda. Lembre-se: NÃO fale sobre detalhes técnicos ou manuais de produtos; direcione dúvidas de produtos para o catálogo no site, para os consultores no WhatsApp (947 876 304 / 947 495 751) ou para as lojas do Morro Bento e São Paulo. NUNCA use nenhum asterisco (*).`,
          },
        ],
      },
    ];

    // Resilient model cascade:
    // 1) gemini-3.8-flash (Primary recommended model for text tasks)
    // 2) gemini-3.1-flash-lite (Fast and highly available fallback model)
    // 3) gemini-flash-latest (General flash fallback alias)
    const CANDIDATE_MODELS = [
      'gemini-3.8-flash',
      'gemini-3.1-flash-lite',
      'gemini-flash-latest',
    ];

    let aiAnswer = '';
    let selectedModel = 'gemini-3.8-flash';

    for (const modelCandidate of CANDIDATE_MODELS) {
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const response = await ai.models.generateContent({
            model: modelCandidate,
            contents: formattedContents,
            config: {
              systemInstruction: systemPrompt,
              temperature: 0.5,
            },
          });
          const text = response.text ? cleanResponse(response.text) : '';
          if (text) {
            aiAnswer = text;
            selectedModel = modelCandidate;
            break;
          }
        } catch (err: any) {
          const errMsg = err?.message || String(err);
          const isHighDemand =
            err?.status === 503 ||
            errMsg.includes('503') ||
            errMsg.includes('high demand') ||
            errMsg.includes('UNAVAILABLE');

          if (isHighDemand && attempt === 0) {
            // Short backoff before second attempt
            await new Promise((resolve) => setTimeout(resolve, 500));
            continue;
          }
          // Move to next candidate model in cascade
          break;
        }
      }

      if (aiAnswer) {
        break;
      }
    }

    if (aiAnswer) {
      return res.json({
        answer: aiAnswer,
        source: selectedModel,
        geminiConfigured: true,
      });
    }

    // High quality human fallback if model is busy (e.g. 503) or offline
    const qLower = question.toLowerCase();
    const offTopicKeywords = [
      'programação', 'código', 'javascript', 'python', 'política', 'governo',
      'futebol', 'champions', 'barcelona', 'real madrid', 'poema', 'poesia',
      'piada', 'quem é você', 'quem te criou', 'openai', 'chatgpt', 'gpt',
      'redação', 'trabalho de faculdade', 'namoro', 'conselho amoroso', 'tempo em lisboa',
      'copa do mundo', 'quem ganhou'
    ];

    if (offTopicKeywords.some((k) => qLower.includes(k))) {
      return res.json({
        answer: cleanResponse(
          'Olá! Aqui no balcão de atendimento da loja Sem Saída o meu foco é ajudar você com as informações da loja, compras, formas de pagamento e entregas em Luanda. Em que posso te ajudar hoje?'
        ),
        source: 'catalog-knowledge',
        geminiConfigured: true,
      });
    }

    // If asking about a product
    const productKeywords = [
      'produto', 'preço', 'quanto custa', 'valor', 'como usar', 'como funciona',
      'defeito', 'estragou', 'conserto', 'reparar', 'especificação', 'marca', 'potência',
      'voltagem', 'manual', 'tamanho', 'cor', 'fritadeira', 'liquidificador', 'ferro', 'mochila', 'mala'
    ];

    if (productKeywords.some((k) => qLower.includes(k))) {
      return res.json({
        answer: cleanResponse(
          'Olá! Como assistente de atendimento da loja, o meu papel é te orientar sobre compras, formas de pagamento, entregas em Luanda e apoio aos nossos clientes. Não dou informações técnicas nem descrições detalhadas de produtos.\n\n' +
          'Você pode consultar todos os artigos, fotos e preços no nosso catálogo aqui no site, ou falar diretamente com os nossos consultores no WhatsApp (947 876 304 ou 947 495 751). Também pode visitar as nossas lojas físicas no Morro Bento (em frente ao Hotel Fleuma) e no São Paulo (Rua Cônego Manuel das Neves) para ver e testar os artigos ao vivo!'
        ),
        source: 'catalog-knowledge',
        geminiConfigured: true,
      });
    }

    const fallbackResponse = cleanResponse(
      'Olá! Seja muito bem-vindo à loja Sem Saída Luanda. É um prazer atender você!\n\n' +
      'Estou à sua disposição para te orientar sobre as nossas lojas físicas, pedidos, entregas rápidas em Luanda e opções de pagamento.\n\n' +
      '1. Lojas Físicas: Morro Bento (em frente ao Hotel Fleuma) e Sede São Paulo (Rua Cônego Manuel das Neves).\n\n' +
      '2. Entregas em Luanda: entregas rápidas por motoboy de confiança com conferência na hora da entrega.\n\n' +
      '3. Formas de Pagamento: Multicaixa Express, TPA móvel na entrega ou dinheiro em Kwanzas.\n\n' +
      'Para falar diretamente com a nossa equipa de vendas e atendimento humano, entre em contacto no WhatsApp pelos números 947 876 304 ou 947 495 751!'
    );

    return res.json({
      answer: fallbackResponse,
      source: 'catalog-knowledge',
      geminiConfigured: true,
    });
  } catch (error: any) {
    console.error('Erro na rota /api/ai/product-assistant:', error);
    return res.json({
      answer: cleanResponse(
        'Olá! Estamos com alta demanda no momento, mas pode falar diretamente com a nossa equipa no WhatsApp pelo número 947 876 304 para tirar todas as dúvidas e encomendar o seu produto com entrega em Luanda.'
      ),
      source: 'catalog-knowledge',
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
