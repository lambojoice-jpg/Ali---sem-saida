import {
  addLocalAudit,
  createAutoBackup,
  ensureLocalDbInitialized,
  generateUUID,
  localDb,
  type SyncAction,
  type SyncEntity,
  type SyncQueueItem,
} from './localDb';
import { getAdminAuthHeaders } from '../hooks/useAdminAuth';
import type { Order } from '../types';

export type SystemConnectivityState =
  | 'ONLINE'
  | 'OFFLINE'
  | 'PENDING_SYNC'
  | 'SYNCING'
  | 'SYNC_ERROR'
  | 'PROTECTED_LOCAL';

export interface SyncStatusSnapshot {
  state: SystemConnectivityState;
  label: string;
  isOnline: boolean;
  isSyncing: boolean;
  pendingCount: number;
  errorCount: number;
  syncedCount: number;
  lastSyncAt: string | null;
  lastError: string | null;
  dbReady: boolean;
}

const BACKOFF_MS = [2000, 5000, 15000, 45000, 120000];
const MAX_ATTEMPTS = 8;

const STATE_LABELS: Record<SystemConnectivityState, string> = {
  ONLINE: 'ONLINE',
  OFFLINE: 'OFFLINE',
  PENDING_SYNC: 'SINCRONIZAÇÃO PENDENTE',
  SYNCING: 'A SINCRONIZAR',
  SYNC_ERROR: 'ERRO DE SINCRONIZAÇÃO',
  PROTECTED_LOCAL: 'DADOS LOCAIS PROTEGIDOS',
};

let isProcessing = false;
let lastSyncAt: string | null = null;
let lastError: string | null = null;
let dbReady = false;
let loopTimer: ReturnType<typeof setInterval> | null = null;
let initialized = false;

const listeners = new Set<(snapshot: SyncStatusSnapshot) => void>();

export function subscribeSyncStatus(cb: (snapshot: SyncStatusSnapshot) => void): () => void {
  listeners.add(cb);
  void emitStatus();
  return () => {
    listeners.delete(cb);
  };
}

export async function getSyncStatusSnapshot(): Promise<SyncStatusSnapshot> {
  const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
  let pendingCount = 0;
  let errorCount = 0;
  let syncedCount = 0;

  if (dbReady) {
    try {
      const [p, e, s] = await Promise.all([
        localDb.syncQueue.where('status').equals('PENDING').count(),
        localDb.syncQueue.where('status').equals('ERROR').count(),
        localDb.syncQueue.where('status').equals('SYNCED').count(),
      ]);
      pendingCount = p;
      errorCount = e;
      syncedCount = s;
    } catch {
      // ignore read error
    }
  }

  let state: SystemConnectivityState = 'ONLINE';
  if (isProcessing) {
    state = 'SYNCING';
  } else if (!isOnline) {
    state = 'OFFLINE';
  } else if (errorCount > 0) {
    state = 'SYNC_ERROR';
  } else if (pendingCount > 0) {
    state = 'PENDING_SYNC';
  } else if (dbReady && !lastSyncAt) {
    state = 'PROTECTED_LOCAL';
  } else {
    state = 'ONLINE';
  }

  return {
    state,
    label: STATE_LABELS[state],
    isOnline,
    isSyncing: isProcessing,
    pendingCount,
    errorCount,
    syncedCount,
    lastSyncAt,
    lastError,
    dbReady,
  };
}

async function emitStatus() {
  const snapshot = await getSyncStatusSnapshot();
  listeners.forEach((cb) => {
    try {
      cb(snapshot);
    } catch {
      // ignore listener errors
    }
  });
}

async function uploadDataUrlIfNeeded(dataUrl: string | undefined): Promise<string | undefined> {
  if (!dataUrl || !dataUrl.startsWith('data:image/')) return dataUrl;
  try {
    const res = await fetch('/api/admin/upload-image', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAdminAuthHeaders(),
      },
      body: JSON.stringify({ dataUrl }),
    });
    if (!res.ok) return dataUrl;
    const data = await res.json();
    return data.url || dataUrl;
  } catch {
    return dataUrl;
  }
}

/**
 * Enqueues a mutation into IndexedDB's persistent sync queue.
 * Never removes the item before remote persistence is confirmed.
 */
export async function enqueueSyncOperation(params: {
  entity: SyncEntity;
  action: SyncAction;
  entityId: string;
  payload: unknown;
  idempotencyKey?: string;
}): Promise<SyncQueueItem> {
  await ensureLocalDbInitialized();
  dbReady = true;

  const now = new Date().toISOString();
  const idempotencyKey =
    params.idempotencyKey || `${params.entity}:${params.action}:${params.entityId}:${generateUUID()}`;

  // Security guard: offline orders must NEVER be queued as approved/paid
  let safePayload = params.payload;
  if (params.entity === 'order' && params.action === 'UPSERT' && params.payload && typeof params.payload === 'object') {
    const orderPayload = params.payload as Order;
    safePayload = {
      ...orderPayload,
      approved: false,
      invoiceNumber: undefined,
      receiptNumber: undefined,
    };
  }

  const item: SyncQueueItem = {
    id: generateUUID(),
    idempotencyKey,
    entity: params.entity,
    action: params.action,
    entityId: params.entityId,
    payload: safePayload,
    status: 'PENDING',
    attempts: 0,
    maxAttempts: MAX_ATTEMPTS,
    createdAt: now,
    updatedAt: now,
    nextRetryAt: Date.now(),
  };

  // Deduplicate existing PENDING operations for the same entity + entityId so queue never piles up
  const existingPending = await localDb.syncQueue
    .where('entity')
    .equals(params.entity)
    .filter((q) => q.status === 'PENDING' && q.entityId === params.entityId)
    .toArray();
  if (existingPending.length > 0) {
    const idsToRemove = existingPending
      .filter((q) => params.action === 'DELETE' || q.action === params.action)
      .map((q) => q.id);
    if (idsToRemove.length > 0) {
      await localDb.syncQueue.bulkDelete(idsToRemove);
    }
  }

  await localDb.syncQueue.put(item);
  await addLocalAudit(
    params.entity,
    `QUEUE_${params.action}`,
    `Operação ${params.action} registada localmente (ID: ${params.entityId}) com chave de idempotência.`
  );
  void emitStatus();

  // Trigger immediate background flush if online
  if (typeof navigator === 'undefined' || navigator.onLine) {
    void processSyncQueue();
  }

  return item;
}

async function dispatchSingleOperation(
  item: SyncQueueItem
): Promise<{ ok: boolean; error?: string; conflict?: boolean; deferredAuth?: boolean }> {
  const adminHeaders = getAdminAuthHeaders();
  const hasAdminToken = Boolean(adminHeaders.Authorization);
  const commonHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Idempotency-Key': item.idempotencyKey,
    ...adminHeaders,
  };

  // Public customer order submission does NOT require admin auth
  if (item.entity === 'order' && item.action === 'UPSERT') {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Idempotency-Key': item.idempotencyKey,
      },
      body: JSON.stringify({
        ...(item.payload as Record<string, unknown>),
        idempotencyKey: item.idempotencyKey,
      }),
    });
    if (!res.ok) {
      return { ok: false, error: `Servidor respondeu ${res.status} ao sincronizar encomenda.` };
    }
    const data = await res.json();
    if (data?.order) {
      await localDb.orders.put(data.order);
    }
    return { ok: true };
  }

  // Admin operations wait quietly until an admin session is active (do NOT mark as ERROR)
  if (!hasAdminToken) {
    return {
      ok: false,
      deferredAuth: true,
    };
  }

  switch (item.entity) {
    case 'product': {
      if (item.action === 'DELETE') {
        const res = await fetch(`/api/admin/products/${encodeURIComponent(item.entityId)}`, {
          method: 'DELETE',
          headers: commonHeaders,
        });
        if (!res.ok && res.status !== 404) return { ok: false, error: `Erro ${res.status}` };
        return { ok: true };
      }
      if (item.action === 'UPDATE_PRICE') {
        const res = await fetch(`/api/admin/products/${encodeURIComponent(item.entityId)}/price`, {
          method: 'PATCH',
          headers: commonHeaders,
          body: JSON.stringify(item.payload),
        });
        if (!res.ok) return { ok: false, error: `Erro ${res.status}` };
        return { ok: true };
      }
      if (item.action === 'RESET') {
        const res = await fetch('/api/admin/products/reset', {
          method: 'POST',
          headers: commonHeaders,
        });
        if (!res.ok) return { ok: false, error: `Erro ${res.status}` };
        return { ok: true };
      }
      const p = item.payload as { mainImage?: string; [k: string]: unknown };
      const mainImage = await uploadDataUrlIfNeeded(p.mainImage);
      const res = await fetch('/api/admin/products', {
        method: 'POST',
        headers: commonHeaders,
        body: JSON.stringify({ ...p, mainImage }),
      });
      if (!res.ok) return { ok: false, error: `Erro ${res.status}` };
      return { ok: true };
    }

    case 'banner': {
      if (item.action === 'DELETE') {
        const res = await fetch(`/api/admin/banners/${encodeURIComponent(item.entityId)}`, {
          method: 'DELETE',
          headers: commonHeaders,
        });
        if (!res.ok && res.status !== 404) return { ok: false, error: `Erro ${res.status}` };
        return { ok: true };
      }
      const res = await fetch('/api/admin/banners', {
        method: 'POST',
        headers: commonHeaders,
        body: JSON.stringify(item.payload),
      });
      if (!res.ok) return { ok: false, error: `Erro ${res.status}` };
      return { ok: true };
    }

    case 'video': {
      if (item.action === 'DELETE') {
        const res = await fetch(`/api/admin/videos/${encodeURIComponent(item.entityId)}`, {
          method: 'DELETE',
          headers: commonHeaders,
        });
        if (!res.ok && res.status !== 404) return { ok: false, error: `Erro ${res.status}` };
        return { ok: true };
      }
      const res = await fetch('/api/admin/videos', {
        method: 'POST',
        headers: commonHeaders,
        body: JSON.stringify(item.payload),
      });
      if (!res.ok) return { ok: false, error: `Erro ${res.status}` };
      return { ok: true };
    }

    case 'campaign': {
      if (item.action === 'DELETE') {
        const res = await fetch(`/api/admin/campaigns/${encodeURIComponent(item.entityId)}`, {
          method: 'DELETE',
          headers: commonHeaders,
        });
        if (!res.ok && res.status !== 404) return { ok: false, error: `Erro ${res.status}` };
        return { ok: true };
      }
      const c = item.payload as { mediaType?: string; mediaUrl?: string; [k: string]: unknown };
      const mediaUrl =
        c.mediaType === 'image' && c.mediaUrl
          ? await uploadDataUrlIfNeeded(c.mediaUrl)
          : c.mediaUrl;
      const res = await fetch('/api/admin/campaigns', {
        method: 'POST',
        headers: commonHeaders,
        body: JSON.stringify({ ...c, mediaUrl }),
      });
      if (!res.ok) return { ok: false, error: `Erro ${res.status}` };
      return { ok: true };
    }

    case 'deliveryZone': {
      if (item.action === 'DELETE') {
        const res = await fetch(`/api/admin/delivery-zones/${encodeURIComponent(item.entityId)}`, {
          method: 'DELETE',
          headers: commonHeaders,
        });
        if (!res.ok && res.status !== 404) return { ok: false, error: `Erro ${res.status}` };
        return { ok: true };
      }
      if (item.action === 'RESET') {
        const res = await fetch('/api/admin/delivery-zones/reset', {
          method: 'POST',
          headers: commonHeaders,
        });
        if (!res.ok) return { ok: false, error: `Erro ${res.status}` };
        return { ok: true };
      }
      const res = await fetch('/api/admin/delivery-zones', {
        method: 'POST',
        headers: commonHeaders,
        body: JSON.stringify(item.payload),
      });
      if (!res.ok) return { ok: false, error: `Erro ${res.status}` };
      return { ok: true };
    }

    case 'order': {
      if (item.action === 'UPDATE_STATUS') {
        const payload = item.payload as { status: string };
        const res = await fetch(`/api/admin/orders/${encodeURIComponent(item.entityId)}/status`, {
          method: 'PATCH',
          headers: commonHeaders,
          body: JSON.stringify({ status: payload.status }),
        });
        if (!res.ok) return { ok: false, error: `Erro ${res.status}` };
        return { ok: true };
      }
      if (item.action === 'DELETE') {
        const res = await fetch(`/api/admin/orders/${encodeURIComponent(item.entityId)}`, {
          method: 'DELETE',
          headers: commonHeaders,
        });
        if (!res.ok && res.status !== 404) return { ok: false, error: `Erro ${res.status}` };
        return { ok: true };
      }
      return { ok: true };
    }

    case 'logo': {
      const payload = item.payload as { logoUrl: string | null };
      const uploadedUrl = payload.logoUrl ? await uploadDataUrlIfNeeded(payload.logoUrl) : null;
      const res = await fetch('/api/admin/logo', {
        method: 'POST',
        headers: commonHeaders,
        body: JSON.stringify({ logoUrl: uploadedUrl }),
      });
      if (!res.ok) return { ok: false, error: `Erro ${res.status}` };
      return { ok: true };
    }

    default:
      return { ok: true };
  }
}

export async function processSyncQueue(forceRetryErrors = false): Promise<{
  processed: number;
  succeeded: number;
  failed: number;
}> {
  if (isProcessing) return { processed: 0, succeeded: 0, failed: 0 };
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    void emitStatus();
    return { processed: 0, succeeded: 0, failed: 0 };
  }

  await ensureLocalDbInitialized();
  dbReady = true;

  if (forceRetryErrors) {
    const errors = await localDb.syncQueue.where('status').equals('ERROR').toArray();
    for (const errItem of errors) {
      await localDb.syncQueue.update(errItem.id, {
        status: 'PENDING',
        attempts: 0,
        lastError: undefined,
        nextRetryAt: Date.now(),
        updatedAt: new Date().toISOString(),
      });
    }
  }

  const now = Date.now();
  const pendingItems = (await localDb.syncQueue.where('status').equals('PENDING').toArray())
    .filter((i) => !i.nextRetryAt || i.nextRetryAt <= now)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));

  if (pendingItems.length === 0) {
    void emitStatus();
    return { processed: 0, succeeded: 0, failed: 0 };
  }

  isProcessing = true;
  void emitStatus();

  let succeeded = 0;
  let failed = 0;

  try {
    for (const item of pendingItems) {
      await localDb.syncQueue.update(item.id, {
        status: 'PROCESSING',
        updatedAt: new Date().toISOString(),
      });

      try {
        const result = await dispatchSingleOperation(item);
        if (result.deferredAuth) {
          // Leave as PENDING without incrementing attempts or setting lastError
          await localDb.syncQueue.update(item.id, {
            status: 'PENDING',
            updatedAt: new Date().toISOString(),
          });
          continue;
        }
        if (result.ok) {
          await localDb.syncQueue.update(item.id, {
            status: 'SYNCED',
            attempts: item.attempts + 1,
            lastError: undefined,
            updatedAt: new Date().toISOString(),
          });
          succeeded += 1;
          lastSyncAt = new Date().toISOString();
          lastError = null;
          await addLocalAudit(
            item.entity,
            'SYNC_CONFIRMED',
            `Sincronizado com sucesso: ${item.action} ${item.entityId}`
          );
        } else {
          const attempts = item.attempts + 1;
          const delay = BACKOFF_MS[Math.min(attempts - 1, BACKOFF_MS.length - 1)];
          const isFinal = attempts >= item.maxAttempts;
          await localDb.syncQueue.update(item.id, {
            status: isFinal ? 'ERROR' : 'PENDING',
            attempts,
            nextRetryAt: Date.now() + delay,
            lastError: result.error || 'Erro desconhecido ao sincronizar.',
            updatedAt: new Date().toISOString(),
          });
          failed += 1;
          lastError = result.error || null;
          await addLocalAudit(
            item.entity,
            isFinal ? 'SYNC_ERROR' : 'SYNC_RETRY_SCHEDULED',
            `${item.action} ${item.entityId}: ${result.error || 'Falha'} (tentativa ${attempts}/${item.maxAttempts})`,
            isFinal ? 'error' : 'warning'
          );
        }
      } catch (err) {
        const attempts = item.attempts + 1;
        const delay = BACKOFF_MS[Math.min(attempts - 1, BACKOFF_MS.length - 1)];
        const message = err instanceof Error ? err.message : 'Sem ligação ao servidor.';
        await localDb.syncQueue.update(item.id, {
          status: attempts >= item.maxAttempts ? 'ERROR' : 'PENDING',
          attempts,
          nextRetryAt: Date.now() + delay,
          lastError: message,
          updatedAt: new Date().toISOString(),
        });
        failed += 1;
        lastError = message;
      }
    }

    if (succeeded > 0) {
      await createAutoBackup('Após sincronização concluída');
    }
  } finally {
    isProcessing = false;
    void emitStatus();
  }

  return { processed: pendingItems.length, succeeded, failed };
}

export async function listSyncQueueItems(limit = 100): Promise<SyncQueueItem[]> {
  await ensureLocalDbInitialized();
  return localDb.syncQueue.orderBy('createdAt').reverse().limit(limit).toArray();
}

export async function clearSyncedQueueHistory(): Promise<number> {
  await ensureLocalDbInitialized();
  const syncedKeys = await localDb.syncQueue.where('status').equals('SYNCED').primaryKeys();
  if (syncedKeys.length > 0) {
    await localDb.syncQueue.bulkDelete(syncedKeys);
  }
  void emitStatus();
  return syncedKeys.length;
}

export async function clearErrorQueueItems(): Promise<number> {
  await ensureLocalDbInitialized();
  const errorKeys = await localDb.syncQueue.where('status').equals('ERROR').primaryKeys();
  if (errorKeys.length > 0) {
    await localDb.syncQueue.bulkDelete(errorKeys);
  }
  lastError = null;
  void emitStatus();
  return errorKeys.length;
}

export function initSyncEngine(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  void (async () => {
    await ensureLocalDbInitialized();
    dbReady = true;
    // Recover any items stuck in PROCESSING from a previous tab crash
    const stuck = await localDb.syncQueue.where('status').equals('PROCESSING').toArray();
    for (const s of stuck) {
      await localDb.syncQueue.update(s.id, {
        status: 'PENDING',
        nextRetryAt: Date.now(),
        updatedAt: new Date().toISOString(),
      });
    }
    // Auto-heal legacy ERROR rows created before auth-deferral fix (401/403/"Aguarda sessão")
    const legacyErrors = await localDb.syncQueue.where('status').equals('ERROR').toArray();
    for (const errRow of legacyErrors) {
      const msg = String(errRow.lastError || '');
      if (
        msg.includes('Aguarda sessão') ||
        msg.includes('Erro 401') ||
        msg.includes('Erro 403')
      ) {
        await localDb.syncQueue.update(errRow.id, {
          status: 'PENDING',
          attempts: 0,
          lastError: undefined,
          nextRetryAt: Date.now(),
          updatedAt: new Date().toISOString(),
        });
      }
    }
    void emitStatus();
    if (navigator.onLine) {
      void processSyncQueue();
    }
  })();

  window.addEventListener('online', () => {
    void emitStatus();
    void processSyncQueue();
  });

  window.addEventListener('offline', () => {
    void emitStatus();
  });

  window.addEventListener('semsaida:admin_auth_changed', () => {
    void emitStatus();
    if (navigator.onLine && getAdminAuthHeaders().Authorization) {
      void processSyncQueue(true);
    }
  });

  // Periodic background flush every 30s when online
  loopTimer = setInterval(() => {
    if (typeof navigator !== 'undefined' && navigator.onLine) {
      void processSyncQueue();
    }
  }, 30000);

  void loopTimer;
}
