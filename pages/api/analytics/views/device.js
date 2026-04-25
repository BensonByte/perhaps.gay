import { db } from '@/lib/db';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).end();
  }

  try {
    const { handle } = req.query;

    if (!handle || typeof handle !== 'string') {
      return res.status(404).end();
    }

    // Find the user first
    const user = await db.user.findFirst({
      where: {
        handle: handle.toLowerCase(),
      },
      select: {
        id: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Get device analytics data
    const deviceStats = await db.pageView.groupBy({
      by: ['userAgent'],
      where: {
        userId: user.id,
      },
      _count: {
        userAgent: true,
      },
      orderBy: {
        _count: {
          userAgent: 'desc',
        },
      },
    });

    // Process user agents to categorize devices
    const deviceData = deviceStats.map(stat => {
      const ua = stat.userAgent.toLowerCase();
      let device = 'Unknown';

      if (ua.includes('mobile') || ua.includes('android') || ua.includes('iphone')) {
        device = 'Mobile';
      } else if (ua.includes('tablet') || ua.includes('ipad')) {
        device = 'Tablet';
      } else if (ua.includes('windows') || ua.includes('macintosh') || ua.includes('linux')) {
        device = 'Desktop';
      }

      return {
        device,
        count: stat._count.userAgent,
      };
    });

    // Aggregate by device category
    const aggregatedData = deviceData.reduce((acc, curr) => {
      const existing = acc.find(item => item.device === curr.device);
      if (existing) {
        existing.count += curr.count;
      } else {
        acc.push(curr);
      }
      return acc;
    }, []);

    return res.status(200).json(aggregatedData);
  } catch (error) {
    console.error('Error fetching device analytics:', error);
    return res.status(500).json({ error: 'Failed to fetch device analytics' });
  }
}
