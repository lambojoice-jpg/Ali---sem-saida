const env = (import.meta as any).env || {};
const SUPABASE_URL = String(env.VITE_SUPABASE_URL || '').trim().replace(/\\/+$/, '');
const SUPABASE_PUBLISHABLE_KEY = String(env.VITE_SUPABASE_PUBLISHABLE_KEY || '').trim();
const TOPIC = 'realtime:catalog-live-updates';
const REST_TOPIC = 'catalog-live-updates';
const RECONNECT_DELAYS = [1000, 2000, 5000, 10000, 20000, 30000];

type CatalogUpdateListener = () => void;

const listeners = new Set<CatalogUpdateListener>();
let socket: WebSocket | null = null;
let reconnectTimer: number | null = null;
let heartbeatTimer: number | null = null;
let retryCount = 0;
let messageRef = 1;
let joined = false;

export function isCatalogRealtimeConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY);
}

function notifyListeners(): void {
  listeners.forEach((listener) => {
    try {
      listener();
    } catch (error) {
      console.error('[catalog-realtime] Listener error:', error);
    }
  });
}

function clearConnectionTimers(): void {
  if (heartbeatTimer !== null) {
    window.clearInterval(heartbeatTimer);
    heartbeatTimer = null;
  }
  if (reconnectTimer !== null) {
    window.clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
}

function scheduleReconnect(): void {
  if (listeners.size === 0 || reconnectTimer !== null) return;
  const delay = RECONNECT_DELAYS[Math.min(retryCount, RECONNECT_DELAYS.length - 1)];
  retryCount += 1;
  reconnectTimer = window.setTimeout(() => {
    reconnectTimer = null;
    connect();
  }, delay);
}

function connect(): void {
  if (
    !isCatalogRealtimeConfigured() ||
    typeof window === 'undefined' ||
    listeners.size === 0 ||
    (socket && (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING))
  ) return;

  const endpoint = new URL('/realtime/v1/websocket', SUPABASE_URL);
  endpoint.protocol = endpoint.protocol === 'https:' ? 'wss:' : 'ws:';
  endpoint.searchParams.set('apikey', SUPABASE_PUBLISHABLE_KEY);
  endpoint.searchParams.set('vsn', '1.0.0');

  const connection = new WebSocket(endpoint.toString());
  socket = connection;

  connection.onopen = () => {
    retryCount = 0;
    joined = false;
    connection.send(JSON.stringify({
      topic: TOPIC,
      event: 'phx_join',
      payload: {
        config: {
          broadcast: { ack: false, self: false },
          presence: { enabled: false, key: '' },
          private: false,
        },
      },
      ref: String(messageRef++),
      join_ref: '1',
    }));

    heartbeatTimer = window.setInterval(() => {
      if (connection.readyState === WebSocket.OPEN) {
        connection.send(JSON.stringify({
          topic: 'phoenix',
          event: 'heartbeat',
          payload: {},
          ref: String(messageRef++),
        }));
      }
    }, 25000);
  };

  connection.onmessage = (event: MessageEvent) => {
    let message: any;
    try {
      message = JSON.parse(String(event.data));
    } catch {
      return;
    }

    if (
      message?.topic === TOPIC &&
      message?.event === 'phx_reply' &&
      message?.payload?.status === 'ok'
    ) {
      if (!joined) {
        joined = true;
        // Reconcile once after every connection/reconnection to recover missed events.
        notifyListeners();
      }
      return;
    }

    if (
      message?.topic === TOPIC &&
      message?.event === 'broadcast' &&
      message?.payload?.event === 'catalog_updated'
    ) {
      notifyListeners();
      return;
    }

    if (message?.topic === TOPIC && (message?.event === 'phx_error' || message?.event === 'phx_close')) {
      connection.close();
    }
  };

  connection.onerror = () => {
    try {
      connection.close();
    } catch {
      // The close handler schedules reconnection.
    }
  };

  connection.onclose = () => {
    if (socket === connection) socket = null;
    joined = false;
    if (heartbeatTimer !== null) {
      window.clearInterval(heartbeatTimer);
      heartbeatTimer = null;
    }
    scheduleReconnect();
  };
}

export function subscribeToCatalogUpdates(listener: CatalogUpdateListener): () => void {
  if (!isCatalogRealtimeConfigured() || typeof window === 'undefined') return () => undefined;

  listeners.add(listener);
  if (listeners.size === 1) connect();

  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      clearConnectionTimers();
      const current = socket;
      socket = null;
      joined = false;
      if (current && current.readyState !== WebSocket.CLOSED) current.close();
    }
  };
}
