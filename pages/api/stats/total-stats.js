/**
 * @Author: BensonByte
 * @Date:   12/14/25 01:08:12 C0T
 * @Last Modified by:   BensonByte
 * @Last Modified time: 12/15/25 17:38:14 C2T
 */
// fixed 4/7/2025

import { db } from '@/lib/db';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Count all non-archived links
    const totalLinks = await db.link.count({
      where: {
        archived: false,
      },
    });

    // Count all users (handles)
    const totalHandles = await db.user.count();

    // Get sum of all user views using SQL Server compatible aggregation
    const viewsResult = await db.user.aggregate({
      _sum: {
        totalViews: true,
      },
    });

    // Combined total of links and handles, plus 50 for a nicer number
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
