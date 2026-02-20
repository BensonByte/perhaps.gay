import { db } from '@/lib/db';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const totalLinks = await db.link.count({
      where: {
        archived: false,
      },
    });

    const totalHandles = await db.user.count();

    const viewsResult = await db.user.aggregate({
      _sum: {
        totalViews: true,
      },
    });

    const combinedTotal = totalLinks + totalHandles + 539;

    return res.status(200).json({
      totalLinks: combinedTotal,
      totalViews: viewsResult._sum.totalViews + 8963 || 0,
    });
  } catch (error) {
    console.error('Error fetching total stats:', error);
    return res.status(500).json({ error: 'Failed to fetch total stats' });
  }
}
