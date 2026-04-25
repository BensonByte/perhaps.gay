import { db as prisma } from '@/lib/db';

let cachedBanner = null;
let cacheTimestamp = 0;
const CACHE_TTL = 60 * 1000; // 60 seconds

const DEFAULT_BANNER = {
  isActive: false,
  message: '',
  type: 'info',
  startTime: null,
  endTime: null,
};

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Allow admin to bust the cache after updates
  const bustCache = req.query.bust === 'true';

  try {
    const now = Date.now();

    if (!bustCache && cachedBanner !== null && now - cacheTimestamp < CACHE_TTL) {
      res.setHeader('X-Cache', 'HIT');
      return res.status(200).json(cachedBanner);
    }

    const banner = await prisma.maintenanceBanner.findFirst();

    let response;
    if (!banner) {
      response = DEFAULT_BANNER;
    } else if (banner.isActive && banner.startTime && banner.endTime) {
      const currentTime = new Date();
      response = {
        ...banner,
        isActive: currentTime >= banner.startTime && currentTime <= banner.endTime,
      };
    } else {
      response = banner;
    }

    cachedBanner = response;
    cacheTimestamp = now;

    res.setHeader('X-Cache', 'MISS');
    return res.status(200).json(response);
  } catch (error) {
    console.error('Error retrieving banner settings:', error);

    // Serve stale cache if DB is unreachable
    if (cachedBanner !== null) {
      res.setHeader('X-Cache', 'STALE');
      return res.status(200).json(cachedBanner);
    }

    return res.status(200).json(DEFAULT_BANNER);
  }
}
