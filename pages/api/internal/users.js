import { db } from '@/lib/db';
import { verifyAdminAuth } from '@/utils/admin-auth';

const SORT_OPTIONS = {
  newest: { createdAt: 'desc' },
  oldest: { createdAt: 'asc' },
  name: { name: 'asc' },
  lastActive: { lastLoginAt: 'desc' },
};

export default async function handler(req, res) {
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
    const status = req.query.status || 'all';
    const plan = req.query.plan || 'all';
    const staff = req.query.staff;
    const sort = req.query.sort || 'newest';
    const q = req.query.q;

    const where = {};

    if (marketingOnly) {
      where.marketingEmails = true;
      where.email = { not: null };
    }

    if (status === 'active') {
      where.isSuspended = false;
    } else if (status === 'suspended') {
      where.isSuspended = true;
    }

    if (plan === 'pro') {
      where.isPro = true;
    } else if (plan === 'free') {
      where.isPro = false;
    }

    if (staff === 'true') {
      where.isStaff = true;
    }

    if (q && typeof q === 'string' && q.trim()) {
      const term = q.trim();
      where.OR = [
        { handle: { contains: term, mode: 'insensitive' } },
        { name: { contains: term, mode: 'insensitive' } },
        { email: { contains: term, mode: 'insensitive' } },
      ];
    }

    const orderBy = SORT_OPTIONS[sort] || SORT_OPTIONS.newest;

    const totalUsers = await db.user.count({ where });

    const users = await db.user.findMany({
      where,
      skip,
      take: limit,
      orderBy,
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
        isStaff: true,
        isVerified: true,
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
