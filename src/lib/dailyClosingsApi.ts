import { getAdminAuthHeaders } from '../hooks/useAdminAuth';
import type {
  DailyClosingPreview,
  DailyClosingReconciliation,
  DailyClosingRecord,
  Order,
} from '../types';
import {
  computeDailyClosingPreview,
  computeDailyClosingReconciliation,
  getTodayLuandaDate,
} from '../utils/dailyClosing';

export interface DailyClosingWithReconciliation extends DailyClosingRecord {
  reconciliation: DailyClosingReconciliation;
}

const LOCAL_CLOSINGS_KEY = 'semsaida_daily_closings_cache_v1';

function readCachedClosings(): DailyClosingRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_CLOSINGS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeCachedClosings(closings: DailyClosingRecord[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCAL_CLOSINGS_KEY, JSON.stringify(closings));
  } catch {
    // ignore storage quota errors
  }
}

export async function fetchDailyClosingPreview(
  businessDate: string,
  fallbackOrders: Order[]
): Promise<{
  preview: DailyClosingPreview;
  todayLuanda: string;
  fromServer: boolean;
}> {
  const headers = getAdminAuthHeaders();
  if (headers.Authorization) {
    try {
      const res = await fetch(
        `/api/admin/daily-closings/preview?date=${encodeURIComponent(businessDate)}`,
        {
          headers,
          cache: 'no-store',
        }
      );
      if (res.status === 401 && typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('semsaida:admin_session_expired'));
      }
      if (res.ok) {
        const data = await res.json();
        if (data?.preview) {
          if (data.preview.closing) {
            const cached = readCachedClosings();
            const merged = [
              data.preview.closing,
              ...cached.filter((c) => c.businessDate !== data.preview.closing.businessDate),
            ];
            writeCachedClosings(merged);
          }
          return {
            preview: data.preview as DailyClosingPreview,
            todayLuanda: String(data.todayLuanda || getTodayLuandaDate()),
            fromServer: true,
          };
        }
      }
    } catch {
      // fall back cleanly to local calculation when offline
    }
  }

  const cached = readCachedClosings();
  const existing = cached.find((c) => c.businessDate === businessDate) || null;
  return {
    preview: computeDailyClosingPreview(fallbackOrders, businessDate, existing, cached),
    todayLuanda: getTodayLuandaDate(),
    fromServer: false,
  };
}

export async function fetchDailyClosingsHistory(
  fallbackOrders: Order[],
  filters?: { from?: string; to?: string }
): Promise<{
  closings: DailyClosingWithReconciliation[];
  todayLuanda: string;
  fromServer: boolean;
}> {
  const headers = getAdminAuthHeaders();
  const params = new URLSearchParams();
  if (filters?.from) params.set('from', filters.from);
  if (filters?.to) params.set('to', filters.to);
  const qs = params.toString() ? `?${params.toString()}` : '';

  if (headers.Authorization) {
    try {
      const res = await fetch(`/api/admin/daily-closings${qs}`, {
        headers,
        cache: 'no-store',
      });
      if (res.status === 401 && typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('semsaida:admin_session_expired'));
      }
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data?.closings)) {
          if (!filters?.from && !filters?.to) {
            writeCachedClosings(
              data.closings.map(({ reconciliation: _r, ...rest }: DailyClosingWithReconciliation) => rest)
            );
          }
          return {
            closings: data.closings as DailyClosingWithReconciliation[],
            todayLuanda: String(data.todayLuanda || getTodayLuandaDate()),
            fromServer: true,
          };
        }
      }
    } catch {
      // offline fallback
    }
  }

  const cached = readCachedClosings()
    .filter((c) => {
      if (filters?.from && c.businessDate < filters.from) return false;
      if (filters?.to && c.businessDate > filters.to) return false;
      return true;
    })
    .sort((a, b) => b.businessDate.localeCompare(a.businessDate))
    .map((closing) => ({
      ...closing,
      reconciliation: computeDailyClosingReconciliation(fallbackOrders, closing),
    }));

  return {
    closings: cached,
    todayLuanda: getTodayLuandaDate(),
    fromServer: false,
  };
}

export async function confirmDailyClosingServer(params: {
  businessDate: string;
  notes?: string;
}): Promise<{
  ok: boolean;
  closing?: DailyClosingRecord;
  preview?: DailyClosingPreview;
  message?: string;
  error?: string;
  status?: number;
}> {
  const headers = getAdminAuthHeaders();
  if (!headers.Authorization) {
    return {
      ok: false,
      status: 401,
      error: 'Sessão administrativa expirada. Autentique-se novamente para confirmar o fecho.',
    };
  }

  try {
    const res = await fetch('/api/admin/daily-closings', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
      body: JSON.stringify({
        businessDate: params.businessDate,
        notes: params.notes,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401 && typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('semsaida:admin_session_expired'));
    }
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        error: data?.error || `Não foi possível confirmar o fecho (HTTP ${res.status}).`,
      };
    }

    if (data?.closing) {
      const cached = readCachedClosings();
      const merged = [
        data.closing as DailyClosingRecord,
        ...cached.filter((c) => c.businessDate !== data.closing.businessDate),
      ].sort((a, b) => b.businessDate.localeCompare(a.businessDate));
      writeCachedClosings(merged);
    }

    return {
      ok: true,
      closing: data.closing,
      preview: data.preview,
      message: data.message,
      status: res.status,
    };
  } catch {
    return {
      ok: false,
      status: 0,
      error: 'Sem ligação ao servidor. O Fecho do Dia oficial requer ligação ativa ao servidor.',
    };
  }
}

export async function deleteOrdersForDayServer(businessDate: string): Promise<{
  ok: boolean;
  deletedCount?: number;
  remainingOrders?: number;
  message?: string;
  error?: string;
  status?: number;
}> {
  const headers = getAdminAuthHeaders();
  if (!headers.Authorization) {
    return {
      ok: false,
      status: 401,
      error: 'Sessão administrativa expirada. Autentique-se novamente para eliminar os pedidos.',
    };
  }

  try {
    const res = await fetch('/api/admin/daily-closings/delete-orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
      body: JSON.stringify({
        businessDate,
        confirmDelete: true,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401 && typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('semsaida:admin_session_expired'));
    }
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        error: data?.error || `Não foi possível eliminar os pedidos do dia (HTTP ${res.status}).`,
      };
    }

    return {
      ok: true,
      deletedCount: Number(data?.deletedCount ?? 0),
      remainingOrders: Number(data?.remainingOrders ?? 0),
      message: data?.message,
      status: res.status,
    };
  } catch {
    return {
      ok: false,
      status: 0,
      error: 'Sem ligação ao servidor. A eliminação requer ligação ativa ao servidor.',
    };
  }
}
