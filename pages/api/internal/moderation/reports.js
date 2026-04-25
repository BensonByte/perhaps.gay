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
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const status = req.query.status || 'PENDING';

    const where = {};
    if (['PENDING', 'REVIEWED', 'RESOLVED', 'DISMISSED'].includes(status)) {
      where.status = status;
    }

    const [reports, totalCount] = await Promise.all([
      db.shoutReport.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          shout: {
            select: {
              id: true,
              content: true,
              userId: true,
              user: {
                select: { name: true, handle: true },
              },
            },
          },
          reporter: {
            select: { name: true, handle: true, email: true },
          },
        },
      }),
      db.shoutReport.count({ where }),
    ]);

    return res.status(200).json({
      reports,
      totalCount,
      totalPages: Math.ceil(totalCount / limit),
      currentPage: page,
    });
  } catch (error) {
    console.error('Error fetching reports:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
