import { Order, OrderStatus } from '../types';
import { SAMPLE_LUANDA_ORDERS } from '../data/sampleOrders';
import { sendOrderSystemNotification } from '../utils/soundNotification';
import { saveCustomerProfile } from '../utils/customerHistory';

const STORAGE_KEY_ORDERS = 'semsaida_orders_v1';
const STORAGE_KEY_SEQ = 'semsaida_order_seq_v1';
export const EVENT_ORDERS_UPDATED = 'semsaida:orders_updated';

function notifyOrdersUpdated() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(EVENT_ORDERS_UPDATED));
  }
}

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  isConfigured: boolean;
}

export function getSupabaseConfig(): SupabaseConfig {
  const url = import.meta.env.VITE_SUPABASE_URL || '';
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
  return {
    url,
    anonKey,
    isConfigured: Boolean(url && anonKey && url.startsWith('http')),
  };
}

// Gera o número sequencial do pedido no formato oficial #LS-XXXXXX
export function generateNextOrderNumber(): string {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SEQ);
    let seq = raw ? parseInt(raw, 10) : 123;
    if (isNaN(seq) || seq < 1) seq = 123;
    seq += 1;
    localStorage.setItem(STORAGE_KEY_SEQ, seq.toString());
    const padded = String(seq).padStart(6, '0');
    return `#LS-${padded}`;
  } catch {
    const random = Math.floor(100000 + Math.random() * 900000);
    return `#LS-${random}`;
  }
}

// Salva o pedido localmente (histórico do dispositivo)
export function saveOrderLocally(order: Order): void {
  try {
    saveCustomerProfile(order.customer);
    const existing = getLocalOrders();
    const filtered = existing.filter((o) => o.id !== order.id);
    const updated = [order, ...filtered];
    localStorage.setItem(STORAGE_KEY_ORDERS, JSON.stringify(updated));
    notifyOrdersUpdated();
  } catch (error) {
    console.warn('Erro ao salvar pedido localmente:', error);
  }
}

// Recupera os pedidos salvos no dispositivo (com fallback inicial para pedidos reais de Luanda)
export function getLocalOrders(): Order[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_ORDERS);
    if (!raw) {
      // Inicializa com dados de Luanda para relatórios e guias estarem prontos de fábrica
      localStorage.setItem(STORAGE_KEY_ORDERS, JSON.stringify(SAMPLE_LUANDA_ORDERS));
      return SAMPLE_LUANDA_ORDERS;
    }
    const parsed = JSON.parse(raw) as Order[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return SAMPLE_LUANDA_ORDERS;
  }
}

// Apaga um pedido do registo local
export function deleteLocalOrder(orderId: string): void {
  try {
    const orders = getLocalOrders();
    const updated = orders.filter((o) => o.id !== orderId);
    localStorage.setItem(STORAGE_KEY_ORDERS, JSON.stringify(updated));
    notifyOrdersUpdated();
  } catch (error) {
    console.warn('Erro ao remover pedido:', error);
  }
}

// Restaura os pedidos de demonstração de Luanda
export function resetDemoOrders(): void {
  try {
    localStorage.setItem(STORAGE_KEY_ORDERS, JSON.stringify(SAMPLE_LUANDA_ORDERS));
    notifyOrdersUpdated();
  } catch (error) {
    console.warn('Erro ao restaurar pedidos demo:', error);
  }
}

// Atualiza o estado de um pedido local (ex: PENDENTE, EM_PREPARACAO, etc.)
export function updateLocalOrderStatus(orderId: string, status: OrderStatus): void {
  try {
    const orders = getLocalOrders();
    const updated = orders.map((o) => (o.id === orderId ? { ...o, status } : o));
    localStorage.setItem(STORAGE_KEY_ORDERS, JSON.stringify(updated));
    notifyOrdersUpdated();
  } catch (error) {
    console.warn('Erro ao atualizar status do pedido:', error);
  }
}

// Registra o pedido no Supabase (com fallback e resiliência offline)
export async function registerOrder(order: Order): Promise<{ success: boolean; id: string; error?: string }> {
  // Salva de imediato no armazenamento local robusto para não perder nenhum dado
  saveOrderLocally(order);

  // Toca campainha da caixa registradora e dispara notificação push se permitido
  try {
    sendOrderSystemNotification(order);
  } catch (soundErr) {
    console.warn('Erro ao tocar notificação sonora:', soundErr);
  }

  const config = getSupabaseConfig();

  // Se o Supabase estiver configurado no .env, envia para a tabela 'orders'
  if (config.isConfigured) {
    try {
      const response = await fetch(`${config.url}/rest/v1/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: config.anonKey,
          Authorization: `Bearer ${config.anonKey}`,
          Prefer: 'return=representation',
        },
        body: JSON.stringify({
          id: order.id,
          order_number: order.orderNumber,
          customer_name: order.customer.name,
          customer_phone: order.customer.phone,
          delivery_zone: order.customer.zoneName,
          address: order.customer.address,
          reference_point: order.customer.reference,
          notes: order.customer.notes || '',
          subtotal: order.subtotal,
          delivery_fee: order.deliveryFee,
          total: order.total,
          status: order.status,
          items: order.items,
          created_at: order.createdAt,
        }),
      });

      if (!response.ok) {
        console.warn('Resposta Supabase não-200:', response.statusText);
      }
    } catch (apiError) {
      console.warn('Conexão Supabase temporariamente indisponível (salvo localmente com sucesso):', apiError);
    }
  }

  return { success: true, id: order.id };
}
