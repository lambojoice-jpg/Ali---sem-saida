import { Product } from '../types';
import { generateLocalProductAdvice } from '../data/productGuidance';

export interface AIResponse {
  answer: string;
  source:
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
  // Remove all asterisks (* and **) strictly
  return text.replace(/\*/g, '').replace(/[ \t]{2,}/g, ' ').trim();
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
          answer: sanitizeAIText(data.answer),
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
    answer: sanitizeAIText(localAdvice.answer),
    source: localAdvice.source,
    geminiConfigured: false,
  };
}
