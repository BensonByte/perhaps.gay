/**
 * Activity Logs API
 * GET - Fetch user's activity logs
 */
import serverAuth from '@/lib/serverAuth';
import { db } from '@/lib/db';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { currentUser } = await serverAuth(req, res);

    const { limit, offset, category, startDate, endDate, summary } = req.query;

    // Check if the ActivityLog table exists by trying a simple query
    let tableExists = true;
    try {
      await db.$queryRaw`SELECT 1 FROM ActivityLog WHERE 1=0`;
    } catch (e) {
      tableExists = false;
    }

    if (!tableExists) {
      // Return empty data if table doesn't exist yet
      if (summary === 'true') {
        return res.status(200).json({
          totalLogs: 0,
          recentLogins: [],
          categoryBreakdown: {},
          notice: 'Activity logging not yet enabled. Run database migration to enable.',
        });
      }
      return res.status(200).json({
        logs: [],
        total: 0,
        notice: 'Activity logging not yet enabled. Run database migration to enable.',
      });
    }

    // If summary is requested, return activity summary
    if (summary === 'true') {
      const [totalLogs, recentLogins, categoryBreakdown] = await Promise.all([
        db.activityLog.count({ where: { userId: currentUser.id } }),
        db.activityLog.findMany({
          where: { userId: currentUser.id, action: 'login' },
          orderBy: { createdAt: 'desc' },
          take: 5,
        }),
        db.activityLog.groupBy({
          by: ['category'],
          where: { userId: currentUser.id },
          _count: { category: true },
        }),
      ]);

      return res.status(200).json({
        totalLogs,
        recentLogins,
        categoryBreakdown: categoryBreakdown.reduce((acc, item) => {
          acc[item.category] = item._count.category;
          return acc;
        }, {}),
      });
    }

    // Build where clause
    const where = {
      userId: currentUser.id,
      ...(category && category !== 'all' && { category }),
      ...(startDate || endDate
        ? {
            createdAt: {
              ...(startDate && { gte: new Date(startDate) }),
              ...(endDate && { lte: new Date(endDate) }),
            },
          }
        : {}),
    };

    // Fetch paginated activity logs
    const [logs, total] = await Promise.all([
      db.activityLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: Math.min(parseInt(limit) || 50, 100),
        skip: parseInt(offset) || 0,
      }),
      db.activityLog.count({ where }),
    ]);

    return res.status(200).json({ logs, total });
  } catch (error) {
    console.error('Error fetching activity logs:', error);
    
    // If it's a table not found error, return empty data
    if (error.message?.includes('ActivityLog') || error.code === 'P2021') {
      return res.status(200).json({
        logs: [],
        total: 0,
        notice: 'Activity logging not yet enabled. Run database migration to enable.',
      });
    }
    
    return res.status(500).json({ error: 'Internal server error' });
  }
}
