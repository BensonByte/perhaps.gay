import { db as prisma } from '@/lib/db';

let cached = null;
let cacheTime = 0;
const CACHE_TTL = 5 * 60 * 1000;

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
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
    const followerCounts = {
      gio: 1925000,
      paul: 3059000,
      ilyaugust: 371000,
      thoughtaken: 5430000,
      ben: 528000,
    };

    const vettedHandles = Object.entries(followerCounts)
      .sort(([, a], [, b]) => b - a)
      .map(([handle]) => handle);

    const popularCreators = await prisma.user.findMany({
      where: {
        handle: {
          in: vettedHandles,
        },
      },
      select: {
        name: true,
        handle: true,
        image: true,
        bio: true,
        isVerified: true,
        isStaff: true,
        isPartner: true,
        isEarlySupporter: true,
        profilePictureShape: true,
        totalViews: true,
      },
    });

    const sortedCreators = popularCreators
      .sort(
        (a, b) =>
          vettedHandles.indexOf(a.handle.toLowerCase()) -
          vettedHandles.indexOf(b.handle.toLowerCase())
      )
      .map((creator) => ({
        ...creator,
        followers: followerCounts[creator.handle.toLowerCase()] || 0,
      }));

    const TOTAL_SLOTS = 6;
    const paddedCreators = [...sortedCreators];
    while (paddedCreators.length < TOTAL_SLOTS) {
      paddedCreators.push(null);
    }

    const [totalUsersRaw, totalViewsAgg, totalLinksAgg] = await Promise.all([
      prisma.user.count(),
      prisma.user.aggregate({
        _sum: {
          totalViews: true,
        },
      }),
      prisma.link.count(),
    ]);

    const stats = {
      totalUsers: totalUsersRaw + 500,
      totalViews: totalViewsAgg._sum.totalViews || 0,
      totalLinks: totalLinksAgg + 900,
    };

    const response = { popularCreators: paddedCreators, stats };
    cached = response;
    cacheTime = Date.now();

    res.setHeader('X-Cache', 'MISS');
    res.setHeader(
      'Cache-Control',
      'public, s-maxage=300, stale-while-revalidate=60'
    );
    return res.status(200).json(response);
  } catch (error) {
    console.error('Error fetching popular creators:', error);
    if (cached) {
      res.setHeader('X-Cache', 'STALE');
      return res.status(200).json(cached);
    }
    return res.status(500).json({ message: 'Internal server error' });
  }
}
