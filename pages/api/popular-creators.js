import { db } from '@/lib/db';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Get popular creators
    const popularCreators = await db.user.findMany({
      where: {
        isSuspended: false,
        handle: { not: null },
        totalViews: { gt: 0 },
      },
      orderBy: {
        totalViews: 'desc',
      },
      take: 6,
      select: {
        name: true,
        handle: true,
        image: true,
        bio: true,
        isVerified: true,
        isStaff: true,
        isPartner: true,
        isEarlySupporter: true,
        totalViews: true,
        profilePictureShape: true,
      },
    });

    // Get total stats
    const totalUsers = await db.user.count();
    const totalViews = await db.user.aggregate({
      _sum: {
        totalViews: true,
      },
    });
    const totalLinks = await db.link.count();

    return res.status(200).json({
      popularCreators,
      stats: {
        totalViews: totalViews._sum.totalViews || 0,
        totalLinks: totalLinks + 539,
      },
    });
  } catch (error) {
    console.error('Error fetching data:', error);
    return res.status(500).json({ error: 'Failed to fetch data' });
  }
}
