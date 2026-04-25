import { db } from '@/lib/db';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).setHeader('Allow', 'GET').end();
  }

  const checkDb = req.query.db === '1' || req.query.db === 'true';

  try {
    if (checkDb) {
      await db.$queryRaw`SELECT 1`;
    }
  } catch (err) {
    console.error('[health] DB check failed:', err?.message);
    return res.status(503).json({
      ok: false,
      error: 'Service Unavailable',
      database: 'unhealthy',
    });
  }

  res.setHeader('Cache-Control', 'no-store, max-age=0');
  return res.status(200).json({
    ok: true,
    timestamp: new Date().toISOString(),
    ...(checkDb && { database: 'healthy' }),
  });
}
