import { db } from '@/lib/db';
import { verifyAdminAuth } from '@/utils/admin-auth';

export default async function handler(req, res) {
  const auth = await verifyAdminAuth(req, res, 'view_audit_log');
  if (!auth.success) {
    return res.status(auth.status).json({ error: auth.message });
  }

  if (req.method !== 'GET') {
    return res.status(405).end();
  }

  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;
    const { moderatorId, action, targetId } = req.query;

    const where = {};
    if (moderatorId) where.moderatorId = moderatorId;
    if (action) where.action = action;
    if (targetId) where.targetId = targetId;

    const [actions, totalCount] = await Promise.all([
      db.moderationAction.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          moderator: {
            select: { name: true, handle: true },
          },
        },
      }),
      db.moderationAction.count({ where }),
    ]);

    return res.status(200).json({
      actions,
      totalCount,
      totalPages: Math.ceil(totalCount / limit),
      currentPage: page,
    });
  } catch (error) {
    console.error('Error fetching moderation actions:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
