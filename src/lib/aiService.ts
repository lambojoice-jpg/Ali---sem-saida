import { Product } from '../types';
import { generateLocalProductAdvice } from '../data/productGuidance';

export interface AIResponse {
  answer: string;
  source:
    | 'gemini-3.5-flash-lite'
    | 'gemini-4-hydrogen'
    | 'gemini-3.8-flash'
    | 'gemini-3.1-flash-lite'
    | 'gemini-flash-latest'
    | 'catalog-knowledge'
    | 'offline-expert'
    | 'instant-guide'
    | string;
  geminiConfigured?: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  source?: string;
}

// Helper to remove any asterisks and ensure clean, human presentation
export function sanitizeAIText(text: string): string {
  if (!text) return '';
  return text.replace(/\*/g, '').replace(/[ \t]{2,}/g, ' ').trim();
}

// Strip leading assistant welcome messages and collapse consecutive identical roles
function normalizeClientHistory(chatHistory: ChatMessage[]) {
  const mapped = (chatHistory || [])
    .slice(-16)
    .map((m) => ({
      role: m.sender === 'user' ? ('user' as const) : ('model' as const),
      text: sanitizeAIText(m.text),
    }))
    .filter((m) => m.text.length > 0);

  const firstUserIdx = mapped.findIndex((m) => m.role === 'user');
  if (firstUserIdx === -1) return [];

  const trimmed = mapped.slice(firstUserIdx);
  const result: Array<{ role: 'user' | 'model'; text: string }> = [];
  for (const item of trimmed) {
    const prev = result[result.length - 1];
    if (prev && prev.role === item.role) {
      prev.text = `${prev.text}\n${item.text}`;
    } else {
      result.push({ ...item });
    }
  }
  return result;
}

export async function askProductAI(
  product: Product,
  question: string,
  chatHistory: ChatMessage[] = []
): Promise<AIResponse> {
  const isDummyStore = product.id === 'loja-sem-saida';
  const payload = JSON.stringify({
    productName: isDummyStore ? undefined : product.name,
    sku: isDummyStore ? undefined : product.sku,
    category: isDummyStore ? undefined : product.category,
    currentPrice: isDummyStore ? undefined : product.currentPrice,
    originalPrice: isDummyStore ? undefined : product.originalPrice,
    stock: isDummyStore ? undefined : product.stock,
    description: isDummyStore ? undefined : product.description,
    features: isDummyStore ? [] : product.features,
    usageGuide: isDummyStore ? [] : product.usageGuide,
    troubleshootingTips: isDummyStore ? [] : product.troubleshootingTips,
    question,
    chatHistory: normalizeClientHistory(chatHistory),
  });

  // Up to 2 attempts for transient network/5xx hiccups (never leaks timeout timers)
  for (let attempt = 0; attempt < 2; attempt++) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), attempt === 0 ? 18000 : 12000);
    try {
      const response = await fetch('/api/ai/product-assistant', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        signal: controller.signal,
        body: payload,
      });

      if (response.ok) {
        const data = await response.json();
        if (data?.answer) {
          return {
            answer: sanitizeAIText(data.answer),
            source: data.source || 'gemini-3.5-flash-lite',
            geminiConfigured: data.geminiConfigured,
          };
        }
      }

      // Never immediately retry on 429 (Rate exceeded); fall back cleanly to local advice.
      // Only retry transient 5xx server errors.
      if (response.status === 429 || response.status < 500) {
        break;
      }
    } catch {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        break;
      }
    } finally {
      clearTimeout(timeoutId);
    }

    if (attempt === 0) {
      await new Promise((r) => setTimeout(r, 450));
    }
  }

  // Graceful high-quality offline / local catalog fallback
  const localAdvice = generateLocalProductAdvice(product, question);
  return {
    answer: sanitizeAIText(localAdvice.answer),
    source: localAdvice.source,
    geminiConfigured: false,
  };
}
