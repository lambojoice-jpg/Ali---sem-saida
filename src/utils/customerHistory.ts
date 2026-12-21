/**
 * Utilitário para Gestão de Clientes Frequentes e Histórico por Telefone
 * Permite autopreenchimento imediato em 1 segundo e consulta de compras anteriores.
 */

import { CustomerInfo, Order } from '../types';
import { getLocalOrders } from '../lib/supabase';

const STORAGE_CUSTOMERS_KEY = 'semsaida_customers_cache_v1';

/**
 * Normaliza o telefone para comparação limpa
 */
export function normalizePhoneNumber(phone: string): string {
  if (!phone) return '';
  const digits = phone.replace(/\D/g, '');
  // Se começar com 244 e tiver 12 dígitos, extrai os últimos 9 dígitos
  if (digits.startsWith('244') && digits.length === 12) {
    return digits.slice(3);
  }
  return digits;
}

/**
 * Guarda ou atualiza o perfil do cliente na base local rápida
 */
export function saveCustomerProfile(customer: CustomerInfo): void {
  try {
    const raw = localStorage.getItem(STORAGE_CUSTOMERS_KEY);
    const directory: Record<string, CustomerInfo> = raw ? JSON.parse(raw) : {};
    const normPhone = normalizePhoneNumber(customer.phone);
    if (normPhone) {
      directory[normPhone] = { ...customer };
      localStorage.setItem(STORAGE_CUSTOMERS_KEY, JSON.stringify(directory));
    }
  } catch (err) {
    console.warn('Erro ao salvar perfil do cliente:', err);
  }
}

/**
 * Procura um cliente frequente pelo número de telefone
 * Primeiro no cache rápido, e em seguida no histórico de encomendas existentes.
 */
export function findCustomerByPhone(inputPhone: string): CustomerInfo | null {
  const norm = normalizePhoneNumber(inputPhone);
  if (!norm || norm.length < 9) return null;

  try {
    // 1. Verificar cache local de clientes
    const raw = localStorage.getItem(STORAGE_CUSTOMERS_KEY);
    if (raw) {
      const directory: Record<string, CustomerInfo> = JSON.parse(raw);
      if (directory[norm]) {
        return directory[norm];
      }
    }

    // 2. Verificar encomendas anteriores
    const orders = getLocalOrders();
    for (const order of orders) {
      const orderNorm = normalizePhoneNumber(order?.customer?.phone || '');
      if (
        orderNorm.length >= 9 &&
        (orderNorm === norm || orderNorm.endsWith(norm) || norm.endsWith(orderNorm))
      ) {
        // Guarda no cache para futuras consultas
        saveCustomerProfile(order.customer);
        return order.customer;
      }
    }
  } catch (e) {
    console.warn('Erro ao buscar cliente por telefone:', e);
  }

  return null;
}

/**
 * Recupera todas as encomendas de um cliente pelo telefone
 */
export function getCustomerOrdersByPhone(inputPhone: string): Order[] {
  const norm = normalizePhoneNumber(inputPhone);
  if (!norm || norm.length < 9) return [];

  const orders = getLocalOrders();
  return orders.filter((order) => {
    const orderNorm = normalizePhoneNumber(order?.customer?.phone || '');
    return (
      orderNorm.length >= 9 &&
      (orderNorm === norm || orderNorm.endsWith(norm) || norm.endsWith(orderNorm))
    );
  });
}

/**
 * Procura uma encomenda pelo número (ex: #LS-000123 ou LS-000123) ou ID
 */
export function findOrderByNumber(query: string): Order | null {
  if (!query) return null;
  const cleanQuery = query.trim().toUpperCase().replace(/^#/, '');
  if (!cleanQuery) return null;
  const orders = getLocalOrders();

  const found = orders.find((o) => {
    const orderNum = String(o?.orderNumber || '').toUpperCase();
    return (
      orderNum.replace(/^#/, '') === cleanQuery ||
      o?.id === query.trim() ||
      orderNum.includes(cleanQuery)
    );
  });

  return found || null;
}
