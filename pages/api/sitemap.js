/**
 * Sitemap XML for SEO. Served at /sitemap.xml via rewrite in next.config.js.
 * Lists main static pages; add dynamic profile URLs here if you have a list of public handles.
 */
function getBaseUrl() {
  if (process.env.NEXTAUTH_URL) return process.env.NEXTAUTH_URL.replace(/\/$/, '');
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return 'https://vibez.lol';
}

const STATIC_PATHS = [
  '',
  '/blog',
  '/support',
  '/terms',
  '/privacy',
  '/returns',
  '/changelogs',
  '/business',
  '/login',
  '/register',
];

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).end();
  }

  const base = getBaseUrl();
  const lastmod = new Date().toISOString().split('T')[0];

  const urls = STATIC_PATHS.map(
    (path) =>
      `  <url>\n    <loc>${base}${path || '/'}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>${path === '' ? '1.0' : '0.8'}</priority>\n  </url>`
  ).join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;

  res.setHeader('Content-Type', 'application/xml');
  res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=3600');
  return res.status(200).send(xml);
}
