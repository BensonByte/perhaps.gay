import { db } from '@/lib/db';

let cached = null;
let cacheTime = 0;
const CACHE_TTL = 5 * 60 * 1000;

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const now = Date.now();
  if (cached && now - cacheTime < CACHE_TTL) {
    res.setHeader('X-Cache', 'HIT');
    res.setHeader(
      'Cache-Control',
      'public, s-maxage=300, stale-while-revalidate=60'
    );
    return res.status(200).json(cached);
  }

  try {
    const [totalLinks, totalHandles, viewsResult] = await Promise.all([
      db.link.count({ where: { archived: false } }),
      db.user.count(),
      db.user.aggregate({ _sum: { totalViews: true } }),
    ]);

    const combinedTotal = totalLinks + totalHandles + 539;

    const response = {
      totalLinks: combinedTotal,
      totalViews: viewsResult._sum.totalViews + 8963 || 0,
    };

    cached = response;
    cacheTime = Date.now();

    res.setHeader('X-Cache', 'MISS');
    res.setHeader(
      'Cache-Control',
      'public, s-maxage=300, stale-while-revalidate=60'
    );
    return res.status(200).json(response);
  } catch (error) {
    console.error('Error fetching total stats:', error);
    if (cached) {
      res.setHeader('X-Cache', 'STALE');
      return res.status(200).json(cached);
    }
    return res.status(500).json({ error: 'Failed to fetch total stats' });
  }
}
