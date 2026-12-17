import { INDEX_HTML_SHELL } from './_seo-data';
import {
  fetchLiveCatalogProducts,
  injectSeoIntoHtml,
  resolveSeoForRoute,
} from './_seo-shared';

export default async function handler(req: any, res: any) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.status(405).end('Method Not Allowed');
    return;
  }

  const rawUrl = String(req.url || '/');
  const parsed = new URL(rawUrl, 'https://alisemsaida.com');
  const routeParam = parsed.searchParams.get('route');
  const targetPath = routeParam
    ? routeParam.startsWith('/')
      ? routeParam
      : `/${routeParam}`
    : parsed.pathname;

  const products = await fetchLiveCatalogProducts();
  const seo = resolveSeoForRoute(targetPath, parsed.searchParams, products);
  const html = injectSeoIntoHtml(INDEX_HTML_SHELL, seo);

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader(
    'Cache-Control',
    seo.robots.includes('noindex')
      ? 'no-cache, no-store, must-revalidate'
      : 'public, max-age=0, s-maxage=60, stale-while-revalidate=300'
  );
  if (seo.robots.includes('noindex')) {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  }

  res.status(seo.statusCode);
  if (req.method === 'HEAD') {
    res.end();
    return;
  }
  res.send(html);
}
