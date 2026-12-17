import { buildSitemapXml, fetchLiveCatalogProducts } from './_seo-shared';

export default async function handler(req: any, res: any) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.status(405).end('Method Not Allowed');
    return;
  }

  const products = await fetchLiveCatalogProducts();
  const xml = buildSitemapXml(products);

  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=300, stale-while-revalidate=600');
  res.status(200);
  if (req.method === 'HEAD') {
    res.end();
    return;
  }
  res.send(xml);
}
