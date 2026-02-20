/**
 * Dynamic robots.txt for SEO. Served at /robots.txt via rewrite in next.config.js.
 * Allows crawlers on public pages; disallows admin, api, and internal.
 */
function getBaseUrl() {
  if (process.env.NEXTAUTH_URL) return process.env.NEXTAUTH_URL.replace(/\/$/, '');
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return 'https://vibez.lol';
}

export default function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).end();
  }

  const base = getBaseUrl();
  const body = `User-agent: *
Allow: /
Allow: /blog
Allow: /support
Allow: /terms
Allow: /privacy
Allow: /returns
Allow: /changelogs
Allow: /business
Allow: /login
Allow: /register
Disallow: /admin
Disallow: /admin/
Disallow: /api/
Disallow: /internal
Disallow: /internal/
Disallow: /onboarding
Disallow: /accept-terms
Disallow: /preferences

Sitemap: ${base}/sitemap.xml
`;

  res.setHeader('Content-Type', 'text/plain');
  res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=3600');
  return res.status(200).send(body);
}
