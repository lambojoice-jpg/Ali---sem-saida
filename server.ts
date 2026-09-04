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
    aiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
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

    // If Gemini API is not yet configured, return informative fallback guidance
    if (!ai) {
      return res.json({
        answer: `[Modo Catálogo Assistido] Para dúvidas sobre **${productName || 'este produto'}**:\n\n` +
          `• **Uso recomendado:** Siga rigorosamente as instruções da embalagem, operando sempre em superfícies estáveis e com atenção à voltagem padrão de Angola (220V).\n` +
          `• **Solução de problemas comuns:** Verifique conexões elétricas, retire resíduos e poeira, e evite sobrecarregar o produto.\n` +
          `• **Suporte Presencial Sem Saída:** Você pode conversar diretamente com os nossos atendentes em Luanda pelo WhatsApp!`,
        source: 'catalog-knowledge',
        geminiConfigured: false,
      });
    }

    const systemPrompt = `Você é o "Assistente Especialista em Materiais e Produtos da Sem Saída Angola", uma loja física e online de referência em Luanda, Angola (Av. Deolinda Rodrigues, Bairro Palanca, Luanda).

Suas principais funções são:
1. EXPLICAR O MODO DE UTILIZAÇÃO de forma clara, didática e prática: como manusear, configurar, regular e utilizar cada material ou produto (material escolar, material de escritório, plásticos organizadores, eletrodomésticos, utensílios de cozinha, pequenos eletrónicos, malas e utilidades).
2. RESOLVER PROBLEMAS E FALHAS (Troubleshooting): diagnosticar erros, engasgos de papel, peças emperradas, travamento de fechos e rodas, falta de aquecimento, vazamentos, problemas de bateria/carga e ruídos.
3. ADAPTAR AS RESPOSTAS AO CONTEXTO DE LUANDA E ANGOLA:
   - Tensão elétrica em Angola: 220V (50Hz), recomendação de protetores de surto/estabilizadores.
   - Clima de Luanda: calor e humidade relativa com poeira; importância de armazenar resmas de papel em sacos fechados e limpar calhas plásticas.
   - Moeda: Kwanza (Kz).
   - Tom: prestativo, cordial, profissional, com português de Angola natural e direto.
   - Se o problema for defeito de fabrico grave, oriente o cliente a acionar o suporte ou garantia da loja Sem Saída pelo WhatsApp.`;

    const productContext = `
DADOS DO PRODUTO ATUAL:
- Nome: ${productName || 'Geral da Loja'}
- Código/SKU: ${sku || 'N/A'}
- Categoria: ${category || 'Geral'}
- Descrição: ${description || 'Sem descrição específica'}
- Características principais: ${features.length > 0 ? features.join('; ') : 'Padronizadas'}
- Passos de uso conhecidos: ${usageGuide.length > 0 ? usageGuide.join(' | ') : 'Padrão da categoria'}
- Problemas conhecidos e soluções: ${
      troubleshootingTips.length > 0
        ? troubleshootingTips.map((t: any) => `[Problema: ${t.problem} => Solução: ${t.solution}]`).join(' | ')
        : 'Padrão'
    }
`;

    const formattedContents = [
      {
        role: 'user',
        parts: [
          {
            text: `Contexto do produto na loja:\n${productContext}\n\nHistórico recente:\n${JSON.stringify(
              chatHistory.slice(-4)
            )}\n\nPergunta do cliente:\n"${question}"\n\nPor favor, responda com foco no modo correto de utilização e na resolução passo a passo de eventuais problemas, de forma bem formatada com tópicos e emojis objetivos.`,
          },
        ],
      },
    ];

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: formattedContents,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.4,
      },
    });

    const aiAnswer = response.text || 'Não foi possível gerar uma resposta detalhada no momento.';

    return res.json({
      answer: aiAnswer,
      source: 'gemini-3.8-flash',
      geminiConfigured: true,
    });
  } catch (error: any) {
    console.error('Erro na rota /api/ai/product-assistant:', error);
    return res.status(500).json({
      error: 'Falha ao processar solicitação com a IA.',
      message: error?.message || 'Erro desconhecido',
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
