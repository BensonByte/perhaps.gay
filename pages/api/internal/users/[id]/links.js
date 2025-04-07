// fixed 4/7/2025

import { getToken } from 'next-auth/jwt';
import { db } from '@/lib/db';
import { ADMIN_EMAILS } from '@/utils/constants';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Verify admin token
    const token = await getToken({ req });
    if (!token?.email || !ADMIN_EMAILS.includes(token.email)) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    const { id } = req.query;

    // Get user's links
    const links = await db.link.findMany({
      where: { userId: id },
      orderBy: { order: 'asc' },
      select: {
        id: true,
        title: true,
        url: true,
        clicks: true,
        archived: true,
        order: true,
        isSocial: true,
        isFeatured: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return res.status(200).json(links);
  } catch (error) {
    console.error('Get links error:', error);
    return res.status(500).json({ error: 'Failed to fetch links' });
  }
}
