import { Order, OrderStatus } from '../types';
import { sendOrderSystemNotification } from '../utils/soundNotification';
import { saveCustomerProfile } from '../utils/customerHistory';
import { getAdminAuthHeaders } from '../hooks/useAdminAuth';
import { localDb, saveOrderToLocalDb } from './localDb';
import { enqueueSyncOperation } from './syncEngine';

const STORAGE_KEY_ORDERS = 'semsaida_orders_client_v2';
export const EVENT_ORDERS_UPDATED = 'semsaida:orders_updated';

function notifyOrdersUpdated() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(EVENT_ORDERS_UPDATED));
  }
}

export interface ServerDbStatus {
  engine: string;
  connected: boolean;
  catalogVersion: number;
  totalProducts: number;
  totalOrders: number;
}

export async function fetchServerDbStatus(): Promise<ServerDbStatus | null> {
  try {
    const res = await fetch('/api/store-status', { cache: 'no-store' });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

// Local device order history (persisted in both localStorage mirror & IndexedDB)
export function saveOrderLocally(order: Order): void {
  try {
    saveCustomerProfile(order.customer);
    const existing = getLocalOrders();
    const filtered = existing.filter((o) => o.id !== order.id);
    const updated = [order, ...filtered].slice(0, 200);
    localStorage.setItem(STORAGE_KEY_ORDERS, JSON.stringify(updated));
    void saveOrderToLocalDb(order);
    notifyOrdersUpdated();
  } catch {
    // ignore storage errors
  }
}

export function getLocalOrders(): Order[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_ORDERS);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Order[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

// Generates a temporary local preview number only if server is unreachable offline
export function generateNextOrderNumber(): string {
  const random = Math.floor(100000 + Math.random() * 900000);
  return `#LS-${random}`;
}

// Customer submits order to backend server (Invoice & Receipt are NOT issued until Admin approves!)
// If offline or server fails, order is saved to IndexedDB AND queued with an idempotency key for safe sync.
export async function registerOrder(
  order: Order,
  options?: { silent?: boolean }
): Promise<{ success: boolean; id: string; order?: Order; error?: string; offlineQueued?: boolean }> {
  if (!options?.silent) {
    try {
      sendOrderSystemNotification(order);
    } catch {
      // ignore sound errors
    }
  }

  // Always enforce unapproved state on client creation
  const safeOrder: Order = {
    ...order,
    approved: false,
    invoiceNumber: undefined,
    receiptNumber: undefined,
  };

  // Persist locally immediately so order history and offline resilience are never lost
  saveOrderLocally(safeOrder);

  try {
    const bodyJson = JSON.stringify({ ...safeOrder, idempotencyKey: safeOrder.id });
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    let res: Response;
    try {
      res = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Idempotency-Key': safeOrder.id,
        },
        body: bodyJson,
        keepalive: bodyJson.length < 55000,
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }

    if (res.ok) {
      const data = await res.json();
      if (data?.order) {
        const serverOrder: Order = data.order;
        saveOrderLocally(serverOrder);
        return { success: true, id: serverOrder.id, order: serverOrder, offlineQueued: false };
      }
    }
  } catch {
    // Fall through to resilient offline queue below
  }

  // Offline-first fallback: enqueue for idempotent background sync when connection returns
  await enqueueSyncOperation({
    entity: 'order',
    action: 'UPSERT',
    entityId: safeOrder.id,
    payload: safeOrder,
    idempotencyKey: `order:UPSERT:${safeOrder.id}:${safeOrder.whatsappSent ? 'sent' : 'draft'}`,
  });

  return { success: true, id: safeOrder.id, order: safeOrder, offlineQueued: true };
}

export async function trackOrderPublic(orderNumber: string): Promise<Partial<Order> | null> {
  try {
    const res = await fetch(`/api/orders/track/${encodeURIComponent(orderNumber.trim())}`, {
      cache: 'no-store',
    });
    if (res.ok) {
      const data = await res.json();
      return data.order || null;
    }
  } catch {
    // fallback to local device lookup
  }

  const normalized = orderNumber.trim().toUpperCase().replace(/^#/, '');
  const localMatch = getLocalOrders().find(
    (o) => String(o?.orderNumber || '').toUpperCase().replace(/^#/, '') === normalized
  );
  return localMatch || null;
}

/* =====================================================================
   Admin-Protected Server Order Management & Approval-Gated Invoicing
   ===================================================================== */

function emitAdminSessionExpired() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('semsaida:admin_session_expired'));
  }
}

export async function fetchAdminOrders(): Promise<Order[]> {
  try {
    const res = await fetch('/api/admin/orders', {
      headers: getAdminAuthHeaders(),
      cache: 'no-store',
    });
    if (res.status === 401) {
      emitAdminSessionExpired();
      return getLocalOrders();
    }
    if (res.ok) {
      const data = await res.json();
      const serverOrders: Order[] = Array.isArray(data.orders) ? data.orders : [];
      // Mirror server orders locally so admin can consult reports offline
      try {
        localStorage.setItem(STORAGE_KEY_ORDERS, JSON.stringify(serverOrders.slice(0, 200)));
        if (serverOrders.length > 0) {
          void localDb.orders.bulkPut(serverOrders);
        }
      } catch {
        // ignore cache errors
      }
      return serverOrders;
    }
  } catch {
    // offline fallback below
  }
  return getLocalOrders();
}

export async function approveOrderServer(
  orderId: string
): Promise<{ success: boolean; order?: Order; message?: string }> {
  // Security rule: offline operations must NEVER be treated as confirmed payments or issued invoices.
  try {
    const res = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}/approve`, {
      method: 'POST',
      headers: getAdminAuthHeaders(),
    });
    if (res.status === 401) {
      emitAdminSessionExpired();
      return { success: false, message: 'Sessão administrativa expirada. Inicie sessão novamente.' };
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { success: false, message: data.error || 'Erro ao aprovar venda.' };
    }
    if (data.order) {
      saveOrderLocally(data.order);
    }
    notifyOrdersUpdated();
    return { success: true, order: data.order, message: data.message };
  } catch {
    return {
      success: false,
      message:
        'Aprovação de pagamento e emissão de fatura/recibo exigem ligação ao servidor para garantir integridade fiscal.',
    };
  }
}

export async function updateOrderStatusServer(
  orderId: string,
  status: OrderStatus
): Promise<{ success: boolean; order?: Order; offlineQueued?: boolean }> {
  // Optimistic local update
  updateLocalOrderStatus(orderId, status);

  try {
    const res = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        ...getAdminAuthHeaders(),
      },
      body: JSON.stringify({ status }),
    });
    if (res.status === 401) {
      emitAdminSessionExpired();
      return { success: false };
    }
    if (res.ok) {
      const data = await res.json();
      if (data.order) saveOrderLocally(data.order);
      notifyOrdersUpdated();
      return { success: true, order: data.order, offlineQueued: false };
    }
  } catch {
    // fall through to sync queue
  }

  await enqueueSyncOperation({
    entity: 'order',
    action: 'UPDATE_STATUS',
    entityId: orderId,
    payload: { status },
  });
  return { success: true, offlineQueued: true };
}

export async function deleteOrderServer(orderId: string): Promise<boolean> {
  try {
    const res = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
      method: 'DELETE',
      headers: getAdminAuthHeaders(),
    });
    if (res.status === 401) {
      emitAdminSessionExpired();
      return false;
    }
    if (res.ok) {
      deleteLocalOrder(orderId);
      notifyOrdersUpdated();
      return true;
    }
    if (res.status === 404) {
      deleteLocalOrder(orderId);
      return true;
    }
  } catch {
    // fall through to queue when offline
  }

  deleteLocalOrder(orderId);
  await enqueueSyncOperation({
    entity: 'order',
    action: 'DELETE',
    entityId: orderId,
    payload: { id: orderId },
  });
  return true;
}

// Local helpers kept safe so existing imports don't break
export function deleteLocalOrder(orderId: string): void {
  try {
    const updated = getLocalOrders().filter((o) => o.id !== orderId);
    localStorage.setItem(STORAGE_KEY_ORDERS, JSON.stringify(updated));
    void localDb.orders.delete(orderId);
    notifyOrdersUpdated();
  } catch {
    // ignore
  }
}

export function updateLocalOrderStatus(orderId: string, status: OrderStatus): void {
  try {
    const updated = getLocalOrders().map((o) => (o.id === orderId ? { ...o, status } : o));
    localStorage.setItem(STORAGE_KEY_ORDERS, JSON.stringify(updated));
    const target = updated.find((o) => o.id === orderId);
    if (target) void localDb.orders.put(target);
    notifyOrdersUpdated();
  } catch {
    // ignore
  }
}

export function resetDemoOrders(): void {
  try {
    localStorage.removeItem(STORAGE_KEY_ORDERS);
    void localDb.orders.clear();
    notifyOrdersUpdated();
  } catch {
    // ignore
  }
}
