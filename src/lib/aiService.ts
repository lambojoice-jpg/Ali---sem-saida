import { Product } from '../types';
import { generateLocalProductAdvice } from '../data/productGuidance';

export interface AIResponse {
  answer: string;
  source: 'gemini-3.8-flash' | 'catalog-knowledge' | 'offline-expert' | 'instant-guide';
  geminiConfigured?: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  source?: string;
}

export async function askProductAI(
  product: Product,
  question: string,
  chatHistory: ChatMessage[] = []
): Promise<AIResponse> {
  try {
    const response = await fetch('/api/ai/product-assistant', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        productName: product.name,
        sku: product.sku,
        category: product.category,
        description: product.description,
        features: product.features,
        usageGuide: product.usageGuide,
        troubleshootingTips: product.troubleshootingTips,
        question,
        chatHistory: chatHistory.map((m) => ({
          role: m.sender === 'user' ? 'user' : 'model',
          text: m.text,
        })),
      }),
    });

    if (response.ok) {
      const data = await response.json();
      if (data.answer) {
        return {
          answer: data.answer,
          source: data.source || 'gemini-3.8-flash',
          geminiConfigured: data.geminiConfigured,
        };
      }
    }
  } catch {
    // Network / offline fallback
  }

  // Graceful high-quality offline / local catalog fallback
  const localAdvice = generateLocalProductAdvice(product, question);
  return {
    answer: localAdvice.answer,
    source: localAdvice.source,
    geminiConfigured: false,
  };
}
