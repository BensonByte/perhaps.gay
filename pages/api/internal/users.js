import { db } from '@/lib/db';
import { verifyAdminAuth } from '@/utils/admin-auth';

export default async function handler(req, res) {
  // Verify admin authentication
  const auth = await verifyAdminAuth(req, res);
  if (!auth.success) {
    return res.status(auth.status).json({ error: auth.message });
  }

  if (req.method !== 'GET') {
    return res.status(405).end();
  }

  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const marketingOnly = req.query.marketingOnly === 'true';

    const where = {};
    if (marketingOnly) {
      where.marketingEmails = true;
      where.email = { not: null };
    }

    const totalUsers = await db.user.count({ where });

    const users = await db.user.findMany({
      where,
      skip,
      take: limit,
      orderBy: {
        createdAt: 'desc',
      },
      select: {
        id: true,
        name: true,
        handle: true,
        email: true,
        createdAt: true,
        updatedAt: true,
        lastLoginAt: true,
        isPro: true,
        hasPurchasedPro: true,
        isSuspended: true,
        marketingEmails: true,
      },
    });

    return res.status(200).json({
      users,
      totalUsers,
      totalPages: Math.ceil(totalUsers / limit),
      currentPage: page,
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
