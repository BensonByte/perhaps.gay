import { db } from '@/lib/db';
import { verifyAdminAuth } from '@/utils/admin-auth';

export default async function handler(req, res) {
  const auth = await verifyAdminAuth(req, res, 'view_reports');
  if (!auth.success) {
    return res.status(auth.status).json({ error: auth.message });
  }

  if (req.method !== 'GET') {
    return res.status(405).end();
  }

  try {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const [pendingReports, resolvedToday, totalActionsToday, suspendedUsers] =
      await Promise.all([
        db.shoutReport.count({ where: { status: 'PENDING' } }),
        db.shoutReport.count({
          where: {
            status: 'RESOLVED',
            resolvedAt: { gte: todayStart },
          },
        }),
        db.moderationAction.count({
          where: { createdAt: { gte: todayStart } },
        }),
        db.user.count({ where: { isSuspended: true } }),
      ]);

    return res.status(200).json({
      pendingReports,
      resolvedToday,
      totalActionsToday,
      suspendedUsers,
    });
  } catch (error) {
    console.error('Error fetching moderation stats:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
