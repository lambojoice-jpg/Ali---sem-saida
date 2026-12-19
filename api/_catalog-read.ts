const KV_KEY = 'semsaida:store_state:v1';
const SUPABASE_TABLE = 'store_state';
const SUPABASE_ROW_ID = 'main';

export interface PersistentCatalogSnapshot {
  version: number;
  updatedAt: string;
  products: any[];
}

function getPrimaryBackendConfig():
  | { kind: 'kv'; url: string; token: string }
  | { kind: 'supabase'; url: string; token: string }
  | null {
  const kvUrl = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '').trim();
  const kvToken = (process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '').trim();
  if (kvUrl && kvToken) return { kind: 'kv', url: kvUrl.replace(/\\/+$/, ''), token: kvToken };

  const supabaseUrl = (process.env.SUPABASE_URL || '').trim();
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (supabaseUrl && serviceRoleKey) {
    return { kind: 'supabase', url: supabaseUrl.replace(/\\/+$/, ''), token: serviceRoleKey };
  }
  return null;
}

/**
 * Read-only access to the same primary store used by /api/catalog.
 * No seed, Firestore, local-file, or in-memory fallback is permitted here.
 */
export async function readPersistentCatalogState(): Promise<PersistentCatalogSnapshot> {
  const backend = getPrimaryBackendConfig();
  if (!backend) throw new Error('CATALOG_PRIMARY_STORE_NOT_CONFIGURED');

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    let payload: any;
    if (backend.kind === 'kv') {
      const response = await fetch(
        `${backend.url}/get/${encodeURIComponent(KV_KEY)}`,
        {
          headers: { Authorization: `Bearer ${backend.token}`, 'Cache-Control': 'no-cache' },
          cache: 'no-store',
          signal: controller.signal,
        }
      );
      if (!response.ok) throw new Error(`CATALOG_PRIMARY_STORE_HTTP_${response.status}`);
      const body: any = await response.json();
      payload = typeof body?.result === 'string' ? JSON.parse(body.result) : body?.result;
    } else {
      const response = await fetch(
        `${backend.url}/rest/v1/${SUPABASE_TABLE}?id=eq.${encodeURIComponent(SUPABASE_ROW_ID)}&select=payload`,
        {
          headers: {
            apikey: backend.token,
            Authorization: `Bearer ${backend.token}`,
            'Cache-Control': 'no-cache',
          },
          cache: 'no-store',
          signal: controller.signal,
        }
      );
      if (!response.ok) throw new Error(`CATALOG_PRIMARY_STORE_HTTP_${response.status}`);
      const rows: any = await response.json();
      payload = Array.isArray(rows) ? rows[0]?.payload : null;
    }

    if (!payload || !Array.isArray(payload.products)) {
      throw new Error('CATALOG_PRIMARY_STORE_INVALID_PAYLOAD');
    }
    return {
      version: Number.isFinite(Number(payload.version)) ? Number(payload.version) : 0,
      updatedAt: String(payload.updatedAt || ''),
      products: payload.products,
    };
  } finally {
    clearTimeout(timeout);
  }
}
