import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {ErrorBoundary} from './components/ErrorBoundary.tsx';
import './index.css';

// Silencia erros benignos de WebSocket/HMR inerentes ao ambiente sandboxed do Vite no preview
if (typeof window !== 'undefined') {
  // Recover once automatically if a user with an open tab hits a stale JS chunk after a new deploy
  window.addEventListener('vite:preloadError', (event) => {
    try {
      const key = 'semsaida_chunk_reload_at';
      const last = Number(sessionStorage.getItem(key) || '0');
      if (Date.now() - last > 15_000) {
        event.preventDefault();
        sessionStorage.setItem(key, String(Date.now()));
        window.location.reload();
      }
    } catch {
      // ignore sessionStorage errors
    }
  });

  const origError = console.error;
  console.error = (...args: any[]) => {
    const first = args[0];
    const firstMsg = typeof first === 'string' ? first : (first?.message ? String(first.message) : '');
    if (
      firstMsg.includes('[vite]') ||
      firstMsg.includes('failed to connect to websocket') ||
      firstMsg.includes('WebSocket closed without opened') ||
      firstMsg.includes('vite-plugin-pwa')
    ) {
      return;
    }
    origError.apply(console, args);
  };

  const origWarn = console.warn;
  console.warn = (...args: any[]) => {
    const first = args[0];
    const firstMsg = typeof first === 'string' ? first : (first?.message ? String(first.message) : '');
    if (
      firstMsg.includes('[vite]') ||
      firstMsg.includes('failed to connect to websocket')
    ) {
      return;
    }
    origWarn.apply(console, args);
  };

  window.addEventListener('error', (event) => {
    const msg = event?.message || '';
    if (msg.includes('WebSocket') || msg.includes('vite') || msg.includes('websocket')) {
      event.preventDefault();
      event.stopImmediatePropagation?.();
    }
  });

  window.addEventListener('unhandledrejection', (event) => {
    const msg = event?.reason?.message || String(event?.reason || '');
    if (msg.includes('WebSocket') || msg.includes('vite') || msg.includes('websocket')) {
      event.preventDefault();
      event.stopImmediatePropagation?.();
    }
  });
}

// Limpa apenas entradas obsoletas de APIs dinâmicas do catálogo no CacheStorage
// sem afetar caches estáticos da PWA, carrinho, encomendas ou localStorage.
async function purgeStaleCatalogCaches(): Promise<void> {
  if (typeof window === 'undefined' || !('caches' in window)) return;
  try {
    const cacheNames = await window.caches.keys();
    for (const name of cacheNames) {
      const cache = await window.caches.open(name);
      const requests = await cache.keys();
      for (const req of requests) {
        if (/\/api\/(?:catalog|products|store-status|health)(?:\?|$)/i.test(req.url)) {
          await cache.delete(req);
        }
      }
    }
  } catch {
    // ignore CacheStorage permission or quota errors
  }
}

function setupServiceWorkerUpdates(): void {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
  void purgeStaleCatalogCaches();

  if (!import.meta.env.PROD) return;

  const checkForUpdate = () => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) return;
    navigator.serviceWorker
      .getRegistration('/')
      .then((reg) => reg?.update().catch(() => {}))
      .catch(() => {});
  };

  window.addEventListener('online', () => {
    void purgeStaleCatalogCaches();
    checkForUpdate();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      checkForUpdate();
    }
  });

  // Periodic background check for updated SW bundle every 5 minutes while online
  window.setInterval(checkForUpdate, 5 * 60 * 1000);
}

setupServiceWorkerUpdates();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
